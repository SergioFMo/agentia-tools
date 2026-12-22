'use client';
import { useLanguageValue } from '@/lib/use-local-storage-value';

const LANG_KEY = 'agentia-lang';

export function useLanguage() {
  // Read through useSyncExternalStore rather than useEffect + setState:
  // React 19 rejects synchronous setState inside an effect (cascading render).
  // The hook returns `null` when nothing is stored, so the browser language
  // is used as the fallback.
  const [storedLang, setLang] = useLanguageValue<string>(LANG_KEY);
  // `navigator` does not exist on the server — the hook is only ever called
  // from client components, but the guard keeps the module import-safe.
  const lang =
    storedLang ??
    (typeof navigator !== 'undefined' && navigator.language.startsWith('en') ? 'en' : 'es');

  const toggleLang = () => {
    const newLang = lang === 'es' ? 'en' : 'es';
    setLang(newLang);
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