'use client';

import Script from 'next/script';
import { useEffect } from 'react';

/**
 * Google Analytics 4 con Consent Mode v2 (RGPD).
 *
 * - gtag.js se carga siempre (Consent Mode básico), pero arranca con TODOS
 *   los consentimientos DENEGADOS: no se escriben cookies de medición.
 * - Cuando el usuario acepta el banner de cookies, `gtagConsentGranted()`
 *   (llamado desde cookie-banner.tsx) activa la medición completa.
 * - Visitantes que ya aceptaron antes: el useEffect re-activa al cargar.
 *
 * El estado 'denied' por defecto se declara DENTRO del script inline y antes
 * de gtag('config') para garantizar el orden (requisito de Consent Mode).
 */
export const GA_MEASUREMENT_ID = 'G-2GPP6KQYP9';
export const COOKIE_CONSENT = 'agentia_cookie_consent';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function dlPush(...args: unknown[]) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(args);
}

/**
 * Activa la medición tras el consentimiento explícito del usuario.
 * Carga gtag.js bajo demanda: usuarios sin consentimiento no descargan
 * ningún byte de Google (ahorra ~170KB y mejora Lighthouse).
 */
export function gtagConsentGranted() {
  dlPush('consent', 'update', {
    ad_storage: 'granted',
    ad_user_data: 'granted',
    ad_personalization: 'granted',
    analytics_storage: 'granted',
  });
  dlPush('js', new Date());
  dlPush('config', GA_MEASUREMENT_ID, { anonymize_ip: true });
  if (document.getElementById('ga4-gtag-src')) return; // ya cargado
  const s = document.createElement('script');
  s.id = 'ga4-gtag-src';
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(s);
}

export default function GoogleAnalytics() {
  useEffect(() => {
    // Usuario que ya aceptó en una visita anterior → re-activar medición.
    const consent = document.cookie
      .split('; ')
      .find((row) => row.startsWith(COOKIE_CONSENT + '='));
    if (consent?.includes('accepted')) gtagConsentGranted();
  }, []);

  return (
    <Script id="ga4-consent-init" strategy="afterInteractive">
      {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = window.gtag || gtag;
gtag('consent', 'default', {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied'
});`}
    </Script>
  );
}
