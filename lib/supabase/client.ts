import { createBrowserClient } from "@supabase/ssr"
import { getSupabaseEnv } from "@/lib/supabase/env"

/**
 * Creates a Supabase client for Client Components (browser environment).
 * Session persistence is managed via cookies so server routes can read it.
 */
export function createClient() {
  const { url, anonKey } = getSupabaseEnv()
  return createBrowserClient(url, anonKey)
}
