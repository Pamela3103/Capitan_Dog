"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import StayDetail from "./components/StayDetail";
import ServiceDetail from "./components/ServiceDetail";
import HealthDetail from "./components/HealthDetail";

import { findStayDetail } from "./lib/findStayDetail";
import { findServiceDetail } from "./lib/findServiceDetail";
import { findHealthDetail } from "./lib/findHealthDetail";

import type { StayDetailRow } from "./types/stay";
import type { ServiceDetailRow } from "./types/service";
import type { HealthDetailRow } from "./types/health";

type DetailData =
  | { kind: "stay"; row: StayDetailRow }
  | { kind: "services"; row: ServiceDetailRow }
  | { kind: "health"; row: HealthDetailRow };

export default function AgendaDetailPage() {
  const router = useRouter();
  const params = useParams<{ tipo: string; agenda_id: string }>();

  const tipo = String(params?.tipo ?? "").toLowerCase();
  const agendaId = String(params?.agenda_id ?? "");

  const [data, setData] = useState<DetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setErr(null);
      setData(null);

      try {
        if (tipo === "stay") {
          const row = await findStayDetail(agendaId);
          if (!cancelled) setData({ kind: "stay", row });
        } else if (tipo === "service") {
          const row = await findServiceDetail(agendaId);
          if (!cancelled) setData({ kind: "services", row });
        } else if (tipo === "health") {
          const row = await findHealthDetail(agendaId);
          if (!cancelled) setData({ kind: "health", row });
        } else {
          throw new Error("Tipo de detalle no soportado.");
        }
      } catch (e: unknown) {
        const message = e instanceof Error ? e.message : "Ocurrió un error.";
        if (!cancelled) setErr(message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [tipo, agendaId]);

  return (
    <div style={{ padding: 20, maxWidth: 920, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <button
          onClick={() => router.back()}
          style={{
            border: "1px solid #e6ded6",
            background: "white",
            borderRadius: 12,
            padding: "8px 12px",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          ← Volver
        </button>

        <div style={{ fontWeight: 700, color: "#222" }}>Detalle de agenda</div>
        <div />
      </div>

      {loading && <div style={{ padding: 12, color: "#444" }}>Cargando…</div>}
      {err && (
        <div style={{ padding: 12, border: "1px solid #ffb4b4", background: "#fff1f1", borderRadius: 12 }}>
          <b>Error:</b> {err}
        </div>
      )}

      {!loading && !err && data?.kind === "stay" && <StayDetail row={data.row} />}
      {!loading && !err && data?.kind === "services" && <ServiceDetail row={data.row} />}
      {!loading && !err && data?.kind === "health" && <HealthDetail row={data.row} />}
    </div>
  );
}