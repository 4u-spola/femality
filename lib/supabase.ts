'use client';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let clientInstance: SupabaseClient | null = null;

function getPublicSupabaseKey(): string | undefined {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    undefined
  );
}

export function isSupabaseConfiguredClient(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = getPublicSupabaseKey();

  return Boolean(
    url &&
      key &&
      !url.includes('YOUR_PROJECT_ID') &&
      !key.includes('YOUR_KEY')
  );
}

export function getSupabaseBrowserClient(deviceId?: string): SupabaseClient | null {
  if (!isSupabaseConfiguredClient()) {
    return null;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const publicKey = getPublicSupabaseKey()!;

  if (deviceId) {
    return createClient(url, publicKey, {
      global: {
        headers: {
          'x-femality-device-id': deviceId,
        },
      },
    });
  }

  if (!clientInstance) {
    clientInstance = createClient(url, publicKey);
  }
  return clientInstance;
}
