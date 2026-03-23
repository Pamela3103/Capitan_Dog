import { supabase } from "../../../../../lib/supabaseClient";
import type { ServiceDetailRow } from "../types/service";

export async function findServiceDetail(agendaId: string): Promise<ServiceDetailRow> {
  const id = decodeURIComponent(agendaId).trim();
  if (!id) {
    throw new Error("ID de servicio inválido.");
  }

  const views = ["v_services_hoy", "v_services_manana", "v_services_proximos"];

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
      return data as ServiceDetailRow;
    }
  }

  throw new Error("No se encontró este servicio.");
}