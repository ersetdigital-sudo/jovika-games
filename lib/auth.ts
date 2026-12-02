import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import { BRAND_SLUG, supabaseConfigured } from "./supabase/env";

export type AdminContext = { userId: string; email: string; brandId: string; role: "admin" | "super" };

// Signed-in user who is an admin of THIS brand (brand_admins row). RLS enforces the same on every query.
export async function getAdmin(): Promise<AdminContext | null> {
  if (!supabaseConfigured) return null;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data: brand } = await supabase.from("brands").select("id").eq("slug", BRAND_SLUG).maybeSingle();
  if (!brand) return null;
  const { data: row } = await supabase
    .from("brand_admins")
    .select("role")
    .eq("user_id", auth.user.id)
    .eq("brand_id", brand.id)
    .maybeSingle();
  // A super admin may not have a per-brand row; is_super_admin() is the RLS-side check.
  const { data: isSuper } = await supabase.rpc("is_super_admin");
  if (!row && !isSuper) return null;
  return { userId: auth.user.id, email: auth.user.email ?? "", brandId: brand.id, role: isSuper ? "super" : (row!.role as "admin" | "super") };
}

export async function requireAdmin(): Promise<AdminContext> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export async function signIn(email: string, password: string): Promise<string | null> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return "Email atau password salah.";
  // The protected layout runs getAdmin() on the next request, once the auth
  // cookie from this response is available.
  return null;
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
}
