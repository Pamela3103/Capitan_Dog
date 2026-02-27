import { serve } from "https://deno.land/std@0.192.0/http/server.ts";

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

serve(async (req) => {
  try {
    // 1) Auth por CRON_KEY
    const cronKey = Deno.env.get("CRON_KEY");
    const got = req.headers.get("x-cron-key");
    if (!cronKey || got !== cronKey) {
      return json({ ok: false, error: "Unauthorized" }, 401);
    }

    // 2) Env Supabase
    const supabaseUrl = Deno.env.get("SUP_URL");
    const serviceRoleKey = Deno.env.get("SUP_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) {
      return json({ ok: false, error: "Missing env vars" }, 500);
    }

    // 3) Body
    const body = await req.json().catch(() => ({}));
    const rows = Array.isArray(body?.rows) ? body.rows : [];

    if (rows.length === 0) {
      return json({ ok: true, inserted_sheet: 0, updated_sheet: 0, inserted: 0, updated: 0 });
    }

    // 4) Upsert a dogs_sheet via REST
    const upsertRes = await fetch(`${supabaseUrl}/rest/v1/dogs_sheet`, {
      method: "POST",
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=representation",
      },
      // onConflict requiere que id_perro sea UNIQUE/PK en dogs_sheet (lo es)
      body: JSON.stringify(rows),
    });

    const upsertText = await upsertRes.text();

    if (!upsertRes.ok) {
      return json(
        { ok: false, step: "upsert dogs_sheet", status: upsertRes.status, body: upsertText },
        500
      );
    }

    // 5) Llamar RPC para pasar dogs_sheet -> dogs
    const rpcRes = await fetch(`${supabaseUrl}/rest/v1/rpc/sync_dogs_from_sheet`, {
      method: "POST",
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        "Content-Type": "application/json",
      },
      body: "{}",
    });

    const rpcBody = await rpcRes.text();

    if (!rpcRes.ok) {
      return json(
        { ok: false, step: "rpc sync_dogs_from_sheet", status: rpcRes.status, body: rpcBody },
        500
      );
    }

    // rpcBody será algo como: [{"inserted":X,"updated":Y}]
    let parsed: unknown = null;

    try {
      parsed = JSON.parse(rpcBody);
    } catch (_e) {
      parsed = rpcBody; // si no es JSON, devolvemos el texto tal cual
    }


    return json({
      ok: true,
      sheet_upsert_status: upsertRes.status,
      rpc_status: rpcRes.status,
      rpc_body: parsed,
    });

  } catch (e) {
    return json({ ok: false, error: String(e) }, 500);
  }
});
