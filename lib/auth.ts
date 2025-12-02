import { supabase } from "./supabaseClient";

export async function getSession() {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session;
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session) return null;
  return session.user;
}
