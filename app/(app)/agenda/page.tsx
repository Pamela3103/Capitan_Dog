"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { supabase } from "../../lib/supabaseClient";
import RoleGuard from "../components/RoleGuard";

type TabKey = "hoy" | "manana" | "proximos";

type AgendaRow = {
  agenda_id?: string | number | null;

  tipo?: string | null;
  fecha_evento?: string | null;

  titulo?: string | null;
  subtitulo?: string | null;

  dog_id?: string | null;
  id_perro?: string | null;
  nombre?: string | null;
  foto_perro_drive_id?: string | null;

  estado?: string | null;
  monto?: number | string | null;

  fecha_ingreso?: string | null;
  fecha_salida?: string | null;

  proxima_fecha?: string | null;
  descripcion?: string | null;
  ddescripcion?: string | null;
  servicio?: string | null;
  sheet_row_id?: string | null;
};

type TipoFilter = "ALL" | "STAY" | "SERVICE" | "HEALTH";
type PillVariant = "stayIn" | "stayOut" | "stayInTomorrow" | "neutral" | "muted";

function driveImgUrl(fileId?: string | null) {
  if (!fileId) return null;
  const id = String(fileId).trim();
  if (!id) return null;
  return `https://drive.google.com/thumbnail?id=${id}&sz=w200`;
}

