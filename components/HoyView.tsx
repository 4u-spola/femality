'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  Droplets,
  Flower2,
  Frown,
  HeartHandshake,
  Moon,
  Pencil,
  Pill,
  ShoppingBag,
  Sun,
  Wind,
  Zap,
} from 'lucide-react';
import {
  CONTRACEPTIVE_TYPES,
  DEFAULT_DATE_KEY,
  STAGES,
  type StageDefinition,
  type StageId,
} from '@/lib/femality-types';
import { useFemality } from './FemalityProvider';
import { AppShell } from './AppShell';

function renderMoodIcon(
  icon: StageDefinition['moods'][number]['icon'],
  isActive: boolean
) {
  const colorClass = isActive
    ? 'text-on-primary'
    : icon === 'bolt' || icon === 'air'
      ? 'text-secondary'
      : icon === 'bedtime'
        ? 'text-on-surface-variant'
        : 'text-primary';

  const props = { className: `w-[18px] h-[18px] shrink-0 ${colorClass}`, 'aria-hidden': true as const };

  switch (icon) {
    case 'spa':
      return <Flower2 {...props} />;
    case 'bolt':
      return <Zap {...props} />;
    case 'water_drop':
      return <Droplets {...props} />;
    case 'bedtime':
      return <Moon {...props} />;
    case 'wb_sunny':
      return <Sun {...props} />;
    case 'air':
      return <Wind {...props} />;
    case 'mood_bad':
      return <Frown {...props} />;
  }
}

