'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Circle,
  Flower2,
  Heart,
  Leaf,
  Lock,
  RefreshCw,
  Sprout,
  Sun,
  Sunrise,
} from 'lucide-react';
import { STAGES, type StageDefinition, type StageId } from '@/lib/femality-types';
import { useFemality } from './FemalityProvider';
import { AppShell } from './AppShell';
import { PWAInstallButton } from './PWAInstallButton';

function renderStageIcon(stage: StageDefinition, isSelected: boolean) {
  const props = { className: 'w-5 h-5 shrink-0', 'aria-hidden': true as const };

  switch (stage.iconName) {
    case 'eco':
      return <Leaf {...props} />;
    case 'autorenew':
      return <RefreshCw {...props} />;
    case 'favorite':
      return <Heart {...props} fill={isSelected ? 'currentColor' : 'none'} />;
    case 'nest_eco_leaf':
      return <Sprout {...props} />;
    case 'wb_twilight':
      return <Sunrise {...props} />;
    case 'wb_sunny':
      return <Sun {...props} />;
  }
}

export function EtapaView() {
  const router = useRouter();
  const { state, setStage } = useFemality();
  const selectedStage = state.stage;

  const currentStageObj =
    STAGES.find((s) => s.id === selectedStage) ?? STAGES[1];

  const handleSelect = (id: StageId) => {
    setStage(id, false);
  };

  const handleContinue = () => {
    setStage(selectedStage, true);
    router.push('/');
  };

  return (
    <AppShell hideChrome>
      <div className="min-h-screen max-w-md md:max-w-3xl mx-auto bg-surface flex flex-col justify-between px-5 md:px-8 py-6 gap-6">
        {/* Header */}
        <header className="flex flex-col gap-2.5 pt-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary-tint text-primary shrink-0"
                aria-hidden="true"
              >
                <Flower2 className="w-5 h-5" />
              </span>
              <span className="font-headline text-[22px] leading-[28px] font-bold text-on-surface">
                Femality
              </span>
            </div>
            <div className="flex items-center gap-3">
              <PWAInstallButton />
              <span className="text-[13px] font-bold text-on-secondary-container">
                Sin anuncios ni pagos
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 pt-2">
            <h1 className="font-display text-[30px] leading-[36px] md:text-[36px] md:leading-[42px] tracking-[-0.02em] font-bold text-on-surface text-balance">
              Cada etapa, a tu manera
            </h1>
            <p className="font-body text-[18px] leading-[27px] text-on-surface-variant text-pretty max-w-2xl">
              Elige en qué momento te encuentras hoy. Puedes cambiarlo cuando lo necesites.
            </p>
          </div>
        </header>

        {/* Stage Grid */}
        <main className="flex-1 flex flex-col gap-4">
          <h2 className="font-title text-[18px] leading-[24px] font-bold text-on-surface">
            Elegir mi etapa
          </h2>

          <div
            className="grid grid-cols-1 md:grid-cols-2 gap-2.5 md:gap-3.5"
            role="radiogroup"
            aria-label="Etapas de vida"
          >
            {STAGES.map((stage) => {
              const isSelected = stage.id === selectedStage;
              const badgeColor = isSelected
                ? 'bg-primary text-on-primary'
                : stage.iconVariant === 'primary'
                  ? 'bg-primary-tint text-primary'
                  : 'bg-secondary-container text-on-secondary-container';

              return (
                <button
                  key={stage.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleSelect(stage.id)}
                  className={`text-left rounded-2xl p-4 flex items-center gap-4 cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isSelected
                      ? 'bg-primary-tint border-2 border-primary'
                      : 'bg-surface-container-lowest border border-outline-variant hover:bg-surface-container-low'
                  }`}
                >
                  <span
                    className={`inline-flex shrink-0 items-center justify-center w-12 h-12 rounded-full ${badgeColor}`}
                    aria-hidden="true"
                  >
                    {renderStageIcon(stage, isSelected)}
                  </span>

                  <div className="flex-1 min-w-0">
                    <h3
                      className={`font-title text-[20px] leading-[26px] font-bold ${
                        isSelected ? 'text-on-primary-tint' : 'text-on-surface'
                      }`}
                    >
                      {stage.name}
                    </h3>
                    <p
                      className={`font-body text-[16px] leading-[24px] text-pretty ${
                        isSelected
                          ? 'text-on-primary-tint'
                          : 'text-on-surface-variant'
                      }`}
                    >
                      {stage.description}
                    </p>
                  </div>

                  {isSelected ? (
                    <CheckCircle2
                      className="w-6 h-6 text-primary shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <Circle
                      className="w-6 h-6 text-outline shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </main>

        {/* Footer Privacy + Continue CTA */}
        <footer className="flex flex-col gap-3 pt-2">
          <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-surface-container-low">
            <Lock className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
            <p className="font-body text-[14px] leading-[18px] font-bold text-on-surface-variant">
              Tus datos son tuyos. Tú decides qué compartes y con quién.
            </p>
          </div>

          <button
            type="button"
            onClick={handleContinue}
            className="w-full inline-flex items-center justify-center min-h-12 px-6 py-3 rounded-xl bg-primary text-on-primary font-label text-[16px] leading-[20px] font-bold hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface transition-colors duration-150"
          >
            Continuar con {currentStageObj.name}
          </button>
        </footer>
      </div>
    </AppShell>
  );
}
