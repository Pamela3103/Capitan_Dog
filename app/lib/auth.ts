import { supabase } from "./supabaseClient";

export type AppRole = "admin" | "operador" | "movilidad";

export type CurrentUserProfile = {
  id: string;
  email: string | null;
  role: AppRole;
};

export type AuthState =
  | { status: "SIGNED_OUT" }
  | { status: "SIGNED_IN_NO_PROFILE"; userId: string; email: string | null }
  | { status: "SIGNED_IN_WITH_PROFILE"; profile: CurrentUserProfile };

export async function getAuthState(): Promise<AuthState> {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { status: "SIGNED_OUT" };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, email, role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile) {
    return {
      status: "SIGNED_IN_NO_PROFILE",
      userId: user.id,
      email: user.email ?? null,
    };
  }

  return {
    status: "SIGNED_IN_WITH_PROFILE",
    profile: {
      id: profile.id,
      email: profile.email,
      role: profile.role as AppRole,
    },
  };
}