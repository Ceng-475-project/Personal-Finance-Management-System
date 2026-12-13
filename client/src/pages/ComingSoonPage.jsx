/**
 * Placeholder shown for sidebar routes whose modules are planned for steps 6–13.
 * Props: titleKey (i18n key for the page name)
 */
import { Link } from 'react-router-dom';
import Button from '../components/Button.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

function ComingSoonPage({ titleKey }) {
  const { t } = useLanguage();
  return (
    <div className="card empty-state">
      <h2>{t('comingSoon.title', { page: t(titleKey) })}</h2>
      <p className="text-muted">{t('comingSoon.description')}</p>
      <Link to="/">
        <Button variant="primary">{t('comingSoon.backToDashboard')}</Button>
      </Link>
    </div>
  );
}

export default ComingSoonPage;
