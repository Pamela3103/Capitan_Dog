"use client";

import { useMemo, type CSSProperties } from "react";
import type { HealthDetailRow } from "../types/health";
import { driveImgUrl, fmtDate } from "../lib/agendaHelpers";

type Props = {
  row: HealthDetailRow;
};

const styles: Record<string, CSSProperties> = {
  card: { border: "1px solid #eee", borderRadius: 16, padding: 14, background: "white" },
  sectionTitle: { fontWeight: 650, marginBottom: 10, color: "#222" },
  headerRow: { display: "flex", gap: 14, alignItems: "center" },
  heroImg: { width: 98, height: 98, borderRadius: 18, objectFit: "cover", border: "1px solid #eee" },
  heroFallback: {
    width: 98,
    height: 98,
    borderRadius: 18,
    display: "grid",
    placeItems: "center",
    border: "1px solid #eee",
    background: "#fafafa",
    fontSize: 34,
  },
  name: { fontSize: 18, fontWeight: 700, letterSpacing: -0.2 },
  idPill: {
    display: "inline-block",
    fontSize: 11,
    fontWeight: 700,
    padding: "4px 10px",
    borderRadius: 999,
    background: "#fff2e8",
    border: "1px solid #ffd6bd",
    color: "#7a2e00",
    verticalAlign: "middle",
    marginLeft: 6,
  },
  subLine: { marginTop: 6, color: "#555", fontSize: 13, lineHeight: 1.35 },
  metaWrap: { display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 },
  mainPill: {
    fontSize: 12,
    padding: "6px 10px",
    borderRadius: 999,
    border: "1px solid #ffd7d7",
    background: "#fff0f0",
    fontWeight: 700,
  },
  metaPill: {
    fontSize: 12,
    padding: "6px 10px",
    borderRadius: 999,
    background: "#f6f6f6",
    border: "1px solid #eee",
    fontWeight: 700,
  },
  kv: { display: "grid", gridTemplateColumns: "140px 1fr", gap: 8, alignItems: "start" },
  k: { color: "#6b6b6b", fontSize: 12, fontWeight: 600 },
  v: { color: "#222", fontSize: 13 },
  readonlyBox: {
    border: "1px solid #eee",
    background: "#fafafa",
    borderRadius: 12,
    padding: 10,
    fontSize: 13,
    lineHeight: 1.35,
    whiteSpace: "pre-wrap",
  },
};

export default function HealthDetail({ row }: Props) {
  const fotoPerro = useMemo(() => driveImgUrl(row?.foto_perro_drive_id), [row?.foto_perro_drive_id]);
  const infoPerro = [row.raza, row.sexo].filter(Boolean).join(" | ") || "—";

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={styles.card}>
        <div style={styles.headerRow}>
          {fotoPerro ? (
            <img src={fotoPerro} alt={row.id_perro ?? "Perro"} style={styles.heroImg} referrerPolicy="no-referrer" />
          ) : (
            <div style={styles.heroFallback}>🐶</div>
          )}

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={styles.name}>
              {row.id_perro ?? "Sin ID"} <span style={styles.idPill}>{row.servicio ?? "Salud"}</span>
            </div>

            <div style={styles.subLine}>{infoPerro}</div>

            <div style={styles.metaWrap}>
              <span style={styles.mainPill}>Salud</span>
              {row.estado && <span style={styles.metaPill}>Estado: {row.estado}</span>}
            </div>
          </div>
        </div>
      </div>

      <div style={styles.card}>
        <div style={styles.sectionTitle}>Actividad</div>
        <div style={styles.kv}>
          <div style={styles.k}>Tipo</div>
          <div style={styles.v}>{row.servicio ?? "—"}</div>

          <div style={styles.k}>Fecha inicio</div>
          <div style={styles.v}>{fmtDate(row.fecha_inicio)}</div>

          <div style={styles.k}>Fecha fin</div>
          <div style={styles.v}>{fmtDate(row.fecha_fin)}</div>

          <div style={styles.k}>Estado</div>
          <div style={styles.v}>{row.estado ?? "—"}</div>
        </div>
      </div>

      <div style={styles.card}>
        <div style={styles.sectionTitle}>Notas</div>
        <div style={styles.readonlyBox}>{(row.notas ?? "").trim() || "—"}</div>
      </div>

      <div style={styles.card}>
        <div style={styles.sectionTitle}>Descripción</div>
        <div style={styles.readonlyBox}>{(row.ddescripcion ?? "").trim() || "—"}</div>
      </div>
    </div>
  );
}