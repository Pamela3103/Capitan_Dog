import { serve } from "https://deno.land/std@0.192.0/http/server.ts";

type ServiceRow = {
  sheet_row_id: string;
  id_perro: string;
  servicio: string;
  fecha: string;        // "YYYY-MM-DD"
  precio?: number | null;
  descripcion?: string | null;
};

type ReqBody = {
  source?: string;
  rows?: ServiceRow[];
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function requireCronKey(req: Request) {
  const provided = req.headers.get("x-cron-key") ?? "";
  const expected = Deno.env.get("CRON_KEY") ?? "";
  return expected.length > 0 && provided === expected;
}

serve(async (req) => {
  if (!requireCronKey(req)) {
    return json({ code: 401, message: "Missing authorization header" }, 401);
  }

  const supabaseUrl = Deno.env.get("SUP_URL");
  const serviceRoleKey = Deno.env.get("SUP_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    return json({ ok: false, error: "Missing env vars" }, 500);
  }

  const body: ReqBody = await req.json().catch(() => ({}));
  const rows = Array.isArray(body.rows) ? body.rows : [];

  if (rows.length === 0) return json({ ok: true, message: "No rows provided" });

  // 1) Upsert a services_sheet
  const upsertRes = await fetch(`${supabaseUrl}/rest/v1/services_sheet`, {
    method: "POST",
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates",
    },
    body: JSON.stringify(rows.map((r) => ({
      sheet_row_id: r.sheet_row_id,
      id_perro: r.id_perro,
      servicio: r.servicio,
      fecha: r.fecha,
      precio: r.precio ?? null,
      descripcion: r.descripcion ?? null,
    }))),
  });

  const upsertBody = await upsertRes.text();

  // 2) Ejecutar RPC -> services
  const rpcRes = await fetch(`${supabaseUrl}/rest/v1/rpc/sync_services_from_sheet`, {
    method: "POST",
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      "Content-Type": "application/json",
    },
    body: "{}",
  });

  const rpcText = await rpcRes.text();
  let rpcParsed: unknown = rpcText;
  try { rpcParsed = JSON.parse(rpcText); } catch {}

  return json({
    ok: true,
    sheet_upsert_status: upsertRes.status,
    sheet_upsert_body: upsertBody,
    rpc_status: rpcRes.status,
    rpc_body: rpcParsed,
  });
});
