import { supabase } from "../../../../../lib/supabaseClient";
import type { StayDetailRow } from "../types/stay";

function extractStayId(agendaId?: string) {
  if (!agendaId) return "";
  const cleaned = agendaId.trim();
  return cleaned.includes(":") ? cleaned.split(":")[1] : cleaned;
}

export async function findStayDetail(agendaId: string): Promise<StayDetailRow> {
  const stayId = extractStayId(decodeURIComponent(agendaId));

  if (!stayId) {
    throw new Error("ID de hospedaje inválido.");
  }

  const views = ["v_actividades_hoy", "v_actividades_manana", "v_actividades_proximos"];

  for (const view of views) {
    const { data, error } = await supabase
      .from(view)
      .select("*")
      .eq("stay_id", stayId)
      .maybeSingle();

    if (error) {
      throw new Error(`${error.code ?? ""} ${error.message}`.trim());
    }

    if (data) {
      return data as StayDetailRow;
    }
  }

  throw new Error("No se encontró esta actividad.");
}