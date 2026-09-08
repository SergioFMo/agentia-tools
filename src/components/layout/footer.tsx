'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Sparkles } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { NewsletterForm } from '@/components/newsletter-form';

export function Footer() {
  const { t } = useLanguage();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-dark text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <Image src="/logo-lg.png" alt="Agentia Tools" width={36} height={36} className="rounded-lg" />
              <span className="text-xl font-bold">Agentia Tools</span>
            </Link>
            <p className="text-sm text-gray-400">
              {t.footer.directory}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">{t.footer.quickLinks}</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link href="/herramientas" className="hover:text-accent transition-colors">{t.nav.tools}</Link></li>
              <li><Link href="/recomendador" className="hover:text-accent transition-colors">{t.nav.recommender}</Link></li>
              <li><Link href="/comparativas" className="hover:text-accent transition-colors">{t.nav.comparisons}</Link></li>
              <li><Link href="/precios" className="hover:text-accent transition-colors">{t.nav.pricing}</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold mb-4">{t.footer.legal}</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link href="/privacidad" className="hover:text-accent transition-colors">{t.footer.privacy}</Link></li>
              <li><Link href="/terminos" className="hover:text-accent transition-colors">{t.footer.terms}</Link></li>
              <li><Link href="/cookies" className="hover:text-accent transition-colors">{t.footer.cookies}</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-semibold mb-4">{t.footer.newsletterTitle}</h4>
            <p className="text-xs text-gray-400 mb-3 leading-relaxed">
              {t.footer.newsletterDesc}
            </p>
            <NewsletterForm />
            <p className="text-[11px] text-gray-500 mt-3">
              <a href="mailto:synaptialab@gmail.com" className="hover:text-accent transition-colors">synaptialab@gmail.com</a>
              {' · '}
              <Link href="/sobre-nosotros" className="hover:text-accent transition-colors">{t.footer.aboutUs}</Link>
            </p>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-700 text-center text-sm text-gray-400">
          <p>© {currentYear} Agentia Tools. {t.footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
}