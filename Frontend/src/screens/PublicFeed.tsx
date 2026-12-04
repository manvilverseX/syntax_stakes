import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Flame,
  Clock,
  LogIn,
  MapPin,
  RefreshCw,
  ThumbsUp,
} from 'lucide-react';
import ErrorBanner from '@/components/ErrorBanner';
import Spinner from '@/components/Spinner';
import {
  ApiHttpError,
  getPublicGrievances,
  isLoggedIn,
  isMockMode,
  toggleUpvote,
} from '@/lib/api';
import type { PublicGrievanceItem } from '@/types';

interface PublicFeedProps {
  onBack: () => void;
  onTrack: (trackingId: string) => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  water_supply: 'Water Supply',
  roads: 'Roads',
  sanitation: 'Sanitation',
  electricity: 'Electricity',
  streetlights: 'Streetlights',
  drainage: 'Drainage',
  garbage: 'Garbage',
  parks: 'Parks',
  other: 'Other',
};

const SEVERITY_STYLES: Record<string, string> = {
  low: 'bg-slate-100 text-slate-600 ring-slate-200',
  medium: 'bg-amber-50 text-amber-800 ring-amber-200',
  high: 'bg-orange-50 text-orange-700 ring-orange-200',
  critical: 'bg-red-50 text-red-700 ring-red-200',
};

const STATUS_LABEL_STYLES: Record<string, string> = {
  Reported: 'bg-sky-50 text-sky-700 ring-sky-200',
  'In progress': 'bg-amber-50 text-amber-800 ring-amber-200',
  Fixed: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Reopened: 'bg-orange-50 text-orange-700 ring-orange-200',
};

const STATUS_FILTERS: { value: string; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'Reported', label: 'Reported' },
  { value: 'In progress', label: 'In progress' },
  { value: 'Fixed', label: 'Fixed' },
  { value: 'Reopened', label: 'Reopened' },
];

