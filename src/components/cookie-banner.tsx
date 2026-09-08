'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { gtagConsentGranted } from './google-analytics';

const COOKIE_CONSENT = 'agentia_cookie_consent';

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = document.cookie
      .split('; ')
      .find(row => row.startsWith(COOKIE_CONSENT + '='));
    if (!consent) {
      // Small delay so it doesn't flash on initial render
      const t = setTimeout(() => setVisible(true), 100);
      return () => clearTimeout(t);
    }
  }, []);

  function accept() {
    document.cookie = `${COOKIE_CONSENT}=accepted; max-age=31536000; path=/; SameSite=Lax`;
    gtagConsentGranted(); // activa GA4 solo con consentimiento explícito
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 pointer-events-none">
      <div className="container mx-auto pointer-events-auto">
        <div className="bg-card border border-border rounded-xl shadow-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 max-w-4xl mx-auto">
          <div className="flex-1">
            <p className="text-sm text-muted-foreground leading-relaxed">
              Utilizamos cookies propias para el funcionamiento del sitio (idioma, votos) y cookies analíticas básicas con tu consentimiento.{' '}
              <Link href="/cookies" className="underline hover:text-foreground transition-colors">
                Más información
              </Link>
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={accept}
              className="inline-flex items-center justify-center rounded-lg text-sm font-medium bg-primary text-primary-foreground shadow-sm h-9 px-4 hover:bg-primary/90 transition-colors"
            >
              Aceptar
            </button>
            <button
              onClick={() => setVisible(false)}
              aria-label="Cerrar"
              className="text-muted-foreground hover:text-foreground transition-colors p-1"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
