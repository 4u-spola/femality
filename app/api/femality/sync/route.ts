import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient, isSupabaseConfiguredServer } from '@/lib/supabase-server';
import type { FemalityState, ShareRecipient } from '@/lib/femality-types';

const RECIPIENTS: ShareRecipient[] = ['Pareja', 'Mamá o Papá', 'Amiga'];

function isMissingColumnError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { code?: string; message?: string };
  return (
    e.code === 'PGRST204' ||
    e.code === '42703' ||
    Boolean(e.message && /column .* does not exist|schema cache/i.test(e.message))
  );
}

function isMissingTableError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { code?: string; message?: string };
  return (
    e.code === '42P01' ||
    e.code === 'PGRST205' ||
    Boolean(e.message && /relation .* does not exist|could not find the table/i.test(e.message))
  );
}

export async function GET(req: NextRequest) {
  const deviceId = req.nextUrl.searchParams.get('deviceId')?.trim();
  if (!deviceId) {
    return NextResponse.json({ error: 'deviceId requerido' }, { status: 400 });
  }

  if (!isSupabaseConfiguredServer()) {
    return NextResponse.json({
      connected: false,
      provider: 'local',
      data: null,
    });
  }

  const supabase = getSupabaseServerClient(deviceId);
  if (!supabase) {
    return NextResponse.json({ connected: false, provider: 'local', data: null });
  }

  try {
    const [profileRes, logsRes, calRes, visitsRes, sharesRes] = await Promise.all([
      supabase
        .from('femality_profiles')
        .select('*')
        .eq('device_id', deviceId)
        .maybeSingle(),
      supabase
        .from('femality_daily_logs')
        .select('*')
        .eq('device_id', deviceId),
      supabase
        .from('femality_calendar_entries')
        .select('*')
        .eq('device_id', deviceId),
      supabase
        .from('femality_medical_visits')
        .select('*')
        .eq('device_id', deviceId)
        .order('visit_date', { ascending: true }),
      supabase
        .from('femality_share_settings')
        .select('*')
        .eq('device_id', deviceId),
    ]);

    if (profileRes.error && isMissingTableError(profileRes.error)) {
      return NextResponse.json({
        connected: true,
        provider: 'supabase',
        data: null,
        schemaPending: true,
      });
    }

    if (!profileRes.data) {
      return NextResponse.json({ connected: true, provider: 'supabase', data: null });
    }

    const dailyLogs: FemalityState['dailyLogs'] = {};
    for (const row of logsRes.data ?? []) {
      dailyLogs[`${row.log_date}__${row.stage_mode}`] = {
        moods: Array.isArray(row.moods) ? row.moods : [],
        symptoms: Array.isArray(row.symptoms) ? row.symptoms : [],
      };
    }

    const periodDays: string[] = [];
    const notes: Record<string, string> = {};
    for (const row of calRes.data ?? []) {
      if (row.is_period_day) periodDays.push(row.entry_date);
      if (row.note) notes[row.entry_date] = row.note;
    }

    const shareSettings: FemalityState['shareSettings'] = {
      Pareja: {
        fechas: false,
        toallas: false,
        anticonceptivos: false,
        tratamientos: false,
        visitas: false,
      },
      'Mamá o Papá': {
        fechas: false,
        toallas: false,
        anticonceptivos: false,
        tratamientos: false,
        visitas: false,
      },
      Amiga: {
        fechas: false,
        toallas: false,
        anticonceptivos: false,
        tratamientos: false,
        visitas: false,
      },
    };
    for (const row of sharesRes.data ?? []) {
      if (RECIPIENTS.includes(row.recipient)) {
        shareSettings[row.recipient as ShareRecipient] = {
          fechas: Boolean(row.share_fechas),
          toallas: Boolean(row.share_toallas),
          anticonceptivos: Boolean(row.share_anticonceptivos),
          tratamientos: Boolean(row.share_tratamientos),
          visitas: Boolean(row.share_visitas),
        };
      }
    }

    const state: Partial<FemalityState> = {
      deviceId,
      stage: profileRes.data.stage,
      usesContraceptives: Boolean(profileRes.data.uses_contraceptives),
      contraceptiveType: profileRes.data.contraceptive_type ?? 'Pastillas',
      contraceptiveBrand: profileRes.data.contraceptive_brand ?? '',
      contraceptiveSchedule: profileRes.data.contraceptive_schedule ?? '',
      contraceptiveNotes: profileRes.data.contraceptive_notes ?? '',
      contraceptiveReminder: Boolean(profileRes.data.contraceptive_reminder),
      contraceptiveNextDate: profileRes.data.contraceptive_next_date,
      padBrand: profileRes.data.pad_brand,
      padDetails: profileRes.data.pad_details,
      padWings: Boolean(profileRes.data.pad_wings),
      reliefTreatments: profileRes.data.relief_treatments ?? [],
      dailyLogs,
      periodDays,
      notes,
      medicalVisits: (visitsRes.data ?? []).map((v) => ({
        id: v.id,
        date: v.visit_date,
        displayDatetime: v.display_datetime,
        title: v.title,
        notes: v.notes ?? '',
      })),
      shareSettings,
      updatedAt: profileRes.data.updated_at,
    };

    return NextResponse.json({
      connected: true,
      provider: 'supabase',
      data: state,
    });
  } catch (err) {
    console.error('Supabase GET /api/femality/sync error:', err);
    return NextResponse.json({ error: 'No se pudo consultar Supabase' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { state?: FemalityState };
    const state = body.state;

    if (!state || !state.deviceId) {
      return NextResponse.json({ error: 'Estado inválido' }, { status: 400 });
    }

    if (!isSupabaseConfiguredServer()) {
      return NextResponse.json({
        connected: false,
        provider: 'local',
        synced: false,
      });
    }

    const supabase = getSupabaseServerClient(state.deviceId);
    if (!supabase) {
      return NextResponse.json({ connected: false, provider: 'local', synced: false });
    }

    let schemaNeedsMigration = false;
    const nowIso = new Date().toISOString();

    // 1. Upsert profile (with graceful fallback if new contraceptive columns are not migrated yet)
    const baseProfilePayload = {
      device_id: state.deviceId,
      stage: state.stage,
      contraceptive_reminder: state.contraceptiveReminder,
      contraceptive_next_date: state.contraceptiveNextDate,
      pad_brand: state.padBrand,
      pad_details: state.padDetails,
      pad_wings: state.padWings,
      relief_treatments: state.reliefTreatments,
      updated_at: nowIso,
    };

    const fullProfilePayload = {
      ...baseProfilePayload,
      uses_contraceptives: state.usesContraceptives,
      contraceptive_type: state.contraceptiveType,
      contraceptive_brand: state.contraceptiveBrand,
      contraceptive_schedule: state.contraceptiveSchedule,
      contraceptive_notes: state.contraceptiveNotes,
    };

    let { error: profileErr } = await supabase
      .from('femality_profiles')
      .upsert(fullProfilePayload, { onConflict: 'device_id' });

    if (profileErr && isMissingTableError(profileErr)) {
      return NextResponse.json({
        connected: true,
        provider: 'supabase',
        synced: false,
        schemaPending: true,
      });
    }

    if (profileErr && isMissingColumnError(profileErr)) {
      schemaNeedsMigration = true;
      const retry = await supabase
        .from('femality_profiles')
        .upsert(baseProfilePayload, { onConflict: 'device_id' });
      profileErr = retry.error;
    }

    if (profileErr) throw profileErr;

    // 2. Upsert daily logs
    const logRows = Object.entries(state.dailyLogs ?? {}).map(([key, val]) => {
      const [log_date, stage_mode] = key.split('__');
      return {
        device_id: state.deviceId,
        log_date,
        stage_mode: stage_mode || 'ciclo-regular',
        moods: val.moods,
        symptoms: val.symptoms,
        updated_at: nowIso,
      };
    });
    if (logRows.length > 0) {
      const { error: logsErr } = await supabase
        .from('femality_daily_logs')
        .upsert(logRows, { onConflict: 'device_id,log_date,stage_mode' });
      if (logsErr) throw logsErr;
    }

    // 3. Upsert calendar entries (period days + notes)
    const periodDays = state.periodDays ?? [];
    const notes = state.notes ?? {};
    const allDates = new Set<string>([
      ...periodDays,
      ...Object.keys(notes),
    ]);
    const calRows = Array.from(allDates).map((entry_date) => ({
      device_id: state.deviceId,
      entry_date,
      is_period_day: periodDays.includes(entry_date),
      note: notes[entry_date] ?? '',
      updated_at: nowIso,
    }));
    if (calRows.length > 0) {
      const { error: calErr } = await supabase
        .from('femality_calendar_entries')
        .upsert(calRows, { onConflict: 'device_id,entry_date' });
      if (calErr) throw calErr;
    }

    // 4. Sync medical visits
    const { error: delVisitsErr } = await supabase
      .from('femality_medical_visits')
      .delete()
      .eq('device_id', state.deviceId);
    if (delVisitsErr) throw delVisitsErr;

    if ((state.medicalVisits ?? []).length > 0) {
      const { error: visitsErr } = await supabase.from('femality_medical_visits').insert(
        state.medicalVisits.map((v) => ({
          device_id: state.deviceId,
          visit_date: v.date,
          display_datetime: v.displayDatetime,
          title: v.title,
          notes: v.notes,
        }))
      );
      if (visitsErr) throw visitsErr;
    }

    // 5. Upsert share settings (with fallback if share_anticonceptivos is not migrated yet)
    const baseShareRows = RECIPIENTS.map((recipient) => ({
      device_id: state.deviceId,
      recipient,
      share_fechas: state.shareSettings[recipient]?.fechas ?? false,
      share_toallas: state.shareSettings[recipient]?.toallas ?? false,
      share_tratamientos: state.shareSettings[recipient]?.tratamientos ?? false,
      share_visitas: state.shareSettings[recipient]?.visitas ?? false,
      updated_at: nowIso,
    }));

    const fullShareRows = RECIPIENTS.map((recipient, idx) => ({
      ...baseShareRows[idx],
      share_anticonceptivos:
        state.shareSettings[recipient]?.anticonceptivos ?? false,
    }));

    let { error: shareErr } = await supabase
      .from('femality_share_settings')
      .upsert(fullShareRows, { onConflict: 'device_id,recipient' });

    if (shareErr && isMissingColumnError(shareErr)) {
      schemaNeedsMigration = true;
      const retry = await supabase
        .from('femality_share_settings')
        .upsert(baseShareRows, { onConflict: 'device_id,recipient' });
      shareErr = retry.error;
    }

    if (shareErr) throw shareErr;

    return NextResponse.json({
      connected: true,
      provider: 'supabase',
      synced: true,
      schemaNeedsMigration,
    });
  } catch (err) {
    const errObj = (err && typeof err === 'object' ? err : {}) as {
      code?: string;
      message?: string;
      details?: string;
      hint?: string;
    };
    console.error(
      'Supabase POST /api/femality/sync error:',
      errObj.code ?? '',
      errObj.message ?? err
    );
    return NextResponse.json(
      {
        error: 'No se pudo sincronizar con Supabase',
        code: errObj.code ?? null,
        detail: errObj.message ?? null,
      },
      { status: 500 }
    );
  }
}
