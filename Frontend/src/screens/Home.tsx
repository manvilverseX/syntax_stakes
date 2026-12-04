import {
  ArrowRight,
  ClipboardList,
  Search,
  ShieldCheck,
  Clock,
  MapPin,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import type { Screen } from '@/types';
import { useI18n } from '@/i18n/I18nContext';

interface HomeProps {
  onNavigate: (screen: Screen) => void;
}

export default function Home({ onNavigate }: HomeProps) {
  const { t } = useI18n();

  const STATS = [
    { label: t('home.stats.resolved'), value: '12,847', icon: TrendingUp },
    { label: t('home.stats.responseTime'), value: '4.2 hrs', icon: Clock },
    { label: t('home.stats.departments'), value: '28', icon: MapPin },
  ];

  const FEATURES = [
    {
      icon: Sparkles,
      title: t('home.feature.routing.title'),
      description: t('home.feature.routing.desc'),
    },
    {
      icon: Clock,
      title: t('home.feature.tracking.title'),
      description: t('home.feature.tracking.desc'),
    },
    {
      icon: ShieldCheck,
      title: t('home.feature.secure.title'),
      description: t('home.feature.secure.desc'),
    },
  ];

  const CATEGORIES = [
    { label: t('home.category.water'), emoji: '💧', img: '/cats/water.jpg' },
    { label: t('home.category.potholes'), emoji: '🛣️', img: '/cats/roads.jpg' },
    { label: t('home.category.garbage'), emoji: '🗑️', img: '/cats/garbage.jpg' },
    { label: t('home.category.streetlights'), emoji: '💡', img: '/cats/streetlights.jpg' },
    { label: t('home.category.drainage'), emoji: '🚰', img: '/cats/drainage.jpg' },
    { label: t('home.category.trees'), emoji: '🌳', img: '/cats/parks.jpg' },
  ];

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="relative py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="rounded-3xl overflow-hidden relative">
            <img
              src="/city.jpg"
              alt=""
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-black/10" />
            <div className="relative z-10 py-20 text-center px-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-4 py-1.5 text-sm font-medium text-primary-700 ring-1 ring-inset ring-primary-200">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary-500 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-primary-600" />
                </span>
                {t('home.badge')}
              </div>

              <h1 className="mt-5 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                {t('home.heroTitlePre')}{' '}
                <span className="serif italic font-normal">
                  <span className="bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent">
                    {t('home.heroTitleHighlight')}
                  </span>
                </span>
              </h1>

              <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-gray-200">
                {t('home.heroSubtitle')}
              </p>

              {/* CTA buttons */}
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <button id="tour-report-btn"
                  onClick={() => onNavigate('report')}
                  className="rounded-full bg-primary-600 text-white px-8 py-4 text-base font-medium flex items-center gap-2 hover:bg-primary-700 transition-colors"
                >
                  <ClipboardList size={22} />
                  {t('home.ctaReport')}
                  <ArrowRight
                    size={20}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </button>
                <button
                  onClick={() => onNavigate('track')}
                  className="rounded-full border border-gray-200 bg-white text-primary-600 px-8 py-4 text-base font-medium flex items-center gap-2 hover:bg-gray-50 transition-colors"
                >
                  <Search size={22} />
                  {t('home.ctaTrack')}
                </button>
              </div>

              <p className="mt-4 text-sm text-gray-400">{t('home.ctaNote')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="rounded-3xl bg-white border border-gray-100 p-6 text-center hover:shadow-lg transition-shadow"
            >
              <stat.icon className="mx-auto mb-2 text-primary-600" size={24} />
              <p className="text-4xl font-semibold tracking-tight text-ink-900">
                {stat.value}
              </p>
              <p className="mt-1 text-sm text-gray-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Category chips */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <h2 className="mb-4 text-center text-sm font-semibold uppercase tracking-wide text-gray-400">
          {t('home.categoriesTitle')}
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.label}
              onClick={() => onNavigate('report')}
              className="group relative aspect-[4/5] overflow-hidden rounded-2xl text-left"
            >
              <img src={cat.img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <span className="absolute bottom-3 left-3 right-3 text-sm font-medium text-white">
                <span className="mr-1">{cat.emoji}</span>{cat.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-3">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="rounded-3xl bg-white border border-gray-100 p-6 transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50">
                <feature.icon className="text-primary-600" size={24} />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-ink-900">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-12 sm:px-6 sm:pb-16">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-primary-600 to-primary-800 px-6 py-10 text-center shadow-lg">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">{t('home.bottomCta.title')}</h2>
          <p className="mx-auto mt-2 max-w-md text-primary-100">{t('home.bottomCta.subtitle')}</p>
          <button
            onClick={() => onNavigate('report')}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-base font-semibold text-primary-700 shadow-md hover:bg-primary-50 transition-colors"
          >
            <ClipboardList size={20} />
            {t('home.bottomCta.button')}
            <ArrowRight size={18} />
          </button>
        </div>
      </section>
    </div>
  );
}
