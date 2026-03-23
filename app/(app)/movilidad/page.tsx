"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { supabase } from "../../lib/supabaseClient";
import RoleGuard from "../components/RoleGuard";

type TabKey = "hoy" | "manana" | "proximos";

type MovilidadRow = {
  agenda_id?: string | null;
  id?: string | null;
  sheet_row_id?: string | null;

  tipo?: string | null;
  servicio?: string | null;
  fecha_evento?: string | null;
  precio?: number | null;
  descripcion?: string | null;
  estado?: string | null;

  dog_uuid?: string | null;
  id_perro?: string | null;
  nombre?: string | null;
  raza?: string | null;
  sexo?: string | null;
  dueno_nombre?: string | null;

  telefono?: string | null;
  direccion?: string | null;
  pluscode?: string | null;

  foto_perro_drive_id?: string | null;
  foto_vivienda_drive_id?: string | null;
  notas_operativas?: string | null;
};

function driveImgUrl(fileId?: string | null) {
  if (!fileId) return null;
  const id = String(fileId).trim();
  if (!id) return null;
  return `https://drive.google.com/thumbnail?id=${id}&sz=w200`;
}

function mapsUrl(pluscodeOrUrl?: string | null) {
  if (!pluscodeOrUrl) return null;
  const s = pluscodeOrUrl.trim();
  if (!s) return null;
  if (s.startsWith("http://") || s.startsWith("https://")) return s;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s)}`;
}

function normalizePhone(raw?: string | null) {
  if (!raw) return null;
  const digits = raw.replace(/[^\d+]/g, "");
  if (!digits) return null;
  if (digits.startsWith("+")) return digits;
  if (digits.length === 9) return `+51${digits}`;
  return digits;
}

function isoToDatePE(dateStr?: string | null): Date | null {
  if (!dateStr) return null;
  const iso = dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00-05:00`;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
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

function viewNameFor(tab: TabKey) {
  if (tab === "hoy") return "v_movilidad_hoy";
  if (tab === "manana") return "v_movilidad_manana";
  return "v_movilidad_proximos";
}