const PIPELINE_STEPS = ['Reported', 'In progress', 'Fixed'] as const;

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function StatusStepBar({ statusLabel }: { statusLabel: string }) {
  const activeIndex =
    statusLabel === 'Fixed'
      ? 2
      : statusLabel === 'In progress' || statusLabel === 'Reopened'
        ? 1
        : 0;

  return (
    <div className="mt-3 flex items-center gap-1.5 text-[11px] font-medium">
      {PIPELINE_STEPS.map((step, idx) => {
        const reached = idx <= activeIndex;
        return (
          <div key={step} className="flex items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 ${
                reached ? 'bg-primary-50 text-primary-700' : 'text-slate-400'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  reached ? 'bg-primary-600' : 'bg-slate-300'
                }`}
              />
              {step}
            </span>
            {idx < PIPELINE_STEPS.length - 1 && (
              <span className="text-slate-300" aria-hidden="true">
                →
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function PublicFeed({ onBack, onTrack }: PublicFeedProps) {
  const [items, setItems] = useState<PublicGrievanceItem[]>([]);
  const [sort, setSort] = useState<'top' | 'newest'>('top');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [pendingIds, setPendingIds] = useState<Record<string, boolean>>({});

  const loadIssues = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getPublicGrievances({
        sort,
        status: statusFilter || undefined,
      });
      setItems(data);
    } catch {
      setError('Could not load public issues right now. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [sort, statusFilter]);

  useEffect(() => {
    loadIssues();
  }, [loadIssues]);

  const handleUpvote = async (item: PublicGrievanceItem) => {
    if (pendingIds[item.tracking_id]) return;

    if (!isMockMode && !isLoggedIn()) {
      setAuthNotice('Please sign in to upvote civic issues.');
      return;
    }

    setAuthNotice(null);
    setError(null);

    const prevUpvoted = item.has_upvoted;
    const prevCount = item.upvote_count;
    const optimisticUpvoted = !prevUpvoted;
    const optimisticCount = Math.max(0, prevCount + (optimisticUpvoted ? 1 : -1));

    setPendingIds((prev) => ({ ...prev, [item.tracking_id]: true }));
    setItems((prev) =>
      prev.map((entry) =>
        entry.tracking_id === item.tracking_id
          ? { ...entry, has_upvoted: optimisticUpvoted, upvote_count: optimisticCount }
          : entry,
      ),
    );

    try {
      const updated = await toggleUpvote(item.tracking_id);
      setItems((prev) =>
        prev.map((entry) =>
          entry.tracking_id === item.tracking_id
            ? {
                ...entry,
                has_upvoted: updated.has_upvoted,
                upvote_count: updated.upvote_count,
              }
            : entry,
        ),
      );
    } catch (err) {
      setItems((prev) =>
        prev.map((entry) =>
          entry.tracking_id === item.tracking_id
            ? { ...entry, has_upvoted: prevUpvoted, upvote_count: prevCount }
            : entry,
        ),
      );
      if (err instanceof ApiHttpError && err.status === 401) {
        setAuthNotice('Your session expired or you are not signed in. Please sign in to upvote.');
      } else {
        setError('Could not update your upvote right now. Please try again.');
      }
    } finally {
      setPendingIds((prev) => {
        const next = { ...prev };
        delete next[item.tracking_id];
        return next;
      });
    }
  };

  return (
    <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <button
        type="button"
        onClick={onBack}
        className="group mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition-colors hover:text-primary-600"
      >
        <ArrowLeft size={17} className="transition-transform group-hover:-translate-x-1" />
        Back to home
      </button>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-600">
            Community Feed
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Public Civic Issues
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Browse reported issues across the city and upvote problems affecting your area.
          </p>
        </div>

        <button
          type="button"
          onClick={loadIssues}
          disabled={loading}
          className="inline-flex items-center gap-1.5 self-start rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 ring-1 ring-inset ring-slate-200 transition hover:bg-slate-50 disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Controls: Sort + Status Filter */}
      <div className="card mt-6 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1 self-start">
          <button
            type="button"
            onClick={() => setSort('top')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              sort === 'top'
                ? 'bg-white text-primary-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Flame size={14} />
            Top
          </button>
          <button
            type="button"
            onClick={() => setSort('newest')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              sort === 'newest'
                ? 'bg-white text-primary-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock size={14} />
            Newest
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_FILTERS.map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => setStatusFilter(opt.value)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === opt.value
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {authNotice && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <div className="flex items-center gap-2">
            <LogIn size={16} className="shrink-0 text-amber-700" />
            <span>{authNotice}</span>
          </div>
          <a
            href="/"
            className="rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-amber-800"
          >
            Sign in
          </a>
        </div>
      )}

      {error && (
        <div className="mt-4">
          <ErrorBanner message={error} />
        </div>
      )}

      <div className="mt-6">
        {loading && (
          <div className="flex justify-center py-16">
            <Spinner className="text-primary-600" />
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="card py-14 text-center">
            <p className="text-sm font-semibold text-slate-700">No civic issues match this filter.</p>
            <p className="mt-1 text-xs text-slate-400">Try clearing the status filter or check back later.</p>
          </div>
        )}

        {!loading && items.length > 0 && (
          <div className="space-y-4">
            {items.map((item) => {
              const categoryLabel = CATEGORY_LABELS[item.category] ?? item.category;
              const severityStyle =
                SEVERITY_STYLES[item.priority] ?? SEVERITY_STYLES.medium;
              const statusStyle =
                STATUS_LABEL_STYLES[item.status_label] ?? STATUS_LABEL_STYLES.Reported;
              const isPending = Boolean(pendingIds[item.tracking_id]);

              return (
                <article
                  key={item.tracking_id}
                  className="card flex flex-col justify-between gap-4 p-5 transition-shadow hover:shadow-card-hover sm:flex-row sm:items-start"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onTrack(item.tracking_id)}
                        className="font-mono text-xs font-bold text-primary-700 hover:underline"
                      >
                        {item.tracking_id}
                      </button>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                        {categoryLabel}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ring-1 ring-inset ${severityStyle}`}
                      >
                        {item.priority}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ring-inset ${statusStyle}`}
                      >
                        {item.status_label}
                      </span>
                    </div>

                    <p className="mt-2.5 text-sm leading-relaxed text-slate-800">
                      {item.description}
                    </p>

                    <StatusStepBar statusLabel={item.status_label} />

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={13} className="shrink-0 text-slate-400" />
                        {item.address ||
                          (item.lat != null && item.lng != null
                            ? `${item.lat.toFixed(4)}, ${item.lng.toFixed(4)}`
                            : 'Location not specified')}
                      </span>
                      <span className="text-slate-400">{formatDate(item.created_at)}</span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center sm:flex-col sm:items-end">
                    <button
                      type="button"
                      onClick={() => handleUpvote(item)}
                      disabled={isPending}
                      aria-pressed={item.has_upvoted}
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold ring-1 ring-inset transition-all active:scale-95 disabled:opacity-70 ${
                        item.has_upvoted
                          ? 'bg-primary-600 text-white ring-primary-600 shadow-sm hover:bg-primary-700'
                          : 'bg-slate-50 text-slate-700 ring-slate-200 hover:bg-primary-50 hover:text-primary-700 hover:ring-primary-200'
                      }`}
                    >
                      <ThumbsUp
                        size={16}
                        className={item.has_upvoted ? 'fill-white text-white' : ''}
                      />
                      <span>{item.upvote_count}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
