"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabaseClient";

type DogRow = {
  id: string;
  id_perro: string;
  nombre: string | null;
  raza: string | null;
  sexo: string | null;
  informacion_perro: string | null;

  dueno_nombre: string | null;
  telefono: string | null;
  direccion: string | null;
  pluscode: string | null;

  foto_perro_drive_id: string | null;
  foto_vivienda_drive_id: string | null;

  notas_operativas: string | null;

  itinerario_medicina_am: string | null;
  itinerario_alimentacion_am: string | null;
  itinerario_medicina_pm: string | null;
  itinerario_alimentacion_pm: string | null;
};

function driveImgUrl(fileId?: string | null) {
  if (!fileId) return null;
  const id = String(fileId).trim();
  if (!id) return null;
  return `https://drive.google.com/thumbnail?id=${id}&sz=w600`;
}

function normalizePhone(raw?: string | null) {
  if (!raw) return null;
  const digits = raw.replace(/[^\d+]/g, "");
  if (!digits) return null;
  if (digits.startsWith("+")) return digits;
  if (digits.length === 9) return `+51${digits}`;
  return digits;
}

function mapsUrl(pluscodeOrUrl?: string | null) {
  if (!pluscodeOrUrl) return null;
  const s = pluscodeOrUrl.trim();
  if (!s) return null;
  if (s.startsWith("http://") || s.startsWith("https://")) return s;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s)}`;
}

export default function DogDetailPage() {
  const router = useRouter();
  const params = useParams<{ id_perro: string }>();
  const id_perro = params?.id_perro;

  const [dog, setDog] = useState<DogRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    if (!id_perro) return;
    setLoading(true);
    setErr(null);

    const { data, error } = await supabase.from("dogs").select("*").eq("id_perro", id_perro).single();

    if (error) {
      setErr(`${error.code ?? ""} ${error.message}`);
      setDog(null);
      setLoading(false);
      return;
    }

    setDog(data as DogRow);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id_perro]);

  const fotoPerro = useMemo(() => driveImgUrl(dog?.foto_perro_drive_id), [dog?.foto_perro_drive_id]);
  const fotoCasa = useMemo(() => driveImgUrl(dog?.foto_vivienda_drive_id), [dog?.foto_vivienda_drive_id]);

  const waPhone = useMemo(() => normalizePhone(dog?.telefono), [dog?.telefono]);
  const waUrl = waPhone ? `https://wa.me/${waPhone.replace("+", "")}` : null;

  const maps = useMemo(() => mapsUrl(dog?.pluscode), [dog?.pluscode]);

  return (
    <div style={styles.page}>
      <div style={styles.topBar}>
        <button onClick={() => router.back()} style={styles.backBtn}>
          ← Volver
        </button>
        <div style={{ fontWeight: 800 }}>Detalle</div>
        <div />
      </div>

      {loading && <div style={styles.info}>Cargando…</div>}
      {err && (
        <div style={styles.error}>
          <b>Error:</b> {err}
        </div>
      )}

      {!loading && !err && dog && (
        <div style={{ display: "grid", gap: 14 }}>
          {/* Header */}
          <div style={styles.card}>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              {fotoPerro ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={fotoPerro} alt={dog.nombre ?? "Perro"} style={styles.heroImg} referrerPolicy="no-referrer" />
              ) : (
                <div style={styles.heroFallback}>🐶</div>
              )}

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 18, fontWeight: 900 }}>
                  {dog.nombre ?? "Sin nombre"}{" "}
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#666" }}>({dog.id_perro})</span>
                </div>

                <div style={{ marginTop: 4, color: "#555", fontSize: 13 }}>
                  {[dog.raza, dog.sexo].filter(Boolean).join(" · ") || "—"}
                </div>

                {dog.informacion_perro && (
                  <div style={{ marginTop: 6, color: "#333", fontSize: 13 }}>{dog.informacion_perro}</div>
                )}
              </div>
            </div>
          </div>

          {/* Contacto / ubicación */}
          <div style={styles.card}>
            <div style={styles.sectionTitle}>Contacto</div>

            <div style={styles.kv}>
              <div style={styles.k}>Dueño</div>
              <div style={styles.v}>{dog.dueno_nombre ?? "—"}</div>

              <div style={styles.k}>Teléfono</div>
              <div style={styles.v}>
                {dog.telefono ?? "—"}{" "}
                {waUrl && (
                  <a href={waUrl} target="_blank" rel="noreferrer" style={styles.link}>
                    WhatsApp
                  </a>
                )}
              </div>

              <div style={styles.k}>Dirección</div>
              <div style={styles.v}>{dog.direccion ?? "—"}</div>

              <div style={styles.k}>Pluscode</div>
              <div style={styles.v}>
                {dog.pluscode ?? "—"}{" "}
                {maps && (
                  <a href={maps} target="_blank" rel="noreferrer" style={styles.link}>
                    Abrir Maps
                  </a>
                )}
              </div>
            </div>

            {fotoCasa && (
              <div style={{ marginTop: 12 }}>
                <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6, color: "#444" }}>Foto vivienda</div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={fotoCasa} alt="Vivienda" style={styles.houseImg} referrerPolicy="no-referrer" />
              </div>
            )}
          </div>

          {/* Notas (solo lectura) */}
          <div style={styles.card}>
            <div style={styles.sectionTitle}>Notas operativas</div>
            <div style={styles.readonlyBox}>{(dog.notas_operativas ?? "").trim() || "—"}</div>
            <div style={styles.hint}>Solo lectura: se sincroniza desde Sheets cada 10 min.</div>
          </div>

          {/* Itinerario */}
          <div style={styles.card}>
            <div style={styles.sectionTitle}>Itinerario</div>

            <div style={styles.kv}>
              <div style={styles.k}>Medicina AM</div>
              <div style={styles.v}>{dog.itinerario_medicina_am ?? "—"}</div>

              <div style={styles.k}>Alimentación AM</div>
              <div style={styles.v}>{dog.itinerario_alimentacion_am ?? "—"}</div>

              <div style={styles.k}>Medicina PM</div>
              <div style={styles.v}>{dog.itinerario_medicina_pm ?? "—"}</div>

              <div style={styles.k}>Alimentación PM</div>
              <div style={styles.v}>{dog.itinerario_alimentacion_pm ?? "—"}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: { padding: 20, maxWidth: 900, margin: "0 auto" },
  topBar: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
  backBtn: {
    border: "1px solid #ddd",
    background: "white",
    borderRadius: 10,
    padding: "8px 12px",
    cursor: "pointer",
    fontWeight: 700,
  },

  info: { padding: 12, color: "#444" },
  error: { padding: 12, border: "1px solid #ffb4b4", background: "#fff1f1", borderRadius: 10 },

  card: { border: "1px solid #e6e6e6", borderRadius: 14, padding: 14, background: "white" },
  sectionTitle: { fontWeight: 900, marginBottom: 10 },

  heroImg: { width: 90, height: 90, borderRadius: 16, objectFit: "cover", border: "1px solid #eee" },
  heroFallback: {
    width: 90,
    height: 90,
    borderRadius: 16,
    display: "grid",
    placeItems: "center",
    border: "1px solid #eee",
    background: "#fafafa",
    fontSize: 32,
  },

  kv: { display: "grid", gridTemplateColumns: "140px 1fr", gap: 8, alignItems: "start" },
  k: { color: "#666", fontSize: 12, fontWeight: 800 },
  v: { color: "#222", fontSize: 13 },

  link: { marginLeft: 10, fontSize: 12, fontWeight: 800, color: "#111", textDecoration: "underline" },

  houseImg: { width: "100%", maxWidth: 520, borderRadius: 14, border: "1px solid #eee" },

  readonlyBox: {
    border: "1px solid #eee",
    background: "#fafafa",
    borderRadius: 12,
    padding: 10,
    fontSize: 13,
    lineHeight: 1.35,
    whiteSpace: "pre-wrap",
  },
  hint: { marginTop: 8, fontSize: 12, color: "#777" },
};