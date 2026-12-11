'use client';

import { getSupabaseBrowserClient, isSupabaseConfiguredClient } from './supabase';
import {
  createInitialFemalityState,
  type FemalityState,
} from './femality-types';

const STORAGE_KEY = 'femality_app_state_v1';
const DEVICE_ID_KEY = 'femality_device_id';

export function getOrCreateDeviceId(): string {
  if (typeof window === 'undefined') return 'local-device';
  try {
    let existing = window.localStorage.getItem(DEVICE_ID_KEY);
    if (!existing) {
      existing =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `fem_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      window.localStorage.setItem(DEVICE_ID_KEY, existing);
    }
    return existing;
  } catch {
    return 'local-device';
  }
}

export function loadLocalState(): FemalityState {
  const deviceId = getOrCreateDeviceId();
  if (typeof window === 'undefined') {
    return createInitialFemalityState(deviceId);
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialFemalityState(deviceId);
      // Respect legacy femality_stage if set
      const legacyStage = window.localStorage.getItem('femality_stage');
      if (legacyStage) {
        initial.stage = legacyStage as FemalityState['stage'];
      }
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<FemalityState>;
    const defaults = createInitialFemalityState(deviceId);
    return {
      ...defaults,
      ...parsed,
      deviceId,
      shareSettings: {
        Pareja: {
          ...defaults.shareSettings.Pareja,
          ...(parsed.shareSettings?.Pareja ?? {}),
        },
        'Mamá o Papá': {
          ...defaults.shareSettings['Mamá o Papá'],
          ...(parsed.shareSettings?.['Mamá o Papá'] ?? {}),
        },
        Amiga: {
          ...defaults.shareSettings.Amiga,
          ...(parsed.shareSettings?.Amiga ?? {}),
        },
      },
      dailyLogs: {
        ...defaults.dailyLogs,
        ...(parsed.dailyLogs ?? {}),
      },
      notes: {
        ...defaults.notes,
        ...(parsed.notes ?? {}),
      },
    };
  } catch {
    return createInitialFemalityState(deviceId);
  }
}

export function saveLocalState(state: FemalityState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    window.localStorage.setItem('femality_stage', state.stage);
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export async function fetchRemoteState(deviceId: string): Promise<Partial<FemalityState> | null> {
  if (typeof window === 'undefined' || !navigator.onLine) return null;

  // Try direct browser Supabase client first if public env vars are configured
  if (isSupabaseConfiguredClient()) {
    const supabase = getSupabaseBrowserClient(deviceId);
    if (supabase) {
      try {
        const { data: profile } = await supabase
          .from('femality_profiles')
          .select('*')
          .eq('device_id', deviceId)
          .maybeSingle();
        if (profile) {
          // Delegate full hydration to API route or reconstruct
          const res = await fetch(`/api/femality/sync?deviceId=${encodeURIComponent(deviceId)}`);
          if (res.ok) {
            const payload = (await res.json()) as { data?: Partial<FemalityState> | null };
            return payload.data ?? null;
          }
        }
      } catch {
        // Fallback silently to API route
      }
    }
  }

  try {
    const res = await fetch(`/api/femality/sync?deviceId=${encodeURIComponent(deviceId)}`);
    if (!res.ok) return null;
    const payload = (await res.json()) as { data?: Partial<FemalityState> | null };
    return payload.data ?? null;
  } catch {
    return null;
  }
}

export async function pushRemoteState(state: FemalityState): Promise<boolean> {
  if (typeof window === 'undefined' || !navigator.onLine) return false;
  try {
    const res = await fetch('/api/femality/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ state }),
    });
    if (!res.ok) return false;
    const payload = (await res.json()) as { synced?: boolean };
    return Boolean(payload.synced);
  } catch {
    return false;
  }
}
