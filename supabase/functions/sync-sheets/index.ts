import { serve } from "https://deno.land/std@0.192.0/http/server.ts";

serve(async (req) => {
  try {
    // 1) Auth por cron key
    const cronKey = Deno.env.get("CRON_KEY");
    const got = req.headers.get("x-cron-key");
    if (!cronKey || got !== cronKey) {
      return new Response(JSON.stringify({ ok: false, error: "Unauthorized" }), { status: 401 });
    }

    // 2) Env Supabase
    const supabaseUrl = Deno.env.get("SUP_URL");
    const serviceRoleKey = Deno.env.get("SUP_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) {
      return new Response(JSON.stringify({ ok: false, error: "Missing env vars" }), { status: 500 });
    }

    // 3) Body
    const body = await req.json().catch(() => ({}));
    const rows = Array.isArray(body.rows) ? body.rows : [];

    // rows: [{sheet_row_id, id_perro, fecha_ingreso, fecha_salida, monto, estado}]
    if (rows.length === 0) {
      return new Response(JSON.stringify({ ok: true, message: "No rows provided" }), {
        headers: { "Content-Type": "application/json" },
      });
    }

    // 4) Upsert stays_sheet
    const upsertRes = await fetch(
      `${supabaseUrl}/rest/v1/stays_sheet?on_conflict=sheet_row_id`,
      {
        method: "POST",
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates,return=representation",
        },
        body: JSON.stringify(rows),
      }
    );

    const upsertText = await upsertRes.text();
    if (!upsertRes.ok) {
      return new Response(JSON.stringify({ ok: false, step: "upsert_stays_sheet", status: upsertRes.status, body: upsertText }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    // 5) RPC que mueve stays_sheet -> stays
    const rpcRes = await fetch(`${supabaseUrl}/rest/v1/rpc/sync_stays_from_sheet`, {
      method: "POST",
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        "Content-Type": "application/json",
      },
    });

    const rpcBody = await rpcRes.text();
    return new Response(
      JSON.stringify({
        ok: true,
        upsert_status: upsertRes.status,
        rpc_status: rpcRes.status,
        rpc_body: rpcBody,
      }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String(e) }), { status: 500 });
  }
});
