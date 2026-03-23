"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabaseClient";
import RoleGuard from "../components/RoleGuard";

type DogRow = {
  id: string;
  id_perro: string;
  nombre: string | null;
  raza: string | null;
  sexo: string | null;
  informacion_perro: string | null;
  foto_perro_drive_id: string | null;
};

function driveImgUrl(fileId?: string | null) {
  if (!fileId) return null;
  const id = String(fileId).trim();
  if (!id) return null;
  return `https://drive.google.com/thumbnail?id=${id}&sz=w200`;
}

export default function PerrosPage() {
  const router = useRouter();

  const [dogs, setDogs] = useState<DogRow[]>([]);
  const [q, setQ] = useState("");
  const [onlyPhoto, setOnlyPhoto] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setErr(null);

    const { data, error } = await supabase
      .from("dogs")
      .select("id,id_perro,nombre,raza,sexo,informacion_perro,foto_perro_drive_id");

    if (error) {
      setErr(`${error.code ?? ""} ${error.message}`);
      setDogs([]);
      setLoading(false);
      return;
    }

    setDogs((data ?? []) as DogRow[]);
    setLoading(false);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();

    return dogs
      .filter((d) => {
        if (onlyPhoto && !(d.foto_perro_drive_id && d.foto_perro_drive_id.trim())) return false;
        if (!s) return true;

        const blob = [d.id_perro, d.nombre ?? "", d.raza ?? "", d.sexo ?? "", d.informacion_perro ?? ""]
          .join(" ")
          .toLowerCase();

        return blob.includes(s);
      })
      .sort((a, b) => (a.id_perro ?? "").localeCompare(b.id_perro ?? ""));
  }, [dogs, q, onlyPhoto]);

  return (
    <RoleGuard allowedRoles={["admin", "operador"]}>
      <div style={styles.page}>
        <div style={styles.header}>
          <div>
            <h1 style={styles.h1}>Perros</h1>
            <div style={styles.sub}>Listado</div>
          </div>

          <div style={styles.controls}>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar…"
              style={styles.input}
            />
            <label style={styles.chk}>
              <input
                type="checkbox"
                checked={onlyPhoto}
                onChange={(e) => setOnlyPhoto(e.target.checked)}
              />
              Solo con foto
            </label>
          </div>
        </div>

        {loading && <div style={styles.info}>Cargando…</div>}
        {err && (
          <div style={styles.error}>
            <b>Error:</b> {err}
          </div>
        )}

        {!loading && !err && (
          <>
            <div style={styles.count}>{filtered.length} perros</div>

            <div style={styles.grid}>
              {filtered.map((d) => {
                const img = driveImgUrl(d.foto_perro_drive_id);

                return (
                  <button
                    key={d.id}
                    type="button"
                    style={styles.cardBtn}
                    onClick={() => router.push(`/perros/${encodeURIComponent(d.id_perro)}`)}
                  >
                    <div style={styles.cardTop}>
                      <div style={styles.avatarWrap}>
                        {img ? (
                          <img
                            src={img}
                            alt={d.nombre ?? d.id_perro}
                            style={styles.avatar}
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div style={styles.avatarFallback}>🐶</div>
                        )}
                      </div>

                      <div style={styles.text}>
                        <div style={styles.idPill}>{d.id_perro}</div>
                        <div style={styles.name}>{d.nombre ?? "Sin nombre"}</div>
                        <div style={styles.meta}>
                          {[d.raza, d.sexo].filter(Boolean).join(" · ") || "—"}
                        </div>
                      </div>

                      <span style={styles.chev}>›</span>
                    </div>

                    {d.informacion_perro && <div style={styles.infoLine}>{d.informacion_perro}</div>}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </RoleGuard>
  );
}

const styles: Record<string, CSSProperties> = {
  page: { maxWidth: 1200, margin: "0 auto" },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: 12,
    marginBottom: 12,
  },
  h1: { margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: -0.2 },
  sub: { fontSize: 12, color: "#6b6b6b", marginTop: 4 },

  controls: { display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" },
  input: {
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid #e6ded6",
    minWidth: 260,
    outline: "none",
  },
  chk: { display: "flex", gap: 8, alignItems: "center", fontSize: 13, fontWeight: 600, color: "#333" },

  info: { padding: 12, color: "#444" },
  error: { padding: 12, border: "1px solid #ffb4b4", background: "#fff1f1", borderRadius: 12 },

  count: { fontSize: 12, fontWeight: 600, color: "#444", marginBottom: 10 },

  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 12 },

  cardBtn: {
    textAlign: "left",
    background: "white",
    borderRadius: 14,
    border: "1px solid #eee",
    padding: 12,
    cursor: "pointer",
    width: "100%",
  },

  cardTop: { display: "flex", gap: 12, alignItems: "center" },

  avatarWrap: { width: 56, height: 56, flex: "0 0 56px" },
  avatar: { width: 56, height: 56, borderRadius: 14, objectFit: "cover", border: "1px solid #eee" },
  avatarFallback: {
    width: 56,
    height: 56,
    borderRadius: 14,
    display: "grid",
    placeItems: "center",
    border: "1px solid #eee",
    background: "#fafafa",
    fontSize: 22,
  },

  text: { minWidth: 0, flex: 1 },

  idPill: {
    display: "inline-block",
    fontSize: 11,
    fontWeight: 700,
    padding: "4px 8px",
    borderRadius: 999,
    background: "#fff2e8",
    border: "1px solid #ffd6bd",
    color: "#7a2e00",
    marginBottom: 6,
  },

  name: {
    fontSize: 14,
    fontWeight: 700,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  meta: {
    fontSize: 12,
    color: "#666",
    fontWeight: 500,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },

  chev: { color: "#f36a10", fontSize: 22, lineHeight: 1, paddingLeft: 8 },

  infoLine: { marginTop: 10, fontSize: 12, color: "#333", lineHeight: 1.35 },
};