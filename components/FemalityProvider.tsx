'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  createInitialFemalityState,
  type FemalityState,
  type MedicalVisit,
  type ShareKey,
  type ShareRecipient,
  type StageId,
} from '@/lib/femality-types';
import {
  fetchRemoteState,
  loadLocalState,
  pushRemoteState,
  saveLocalState,
} from '@/lib/femality-store';

interface FemalityContextValue {
  state: FemalityState;
  hydrated: boolean;
  isSaving: boolean;
  setStage: (stage: StageId, confirm?: boolean) => void;
  toggleMood: (dateKey: string, mode: StageId, mood: string) => void;
  toggleSymptom: (dateKey: string, mode: StageId, symptom: string) => void;
  setUsesContraceptives: (enabled: boolean) => void;
  updateContraceptiveInfo: (info: {
    contraceptiveType: string;
    contraceptiveBrand: string;
    contraceptiveSchedule: string;
    contraceptiveNextDate: string;
    contraceptiveNotes: string;
  }) => void;
  setContraceptiveReminder: (enabled: boolean) => void;
  saveNote: (dateKey: string, text: string) => void;
  togglePeriodDay: (dateKey: string) => void;
  addMedicalVisit: (visit: Omit<MedicalVisit, 'id'>) => void;
  toggleSharePermission: (recipient: ShareRecipient, key: ShareKey) => void;
  enablePartnerSample: () => void;
}

const FemalityContext = createContext<FemalityContextValue | null>(null);

