"use client";

import { type CSSProperties } from "react";
import type { ServiceDetailRow } from "../types/service";
import {
  driveImgUrl,
  fmtDate,
  fmtMoney,
  mapsUrl,
  normalizePhone,
} from "../lib/agendaHelpers";

type Props = {
  row: ServiceDetailRow;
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
    border: "1px solid #cfe3ff",
    background: "#edf4ff",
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
  link: {
    marginLeft: 10,
    fontSize: 12,
    fontWeight: 650,
    color: "#f36a10",
    textDecoration: "none",
    borderBottom: "1px solid rgba(243,106,16,.35)",
    paddingBottom: 1,
  },
  smallTitle: { fontSize: 12, fontWeight: 650, marginBottom: 6, color: "#444" },
  houseImg: { width: "100%", maxWidth: 560, borderRadius: 16, border: "1px solid #eee" },
};

export default function ServiceDetail({ row }: Props) {
  const fotoPerro = driveImgUrl(row.foto_perro_drive_id);
  const fotoCasa = driveImgUrl(row.foto_vivienda_drive_id);
  const infoPerro = [row.raza, row.sexo].filter(Boolean).join(" | ") || "—";

  const waPhone = normalizePhone(row.telefono);
  const waUrl = waPhone ? `https://wa.me/${waPhone.replace("+", "")}` : null;
  const maps = mapsUrl(row.pluscode);

  const hasLogistics = Boolean(
    row.dueno_nombre ||
      row.telefono ||
      row.direccion ||
      row.pluscode ||
      row.notas_operativas ||
      row.foto_vivienda_drive_id
  );

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={styles.card}>
        <div style={styles.headerRow}>
          {fotoPerro ? (
            <img src={fotoPerro} alt={row.nombre ?? "Perro"} style={styles.heroImg} referrerPolicy="no-referrer" />
          ) : (
            <div style={styles.heroFallback}>🐶</div>
          )}

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={styles.name}>
              {row.nombre ?? "Sin nombre"} <span style={styles.idPill}>{row.id_perro ?? "—"}</span>
            </div>

            <div style={styles.subLine}>{infoPerro}</div>

            <div style={styles.metaWrap}>
              <span style={styles.mainPill}>Servicio</span>
              {row.servicio && <span style={styles.metaPill}>{row.servicio}</span>}
              {row.estado && <span style={styles.metaPill}>Estado: {row.estado}</span>}
            </div>
          </div>
        </div>
      </div>

      <div style={styles.card}>
        <div style={styles.sectionTitle}>Actividad</div>
        <div style={styles.kv}>
          <div style={styles.k}>Servicio</div>
          <div style={styles.v}>{row.servicio ?? "—"}</div>

          <div style={styles.k}>Fecha</div>
          <div style={styles.v}>{fmtDate(row.fecha)}</div>


        </div>
      </div>

      {hasLogistics && (
        <div style={styles.card}>
          <div style={styles.sectionTitle}>Contacto y ubicación</div>
          <div style={styles.kv}>
            <div style={styles.k}>Dueño</div>
            <div style={styles.v}>{row.dueno_nombre ?? "—"}</div>

            <div style={styles.k}>Teléfono</div>
            <div style={styles.v}>
              {row.telefono ?? "—"}
              {waUrl && (
                <a href={waUrl} target="_blank" rel="noreferrer" style={styles.link}>
                  WhatsApp
                </a>
              )}
            </div>

            <div style={styles.k}>Dirección</div>
            <div style={styles.v}>{row.direccion ?? "—"}</div>

            <div style={styles.k}>Pluscode</div>
            <div style={styles.v}>
              {row.pluscode ?? "—"}
              {maps && (
                <a href={maps} target="_blank" rel="noreferrer" style={styles.link}>
                  Abrir Maps
                </a>
              )}
            </div>
          </div>

          {fotoCasa && (
            <div style={{ marginTop: 12 }}>
              <div style={styles.smallTitle}>Foto vivienda</div>
              <img src={fotoCasa} alt="Vivienda" style={styles.houseImg} referrerPolicy="no-referrer" />
            </div>
          )}

          {row.notas_operativas && (
            <div style={{ marginTop: 12 }}>
              <div style={styles.smallTitle}>Notas operativas</div>
              <div style={styles.readonlyBox}>{row.notas_operativas}</div>
            </div>
          )}
        </div>
      )}

      <div style={styles.card}>
        <div style={styles.sectionTitle}>Descripción</div>
        <div style={styles.readonlyBox}>{(row.descripcion ?? "").trim() || "—"}</div>
      </div>
    </div>
  );
}