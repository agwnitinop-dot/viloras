import { createClient } from "@supabase/supabase-js";

// Public client — uses the anon key. Subject to Row Level Security.
// Use this for browser-side or public read operations.
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Admin client — uses the service role key. Bypasses RLS.
// Use this ONLY in server-side API routes (never expose to the browser).
export function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL is not configured");
  }
  if (!serviceKey) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is not configured. " +
      "Server-side API routes require the service role key to bypass RLS. " +
      "Add it to your .env.local file."
    );
  }

  return createClient(url, serviceKey);
}