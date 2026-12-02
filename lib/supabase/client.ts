import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./env";

// Browser client: anon key only, RLS does the scoping.
export const createClient = () => createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
