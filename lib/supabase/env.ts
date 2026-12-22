export interface SupabaseEnv {
  url: string
  anonKey: string
}

/**
 * Reads and validates the public Supabase environment variables from `.env.local`.
 * Never hardcode keys or reference service-role secrets here.
 */
export function getSupabaseEnv(): SupabaseEnv {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL environment variable. Add it to .env.local."
    )
  }

  if (!anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_ANON_KEY environment variable. Add it to .env.local."
    )
  }

  return { url, anonKey }
}
