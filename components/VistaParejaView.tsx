'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  CalendarRange,
  Clock,
  Coffee,
  Eye,
  Flame,
  HeartHandshake,
  Lock,
  Moon,
  PackageCheck,
  Pill,
  Stethoscope,
} from 'lucide-react';
import { useFemality } from './FemalityProvider';
import { AppShell } from './AppShell';

export function VistaParejaView() {
  const { state, enablePartnerSample } = useFemality();
  const [imgError, setImgError] = useState(false);

  const perms = state.shareSettings.Pareja;
  const hasAnyShared =
    perms.fechas ||
    perms.toallas ||
    perms.anticonceptivos ||
    perms.tratamientos ||
    perms.visitas;

  const sharedSummaryParts: string[] = [];
  if (perms.fechas) sharedSummaryParts.push('las fechas de su ciclo');
  if (perms.toallas) sharedSummaryParts.push('su marca de toallas higiénicas');
  if (perms.anticonceptivos) sharedSummaryParts.push('sus anticonceptivos');
  if (perms.tratamientos) sharedSummaryParts.push('lo que le alivia');
  if (perms.visitas) sharedSummaryParts.push('sus visitas médicas');

  return (
    <AppShell hideChrome>
      <div className="min-h-screen max-w-md mx-auto bg-surface flex flex-col sm:border-x sm:border-outline-variant/60">
        {/* Contextual Header */}
        <header className="px-5 pt-6 pb-4 flex items-center justify-between gap-2 border-b border-outline-variant bg-surface">
          <Link
            href="/compartir"
            className="inline-flex items-center gap-1.5 min-h-[44px] pr-3 rounded-full text-on-surface hover:bg-surface-container-low transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            <span className="font-label text-[16px] font-bold">Compartir</span>
          </Link>
          <span className="font-label text-[13px] font-bold text-on-secondary-container">
            Vista de Pareja
          </span>
        </header>

        <main className="flex-1 px-5 py-6 flex flex-col gap-6">
          {/* Intro */}
          <section className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5 text-primary">
              <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="font-label text-[14px] font-bold">
                Solo ves lo que eligió compartir
              </span>
            </div>
            <h1 className="font-headline text-[26px] leading-[32px] font-bold text-on-surface text-balance">
              Información compartida contigo
            </h1>
            <p className="font-body text-[16px] leading-[24px] text-on-surface-variant text-pretty">
              {hasAnyShared
                ? `Tienes permiso para consultar ${sharedSummaryParts.join(', ')}.`
                : 'Por privacidad, todo está apagado por defecto hasta que ella elija qué compartir contigo.'}
            </p>
          </section>

          {!hasAnyShared ? (
            <section className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <Lock className="w-5 h-5 text-secondary shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex flex-col gap-1">
                  <h2 className="font-title text-[20px] leading-[26px] font-bold text-on-surface">
                    Todavía no hay datos compartidos
                  </h2>
                  <p className="font-body text-[16px] leading-[24px] text-on-surface-variant">
                    Activa los permisos que prefieras en la pantalla de Compartir, o prueba cómo se ve con los tres bloques recomendados para Pareja.
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={enablePartnerSample}
                  className="w-full inline-flex items-center justify-center min-h-12 px-5 rounded-xl bg-primary text-on-primary font-label text-[16px] font-bold hover:bg-primary-container transition-colors"
                >
                  Activar vista compartida
                </button>
                <Link
                  href="/compartir"
                  className="w-full inline-flex items-center justify-center min-h-12 px-5 rounded-xl bg-surface-container-low text-on-surface border border-outline-variant font-label text-[16px] font-bold hover:bg-surface-container transition-colors"
                >
                  Configurar en Compartir
                </Link>
              </div>
            </section>
          ) : (
            <div className="flex flex-col gap-6">
              {/* 1. Fecha del ciclo */}
              {perms.fechas && (
                <article className="bg-primary-tint border border-outline-variant rounded-2xl p-6 flex flex-col gap-3">
                  <header className="flex items-start justify-between gap-2">
                    <div className="flex flex-col gap-1">
                      <span className="font-label text-[14px] leading-[18px] font-bold text-on-primary-tint">
                        Fechas del ciclo
                      </span>
                      <h2 className="font-headline text-[22px] leading-[28px] font-bold text-on-primary-tint">
                        Día 14 de 28 · Ciclo regular
                      </h2>
                    </div>
                    <span
                      className="inline-flex shrink-0 items-center justify-center w-10 h-10 rounded-full bg-surface-container-lowest text-primary"
                      aria-hidden="true"
                    >
                      <CalendarRange className="w-5 h-5" />
                    </span>
                  </header>
                  <div className="flex flex-col gap-1.5 pt-2.5 border-t border-outline-variant">
                    <p className="font-body text-[16px] leading-[24px] text-on-primary-tint">
                      <strong>Última regla:</strong> del 1 al 5 de diciembre.
                    </p>
                    <p className="font-body text-[16px] leading-[24px] text-on-primary-tint">
                      <strong>Próxima estimada:</strong> alrededor del 25 de diciembre.
                    </p>
                  </div>
                </article>
              )}

              {/* 2. Toallita higiénica con foto */}
              {perms.toallas && (
                <article className="bg-surface-container-lowest border border-outline-variant rounded-2xl overflow-hidden flex flex-col">
                  {!imgError ? (
                    <div className="relative w-full h-56 bg-surface-container-low">
                      <Image
                        src="/images/toallita_higienica_organica.jpg"
                        alt="Caja verde salvia y crema de toallas higiénicas de algodón orgánico"
                        fill
                        sizes="(max-width: 768px) 100vw, 420px"
                        className="object-cover"
                        referrerPolicy="no-referrer"
                        onError={() => setImgError(true)}
                      />
                    </div>
                  ) : (
                    <div className="w-full h-44 bg-secondary-container/40 flex flex-col items-center justify-center gap-2 p-6 text-on-secondary-container">
                      <PackageCheck className="w-8 h-8" aria-hidden="true" />
                      <span className="font-title text-base font-bold">
                        {state.padBrand}
                      </span>
                    </div>
                  )}

                  <div className="p-6 flex flex-col gap-2">
                    <header className="flex items-start justify-between gap-2">
                      <div className="flex flex-col gap-1">
                        <span className="font-label text-[14px] leading-[18px] font-bold text-on-surface-variant">
                          Toallas higiénicas que usa
                        </span>
                        <h2 className="font-title text-[20px] leading-[26px] font-bold text-on-surface">
                          {state.padBrand}
                        </h2>
                      </div>
                      <span className="text-[13px] font-bold text-on-secondary-container shrink-0">
                        {state.padWings ? 'Con alas' : 'Sin alas'}
                      </span>
                    </header>
                    <p className="font-body text-[16px] leading-[24px] text-on-surface-variant text-pretty">
                      {state.padDetails}
                    </p>
                  </div>
                </article>
              )}

              {/* 3. Anticonceptivos que consume */}
              {perms.anticonceptivos && (
                <article className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-3">
                  <header className="flex items-start justify-between gap-2">
                    <div className="flex flex-col gap-1">
                      <span className="font-label text-[14px] leading-[18px] font-bold text-on-surface-variant">
                        Anticonceptivos que consume
                      </span>
                      <h2 className="font-title text-[20px] leading-[26px] font-bold text-on-surface">
                        {state.usesContraceptives
                          ? [
                              state.contraceptiveType || 'Pastillas',
                              state.contraceptiveBrand,
                            ]
                              .filter(Boolean)
                              .join(' · ')
                          : 'Sin consumo registrado'}
                      </h2>
                    </div>
                    <span
                      className="inline-flex shrink-0 items-center justify-center w-10 h-10 rounded-full bg-primary-tint text-primary"
                      aria-hidden="true"
                    >
                      <Pill className="w-5 h-5" />
                    </span>
                  </header>

                  {state.usesContraceptives ? (
                    <div className="flex flex-col gap-2 pt-2.5 border-t border-outline-variant">
                      {state.contraceptiveSchedule && (
                        <p className="font-body text-[16px] leading-[24px] text-on-surface flex items-center gap-2">
                          <Clock
                            className="w-4 h-4 text-secondary shrink-0"
                            aria-hidden="true"
                          />
                          <span>{state.contraceptiveSchedule}</span>
                        </p>
                      )}
                      {state.contraceptiveNextDate && (
                        <p className="font-body text-[16px] leading-[24px] text-on-surface-variant">
                          <strong>Próxima reposición:</strong>{' '}
                          {state.contraceptiveNextDate}
                        </p>
                      )}
                      {state.contraceptiveNotes && (
                        <p className="font-body text-[15px] leading-[22px] text-on-surface-variant text-pretty">
                          {state.contraceptiveNotes}
                        </p>
                      )}
                      {!state.contraceptiveSchedule &&
                        !state.contraceptiveNotes && (
                          <p className="font-body text-[15px] leading-[22px] text-on-surface-variant">
                            Método activo registrado en su seguimiento diario.
                          </p>
                        )}
                    </div>
                  ) : (
                    <p className="font-body text-[16px] leading-[24px] text-on-surface-variant text-pretty">
                      Actualmente no tiene registrado el consumo de anticonceptivos.
                    </p>
                  )}
                </article>
              )}

              {/* 3. Tratamientos que le alivian */}
              {perms.tratamientos && (
                <article className="bg-secondary-container border border-secondary rounded-2xl p-6 flex flex-col gap-4">
                  <header className="flex items-center gap-2.5">
                    <HeartHandshake
                      className="w-6 h-6 text-on-secondary-container shrink-0"
                      aria-hidden="true"
                    />
                    <h2 className="font-headline text-[22px] leading-[28px] font-bold text-on-secondary-container">
                      Tratamientos que le alivian
                    </h2>
                  </header>

                  <ul className="flex flex-col gap-3">
                    {state.reliefTreatments.map((tip, index) => {
                      const IconComp =
                        index === 0 ? Flame : index === 1 ? Coffee : Moon;
                      return (
                        <li key={tip} className="flex items-start gap-2.5">
                          <IconComp
                            className="w-5 h-5 text-on-secondary-container shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span className="font-body text-[16px] leading-[24px] text-on-secondary-container">
                            {tip}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </article>
              )}

              {/* 4. Visitas médicas (solo si ella lo activa explícitamente) */}
              {perms.visitas && state.medicalVisits.length > 0 && (
                <article className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-3">
                  <header className="flex items-center gap-2.5">
                    <Stethoscope
                      className="w-5 h-5 text-secondary shrink-0"
                      aria-hidden="true"
                    />
                    <h2 className="font-headline text-[22px] leading-[28px] font-bold text-on-surface">
                      Visitas médicas compartidas
                    </h2>
                  </header>
                  <div className="flex flex-col gap-2">
                    {state.medicalVisits.map((visit) => (
                      <div
                        key={visit.id}
                        className="p-3.5 rounded-xl bg-secondary-container/60 border border-secondary/30"
                      >
                        <p className="font-label text-[13px] font-bold text-on-secondary-container tabular-nums">
                          {visit.displayDatetime}
                        </p>
                        <p className="font-title text-[16px] font-bold text-on-surface">
                          {visit.title}
                        </p>
                      </div>
                    ))}
                  </div>
                </article>
              )}
            </div>
          )}
        </main>

        {/* Footer Privacy Note */}
        <footer className="px-5 pb-6 pt-1">
          <div className="flex items-center gap-2.5 p-4 rounded-2xl bg-surface-container-low border border-outline-variant">
            <Lock
              className="w-5 h-5 text-on-surface-variant shrink-0"
              aria-hidden="true"
            />
            <p className="font-body text-[14px] leading-[18px] font-bold text-on-surface-variant">
              {perms.visitas
                ? 'Tus notas diarias privadas nunca se muestran en esta vista.'
                : 'Las visitas médicas y notas diarias son privadas y no aparecen en esta vista.'}
            </p>
          </div>
        </footer>
      </div>
    </AppShell>
  );
}
