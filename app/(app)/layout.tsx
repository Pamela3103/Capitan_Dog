"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const items = [
    { href: "/agenda", label: "Agenda", icon: "/icons/agenda.png" },
    { href: "/perros", label: "Perros", icon: "/icons/perro.png" },
  ];

  return (
    <div style={styles.shell}>
      <aside style={styles.sidebar}>
        <div style={styles.brand}>
          <Image src="/brand/logo.png" alt="logo" width={36} height={36} />
          <div>
            <div style={styles.brandTitle}>Capitán DOG</div>
            <div style={styles.brandSub}>App interna</div>
          </div>
        </div>

        <nav style={styles.nav}>
          {items.map((it) => {
            const active = pathname === it.href || pathname.startsWith(it.href + "/");
            return (
              <Link
                key={it.href}
                href={it.href}
                style={{ ...styles.navItem, ...(active ? styles.active : {}) }}
              >
                <Image src={it.icon} alt="" width={18} height={18} />
                <span>{it.label}</span>
              </Link>
            );
          })}
        </nav>

        <div style={styles.bottom}>
          <Link href="/login" style={styles.logout}>
            Cerrar sesión
          </Link>
        </div>
      </aside>

      <main style={styles.main}>{children}</main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  shell: {
    display: "grid",
    gridTemplateColumns: "240px 1fr",
    minHeight: "100vh",
  },

  sidebar: {
    background: "#ffffff",
    borderRight: "1px solid #ece6df",
    padding: 18,
    display: "flex",
    flexDirection: "column",
    gap: 24,
  },

  brand: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },

  brandTitle: {
    fontWeight: 600,
    fontSize: 14,
  },

  brandSub: {
    fontSize: 12,
    color: "#6b6b6b",
  },

  nav: {
    display: "grid",
    gap: 6,
  },

  navItem: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "10px 12px",
    borderRadius: 10,
    textDecoration: "none",
    color: "#111",
    fontWeight: 500,
    border: "1px solid transparent",
  },

  active: {
    background: "#f36a10",
    color: "white",
  },

  bottom: {
    marginTop: "auto",
    paddingTop: 16,
    borderTop: "1px solid #ece6df",
  },

  logout: {
    textDecoration: "none",
    fontSize: 13,
    color: "#5a3a24",
    fontWeight: 500,
  },

  main: {
    padding: 24,
    background: "#fff7f0",
  },
};