'use client';

import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '@/hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-full bg-primary-tint border border-primary/30 text-on-primary-tint text-sm font-bold hover:bg-primary hover:text-on-primary transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Instalar app</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-full bg-surface-container-low border border-outline-variant text-on-surface text-sm font-bold hover:bg-surface-container transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Download className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
          <span>Instalar</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-on-surface/50 p-5"
          >
            <div className="w-full max-w-sm rounded-2xl bg-surface border border-outline-variant p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <h2
                  id="ios-install-title"
                  className="font-headline text-[22px] leading-7 font-bold text-on-surface"
                >
                  Instalar en iPhone o iPad
                </h2>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Cerrar instrucciones"
                  className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-surface-container-low text-on-surface hover:bg-surface-container"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
              <ol className="flex flex-col gap-2 text-base text-on-surface-variant list-decimal pl-5">
                <li>
                  Toca el botón <strong className="text-on-surface inline-flex items-center gap-1">Compartir <Share className="w-4 h-4 inline" aria-hidden="true" /></strong> en la barra de Safari.
                </li>
                <li>
                  Desliza hacia abajo y selecciona{' '}
                  <strong className="text-on-surface">Añadir a pantalla de inicio</strong>.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-primary text-on-primary font-bold text-base hover:bg-primary-container transition-colors"
              >
                Entendido
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
