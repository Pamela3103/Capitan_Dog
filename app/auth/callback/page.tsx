"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabaseClient";

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    (async () => {
      // Intercambia el code por sesión (necesario en OAuth)
      const { data, error } = await supabase.auth.getSession();
      if (error) {
        router.replace("/login");
        return;
      }
      if (data.session) router.replace("/perros");
      else router.replace("/login");
    })();
  }, [router]);

  return <div style={{ padding: 20 }}>Iniciando sesión…</div>;
}