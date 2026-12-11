'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Eye, Heart, Home, Users, X } from 'lucide-react';
import {
  type ShareKey,
  type ShareRecipient,
} from '@/lib/femality-types';
import { useFemality } from './FemalityProvider';
import { AppShell } from './AppShell';

const RECIPIENT_CONFIG: {
  recipient: ShareRecipient;
  icon: 'heart' | 'home' | 'users';
  tone: 'primary' | 'secondary';
}[] = [
  { recipient: 'Pareja', icon: 'heart', tone: 'primary' },
  { recipient: 'Mamá o Papá', icon: 'home', tone: 'secondary' },
  { recipient: 'Amiga', icon: 'users', tone: 'primary' },
];

const SHARE_ITEMS: { key: ShareKey; label: string }[] = [
  { key: 'fechas', label: 'Fechas del ciclo' },
  { key: 'toallas', label: 'Marca de toallas higiénicas' },
  { key: 'anticonceptivos', label: 'Anticonceptivos que consume' },
  { key: 'tratamientos', label: 'Tratamientos que le alivian' },
  { key: 'visitas', label: 'Visitas médicas' },
];

function RecipientIcon({ icon }: { icon: 'heart' | 'home' | 'users' }) {
  if (icon === 'heart') return <Heart className="w-5 h-5" aria-hidden="true" />;
  if (icon === 'home') return <Home className="w-5 h-5" aria-hidden="true" />;
  return <Users className="w-5 h-5" aria-hidden="true" />;
}

