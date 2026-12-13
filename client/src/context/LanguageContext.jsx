/**
 * LanguageContext – TR / EN switching.
 * t('auth.loginTitle', { name: 'Ali' }) looks up a nested key in the
 * active dictionary and replaces {placeholders}.
 */
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import en from '../i18n/en.js';
import tr from '../i18n/tr.js';

const dictionaries = { en, tr };
const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => localStorage.getItem('fintrack_lang') || 'en');

  useEffect(() => {
    localStorage.setItem('fintrack_lang', language);
    document.documentElement.lang = language;
  }, [language]);

  const t = useCallback(
    (key, params = {}) => {
      // walk the nested object: 'auth.loginTitle' -> dict.auth.loginTitle
      const value = key.split('.').reduce((obj, part) => obj?.[part], dictionaries[language]);
      if (typeof value !== 'string') return value ?? key;
      return value.replace(/\{(\w+)\}/g, (_, name) => params[name] ?? `{${name}}`);
    },
    [language]
  );

  const toggleLanguage = () => setLanguage((l) => (l === 'en' ? 'tr' : 'en'));

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
