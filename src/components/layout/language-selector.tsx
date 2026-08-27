'use client';
import { useState, useEffect } from 'react';

const LANG_KEY = 'agentia-lang';

export function useLanguage() {
  const [lang, setLang] = useState('es');
  
  useEffect(() => {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved) setLang(saved);
    else {
      const browserLang = navigator.language.startsWith('en') ? 'en' : 'es';
      setLang(browserLang);
    }
  }, []);

  const toggleLang = () => {
    const newLang = lang === 'es' ? 'en' : 'es';
    setLang(newLang);
    localStorage.setItem(LANG_KEY, newLang);
    document.cookie = `agentia-lang=${newLang};path=/;max-age=31536000`;
    // Force re-render by dispatching custom event
    window.dispatchEvent(new Event('langchange'));
  };

  return { lang, setLang, toggleLang, isSpanish: lang === 'es' };
}

export function LanguageSelector() {
  const { lang, toggleLang } = useLanguage();
  
  return (
    <button
      onClick={toggleLang}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium hover:bg-muted transition-colors border border-border/50"
      title={lang === 'es' ? 'Switch to English' : 'Cambiar a Español'}
    >
      <span className={lang === 'en' ? 'text-foreground' : 'text-muted-foreground'}>EN</span>
      <span className="text-muted-foreground">|</span>
      <span className={lang === 'es' ? 'text-foreground' : 'text-muted-foreground'}>ES</span>
    </button>
  );
}