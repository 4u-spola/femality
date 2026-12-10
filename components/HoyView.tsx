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
  ShoppingBag,
  Sun,
  Wind,
  Zap,
} from 'lucide-react';
import {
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
    setContraceptiveReminder,
  } = useFemality();

  const primaryStageId: StageId =
    state.stage === 'menopausia' ? 'ciclo-regular' : state.stage;
  const secondaryStageId: StageId = 'menopausia';

  const [manualTab, setActiveTab] = useState<StageId | null>(null);
  const activeTab =
    manualTab === primaryStageId || manualTab === secondaryStageId
      ? manualTab
      : state.stage;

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
        <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-1">
            <p className="font-label text-[14px] leading-[18px] font-bold text-on-surface-variant">
              Jueves, 10 de diciembre
            </p>
            <h1 className="font-headline text-[26px] leading-[32px] md:text-[34px] md:leading-[40px] font-bold text-on-surface">
              Hoy
            </h1>
          </div>

          {/* Segmented Switcher (Stage vs Menopausia) */}
          <div
            className="p-1 rounded-2xl bg-surface-container grid grid-cols-2 gap-1 md:w-[340px]"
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

        {/* Responsive 2-column grid on desktop, 1-column stack on mobile */}
        <motion.div
          key={currentStage.id}
          initial={{ opacity: 0.85, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
        >
          {/* Left Column: Summary + Optional Reminders / Relief */}
          <div className="md:col-span-5 flex flex-col gap-6">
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

            {/* Contraceptive reminder toggle (when applicable to stage) */}
            {currentStage.showContraceptiveReminder && (
              <section className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-surface-container-low border border-outline-variant">
                  <div className="flex flex-col gap-1">
                    <span className="font-title text-[18px] leading-[24px] font-bold text-on-surface">
                      Recordatorio de anticonceptivos
                    </span>
                    <span
                      id="contra-desc"
                      className="font-body text-[16px] leading-[24px] text-on-surface-variant"
                    >
                      Solo se muestra si tú lo activas.
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={state.contraceptiveReminder}
                    aria-label="Activar recordatorio de anticonceptivos"
                    aria-describedby="contra-desc"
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

                {state.contraceptiveReminder && (
                  <div className="bg-secondary-container border border-secondary rounded-2xl p-4 flex items-start gap-4">
                    <ShoppingBag
                      className="w-5 h-5 text-on-secondary-container shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="flex flex-col gap-1">
                      <h3 className="font-title text-[18px] leading-[24px] font-bold text-on-secondary-container">
                        Compra sugerida: {state.contraceptiveNextDate}
                      </h3>
                      <p className="font-body text-[16px] leading-[24px] text-on-secondary-container">
                        Te avisaremos 5 días antes de que se termine tu caja actual.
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

          {/* Right Column: One-tap Daily Registration */}
          <section className="md:col-span-7 flex flex-col gap-4">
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
