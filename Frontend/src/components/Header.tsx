import { FileText, Globe, ShieldCheck } from 'lucide-react';
import { isMockMode, isLoggedIn } from '@/lib/api';
import { useI18n } from '@/i18n/I18nContext';
import LanguageSelector from '@/components/LanguageSelector';
import type { Screen } from '@/types';

interface HeaderProps {
  onNavigate?: (screen: Screen) => void;
}

export default function Header({ onNavigate }: HeaderProps) {
  const { t } = useI18n();

  return (
    <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
        <div className="flex items-center gap-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-600 shadow-md">
            <ShieldCheck className="text-white" size={20} />
          </div>
          <div>
            <p className="text-xl font-semibold leading-tight text-[#0f1115]">{t('header.brand')}</p>
            <p className="text-[11px] font-medium leading-tight text-gray-500">
              {t('header.tagline')}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {onNavigate && (
            <button
              onClick={() => onNavigate('public-feed')}
              className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-primary-600"
            >
              <Globe size={16} />
              <span className="hidden sm:inline">{t('header.publicIssues')}</span>
            </button>
          )}
          {onNavigate && isLoggedIn() && (
            <button
              onClick={() => onNavigate('my-complaints')}
              className="flex items-center gap-1.5 rounded-full bg-primary-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-primary-700 transition"
            >
              <FileText size={16} />
              <span className="hidden sm:inline">{t('header.myComplaints')}</span>
            </button>
          )}
          {isMockMode && (
            <span className="hidden rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-200 sm:inline">
              {t('header.demoMode')}
            </span>
          )}
          <LanguageSelector />
        </div>
      </div>
    </header>
  );
}
