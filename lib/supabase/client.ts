import { createBrowserClient } from "@supabase/ssr";

// Provide fallback strings so Next.js static/SSR prerendering doesn't throw
// when env vars are not yet available. Real API calls will fail gracefully
// (returning auth errors) until proper values are configured in .env.local.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://placeholder.supabase.co",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "placeholder-anon-key"
  );
}
