// Same file in all 25 repos. Per-repo difference = env only.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const BRAND_SLUG = process.env.BRAND_SLUG ?? "";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "";

// When false, the storefront falls back to static lib/data.ts + localStorage.
export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY && BRAND_SLUG);
