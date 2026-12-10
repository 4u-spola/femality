'use client';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let clientInstance: SupabaseClient | null = null;

export function isSupabaseConfiguredClient(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('YOUR_PROJECT_ID')
  );
}

export function getSupabaseBrowserClient(deviceId?: string): SupabaseClient | null {
  if (!isSupabaseConfiguredClient()) {
    return null;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

  if (deviceId) {
    return createClient(url, anonKey, {
      global: {
        headers: {
          'x-femality-device-id': deviceId,
        },
      },
    });
  }

  if (!clientInstance) {
    clientInstance = createClient(url, anonKey);
  }
  return clientInstance;
}
