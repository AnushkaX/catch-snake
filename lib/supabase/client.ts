import { createBrowserClient } from "@supabase/ssr";

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://placeholder.supabase.co";
const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "placeholder-anon-key";

export function createClient() {
  const client = createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      // When a refresh token is invalid, sign out automatically instead of
      // repeatedly throwing "Invalid Refresh Token" errors in the console.
      onAuthError(error) {
        if (
          typeof error?.message === "string" &&
          error.message.toLowerCase().includes("refresh token")
        ) {
          client.auth.signOut();
        }
      },
    },
  });
  return client;
}
