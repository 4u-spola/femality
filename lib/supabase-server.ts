import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export function isSupabaseConfiguredServer(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  return Boolean(
    url &&
      key &&
      !url.includes('YOUR_PROJECT_ID') &&
      !key.includes('MY_SUPABASE_')
  );
}

export function getSupabaseServerClient(deviceId?: string): SupabaseClient | null {
  if (!isSupabaseConfiguredServer()) {
    return null;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: deviceId
      ? {
          headers: {
            'x-femality-device-id': deviceId,
          },
        }
      : undefined,
  });
}