export function FemalityProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<FemalityState>(() =>
    createInitialFemalityState('local-device')
  );
  const [hydrated, setHydrated] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;
    const local = loadLocalState();

    queueMicrotask(() => {
      if (!active) return;
      setState(local);
      setHydrated(true);
    });

    fetchRemoteState(local.deviceId).then((remote) => {
      if (!active || !remote) return;
      setState((prev) => {
        const merged: FemalityState = {
          ...prev,
          ...remote,
          shareSettings: {
            Pareja: {
              ...prev.shareSettings.Pareja,
              ...(remote.shareSettings?.Pareja ?? {}),
            },
            'Mamá o Papá': {
              ...prev.shareSettings['Mamá o Papá'],
              ...(remote.shareSettings?.['Mamá o Papá'] ?? {}),
            },
            Amiga: {
              ...prev.shareSettings.Amiga,
              ...(remote.shareSettings?.Amiga ?? {}),
            },
          },
          dailyLogs: {
            ...prev.dailyLogs,
            ...(remote.dailyLogs ?? {}),
          },
          notes: {
            ...prev.notes,
            ...(remote.notes ?? {}),
          },
        };
        saveLocalState(merged);
        return merged;
      });
    });

    return () => {
      active = false;
    };
  }, []);

  const commitState = useCallback((updater: (prev: FemalityState) => FemalityState) => {
    setState((prev) => {
      const next: FemalityState = {
        ...updater(prev),
        updatedAt: new Date().toISOString(),
      };
      saveLocalState(next);

      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
      }
      setIsSaving(true);
      syncTimerRef.current = setTimeout(() => {
        pushRemoteState(next).finally(() => {
          setIsSaving(false);
        });
      }, 350);

      return next;
    });
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleOnline = () => {
      pushRemoteState(state).catch(() => undefined);
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [state]);

  const setStage = useCallback(
    (stage: StageId, confirm = false) => {
      commitState((prev) => ({
        ...prev,
        stage,
        stageConfirmed: confirm ? true : prev.stageConfirmed,
      }));
    },
    [commitState]
  );

  const toggleMood = useCallback(
    (dateKey: string, mode: StageId, mood: string) => {
      const key = `${dateKey}__${mode}`;
      commitState((prev) => {
        const current = prev.dailyLogs[key] ?? { moods: [], symptoms: [] };
        const exists = current.moods.includes(mood);
        const moods = exists
          ? current.moods.filter((m) => m !== mood)
          : [...current.moods, mood];
        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [key]: { ...current, moods },
          },
        };
      });
    },
    [commitState]
  );

  const toggleSymptom = useCallback(
    (dateKey: string, mode: StageId, symptom: string) => {
      const key = `${dateKey}__${mode}`;
      commitState((prev) => {
        const current = prev.dailyLogs[key] ?? { moods: [], symptoms: [] };
        const exists = current.symptoms.includes(symptom);
        const symptoms = exists
          ? current.symptoms.filter((s) => s !== symptom)
          : [...current.symptoms, symptom];
        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [key]: { ...current, symptoms },
          },
        };
      });
    },
    [commitState]
  );

  const setUsesContraceptives = useCallback(
    (enabled: boolean) => {
      commitState((prev) => ({
        ...prev,
        usesContraceptives: enabled,
        contraceptiveReminder: enabled ? prev.contraceptiveReminder : false,
      }));
    },
    [commitState]
  );

  const updateContraceptiveInfo = useCallback(
    (info: {
      contraceptiveType: string;
      contraceptiveBrand: string;
      contraceptiveSchedule: string;
      contraceptiveNextDate: string;
      contraceptiveNotes: string;
    }) => {
      commitState((prev) => ({
        ...prev,
        usesContraceptives: true,
        ...info,
      }));
    },
    [commitState]
  );

  const setContraceptiveReminder = useCallback(
    (enabled: boolean) => {
      commitState((prev) => ({
        ...prev,
        contraceptiveReminder: enabled,
      }));
    },
    [commitState]
  );

  const saveNote = useCallback(
    (dateKey: string, text: string) => {
      commitState((prev) => {
        const nextNotes = { ...prev.notes };
        if (text.trim().length === 0) {
          delete nextNotes[dateKey];
        } else {
          nextNotes[dateKey] = text;
        }
        return {
          ...prev,
          notes: nextNotes,
        };
      });
    },
    [commitState]
  );

  const togglePeriodDay = useCallback(
    (dateKey: string) => {
      commitState((prev) => {
        const exists = prev.periodDays.includes(dateKey);
        const periodDays = exists
          ? prev.periodDays.filter((d) => d !== dateKey)
          : [...prev.periodDays, dateKey].sort();
        return {
          ...prev,
          periodDays,
        };
      });
    },
    [commitState]
  );

  const addMedicalVisit = useCallback(
    (visit: Omit<MedicalVisit, 'id'>) => {
      commitState((prev) => ({
        ...prev,
        medicalVisits: [
          ...prev.medicalVisits,
          {
            ...visit,
            id: `visit_${Date.now()}`,
          },
        ].sort((a, b) => a.date.localeCompare(b.date)),
      }));
    },
    [commitState]
  );

  const toggleSharePermission = useCallback(
    (recipient: ShareRecipient, key: ShareKey) => {
      commitState((prev) => ({
        ...prev,
        shareSettings: {
          ...prev.shareSettings,
          [recipient]: {
            ...prev.shareSettings[recipient],
            [key]: !prev.shareSettings[recipient][key],
          },
        },
      }));
    },
    [commitState]
  );

  const enablePartnerSample = useCallback(() => {
    commitState((prev) => ({
      ...prev,
      shareSettings: {
        ...prev.shareSettings,
        Pareja: {
          fechas: true,
          toallas: true,
          anticonceptivos: true,
          tratamientos: true,
          visitas: false,
        },
      },
    }));
  }, [commitState]);

  return (
    <FemalityContext.Provider
      value={{
        state,
        hydrated,
        isSaving,
        setStage,
        toggleMood,
        toggleSymptom,
        setUsesContraceptives,
        updateContraceptiveInfo,
        setContraceptiveReminder,
        saveNote,
        togglePeriodDay,
        addMedicalVisit,
        toggleSharePermission,
        enablePartnerSample,
      }}
    >
      {children}
    </FemalityContext.Provider>
  );
}

export function useFemality() {
  const ctx = useContext(FemalityContext);
  if (!ctx) {
    throw new Error('useFemality must be used inside FemalityProvider');
  }
  return ctx;
}
