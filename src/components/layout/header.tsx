'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sparkles, Menu, X, Languages } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export function Header() {
  const { t } = useLanguage();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navItems = [
    { label: t.nav.tools, href: '/herramientas' },
    { label: t.nav.recommender, href: '/recomendador' },
    { label: t.nav.comparisons, href: '/comparativas' },
    { label: t.nav.pricing, href: '/precios' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-4">
        <div className="flex h-20 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <Image src="/logo-lg.png" alt="Agentia Tools" width={72} height={72} className="rounded-lg" />
            <span className="text-3xl font-bold text-primary tracking-tight">Agentia Tools</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-3">
            <LanguageToggle />
            <Link
              href="/recomendador"
              className="inline-flex items-center justify-center rounded-lg text-sm font-medium hover:bg-muted h-7 gap-1 px-2.5"
            >
              <Sparkles className="mr-2 h-4 w-4" />
              {t.cta.tryRecommender}
            </Link>
            <Link
              href="/precios"
              className="inline-flex items-center justify-center rounded-lg text-sm font-medium hover:bg-muted h-7 gap-1 px-2.5"
            >
              {t.cta.viewPricing}
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-border">
            <nav className="flex flex-col gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              <div className="flex flex-col gap-2 pt-4">
                <div className="flex items-center justify-between px-1 py-1">
                  <span className="text-xs font-medium text-muted-foreground">Idioma / Language</span>
                  <LanguageToggle />
                </div>
                <Link
                  href="/recomendador"
                  className="inline-flex items-center justify-center rounded-lg border border-input bg-background hover:bg-muted text-sm font-medium h-8 gap-1.5 px-2.5 w-full"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Sparkles className="mr-2 h-4 w-4" />
                  {t.cta.tryRecommender}
                </Link>
                <Link
                  href="/precios"
                  className="inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground text-sm font-medium h-8 gap-1.5 px-2.5 w-full hover:bg-primary/80"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {t.cta.viewPricing}
                </Link>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}

function LanguageToggle() {
  const { locale, setLocale } = useLanguage();

  const seg = (code: 'es' | 'en', label: string) => (
    <button
      key={code}
      type="button"
      onClick={() => setLocale(code)}
      aria-pressed={locale === code}
      title={code === 'es' ? 'Ver en Español' : 'View in English'}
      className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors ${
        locale === code
          ? 'bg-primary text-primary-foreground shadow-sm'
          : 'text-muted-foreground hover:text-foreground'
      }`}
    >
      {label}
      {locale === code && <span className="ml-1" aria-hidden>✓</span>}
    </button>
  );

  return (
    <div
      role="group"
      aria-label="Idioma / Language"
      className="flex items-center gap-0.5 p-0.5 rounded-lg bg-muted border border-border/50"
    >
      <Languages className="h-3.5 w-3.5 text-muted-foreground mx-1" aria-hidden />
      {seg('en', 'EN')}
      {seg('es', 'ES')}
    </div>
  );
}