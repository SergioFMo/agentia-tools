'use client';

import { useState } from 'react';
import { useLanguage } from '@/lib/i18n';

/**
 * Formulario de captura de emails para la newsletter.
 * - POST a /api/subscribe (valida y persiste en Supabase, service role).
 * - Bilingüe vía LanguageContext.
 * - Sin doble opt-in por ahora (no hay sistema de envío aún); el aviso de
 *   privacidad enlaza a /privacidad. Cuando se integre Brevo/Resend se
 *   activará el email de confirmación.
 */
export function NewsletterForm() {
  const { t, locale } = useLanguage();
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'ok' | 'already' | 'error'>('idle');

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (state === 'loading') return;
    setState('loading');
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, locale }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setState(data.already ? 'already' : 'ok');
        if (!data.already) setEmail('');
      } else if (res.status === 429) {
        setState('error'); // rate limit
      } else {
        setState('error');
      }
    } catch {
      setState('error');
    }
  }

  const inputBase =
    'w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder:text-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-accent';

  return (
    <form onSubmit={onSubmit} className="space-y-2" noValidate>
      {state !== 'ok' && state !== 'already' && (
        <>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t.footer.newsletterPlaceholder}
            aria-label={t.footer.newsletterTitle}
            className={inputBase}
          />
          <button
            type="submit"
            disabled={state === 'loading'}
            className="w-full inline-flex items-center justify-center rounded-lg text-sm font-medium bg-primary text-primary-foreground h-9 px-4 hover:bg-primary/90 transition-colors disabled:opacity-60"
          >
            {state === 'loading' ? '…' : t.footer.newsletterCta}
          </button>
        </>
      )}
      {state === 'ok' && (
        <p className="text-sm text-green-400" role="status">
          ✓ {t.footer.newsletterOk}
        </p>
      )}
      {state === 'already' && (
        <p className="text-sm text-gray-400" role="status">
          {t.footer.newsletterAlready}
        </p>
      )}
      {state === 'error' && (
        <p className="text-sm text-red-400" role="alert">
          {t.footer.newsletterError}
        </p>
      )}
      {state !== 'ok' && state !== 'already' && (
        <p className="text-[11px] text-gray-500 leading-snug">{t.footer.newsletterHint}</p>
      )}
    </form>
  );
}