export function HoyView() {
  const {
    state,
    isSaving,
    toggleMood,
    toggleSymptom,
    setUsesContraceptives,
    updateContraceptiveInfo,
    setContraceptiveReminder,
  } = useFemality();

  const primaryStageId: StageId =
    state.stage === 'menopausia' ? 'ciclo-regular' : state.stage;
  const secondaryStageId: StageId = 'menopausia';

  const [manualTab, setActiveTab] = useState<StageId | null>(null);
  const [editingContraceptive, setEditingContraceptive] = useState(false);
  const [contraSavedFeedback, setContraSavedFeedback] = useState(false);
  const [contraDraft, setContraDraft] = useState<{
    contraceptiveType: string;
    contraceptiveBrand: string;
    contraceptiveSchedule: string;
    contraceptiveNextDate: string;
    contraceptiveNotes: string;
  } | null>(null);

  const activeTab =
    manualTab === primaryStageId || manualTab === secondaryStageId
      ? manualTab
      : state.stage;

  const activeDraft = contraDraft ?? {
    contraceptiveType: state.contraceptiveType || 'Pastillas',
    contraceptiveBrand: state.contraceptiveBrand || '',
    contraceptiveSchedule: state.contraceptiveSchedule || '',
    contraceptiveNextDate: state.contraceptiveNextDate || '',
    contraceptiveNotes: state.contraceptiveNotes || '',
  };

  const handleToggleUsesContraceptives = () => {
    const nextEnabled = !state.usesContraceptives;
    setUsesContraceptives(nextEnabled);
    setContraSavedFeedback(false);
    if (nextEnabled && !state.contraceptiveBrand.trim() && !state.contraceptiveSchedule.trim()) {
      setContraDraft({
        contraceptiveType: state.contraceptiveType || 'Pastillas',
        contraceptiveBrand: state.contraceptiveBrand || '',
        contraceptiveSchedule: state.contraceptiveSchedule || '',
        contraceptiveNextDate: state.contraceptiveNextDate || '',
        contraceptiveNotes: state.contraceptiveNotes || '',
      });
      setEditingContraceptive(true);
    } else if (!nextEnabled) {
      setEditingContraceptive(false);
      setContraDraft(null);
    }
  };

  const handleOpenEditContraceptive = () => {
    setContraDraft({
      contraceptiveType: state.contraceptiveType || 'Pastillas',
      contraceptiveBrand: state.contraceptiveBrand || '',
      contraceptiveSchedule: state.contraceptiveSchedule || '',
      contraceptiveNextDate: state.contraceptiveNextDate || '',
      contraceptiveNotes: state.contraceptiveNotes || '',
    });
    setContraSavedFeedback(false);
    setEditingContraceptive(true);
  };

  const handleSaveContraceptive = (e: React.FormEvent) => {
    e.preventDefault();
    updateContraceptiveInfo({
      contraceptiveType: activeDraft.contraceptiveType.trim() || 'Pastillas',
      contraceptiveBrand: activeDraft.contraceptiveBrand.trim(),
      contraceptiveSchedule: activeDraft.contraceptiveSchedule.trim(),
      contraceptiveNextDate: activeDraft.contraceptiveNextDate.trim(),
      contraceptiveNotes: activeDraft.contraceptiveNotes.trim(),
    });
    setEditingContraceptive(false);
    setContraDraft(null);
    setContraSavedFeedback(true);
  };

  const primaryStageDef =
    STAGES.find((s) => s.id === primaryStageId) ?? STAGES[1];
  const secondaryStageDef =
    STAGES.find((s) => s.id === secondaryStageId) ?? STAGES[5];

  const currentStage =
    STAGES.find((s) => s.id === activeTab) ?? primaryStageDef;

  const logKey = `${DEFAULT_DATE_KEY}__${currentStage.id}`;
  const currentLog = state.dailyLogs[logKey] ?? { moods: [], symptoms: [] };

  const isSecondaryTone = currentStage.summaryTone === 'secondary';

  return (
    <AppShell>
      <div className="flex flex-col gap-6">
        {/* Page Heading & Stage Switcher */}
        <section className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <p className="font-label text-[14px] leading-[18px] font-bold text-on-surface-variant">
              Jueves, 10 de diciembre
            </p>
            <h1 className="font-headline text-[26px] leading-[32px] font-bold text-on-surface">
              Hoy
            </h1>
          </div>

          {/* Segmented Switcher (Stage vs Menopausia) */}
          <div
            className="p-1 rounded-2xl bg-surface-container grid grid-cols-2 gap-1"
            role="tablist"
            aria-label="Ejemplos de etapa en Hoy"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === primaryStageDef.id}
              onClick={() => setActiveTab(primaryStageDef.id)}
              className={`min-h-[44px] px-3 py-1.5 rounded-xl font-label text-[14px] font-bold transition-colors duration-150 whitespace-nowrap truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                activeTab === primaryStageDef.id
                  ? 'bg-surface-container-lowest text-on-surface border border-outline-variant'
                  : 'bg-transparent text-on-surface-variant hover:bg-surface-container-low'
              }`}
            >
              {primaryStageDef.name}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === secondaryStageDef.id}
              onClick={() => setActiveTab(secondaryStageDef.id)}
              className={`min-h-[44px] px-3 py-1.5 rounded-xl font-label text-[14px] font-bold transition-colors duration-150 whitespace-nowrap truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                activeTab === secondaryStageDef.id
                  ? 'bg-surface-container-lowest text-on-surface border border-outline-variant'
                  : 'bg-transparent text-on-surface-variant hover:bg-surface-container-low'
              }`}
            >
              {secondaryStageDef.name}
            </button>
          </div>
        </section>

        {/* Single-column mobile stack */}
        <motion.div
          key={currentStage.id}
          initial={manualTab ? { opacity: 0.85, y: 4 } : false}
          animate={manualTab ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          className="flex flex-col gap-6"
        >
          {/* Summary + Optional Reminders / Relief */}
          <div className="flex flex-col gap-6">
            {/* Summary Card */}
            <article
              className={`rounded-2xl p-6 flex flex-col gap-2.5 border ${
                isSecondaryTone
                  ? 'bg-secondary-container border-secondary text-on-secondary-container'
                  : 'bg-primary-tint border-outline-variant text-on-primary-tint'
              }`}
            >
              <header className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-1">
                  <span className="font-label text-[14px] leading-[18px] font-bold">
                    {currentStage.summaryKicker}
                  </span>
                  <h2 className="font-headline text-[22px] leading-[28px] font-bold">
                    {currentStage.summaryTitle}
                  </h2>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full bg-surface-container-lowest font-label text-[12px] leading-4 font-bold shrink-0 whitespace-nowrap ${
                    isSecondaryTone ? 'text-secondary' : 'text-primary'
                  }`}
                >
                  {currentStage.summaryBadge}
                </span>
              </header>
              <p className="font-body text-[16px] leading-[24px] text-pretty">
                {currentStage.summaryBody}
              </p>
            </article>

            {/* Contraceptive consumption & reminder (when applicable to stage) */}
            {currentStage.showContraceptiveReminder && (
              <section className="flex flex-col gap-3">
                <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex flex-col gap-1">
                      <span className="font-title text-[18px] leading-[24px] font-bold text-on-surface">
                        Consumo de anticonceptivos
                      </span>
                      <span
                        id="contra-desc"
                        className="font-body text-[15px] leading-[22px] text-on-surface-variant"
                      >
                        Regístralo solo si consumes actualmente.
                      </span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={state.usesContraceptives}
                      aria-label="Registrar consumo de anticonceptivos"
                      aria-describedby="contra-desc"
                      onClick={handleToggleUsesContraceptives}
                      className={`relative inline-flex shrink-0 items-center w-14 h-8 rounded-full border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 ${
                        state.usesContraceptives
                          ? 'bg-secondary border-secondary focus-visible:ring-secondary'
                          : 'bg-surface-container-high border-outline focus-visible:ring-primary'
                      }`}
                    >
                      <span
                        className={`inline-block w-6 h-6 rounded-full transform transition-transform duration-150 ${
                          state.usesContraceptives
                            ? 'bg-on-secondary translate-x-7'
                            : 'bg-on-surface-variant translate-x-1'
                        }`}
                      />
                    </button>
                  </div>

                  {state.usesContraceptives && (
                    <div className="border-t border-outline-variant pt-4 flex flex-col gap-4">
                      {editingContraceptive ? (
                        <form
                          onSubmit={handleSaveContraceptive}
                          className="flex flex-col gap-3.5"
                        >
                          <div className="flex flex-col gap-2">
                            <span className="font-label text-[13px] font-bold text-on-surface-variant">
                              Tipo o método
                            </span>
                            <div className="flex flex-wrap gap-2">
                              {CONTRACEPTIVE_TYPES.map((typeOption) => {
                                const selected =
                                  activeDraft.contraceptiveType === typeOption;
                                return (
                                  <button
                                    key={typeOption}
                                    type="button"
                                    aria-pressed={selected}
                                    onClick={() =>
                                      setContraDraft((prev) => ({
                                        ...(prev ?? activeDraft),
                                        contraceptiveType: typeOption,
                                      }))
                                    }
                                    className={`inline-flex items-center min-h-[44px] px-3.5 py-1.5 rounded-full border font-label text-[14px] font-bold transition-colors whitespace-nowrap ${
                                      selected
                                        ? 'bg-primary text-on-primary border-primary'
                                        : 'bg-surface-container-lowest text-on-surface border-outline-variant hover:bg-surface-container'
                                    }`}
                                  >
                                    <span>{typeOption}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="flex flex-col gap-1">
                            <label
                              htmlFor="contra-brand"
                              className="font-label text-[13px] font-bold text-on-surface-variant"
                            >
                              Nombre o marca
                            </label>
                            <input
                              id="contra-brand"
                              type="text"
                              value={activeDraft.contraceptiveBrand}
                              onChange={(e) => {
                                const val = e.target.value;
                                setContraDraft((prev) => ({
                                  ...(prev ?? activeDraft),
                                  contraceptiveBrand: val,
                                }));
                              }}
                              placeholder="Ej. Yasmin, Microgynon, NuvaRing..."
                              className="w-full min-h-[44px] rounded-xl bg-surface-container-lowest border border-outline-variant px-3.5 py-2 text-base text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <label
                              htmlFor="contra-schedule"
                              className="font-label text-[13px] font-bold text-on-surface-variant"
                            >
                              Dosis o frecuencia
                            </label>
                            <input
                              id="contra-schedule"
                              type="text"
                              value={activeDraft.contraceptiveSchedule}
                              onChange={(e) => {
                                const val = e.target.value;
                                setContraDraft((prev) => ({
                                  ...(prev ?? activeDraft),
                                  contraceptiveSchedule: val,
                                }));
                              }}
                              placeholder="Ej. 1 pastilla diaria · 21:00"
                              className="w-full min-h-[44px] rounded-xl bg-surface-container-lowest border border-outline-variant px-3.5 py-2 text-base text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <label
                              htmlFor="contra-next-date"
                              className="font-label text-[13px] font-bold text-on-surface-variant"
                            >
                              Próxima reposición o compra
                            </label>
                            <input
                              id="contra-next-date"
                              type="text"
                              value={activeDraft.contraceptiveNextDate}
                              onChange={(e) => {
                                const val = e.target.value;
                                setContraDraft((prev) => ({
                                  ...(prev ?? activeDraft),
                                  contraceptiveNextDate: val,
                                }));
                              }}
                              placeholder="Ej. 18 de diciembre"
                              className="w-full min-h-[44px] rounded-xl bg-surface-container-lowest border border-outline-variant px-3.5 py-2 text-base text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <label
                              htmlFor="contra-notes"
                              className="font-label text-[13px] font-bold text-on-surface-variant"
                            >
                              Detalles adicionales (opcional)
                            </label>
                            <input
                              id="contra-notes"
                              type="text"
                              value={activeDraft.contraceptiveNotes}
                              onChange={(e) => {
                                const val = e.target.value;
                                setContraDraft((prev) => ({
                                  ...(prev ?? activeDraft),
                                  contraceptiveNotes: val,
                                }));
                              }}
                              placeholder="Ej. Caja de 21 comprimidos, receta en farmacia"
                              className="w-full min-h-[44px] rounded-xl bg-surface-container-lowest border border-outline-variant px-3.5 py-2 text-base text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                            />
                          </div>

                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="submit"
                              className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-primary text-on-primary font-label text-[15px] font-bold hover:bg-primary-container transition-colors"
                            >
                              Guardar anticonceptivo
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingContraceptive(false);
                                setContraDraft(null);
                              }}
                              className="min-h-[44px] px-4 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant text-on-surface font-label text-[14px] font-bold hover:bg-surface-container transition-colors"
                            >
                              Cancelar
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <Pill
                              className="w-5 h-5 text-primary shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <div className="flex flex-col gap-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-title text-[16px] leading-[22px] font-bold text-on-surface">
                                  {state.contraceptiveType || 'Pastillas'}
                                  {state.contraceptiveBrand
                                    ? ` · ${state.contraceptiveBrand}`
                                    : ''}
                                </span>
                                {contraSavedFeedback && (
                                  <span className="font-label text-[12px] font-bold text-secondary">
                                    Guardado
                                  </span>
                                )}
                              </div>
                              <p className="font-body text-[15px] leading-[22px] text-on-surface-variant">
                                {state.contraceptiveSchedule
                                  ? state.contraceptiveSchedule
                                  : 'Añade el nombre, horario o detalles de tu método.'}
                              </p>
                              {state.contraceptiveNotes && (
                                <p className="font-body text-[14px] leading-[20px] text-on-surface-variant">
                                  {state.contraceptiveNotes}
                                </p>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={handleOpenEditContraceptive}
                            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-xl bg-surface-container-lowest border border-outline-variant font-label text-[14px] font-bold text-on-surface hover:bg-surface-container transition-colors shrink-0 whitespace-nowrap"
                          >
                            <Pencil className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                            <span>Editar</span>
                          </button>
                        </div>
                      )}

                      {/* Sub-toggle: Compra / recordatorio */}
                      <div className="border-t border-outline-variant pt-3 flex items-center justify-between gap-4">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-label text-[15px] leading-[20px] font-bold text-on-surface">
                            Recordatorio de reposición
                          </span>
                          <span className="font-body text-[14px] leading-[20px] text-on-surface-variant">
                            Aviso previo para tu siguiente caja o cita.
                          </span>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={state.contraceptiveReminder}
                          aria-label="Activar recordatorio de reposición de anticonceptivos"
                          onClick={() =>
                            setContraceptiveReminder(!state.contraceptiveReminder)
                          }
                          className={`relative inline-flex shrink-0 items-center w-14 h-8 rounded-full border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 ${
                            state.contraceptiveReminder
                              ? 'bg-secondary border-secondary focus-visible:ring-secondary'
                              : 'bg-surface-container-high border-outline focus-visible:ring-primary'
                          }`}
                        >
                          <span
                            className={`inline-block w-6 h-6 rounded-full transform transition-transform duration-150 ${
                              state.contraceptiveReminder
                                ? 'bg-on-secondary translate-x-7'
                                : 'bg-on-surface-variant translate-x-1'
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {state.usesContraceptives && state.contraceptiveReminder && (
                  <div className="bg-secondary-container border border-secondary rounded-2xl p-4 flex items-start gap-4">
                    <ShoppingBag
                      className="w-5 h-5 text-on-secondary-container shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="flex flex-col gap-1">
                      <h3 className="font-title text-[18px] leading-[24px] font-bold text-on-secondary-container">
                        Reposición sugerida:{' '}
                        {state.contraceptiveNextDate || 'Próximo ciclo'}
                      </h3>
                      <p className="font-body text-[16px] leading-[24px] text-on-secondary-container">
                        Te recordaremos 5 días antes de terminar tu caja o dosis actual.
                      </p>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Relief treatments card (Menopausia, Embarazo, Posparto, Perimenopausia) */}
            {currentStage.reliefTipTitle && currentStage.reliefTipBody && (
              <article className="bg-surface-container-low border border-outline-variant rounded-2xl p-4 flex items-start gap-4">
                <HeartHandshake
                  className="w-5 h-5 text-secondary shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-[18px] leading-[24px] font-bold text-on-surface">
                    {currentStage.reliefTipTitle}
                  </h3>
                  <p className="font-body text-[16px] leading-[24px] text-on-surface-variant">
                    {currentStage.reliefTipBody}
                  </p>
                </div>
              </article>
            )}
          </div>

          {/* One-tap Daily Registration */}
          <section className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title text-[20px] leading-[26px] font-bold text-on-surface">
                Registro de hoy
              </h2>
              <span className="inline-flex items-center gap-1.5 text-[13px] leading-4 font-bold text-secondary">
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{isSaving ? 'Guardando...' : 'Guardado al tocar'}</span>
              </span>
            </div>

            {/* Mood Card */}
            <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-5 flex flex-col gap-3">
              <h3 className="font-title text-[18px] leading-[24px] font-bold text-on-surface">
                {currentStage.moodPrompt}
              </h3>
              <div className="flex flex-wrap gap-2">
                {currentStage.moods.map((mood) => {
                  const pressed = currentLog.moods.includes(mood.id);
                  return (
                    <button
                      key={mood.id}
                      type="button"
                      aria-pressed={pressed}
                      onClick={() =>
                        toggleMood(DEFAULT_DATE_KEY, currentStage.id, mood.id)
                      }
                      className={`inline-flex items-center gap-1.5 min-h-[44px] px-4 py-1.5 rounded-full border font-label text-[16px] leading-[20px] font-bold transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        pressed
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface-container-low text-on-surface border-outline-variant hover:bg-surface-container'
                      }`}
                    >
                      {renderMoodIcon(mood.icon, pressed)}
                      <span>{mood.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Symptoms Card */}
            <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-5 flex flex-col gap-3">
              <h3 className="font-title text-[18px] leading-[24px] font-bold text-on-surface">
                {currentStage.symptomsTitle}
              </h3>
              <div className="flex flex-wrap gap-2">
                {currentStage.symptoms.map((symptom) => {
                  const pressed = currentLog.symptoms.includes(symptom);
                  return (
                    <button
                      key={symptom}
                      type="button"
                      aria-pressed={pressed}
                      onClick={() =>
                        toggleSymptom(DEFAULT_DATE_KEY, currentStage.id, symptom)
                      }
                      className={`inline-flex items-center min-h-[44px] px-4 py-1.5 rounded-full border font-label text-[16px] leading-[20px] font-bold transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        pressed
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface-container-low text-on-surface border-outline-variant hover:bg-surface-container'
                      }`}
                    >
                      <span>{symptom}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </motion.div>
      </div>
    </AppShell>
  );
}