export default function MovilidadPage() {
  const router = useRouter();

  const [tab, setTab] = useState<TabKey>("hoy");
  const [rows, setRows] = useState<MovilidadRow[]>([]);
  const [q, setQ] = useState("");

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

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

    const list = (data ?? []) as MovilidadRow[];

    list.sort((a, b) => {
      const da = a.fecha_evento ? (isoToDatePE(a.fecha_evento)?.getTime() ?? 0) : 0;
      const db = b.fecha_evento ? (isoToDatePE(b.fecha_evento)?.getTime() ?? 0) : 0;
      return da - db;
    });

    setRows(list);
    setLoading(false);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(tab);
  }, [tab]);

  const filteredRows = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return rows;

    return rows.filter((r) => {
      const blob = [
        r.id_perro ?? "",
        r.nombre ?? "",
        r.raza ?? "",
        r.sexo ?? "",
        r.dueno_nombre ?? "",
        r.telefono ?? "",
        r.direccion ?? "",
        r.pluscode ?? "",
        r.descripcion ?? "",
        r.notas_operativas ?? "",
      ]
        .join(" ")
        .toLowerCase();

      return blob.includes(s);
    });
  }, [rows, q]);

  return (
    <RoleGuard allowedRoles={["admin", "movilidad"]}>
      <div style={styles.page}>
        <div style={styles.headerCard}>
          <div style={styles.headerTop}>
            <div>
              <div style={styles.h1}>Movilidad</div>
              <div style={styles.sub}>
                {tab === "hoy" ? "Hoy" : tab === "manana" ? "Mañana" : "Próximos"} · {filteredRows.length} servicios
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
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar por ID, perro, dueño, teléfono o dirección…"
              style={styles.input}
            />
          </div>
        </div>

        {loading && <div style={styles.info}>Cargando…</div>}
        {err && (
          <div style={styles.error}>
            <b>Error:</b> {err}
          </div>
        )}

        {!loading && !err && filteredRows.length === 0 && (
          <div style={styles.info}>No hay servicios de movilidad.</div>
        )}

        <div style={styles.grid}>
          {filteredRows.map((r, idx) => {
            const img = driveImgUrl(r.foto_perro_drive_id);
            const maps = mapsUrl(r.pluscode);
            const phone = normalizePhone(r.telefono);
            const waUrl = phone ? `https://wa.me/${phone.replace("+", "")}` : null;

            return (
              <div
                key={`${r.agenda_id ?? r.id ?? r.sheet_row_id ?? "mov"}-${idx}`}
                style={styles.card}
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
                    <div style={styles.cardTitle}>{r.nombre ?? "Sin nombre"}</div>
                    <div style={styles.cardSubtitle}>
                      {[r.id_perro ? `(${r.id_perro})` : null, r.raza, r.sexo].filter(Boolean).join(" · ") || "—"}
                    </div>
                  </div>

                  <div style={styles.badge}>{fmtDateHuman(r.fecha_evento)}</div>
                </div>

                <div style={styles.ownerRow}>
                  <span style={styles.ownerLabel}>Dueño</span>
                  <span style={styles.ownerValue}>{r.dueno_nombre ?? "—"}</span>
                </div>

                {r.descripcion && <div style={styles.desc}>{r.descripcion}</div>}

                <div style={styles.kv}>
                  <div style={styles.k}>Teléfono</div>
                  <div style={styles.v}>
                    {r.telefono ?? "—"}
                    {waUrl && (
                      <a href={waUrl} target="_blank" rel="noreferrer" style={styles.link}>
                        WhatsApp
                      </a>
                    )}
                  </div>

                  <div style={styles.k}>Dirección</div>
                  <div style={styles.v}>{r.direccion ?? "—"}</div>

                  <div style={styles.k}>Pluscode</div>
                  <div style={styles.v}>
                    {r.pluscode ?? "—"}
                    {maps && (
                      <a href={maps} target="_blank" rel="noreferrer" style={styles.link}>
                        Abrir Maps
                      </a>
                    )}
                  </div>
                </div>

                {r.notas_operativas?.trim() && (
                  <div style={styles.notesBox}>{r.notas_operativas}</div>
                )}

                <div style={styles.metaRow}>
                  <span style={styles.mainPill}>{r.servicio ?? "Movilidad"}</span>

                  <button
                    type="button"
                    style={styles.detailBtn}
                    onClick={() =>
                      router.push(
                        `/agenda/${encodeURIComponent("service")}/${encodeURIComponent(String(r.id ?? r.agenda_id ?? ""))}`
                      )
                    }
                  >
                    Ver detalle
                  </button>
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

  headerTop: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
  },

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

  input: {
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid #ddd",
    minWidth: 320,
    width: "100%",
    maxWidth: 420,
    outline: "none",
  },

  info: { padding: 12, color: "#444" },
  error: { padding: 12, border: "1px solid #ffb4b4", background: "#fff1f1", borderRadius: 12 },

  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 12 },

  card: {
    border: "1px solid #e6e6e6",
    borderRadius: 14,
    padding: 12,
    background: "white",
  },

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

  ownerRow: {
    display: "flex",
    gap: 8,
    alignItems: "center",
    marginTop: 10,
    marginBottom: 6,
  },
  ownerLabel: {
    fontSize: 12,
    fontWeight: 900,
    color: "#666",
  },
  ownerValue: {
    fontSize: 13,
    fontWeight: 700,
    color: "#222",
  },

  desc: { marginTop: 8, color: "#333", fontSize: 13, lineHeight: 1.35 },

  kv: {
    display: "grid",
    gridTemplateColumns: "90px 1fr",
    gap: 8,
    alignItems: "start",
    marginTop: 10,
  },
  k: { color: "#6b6b6b", fontSize: 12, fontWeight: 700 },
  v: { color: "#222", fontSize: 13 },

  link: {
    marginLeft: 10,
    fontSize: 12,
    fontWeight: 650,
    color: "#f36a10",
    textDecoration: "none",
    borderBottom: "1px solid rgba(243,106,16,.35)",
    paddingBottom: 1,
  },

  notesBox: {
    marginTop: 10,
    border: "1px solid #eee",
    background: "#fafafa",
    borderRadius: 12,
    padding: 10,
    fontSize: 13,
    lineHeight: 1.35,
    whiteSpace: "pre-wrap",
  },

  metaRow: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
    marginTop: 10,
    alignItems: "center",
  },

  mainPill: {
    fontSize: 12,
    padding: "6px 10px",
    borderRadius: 999,
    border: "1px solid #cfe3ff",
    background: "#edf4ff",
    fontWeight: 800,
  },

  detailBtn: {
    marginLeft: "auto",
    padding: "8px 12px",
    borderRadius: 10,
    border: "1px solid #e6ded6",
    background: "white",
    cursor: "pointer",
    fontWeight: 700,
    fontSize: 12,
  },
};