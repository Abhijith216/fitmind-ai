import { createBrowserClient } from '@supabase/ssr';
import { supabaseConfig } from '@/lib/config';

let client: ReturnType<typeof createBrowserClient> | null = null;
export function createClient() {
  const config = supabaseConfig();
  if (!config) return null;
  client ??= createBrowserClient(config.url, config.key, {
    global: {
      fetch: (input, init) =>
        fetch(input, { ...init, signal: init?.signal ?? AbortSignal.timeout(15000) }),
    },
  });
  return client;
}