export function CompartirView() {
  const { state, toggleSharePermission } = useFemality();
  const [previewPerson, setPreviewPerson] = useState<ShareRecipient | null>(
    null
  );

  const contraceptiveSummary = !state.usesContraceptives
    ? 'No registra consumo actual de anticonceptivos.'
    : [
        [state.contraceptiveType || 'Pastillas', state.contraceptiveBrand]
          .filter(Boolean)
          .join(' · '),
        state.contraceptiveSchedule,
        state.contraceptiveNextDate
          ? `Reposición: ${state.contraceptiveNextDate}`
          : '',
      ]
        .filter(Boolean)
        .join(' · ');

  const sampleDetails: Record<ShareKey, { title: string; text: string }> = {
    fechas: {
      title: 'Fechas del ciclo',
      text: 'Última regla: 1–5 de diciembre. Próxima estimada: 25 de diciembre.',
    },
    toallas: {
      title: 'Marca de toallas higiénicas',
      text: `${state.padBrand} (${state.padDetails})`,
    },
    anticonceptivos: {
      title: 'Anticonceptivos que consume',
      text: contraceptiveSummary,
    },
    tratamientos: {
      title: 'Tratamientos que le alivian',
      text:
        state.reliefTreatments[0] ||
        'Bolsa de agua tibia e infusión de manzanilla o salvia.',
    },
    visitas: {
      title: 'Visitas médicas',
      text:
        state.medicalVisits[0]
          ? `${state.medicalVisits[0].displayDatetime} · ${state.medicalVisits[0].title}`
          : 'Sin visitas médicas programadas.',
    },
  };

  const previewSettings = previewPerson
    ? state.shareSettings[previewPerson]
    : null;
  const activePreviewKeys = previewSettings
    ? (SHARE_ITEMS.map((item) => item.key).filter(
        (k) => previewSettings[k]
      ) as ShareKey[])
    : [];

  return (
    <AppShell>
      <div className="flex flex-col gap-6">
        {/* Heading & Privacy Guarantee */}
        <section className="flex flex-col gap-2">
          <h1 className="font-headline text-[26px] leading-[32px] font-bold text-on-surface">
            Compartir
          </h1>
          <p className="font-body text-[18px] leading-[27px] text-on-surface-variant text-pretty">
            Tú decides qué compartes y con quién. Todo está apagado por defecto.
          </p>
        </section>

        {/* People List */}
        <section className="grid grid-cols-1 gap-4">
          {RECIPIENT_CONFIG.map(({ recipient, icon, tone }) => {
            const perms = state.shareSettings[recipient];
            const sharedCount = SHARE_ITEMS.filter(
              (item) => perms[item.key]
            ).length;

            const statusLabel =
              sharedCount === 0
                ? 'Nada compartido'
                : `${sharedCount} ${
                    sharedCount === 1 ? 'dato compartido' : 'datos compartidos'
                  }`;

            return (
              <article
                key={recipient}
                className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4"
              >
                <header className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex items-center justify-center w-11 h-11 rounded-full shrink-0 ${
                        tone === 'primary'
                          ? 'bg-primary-tint text-primary'
                          : 'bg-secondary-container text-on-secondary-container'
                      }`}
                      aria-hidden="true"
                    >
                      <RecipientIcon icon={icon} />
                    </span>
                    <div>
                      <h2 className="font-title text-[20px] leading-[26px] font-bold text-on-surface">
                        {recipient}
                      </h2>
                      <p className="font-body text-[16px] leading-[24px] text-on-surface-variant tabular-nums">
                        {statusLabel}
                      </p>
                    </div>
                  </div>
                </header>

                <div className="flex flex-col divide-y divide-outline-variant">
                  {SHARE_ITEMS.map((item) => {
                    const checked = perms[item.key];
                    return (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-4 min-h-12 py-2.5"
                      >
                        <span className="font-body text-[16px] leading-[24px] text-on-surface">
                          {item.label}
                        </span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={checked}
                          aria-label={`${item.label} para ${recipient}`}
                          onClick={() =>
                            toggleSharePermission(recipient, item.key)
                          }
                          className={`relative inline-flex shrink-0 items-center w-14 h-8 rounded-full border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 ${
                            checked
                              ? 'bg-secondary border-secondary focus-visible:ring-secondary'
                              : 'bg-surface-container-high border-outline focus-visible:ring-primary'
                          }`}
                        >
                          <span
                            className={`inline-block w-6 h-6 rounded-full transform transition-transform duration-150 ${
                              checked
                                ? 'bg-on-secondary translate-x-7'
                                : 'bg-on-surface-variant translate-x-1'
                            }`}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <footer className="pt-1 mt-auto flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewPerson(recipient)}
                    className="w-full inline-flex items-center justify-center gap-2 min-h-12 px-4 rounded-xl bg-surface-container-low text-on-surface border border-outline-variant font-label text-[16px] font-bold hover:bg-surface-container transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <Eye className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>Ver como esta persona</span>
                  </button>
                  {recipient === 'Pareja' && (
                    <Link
                      href="/vista-pareja"
                      className="w-full inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl text-primary font-label text-[14px] font-bold hover:bg-primary-tint/60 transition-colors whitespace-nowrap"
                    >
                      Abrir Vista de Pareja →
                    </Link>
                  )}
                </footer>
              </article>
            );
          })}
        </section>
      </div>

      {/* Preview Modal ("Ver como esta persona") */}
      {previewPerson && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-title"
          className="fixed inset-0 z-30 bg-on-surface/50 flex items-end sm:items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-surface rounded-3xl border border-outline-variant p-6 flex flex-col gap-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              <h2
                id="preview-title"
                className="font-headline text-[22px] leading-[28px] font-bold text-on-surface"
              >
                Así lo ve: {previewPerson}
              </h2>
              <button
                type="button"
                aria-label="Cerrar vista previa"
                onClick={() => setPreviewPerson(null)}
                className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-surface-container-low text-on-surface hover:bg-surface-container transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              {activePreviewKeys.length === 0 ? (
                <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant">
                  <p className="font-body text-[16px] leading-[24px] text-on-surface">
                    Ahora mismo no compartes ningún dato con{' '}
                    <strong>{previewPerson}</strong>. Todo sigue privado.
                  </p>
                </div>
              ) : (
                activePreviewKeys.map((key) => {
                  const item = sampleDetails[key];
                  return (
                    <div
                      key={key}
                      className="p-4 rounded-2xl bg-secondary-container border border-secondary"
                    >
                      <h3 className="font-title text-[18px] leading-[24px] font-bold text-on-secondary-container">
                        {item.title}
                      </h3>
                      <p className="font-body text-[16px] leading-[24px] text-on-secondary-container mt-0.5">
                        {item.text}
                      </p>
                    </div>
                  );
                })
              )}
            </div>

            {previewPerson === 'Pareja' && (
              <Link
                href="/vista-pareja"
                onClick={() => setPreviewPerson(null)}
                className="w-full inline-flex items-center justify-center min-h-12 px-4 rounded-xl bg-primary text-on-primary font-label text-[16px] font-bold hover:bg-primary-container transition-colors"
              >
                Ir a Vista de Pareja completa
              </Link>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
