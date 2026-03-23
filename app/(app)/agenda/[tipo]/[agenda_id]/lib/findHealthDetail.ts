import { supabase } from "../../../../../lib/supabaseClient";
import type { HealthDetailRow } from "../types/health";

export async function findHealthDetail(agendaId: string): Promise<HealthDetailRow> {
  const id = decodeURIComponent(agendaId).trim();
  if (!id) {
    throw new Error("ID de salud inválido.");
  }

  const views = ["v_health_hoy", "v_health_manana", "v_health_proximos"];

  for (const view of views) {
    const { data, error } = await supabase
      .from(view)
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      throw new Error(`${error.code ?? ""} ${error.message}`.trim());
    }

    if (data) {
      return data as HealthDetailRow;
    }
  }

  throw new Error("No se encontró este registro de salud.");
}