function isoToDatePE(dateStr?: string | null): Date | null {
  if (!dateStr) return null;
  const iso = dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00-05:00`;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}

function ymdPE(d: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(d);
}

function todayYmdPE() {
  return ymdPE(new Date());
}

function tomorrowYmdPE() {
  const parts = ymdPE(new Date()).split("-").map(Number);
  const base = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  base.setUTCDate(base.getUTCDate() + 1);
  return `${base.getUTCFullYear()}-${String(base.getUTCMonth() + 1).padStart(2, "0")}-${String(base.getUTCDate()).padStart(2, "0")}`;
}

function fmtDateHuman(dateStr?: string | null) {
  const d = isoToDatePE(dateStr);
  if (!d) return "";
  return d.toLocaleDateString("es-PE", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    timeZone: "America/Lima",
  });
}

function pickDate(r: AgendaRow) {
  return r.fecha_evento ?? r.proxima_fecha ?? null;
}

function viewNameFor(tab: TabKey) {
  if (tab === "hoy") return "v_agenda_hoy";
  if (tab === "manana") return "v_agenda_manana";
  return "v_agenda_proximos";
}

function pillStyle(variant: PillVariant): CSSProperties {
  if (variant === "stayOut") return styles.pillSalida;
  if (variant === "stayIn") return styles.pillEstadia;
  if (variant === "stayInTomorrow") return styles.pillIngreso;
  if (variant === "muted") return styles.pillMuted;
  return styles.metaPill;
}

function computeStayPill(tab: TabKey, r: AgendaRow) {
  const tipo = (r.tipo ?? "").toUpperCase();
  if (tipo !== "STAY") return null;

  const estado = (r.estado ?? "").trim();
  const salidaIndeterminada = estado.toLowerCase() === "salida indeterminada";

  const hoy = todayYmdPE();
  const manana = tomorrowYmdPE();

  const ing = r.fecha_ingreso ? ymdPE(isoToDatePE(r.fecha_ingreso) as Date) : null;
  const sal = r.fecha_salida ? ymdPE(isoToDatePE(r.fecha_salida) as Date) : null;

  if (tab === "hoy") {
    if (sal === hoy && !salidaIndeterminada) return { text: "Salida", variant: "stayOut" as const };
    return { text: "En estadía", variant: "stayIn" as const };
  }

  if (tab === "manana") {
    const isIngreso = ing === manana;
    const isSalida = sal === manana && !salidaIndeterminada;

    if (isIngreso && isSalida) return { text: "Guardería", variant: "stayOut" as const };
    if (isIngreso) return { text: "Ingreso", variant: "stayInTomorrow" as const };
    if (isSalida) return { text: "Salida", variant: "stayOut" as const };
    return { text: "Hospedaje", variant: "neutral" as const };
  }

  return { text: "Próxima estadía", variant: "neutral" as const };
}

function computeEstadoFallbackPill(r: AgendaRow) {
  const estado = (r.estado ?? "").trim();
  if (estado) return { text: `Estado: ${estado}`, variant: "neutral" as const };
  return null;
}

export default function AgendaPage() {
  const [tab, setTab] = useState<TabKey>("hoy");
  const [rows, setRows] = useState<AgendaRow[]>([]);
  const [tipoFilter, setTipoFilter] = useState<TipoFilter>("ALL");

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const router = useRouter();

  async function load(t: TabKey) {
    setLoading(true);
    setErr(null);

    const view = viewNameFor(t);
    const { data, error } = await supabase.from(view).select("*");

    if (error) {
      setErr(`${error.code ?? ""} ${error.message}`);
      setRows([]);
      setLoading(false);
      return;
    }

    const list = (data ?? []) as AgendaRow[];

    list.sort((a, b) => {
      const daStr = pickDate(a);
      const dbStr = pickDate(b);
      const da = daStr ? (isoToDatePE(daStr)?.getTime() ?? 0) : 0;
      const db = dbStr ? (isoToDatePE(dbStr)?.getTime() ?? 0) : 0;
      return da - db;
    });

    setRows(list);
    setLoading(false);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(tab);
  }, [tab]);

  const title = useMemo(() => "Agenda", []);

  const filteredRows = useMemo(() => {
    if (tipoFilter === "ALL") return rows;
    return rows.filter((r) => (r.tipo ?? "").toUpperCase() === tipoFilter);
  }, [rows, tipoFilter]);

  const stayCounters = useMemo(() => {
    if (tab !== "hoy") return { inStay: 0, outToday: 0 };

    const hoy = todayYmdPE();
    let inStay = 0;
    let outToday = 0;

    for (const r of rows) {
      if ((r.tipo ?? "").toUpperCase() !== "STAY") continue;

      const estado = (r.estado ?? "").trim();
      const salidaIndeterminada = estado.toLowerCase() === "salida indeterminada";
      const sal = r.fecha_salida ? ymdPE(isoToDatePE(r.fecha_salida) as Date) : null;

      if (sal === hoy && !salidaIndeterminada) outToday += 1;
      else inStay += 1;
    }

    return { inStay, outToday };
  }, [rows, tab]);

  return (
    <RoleGuard allowedRoles={["admin", "operador"]}>
      <div style={styles.page}>
        <div style={styles.headerCard}>
          <div style={styles.headerTop}>
            <div>
              <div style={styles.h1}>{title}</div>
              <div style={styles.sub}>
                {tab === "hoy" ? "Hoy" : tab === "manana" ? "Mañana" : "Próximos"} · {filteredRows.length} eventos
              </div>
            </div>

            <div style={styles.tabs}>
              <button onClick={() => setTab("hoy")} style={tab === "hoy" ? styles.tabActive : styles.tab}>
                Hoy
              </button>
              <button onClick={() => setTab("manana")} style={tab === "manana" ? styles.tabActive : styles.tab}>
                Mañana
              </button>
              <button onClick={() => setTab("proximos")} style={tab === "proximos" ? styles.tabActive : styles.tab}>
                Próximos
              </button>
            </div>
          </div>

          <div style={styles.headerBottom}>
            <div style={styles.filterRow}>
              <span style={styles.filterLabel}>Tipo</span>
              <select
                value={tipoFilter}
                onChange={(e) => setTipoFilter(e.target.value as TipoFilter)}
                style={styles.select}
              >
                <option value="ALL">Todos</option>
                <option value="STAY">Hospedaje</option>
                <option value="SERVICE">Servicio</option>
                <option value="HEALTH">Salud</option>
              </select>
            </div>

            {tab === "hoy" && (
              <div style={styles.kpis}>
                <span style={pillStyle("stayIn")}>En estadía: {stayCounters.inStay}</span>
                <span style={pillStyle("stayOut")}>Salidas hoy: {stayCounters.outToday}</span>
              </div>
            )}
          </div>
        </div>

        {loading && <div style={styles.info}>Cargando…</div>}
        {err && (
          <div style={styles.error}>
            <b>Error:</b> {err}
          </div>
        )}

        {!loading && !err && filteredRows.length === 0 && (
          <div style={styles.info}>No hay eventos.</div>
        )}

        <div style={styles.grid}>
          {filteredRows.map((r, idx) => {
            const img = driveImgUrl(r.foto_perro_drive_id);
            const fecha = pickDate(r);
            const topTitle = r.titulo ?? r.servicio ?? r.tipo ?? "Evento";
            const line2 = [r.nombre ? `${r.nombre}` : null, r.id_perro ? `(${r.id_perro})` : null]
              .filter(Boolean)
              .join(" ");
            const desc = r.descripcion ?? r.ddescripcion ?? null;

            const stayPill = computeStayPill(tab, r);
            const estadoPill = computeEstadoFallbackPill(r);

            return (
              <div
                key={`${r.agenda_id ?? r.sheet_row_id ?? "row"}-${idx}`}
                style={{ ...styles.card, cursor: r.id_perro ? "pointer" : "default" }}
                onClick={() => {
                  const rawId = String(r.agenda_id ?? "");
                  const cleanId = rawId.includes(":") ? rawId.split(":")[1] : rawId;

                  router.push(
                    `/agenda/${encodeURIComponent(String(r.tipo).toLowerCase())}/${encodeURIComponent(cleanId)}`
                  );
                }}
              >
                <div style={styles.cardTop}>
                  <div style={styles.avatarWrap}>
                    {img ? (
                      <img
                        src={img}
                        alt={r.nombre ?? "Perro"}
                        style={styles.avatar}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const el = e.currentTarget as HTMLImageElement;
                          el.style.display = "none";
                          const parent = el.parentElement;
                          if (parent) {
                            const fb = parent.querySelector("[data-fallback='1']") as HTMLElement | null;
                            if (fb) fb.style.display = "grid";
                          }
                        }}
                      />
                    ) : null}

                    <div
                      data-fallback="1"
                      style={{ ...styles.avatarFallback, display: img ? "none" : "grid" }}
                    >
                      🐶
                    </div>
                  </div>

                  <div style={styles.cardText}>
                    <div style={styles.cardTitle}>{topTitle}</div>
                    <div style={styles.cardSubtitle}>{line2}</div>
                  </div>

                  <div style={styles.badge}>{fmtDateHuman(fecha)}</div>
                </div>

                {desc && <div style={styles.desc}>{desc}</div>}

                <div style={styles.metaRow}>
                  {stayPill && <span style={pillStyle(stayPill.variant)}>{stayPill.text}</span>}
                  {estadoPill && <span style={pillStyle(estadoPill.variant)}>{estadoPill.text}</span>}
                  {r.tipo && <span style={styles.metaPill}>Tipo: {String(r.tipo).toUpperCase()}</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </RoleGuard>
  );
}

const styles: Record<string, CSSProperties> = {
  page: { padding: 20, maxWidth: 1100, margin: "0 auto" },

  headerCard: {
    border: "1px solid #eee",
    borderRadius: 16,
    padding: 14,
    background: "white",
    marginBottom: 14,
  },
  headerTop: { display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12 },
  headerBottom: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 12,
    flexWrap: "wrap",
  },

  h1: { fontSize: 18, fontWeight: 900, margin: 0 },
  sub: { fontSize: 12, color: "#666", marginTop: 4 },

  tabs: { display: "flex", gap: 8 },
  tab: {
    padding: "8px 12px",
    borderRadius: 12,
    border: "1px solid #eee",
    background: "white",
    cursor: "pointer",
    fontWeight: 800,
  },
  tabActive: {
    padding: "8px 12px",
    borderRadius: 12,
    border: "1px solid #111",
    background: "#111",
    color: "white",
    cursor: "pointer",
    fontWeight: 900,
  },

  filterRow: { display: "flex", alignItems: "center", gap: 10 },
  filterLabel: { fontSize: 12, fontWeight: 900, color: "#444" },
  select: { padding: "10px 12px", borderRadius: 12, border: "1px solid #ddd", fontWeight: 800 },

  kpis: { display: "flex", gap: 8, flexWrap: "wrap" },

  info: { padding: 12, color: "#444" },
  error: { padding: 12, border: "1px solid #ffb4b4", background: "#fff1f1", borderRadius: 12 },

  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 12 },
  card: { border: "1px solid #e6e6e6", borderRadius: 14, padding: 12, background: "white" },
  cardTop: { display: "flex", alignItems: "center", gap: 10 },

  avatarWrap: { width: 52, height: 52, flex: "0 0 52px", position: "relative" },
  avatar: { width: 52, height: 52, borderRadius: 12, objectFit: "cover", border: "1px solid #eee" },
  avatarFallback: {
    width: 52,
    height: 52,
    borderRadius: 12,
    display: "grid",
    placeItems: "center",
    border: "1px solid #eee",
    background: "#fafafa",
    fontSize: 22,
  },

  cardText: { flex: 1, minWidth: 0 },
  cardTitle: { fontWeight: 900, fontSize: 14, lineHeight: 1.2, marginBottom: 4 },
  cardSubtitle: {
    color: "#555",
    fontSize: 12,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },

  badge: {
    fontSize: 12,
    fontWeight: 900,
    padding: "6px 10px",
    borderRadius: 999,
    border: "1px solid #eee",
    background: "#fafafa",
    whiteSpace: "nowrap",
  },

  desc: { marginTop: 10, color: "#333", fontSize: 13, lineHeight: 1.35 },

  metaRow: { display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 },
  metaPill: {
    fontSize: 12,
    padding: "6px 10px",
    borderRadius: 999,
    background: "#f6f6f6",
    border: "1px solid #eee",
    fontWeight: 800,
  },

  pillEstadia: {
    fontSize: 12,
    padding: "6px 10px",
    borderRadius: 999,
    border: "1px solid #b7f0c6",
    background: "#ecfff2",
    fontWeight: 900,
  },
  pillSalida: {
    fontSize: 12,
    padding: "6px 10px",
    borderRadius: 999,
    border: "1px solid #ffb4b4",
    background: "#fff1f1",
    fontWeight: 900,
  },
  pillIngreso: {
    fontSize: 12,
    padding: "6px 10px",
    borderRadius: 999,
    border: "1px solid #b9d6ff",
    background: "#eef5ff",
    fontWeight: 900,
  },
  pillMuted: {
    fontSize: 12,
    padding: "6px 10px",
    borderRadius: 999,
    border: "1px solid #eee",
    background: "#fafafa",
    fontWeight: 800,
    color: "#444",
  },
};