'use client';

import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Droplets,
  Plus,
  Stethoscope,
} from 'lucide-react';
import { DEFAULT_DATE_KEY } from '@/lib/femality-types';
import { useFemality } from './FemalityProvider';
import { AppShell } from './AppShell';

const MONTH_NAMES_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const MONTH_NAMES_LOWER = MONTH_NAMES_ES.map((m) => m.toLowerCase());

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

function makeDateKey(year: number, monthIndex: number, day: number) {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

export function CalendarioView() {
  const { state, saveNote, togglePeriodDay, addMedicalVisit } = useFemality();

  // Default to December 2026 to match the Stitch design artifact
  const [year, setYear] = useState(2026);
  const [monthIndex, setMonthIndex] = useState(11); // 0-indexed: 11 = December
  const [selectedDateKey, setSelectedDateKey] = useState(DEFAULT_DATE_KEY);
  const [draftNoteOverride, setDraftNoteOverride] = useState<{
    key: string;
    value: string;
  } | null>(null);
  const [noteSavedFeedback, setNoteSavedFeedback] = useState(false);

  const [showAddVisit, setShowAddVisit] = useState(false);
  const [visitDate, setVisitDate] = useState('2026-12-22');
  const [visitTime, setVisitTime] = useState('11:00');
  const [visitTitle, setVisitTitle] = useState('');
  const [visitNotes, setVisitNotes] = useState('');

  const draftNote =
    draftNoteOverride && draftNoteOverride.key === selectedDateKey
      ? draftNoteOverride.value
      : (state.notes[selectedDateKey] ?? '');

  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  // Convert Sunday=0..Saturday=6 into Monday-first offset 0..6
  const firstJsDay = new Date(year, monthIndex, 1).getDay();
  const mondayFirstOffset = (firstJsDay + 6) % 7;

  const handlePrevMonth = () => {
    if (monthIndex === 0) {
      setYear((y) => y - 1);
      setMonthIndex(11);
    } else {
      setMonthIndex((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (monthIndex === 11) {
      setYear((y) => y + 1);
      setMonthIndex(0);
    } else {
      setMonthIndex((m) => m + 1);
    }
  };

  const handleSelectDay = (dateKey: string) => {
    setSelectedDateKey(dateKey);
    setDraftNoteOverride(null);
    setNoteSavedFeedback(false);
  };

  const handleSaveNote = () => {
    saveNote(selectedDateKey, draftNote);
    setDraftNoteOverride(null);
    setNoteSavedFeedback(true);
  };

  const handleAddVisit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitTitle.trim() || !visitDate) return;
    const [vy, vm, vd] = visitDate.split('-').map(Number);
    const monthLabel = MONTH_NAMES_LOWER[(vm || 1) - 1] ?? 'diciembre';
    const weekdayNames = [
      'Domingo',
      'Lunes',
      'Martes',
      'Miércoles',
      'Jueves',
      'Viernes',
      'Sábado',
    ];
    const weekday = weekdayNames[new Date(vy, (vm || 1) - 1, vd || 1).getDay()];
    const displayDatetime = `${weekday}, ${vd} de ${monthLabel} · ${visitTime || '10:00'}`;

    addMedicalVisit({
      date: visitDate,
      displayDatetime,
      title: visitTitle.trim(),
      notes: visitNotes.trim(),
    });
    setVisitTitle('');
    setVisitNotes('');
    setShowAddVisit(false);
  };

  const [, selMonthStr, selDayStr] = selectedDateKey.split('-');
  const selDayNum = Number(selDayStr);
  const selMonthName = MONTH_NAMES_LOWER[(Number(selMonthStr) || 1) - 1] ?? 'diciembre';
  const isSelectedPeriodDay = state.periodDays.includes(selectedDateKey);

  return (
    <AppShell>
      <div className="flex flex-col gap-6">
        {/* Month Header */}
        <section className="flex items-center justify-between gap-2">
          <h1 className="font-headline text-[26px] leading-[32px] md:text-[34px] md:leading-[40px] font-bold text-on-surface">
            {MONTH_NAMES_ES[monthIndex]} {year}
          </h1>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Mes anterior"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-surface-container-low border border-outline-variant text-on-surface hover:bg-surface-container transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Mes siguiente"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-surface-container-low border border-outline-variant text-on-surface hover:bg-surface-container transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* Responsive 2-column desktop / 1-column mobile layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Calendar Card */}
          <section className="md:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
            {/* Weekday Headers */}
            <div className="grid grid-cols-7 text-center gap-1">
              {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((day) => (
                <span
                  key={day}
                  className="font-label text-[12px] leading-4 font-bold text-on-surface-variant"
                >
                  {day}
                </span>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1 text-center">
              {Array.from({ length: mondayFirstOffset }).map((_, idx) => (
                <div key={`empty-${idx}`} />
              ))}

              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const dayNum = idx + 1;
                const dateKey = makeDateKey(year, monthIndex, dayNum);
                const isPeriod = state.periodDays.includes(dateKey);
                const hasVisit = state.medicalVisits.some((v) => v.date === dateKey);
                const hasNote = Boolean(state.notes[dateKey]?.trim());
                const isToday = dateKey === DEFAULT_DATE_KEY;
                const isSelected = dateKey === selectedDateKey;

                let cellStyle =
                  'bg-surface text-on-surface font-body text-[16px] hover:bg-surface-container-low';
                let dotColor = 'bg-on-surface-variant';

                if (isPeriod) {
                  cellStyle = 'bg-primary text-on-primary font-label font-bold';
                  dotColor = 'bg-on-primary';
                } else if (hasVisit) {
                  cellStyle =
                    'bg-secondary-container text-on-secondary-container border border-secondary font-label font-bold';
                  dotColor = 'bg-secondary';
                }

                if (isSelected) {
                  if (isPeriod) {
                    cellStyle =
                      'bg-primary text-on-primary ring-2 ring-offset-2 ring-primary font-label font-bold';
                  } else if (hasVisit) {
                    cellStyle =
                      'bg-secondary-container text-on-secondary-container border-2 border-primary font-label font-bold';
                  } else {
                    cellStyle =
                      'bg-primary-tint border-2 border-primary text-on-primary-tint font-label font-bold';
                    dotColor = 'bg-primary';
                  }
                }

                return (
                  <button
                    key={dateKey}
                    type="button"
                    aria-current={isToday ? 'date' : undefined}
                    aria-pressed={isSelected}
                    aria-label={`${dayNum} de ${MONTH_NAMES_LOWER[monthIndex]}${
                      isPeriod ? ', día de regla' : ''
                    }${hasVisit ? ', visita médica' : ''}${
                      hasNote ? ', con anotación' : ''
                    }`}
                    onClick={() => handleSelectDay(dateKey)}
                    className={`h-11 rounded-xl flex flex-col items-center justify-center tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${cellStyle}`}
                  >
                    <span>{dayNum}</span>
                    {(hasNote || hasVisit) && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full mt-0.5 ${dotColor}`}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-outline-variant">
              <div className="flex items-center gap-1.5">
                <span
                  className="w-3.5 h-3.5 rounded-sm bg-primary inline-block"
                  aria-hidden="true"
                />
                <span className="font-label text-[14px] leading-[18px] font-bold text-on-surface">
                  Días de regla
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  className="w-3.5 h-3.5 rounded-sm bg-secondary-container border border-secondary inline-block"
                  aria-hidden="true"
                />
                <span className="font-label text-[14px] leading-[18px] font-bold text-on-surface">
                  Visita médica
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full bg-on-surface-variant inline-block"
                  aria-hidden="true"
                />
                <span className="font-label text-[14px] leading-[18px] font-bold text-on-surface">
                  Anotación
                </span>
              </div>
            </div>
          </section>

          {/* Right Column: Daily Annotation + Medical Visits */}
          <div className="md:col-span-5 flex flex-col gap-6">
            {/* Anotación diaria */}
            <section className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h2 className="font-title text-[20px] leading-[26px] font-bold text-on-surface">
                  Anotación · {selDayNum} de {selMonthName}
                </h2>
                {noteSavedFeedback && (
                  <span className="font-label text-[13px] font-bold text-secondary">
                    Guardada
                  </span>
                )}
              </div>

              <label htmlFor="daily-note" className="sr-only">
                Anotación diaria
              </label>
              <textarea
                id="daily-note"
                rows={3}
                value={draftNote}
                onChange={(e) => {
                  setDraftNoteOverride({
                    key: selectedDateKey,
                    value: e.target.value,
                  });
                  setNoteSavedFeedback(false);
                }}
                placeholder="Escribe cómo te sentiste hoy, qué te ayudó o cualquier detalle que quieras recordar..."
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant text-on-surface font-body text-[16px] leading-[24px] p-3 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />

              <div className="flex items-center justify-between gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => togglePeriodDay(selectedDateKey)}
                  aria-pressed={isSelectedPeriodDay}
                  className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border font-label text-[14px] font-bold transition-colors whitespace-nowrap ${
                    isSelectedPeriodDay
                      ? 'bg-primary-tint border-primary text-on-primary-tint'
                      : 'bg-surface-container-low border-outline-variant text-on-surface hover:bg-surface-container'
                  }`}
                >
                  <Droplets className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {isSelectedPeriodDay ? 'Día de regla marcado' : 'Marcar día de regla'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveNote}
                  className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl bg-surface-container-low text-on-surface border border-outline-variant font-label text-[16px] font-bold hover:bg-surface-container transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  Guardar anotación
                </button>
              </div>
            </section>

            {/* Visitas médicas */}
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-2">
                  <h2 className="font-title text-[20px] leading-[26px] font-bold text-on-surface">
                    Visitas médicas
                  </h2>
                  <span className="text-[13px] font-bold text-on-secondary-container tabular-nums">
                    · {state.medicalVisits.length}{' '}
                    {state.medicalVisits.length === 1 ? 'programada' : 'programadas'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddVisit((prev) => !prev)}
                  className="inline-flex items-center gap-1 min-h-[44px] px-3 py-1.5 rounded-xl bg-surface-container-low border border-outline-variant text-on-surface font-label text-[14px] font-bold hover:bg-surface-container transition-colors whitespace-nowrap"
                >
                  <Plus className="w-4 h-4 text-primary" aria-hidden="true" />
                  <span>{showAddVisit ? 'Cancelar' : 'Agregar'}</span>
                </button>
              </div>

              {showAddVisit && (
                <form
                  onSubmit={handleAddVisit}
                  className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-4 flex flex-col gap-3"
                >
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="visit-date"
                        className="font-label text-[13px] font-bold text-on-surface-variant"
                      >
                        Fecha
                      </label>
                      <input
                        id="visit-date"
                        type="date"
                        required
                        value={visitDate}
                        onChange={(e) => setVisitDate(e.target.value)}
                        className="rounded-xl bg-surface-container-low border border-outline-variant px-3 py-2 text-sm text-on-surface"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="visit-time"
                        className="font-label text-[13px] font-bold text-on-surface-variant"
                      >
                        Hora
                      </label>
                      <input
                        id="visit-time"
                        type="time"
                        value={visitTime}
                        onChange={(e) => setVisitTime(e.target.value)}
                        className="rounded-xl bg-surface-container-low border border-outline-variant px-3 py-2 text-sm text-on-surface"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="visit-title"
                      className="font-label text-[13px] font-bold text-on-surface-variant"
                    >
                      Motivo o especialista
                    </label>
                    <input
                      id="visit-title"
                      type="text"
                      required
                      placeholder="Ej. Control ginecológico con Dra. Ruiz"
                      value={visitTitle}
                      onChange={(e) => setVisitTitle(e.target.value)}
                      className="rounded-xl bg-surface-container-low border border-outline-variant px-3 py-2 text-base text-on-surface"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="visit-notes"
                      className="font-label text-[13px] font-bold text-on-surface-variant"
                    >
                      Recordatorio (opcional)
                    </label>
                    <input
                      id="visit-notes"
                      type="text"
                      placeholder="Ej. Llevar dudas anotadas"
                      value={visitNotes}
                      onChange={(e) => setVisitNotes(e.target.value)}
                      className="rounded-xl bg-surface-container-low border border-outline-variant px-3 py-2 text-base text-on-surface"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full min-h-[44px] rounded-xl bg-primary text-on-primary font-label text-[15px] font-bold hover:bg-primary-container transition-colors"
                  >
                    Guardar visita médica
                  </button>
                </form>
              )}

              <div className="flex flex-col gap-3">
                {state.medicalVisits.map((visit) => (
                  <article
                    key={visit.id}
                    className="bg-secondary-container border border-secondary rounded-2xl p-4 flex items-start gap-3.5"
                  >
                    <Stethoscope
                      className="w-5 h-5 text-on-secondary-container shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="flex flex-col gap-1">
                      <span className="font-label text-[14px] leading-[18px] font-bold text-on-secondary-container tabular-nums">
                        {visit.displayDatetime}
                      </span>
                      <h3 className="font-title text-[18px] leading-[24px] font-bold text-on-secondary-container">
                        {visit.title}
                      </h3>
                      {visit.notes && (
                        <p className="font-body text-[16px] leading-[24px] text-on-secondary-container">
                          {visit.notes}
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
