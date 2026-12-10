'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  CalendarDays,
  CalendarRange,
  Flower2,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { OfflineIndicator } from './OfflineIndicator';

interface AppShellProps {
  children: React.ReactNode;
  hideChrome?: boolean;
}

export function AppShell({ children, hideChrome = false }: AppShellProps) {
  const pathname = usePathname();

  if (hideChrome) {
    return (
      <div className="min-h-screen bg-surface text-on-surface">
        <OfflineIndicator />
        {children}
      </div>
    );
  }

  const isHoy = pathname === '/';
  const isCalendario = pathname.startsWith('/calendario');
  const isCompartir = pathname.startsWith('/compartir');

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col pb-24 md:pb-12">
      <OfflineIndicator />

      {/* Top App Shell Header — faithful mobile shell, expands cleanly on desktop */}
      <header className="w-full border-b border-outline-variant bg-surface">
        <div className="max-w-md md:max-w-5xl mx-auto px-5 md:px-8 pt-6 md:pt-4 pb-4 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Brand mark */}
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
          >
            <span
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-primary-tint text-primary shrink-0"
              aria-hidden="true"
            >
              <Flower2 className="w-5 h-5" />
            </span>
            <span className="font-headline text-[22px] leading-7 font-bold text-on-surface">
              Femality
            </span>
          </Link>

          {/* Zone 2: Desktop navigation links (clean typography, single-line) */}
          <nav
            aria-label="Navegación principal escritorio"
            className="hidden md:flex items-center gap-6 text-sm font-bold"
          >
            <Link
              href="/"
              className={`py-1.5 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                isHoy
                  ? 'text-primary border-primary'
                  : 'text-on-surface-variant border-transparent hover:text-on-surface'
              }`}
            >
              Hoy
            </Link>
            <Link
              href="/calendario"
              className={`py-1.5 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                isCalendario
                  ? 'text-primary border-primary'
                  : 'text-on-surface-variant border-transparent hover:text-on-surface'
              }`}
            >
              Calendario
            </Link>
            <Link
              href="/compartir"
              className={`py-1.5 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                isCompartir
                  ? 'text-primary border-primary'
                  : 'text-on-surface-variant border-transparent hover:text-on-surface'
              }`}
            >
              Compartir
            </Link>
            <Link
              href="/vista-pareja"
              className="py-1.5 whitespace-nowrap shrink-0 transition-colors border-b-2 text-on-surface-variant border-transparent hover:text-on-surface"
            >
              Vista de Pareja
            </Link>
          </nav>

          {/* Zone 3: Stage selector button + optional PWA install */}
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />
            <Link
              href="/etapa"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-full bg-surface-container-low border border-outline-variant text-on-surface font-label text-[14px] font-bold hover:bg-surface-container transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <SlidersHorizontal className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <span>Mi etapa</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-md md:max-w-5xl mx-auto px-5 md:px-8 py-6 md:py-8">
        {children}
      </main>

      {/* Mobile Bottom Navigation Bar (exact 3 tabs matching Stitch designs) */}
      <nav
        aria-label="Navegación principal"
        className="md:hidden fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-surface-container-lowest/95 backdrop-blur-md border-t border-outline-variant z-20"
      >
        <div className="grid grid-cols-3">
          <Link
            href="/"
            aria-current={isHoy ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-1 py-2 min-h-16 transition-colors ${
              isHoy
                ? 'text-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <CalendarDays
              className="w-6 h-6"
              strokeWidth={isHoy ? 2.4 : 1.9}
              aria-hidden="true"
            />
            <span className="font-label text-[14px] leading-[18px] font-bold">
              Hoy
            </span>
          </Link>

          <Link
            href="/calendario"
            aria-current={isCalendario ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-1 py-2 min-h-16 transition-colors ${
              isCalendario
                ? 'text-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <CalendarRange
              className="w-6 h-6"
              strokeWidth={isCalendario ? 2.4 : 1.9}
              aria-hidden="true"
            />
            <span className="font-label text-[14px] leading-[18px] font-bold">
              Calendario
            </span>
          </Link>

          <Link
            href="/compartir"
            aria-current={isCompartir ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-1 py-2 min-h-16 transition-colors ${
              isCompartir
                ? 'text-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <Users
              className="w-6 h-6"
              strokeWidth={isCompartir ? 2.4 : 1.9}
              aria-hidden="true"
            />
            <span className="font-label text-[14px] leading-[18px] font-bold">
              Compartir
            </span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
