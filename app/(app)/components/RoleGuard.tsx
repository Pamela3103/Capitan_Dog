"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "../context/AuthContext";
import type { AppRole } from "../../lib/auth";

type Props = {
  allowedRoles: AppRole[];
  children: ReactNode;
};

export default function RoleGuard({ allowedRoles, children }: Props) {
  const router = useRouter();
  const { authState, profile, loading } = useAuth();

  useEffect(() => {
    if (loading || !authState) return;

    if (authState.status === "SIGNED_OUT") {
      router.replace("/login");
      return;
    }

    if (authState.status === "SIGNED_IN_NO_PROFILE") {
      return;
    }

    if (!allowedRoles.includes(authState.profile.role)) {
      router.replace("/sin-acceso");
    }
  }, [loading, authState, allowedRoles, router]);

  if (loading || !authState) {
    return <div style={{ padding: 20 }}>Cargando…</div>;
  }

  if (authState.status === "SIGNED_OUT") {
    return <div style={{ padding: 20 }}>Redirigiendo a login…</div>;
  }

  if (authState.status === "SIGNED_IN_NO_PROFILE") {
    return (
      <div style={{ padding: 24 }}>
        <h1 style={{ marginTop: 0 }}>Cuenta en proceso de activación</h1>
        <p>
        Tu sesión se inició correctamente, pero esta cuenta aún no está habilitada para usar la aplicación.
        </p>

        <p>
        Correo detectado: <b>{authState.email ?? "sin correo"}</b>
        </p>

        <p>
        Por favor espera a que un administrador active tu acceso. 
        Luego recarga esta página o vuelve a iniciar sesión.
        </p>
      </div>
    );
  }

  if (!profile || !allowedRoles.includes(profile.role)) {
    return <div style={{ padding: 20 }}>Redirigiendo…</div>;
  }

  return <>{children}</>;
}