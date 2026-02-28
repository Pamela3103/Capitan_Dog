"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabaseClient";


export default function LoginPage() {
  const router = useRouter();
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Si ya está logueado, no mostrar login
  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) router.push("/perros");
    })();
  }, [router]);

  async function signInWithGoogle() {
    setLoading(true);
    setMsg(null);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setMsg(error.message);
      setLoading(false);
    }
  }

  return (
    <main style={styles.page}>
      <div style={styles.shell}>
        {/* Marca */}
        <div style={styles.brandRow}>
          <div style={styles.logoWrap}>
            <Image
              src="/brand/logo.png"
              alt="Capitán DOG"
              width={56}
              height={56}
              priority
              style={{ borderRadius: 14 }}
            />
          </div>
          <div>
            <div style={styles.brandName}>CAPITÁN DOG</div>
            <div style={styles.brandTag}>Panel interno</div>
          </div>
        </div>

        {/* Card */}
        <section style={styles.card}>
          <h1 style={styles.h1}>Iniciar sesión</h1>
          <p style={styles.p}>
            Accede con tu cuenta Google autorizada para ver <b>Agenda</b> y <b>Perros</b>.
          </p>

          <button
            onClick={signInWithGoogle}
            disabled={loading}
            style={{ ...styles.googleBtn, ...(loading ? styles.googleBtnDisabled : {}) }}
          >
            <span style={styles.googleIcon} aria-hidden>
              {/* Google "G" simple (SVG inline) */}
              <svg width="18" height="18" viewBox="0 0 48 48">
                <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303C33.667 32.659 29.167 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.047 6.053 29.273 4 24 4 12.954 4 4 12.954 4 24s8.954 20 20 20 20-8.954 20-20c0-1.341-.138-2.651-.389-3.917z"/>
                <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 16.108 19.0 13 24 13c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.047 6.053 29.273 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"/>
                <path fill="#4CAF50" d="M24 44c5.06 0 9.738-1.94 13.25-5.092l-6.116-5.176C29.167 36 26.701 37 24 37c-5.146 0-9.63-3.317-11.297-7.946l-6.522 5.024C9.5 40.556 16.2 44 24 44z"/>
                <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.198-2.348 4.11-4.409 5.268l.003-.002 6.116 5.176C36.574 39.5 44 34 44 24c0-1.341-.138-2.651-.389-3.917z"/>
              </svg>
            </span>
            <span>{loading ? "Abriendo Google..." : "Continuar con Google"}</span>
          </button>

          {msg && <div style={styles.errorBox}>{msg}</div>}

          <div style={styles.footerNote}>
            <span style={styles.dot} /> Uso interno — Capitán DOG
          </div>
        </section>
      </div>
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
  minHeight: "100vh",
  display: "grid",
  placeItems: "center",
  padding: 18,
  background: "var(--cd-bg)",
},

  shell: { width: "100%", maxWidth: 460 },
  brandRow: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginBottom: 14,
    paddingLeft: 2,
  },
  logoWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    background: "var(--cd-surface)",
    border: "1px solid var(--cd-border)",
    boxShadow: "0 6px 18px rgba(0,0,0,0.06)",
    display: "grid",
    placeItems: "center",
    overflow: "hidden",
  },
  brandName: { 
  fontWeight: 600, 
  letterSpacing: 0.4, 
  fontSize: 15, 
  color: "var(--cd-black)" 
},
  brandTag: { fontSize: 13, color: "var(--cd-muted)" },

  card: {
    background: "var(--cd-surface)",
    border: "1px solid var(--cd-border)",
    borderRadius: 18,
    padding: 18,
    boxShadow: "var(--cd-shadow)",
  },
  h1: { 
  margin: 0, 
  fontSize: 19, 
  fontWeight: 600, 
  letterSpacing: -0.2,
  color: "var(--cd-black)" 
},
  p: { 
  marginTop: 8, 
  marginBottom: 16, 
  color: "#5e5e5e", 
  fontSize: 14,
  lineHeight: 1.5 
},

googleBtn: {
  width: "100%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 10,
  padding: "11px 14px",
  borderRadius: 12,
  border: "1px solid var(--cd-border)",
  background: "#ffffff",
  cursor: "pointer",
  fontWeight: 500,
  fontSize: 14,
  color: "var(--cd-black)",
  transition: "all 0.15s ease",
},
  googleBtnDisabled: {
    opacity: 0.7,
    cursor: "not-allowed",
  },
  googleIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    display: "grid",
    placeItems: "center",
    border: "1px solid var(--cd-border)",
    background: "#fff",
  },

  errorBox: {
    marginTop: 12,
    padding: 10,
    borderRadius: 12,
    border: "1px solid #ffb4b4",
    background: "#fff1f1",
    color: "#7a0b0b",
    fontWeight: 700,
    fontSize: 13,
  },

  footerNote: {
    marginTop: 14,
    display: "flex",
    alignItems: "center",
    gap: 8,
    color: "var(--cd-muted)",
    fontSize: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    background: "var(--cd-orange)",
    display: "inline-block",
  },
};

