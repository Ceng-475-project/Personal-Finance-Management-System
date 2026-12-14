/**
 * Small floating TR / EN switch, used on public pages (login/register).
 */
import { useLanguage } from '../context/LanguageContext.jsx';

function LanguageSwitcher() {
  const { language, toggleLanguage } = useLanguage();
  return (
    <button className="lang-switch" onClick={toggleLanguage} title="Language / Dil">
      {language === 'en' ? '🇹🇷 TR' : '🇬🇧 EN'}
    </button>
  );
}

export default LanguageSwitcher;
