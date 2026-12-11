import { createClient, type SupabaseClient } from '@supabase/supabase-js';

function getPublicSupabaseKey(): string | undefined {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    undefined
  );
}

export function isSupabaseConfiguredServer(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = getPublicSupabaseKey();

  return Boolean(
    url &&
      key &&
      !url.includes('YOUR_PROJECT_ID') &&
      !key.includes('YOUR_KEY') &&
      !key.includes('MY_SUPABASE_')
  );
}

export function getSupabaseServerClient(deviceId?: string): SupabaseClient | null {
  if (!isSupabaseConfiguredServer()) {
    return null;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = getPublicSupabaseKey()!;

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
