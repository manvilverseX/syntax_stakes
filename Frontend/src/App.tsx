import { useState } from 'react';
import { ClipboardList, Home as HomeIcon, MapPin, Search } from 'lucide-react';
import type { Screen } from '@/types';
import Header from '@/components/Header';
import Home from '@/screens/Home';
import Report from '@/screens/Report';
import Track from '@/screens/Track';
import MyComplaints from '@/screens/MyComplaints';
import MapView from '@/screens/MapView';
import PublicFeed from '@/screens/PublicFeed';
import { useI18n } from '@/i18n/I18nContext';

type AppScreen = Screen | 'map';

function App() {
  const { t } = useI18n();
  const [screen, setScreen] = useState<AppScreen>('home');
  const [trackingId, setTrackingId] = useState('');

  const navigate = (s: AppScreen) => {
    setScreen(s);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToTrack = (id: string) => {
    setTrackingId(id);
    navigate('track');
  };

  const navItems: { id: AppScreen; label: string; icon: typeof HomeIcon }[] = [
    { id: 'home', label: 'Home', icon: HomeIcon },
    { id: 'report', label: 'Report', icon: ClipboardList },
    { id: 'track', label: 'Track', icon: Search },
    { id: 'map', label: 'Issue Map', icon: MapPin },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Header onNavigate={navigate} />
      <nav
        aria-label="Primary navigation"
        className="border-b border-slate-200/70 bg-slate-50/80 backdrop-blur-sm"
      >
        <div className="mx-auto flex max-w-5xl items-center gap-1.5 overflow-x-auto px-4 py-2 sm:px-6">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = screen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
                }`}
              >
                <Icon size={15} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
      <main>
        {screen === 'home' && <Home onNavigate={navigate} />}
        {screen === 'report' && <Report onBack={() => navigate('home')} onTrack={goToTrack} />}
        {screen === 'track' && <Track initialTrackingId={trackingId} onBack={() => navigate('home')} />}
        {screen === 'map' && <MapView onBack={() => navigate('home')} onTrack={goToTrack} />}
        {screen === 'my-complaints' && (
          <MyComplaints onBack={() => navigate('home')} onTrack={goToTrack} />
        )}
        {screen === 'public-feed' && (
          <PublicFeed onBack={() => navigate('home')} onTrack={goToTrack} />
        )}
      </main>

      <footer className="border-t border-slate-200/70 bg-slate-50">
        <div className="mx-auto max-w-5xl px-4 py-6 text-center sm:px-6">
          <p className="text-sm text-slate-400">{t('footer.tagline')}</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
