import { useCallback, useEffect, useMemo, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import { ArrowLeft, MapPin, RefreshCw, ThumbsUp } from 'lucide-react';
import ErrorBanner from '@/components/ErrorBanner';
import Spinner from '@/components/Spinner';

// Flip to false once GET /grievances is ready on the backend.
const USE_MOCK_GRIEVANCES = true;

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '';

export const DEFAULT_MAP_CENTER: [number, number] = [12.9716, 77.5946];

let leafletIconsInitialized = false;

/** Configure Leaflet default marker icons for Vite bundling. */
export function initLeafletIcons(): void {
  if (leafletIconsInitialized) return;
  leafletIconsInitialized = true;
  delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
  });
}

initLeafletIcons();

export type PriorityLevel = 'low' | 'medium' | 'high' | 'critical';

export interface MapGrievance {
  tracking_id: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  lat: number;
  lng: number;
  address: string | null;
  upvote_count: number;
  created_at: string;
}

interface RawGrievance {
  tracking_id: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  lat: number | null;
  lng: number | null;
  address: string | null;
  upvote_count: number;
  created_at: string;
}

const PRIORITY_STYLES: Record<
  PriorityLevel,
  { label: string; color: string; bgClass: string; textClass: string; ringClass: string }
> = {
  critical: {
    label: 'Critical',
    color: '#DC2626',
    bgClass: 'bg-red-50',
    textClass: 'text-red-700',
    ringClass: 'ring-red-200',
  },
  high: {
    label: 'High',
    color: '#EA580C',
    bgClass: 'bg-orange-50',
    textClass: 'text-orange-700',
    ringClass: 'ring-orange-200',
  },
  medium: {
    label: 'Medium',
    color: '#D97706',
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-700',
    ringClass: 'ring-amber-200',
  },
  low: {
    label: 'Low',
    color: '#16A34A',
    bgClass: 'bg-emerald-50',
    textClass: 'text-emerald-700',
    ringClass: 'ring-emerald-200',
  },
};

const PRIORITY_ORDER: PriorityLevel[] = ['critical', 'high', 'medium', 'low'];

const MOCK_GRIEVANCES: MapGrievance[] = [
  {
    tracking_id: 'GRV-10023',
    description: 'Burst water main flooding MG Road pedestrian crossing since early morning.',
    category: 'water_supply',
    priority: 'critical',
    status: 'in_progress',
    lat: 12.9756,
    lng: 77.6066,
    address: 'MG Road Market Junction, Bengaluru',
    upvote_count: 48,
    created_at: '2026-12-04T06:30:00Z',
  },
  {
    tracking_id: 'GRV-10031',
    description: 'Deep pothole near bus bay causing two-wheeler skids during peak traffic.',
    category: 'road_safety',
    priority: 'high',
    status: 'assigned',
    lat: 12.9784,
    lng: 77.6408,
    address: '100 Feet Road, Indiranagar',
    upvote_count: 34,
    created_at: '2026-12-03T14:15:00Z',
  },
  {
    tracking_id: 'GRV-10042',
    description: 'Overflowing garbage bins blocking sidewalk next to primary school gate.',
    category: 'sanitation',
    priority: 'high',
    status: 'escalated',
    lat: 12.9352,
    lng: 77.6245,
    address: '4th Block, Koramangala',
    upvote_count: 29,
    created_at: '2026-12-03T09:45:00Z',
  },
  {
    tracking_id: 'GRV-10055',
    description: 'Three consecutive streetlights out along park perimeter footpath.',
    category: 'streetlight',
    priority: 'medium',
    status: 'new',
    lat: 12.9762,
    lng: 77.5929,
    address: 'Cubbon Park East Gate, Kasturba Road',
    upvote_count: 17,
    created_at: '2026-12-02T19:20:00Z',
  },
  {
    tracking_id: 'GRV-10068',
    description: 'Blocked stormwater drain causing ankle-deep waterlogging after light rain.',
    category: 'drainage',
    priority: 'medium',
    status: 'in_progress',
    lat: 12.9279,
    lng: 77.5838,
    address: '3rd Block, Jayanagar',
    upvote_count: 21,
    created_at: '2026-12-02T11:10:00Z',
  },
  {
    tracking_id: 'GRV-10074',
    description: 'Live sparking transformer box leaning onto footpath after heavy wind.',
    category: 'electricity',
    priority: 'critical',
    status: 'escalated',
    lat: 12.9915,
    lng: 77.5702,
    address: 'Sampige Road, Malleshwaram',
    upvote_count: 62,
    created_at: '2026-12-04T04:50:00Z',
  },
  {
    tracking_id: 'GRV-10089',
    description: 'Overgrown tree branches obscuring traffic signal visibility at intersection.',
    category: 'tree_removal',
    priority: 'low',
    status: 'resolved',
    lat: 12.9592,
    lng: 77.5738,
    address: 'Lalbagh West Gate Road',
    upvote_count: 8,
    created_at: '2026-12-01T16:00:00Z',
  },
];

function normalizePriority(priority: string): PriorityLevel {
  const normalized = priority.trim().toLowerCase();
  if (normalized in PRIORITY_STYLES) {
    return normalized as PriorityLevel;
  }
  return 'medium';
}

function formatLabel(value: string): string {
  return value
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getStatusBadgeClasses(status: string): string {
  switch (status.toLowerCase()) {
    case 'resolved':
    case 'closed':
      return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
    case 'escalated':
      return 'bg-red-50 text-red-700 ring-red-200';
    case 'in_progress':
    case 'assigned':
      return 'bg-primary-50 text-primary-700 ring-primary-200';
    default:
      return 'bg-slate-100 text-slate-700 ring-slate-200';
  }
}

const iconCache = new Map<string, L.DivIcon>();

function getPriorityIcon(priority: string): L.DivIcon {
  const level = normalizePriority(priority);
  const cached = iconCache.get(level);
  if (cached) return cached;

  const { color } = PRIORITY_STYLES[level];
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="30" height="40" viewBox="0 0 30 40" fill="none">
      <path d="M15 1C7.82 1 2 6.82 2 14c0 9.75 13 24.5 13 24.5S28 23.75 28 14C28 6.82 22.18 1 15 1Z"
            fill="${color}" stroke="#FFFFFF" stroke-width="2.5"/>
      <circle cx="15" cy="14" r="5" fill="#FFFFFF"/>
    </svg>
  `.trim();

  const icon = L.divIcon({
    html: svg,
    className: 'civic-priority-pin',
    iconSize: [30, 40],
    iconAnchor: [15, 39],
    popupAnchor: [0, -34],
  });
  iconCache.set(level, icon);
  return icon;
}

function FitMapBounds({ grievances }: { grievances: MapGrievance[] }) {
  const map = useMap();

  useEffect(() => {
    if (grievances.length === 0) return;
    if (grievances.length === 1) {
      map.setView([grievances[0].lat, grievances[0].lng], 14, { animate: true });
      return;
    }
    const bounds = L.latLngBounds(grievances.map((item) => [item.lat, item.lng]));
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
  }, [grievances, map]);

  return null;
}

async function fetchGrievances(): Promise<MapGrievance[]> {
  if (USE_MOCK_GRIEVANCES) {
    return MOCK_GRIEVANCES;
  }
  const response = await fetch(`${API_BASE_URL}/grievances`);
  if (!response.ok) {
    throw new Error(`Failed to load grievances (${response.status})`);
  }
  const data = (await response.json()) as RawGrievance[];
  return data.filter(
    (item): item is MapGrievance =>
      typeof item.lat === 'number' &&
      Number.isFinite(item.lat) &&
      typeof item.lng === 'number' &&
      Number.isFinite(item.lng),
  );
}

interface MapViewProps {
  onBack: () => void;
  onTrack?: (trackingId: string) => void;
}

export default function MapView({ onBack, onTrack }: MapViewProps) {
  const [grievances, setGrievances] = useState<MapGrievance[]>([]);
  const [selectedPriority, setSelectedPriority] = useState<PriorityLevel | 'all'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadGrievances = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const items = await fetchGrievances();
      setGrievances(items);
    } catch {
      setError('Unable to load civic issues on the map right now. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadGrievances();
  }, [loadGrievances]);

  const filteredGrievances = useMemo(() => {
    if (selectedPriority === 'all') return grievances;
    return grievances.filter((item) => normalizePriority(item.priority) === selectedPriority);
  }, [grievances, selectedPriority]);

  const priorityCounts = useMemo(() => {
    const counts: Record<PriorityLevel, number> = {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
    };
    for (const item of grievances) {
      counts[normalizePriority(item.priority)] += 1;
    }
    return counts;
  }, [grievances]);

  return (
    <section className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="group inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition-colors hover:text-primary-600"
        >
          <ArrowLeft size={17} className="transition-transform group-hover:-translate-x-1" />
          Back to Home
        </button>

        <button
          type="button"
          onClick={() => void loadGrievances()}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 ring-1 ring-inset ring-slate-200 transition hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-50">
            <MapPin className="text-primary-600" size={23} />
          </div>
          <div>
            <p className="text-sm font-semibold text-primary-600">Live Civic Issue Map</p>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Reported Issues Nearby
            </h1>
          </div>
        </div>
        <p className="text-sm text-slate-500">
          Showing <span className="font-semibold text-slate-800">{filteredGrievances.length}</span> of{' '}
          <span className="font-semibold text-slate-800">{grievances.length}</span> pinned issues
        </p>
      </div>

      {/* Priority legend & filter */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedPriority('all')}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            selectedPriority === 'all'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          All ({grievances.length})
        </button>
        {PRIORITY_ORDER.map((level) => {
          const style = PRIORITY_STYLES[level];
          const isActive = selectedPriority === level;
          return (
            <button
              key={level}
              type="button"
              onClick={() => setSelectedPriority(isActive ? 'all' : level)}
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold ring-1 ring-inset transition ${
                isActive
                  ? `${style.bgClass} ${style.textClass} ${style.ringClass} ring-2`
                  : 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-50'
              }`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: style.color }}
                aria-hidden="true"
              />
              {style.label} ({priorityCounts[level]})
            </button>
          );
        })}
      </div>

      {error && (
        <div className="mt-4">
          <ErrorBanner message={error} />
        </div>
      )}

      <div className="card relative z-0 mt-4 overflow-hidden">
        {isLoading && (
          <div className="absolute inset-0 z-[500] flex flex-col items-center justify-center gap-2 bg-white/75 backdrop-blur-sm">
            <Spinner className="h-7 w-7 text-primary-600" />
            <p className="text-sm font-medium text-slate-600">Loading issue pins...</p>
          </div>
        )}

        <div className="h-[62vh] min-h-[380px] w-full sm:h-[540px]">
          <MapContainer
            center={DEFAULT_MAP_CENTER}
            zoom={12}
            scrollWheelZoom
            className="h-full w-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <FitMapBounds grievances={filteredGrievances} />
            {filteredGrievances.map((issue) => {
              const priority = normalizePriority(issue.priority);
              const priorityMeta = PRIORITY_STYLES[priority];
              return (
                <Marker
                  key={issue.tracking_id}
                  position={[issue.lat, issue.lng]}
                  icon={getPriorityIcon(issue.priority)}
                >
                  <Popup maxWidth={280} minWidth={220}>
                    <div className="space-y-2.5 py-0.5 font-sans">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900">
                          {formatLabel(issue.category)}
                        </span>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${priorityMeta.bgClass} ${priorityMeta.textClass} ${priorityMeta.ringClass}`}
                        >
                          {priorityMeta.label}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${getStatusBadgeClasses(issue.status)}`}
                        >
                          {formatLabel(issue.status)}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                          <ThumbsUp size={11} />
                          {issue.upvote_count}
                        </span>
                      </div>

                      <div className="flex items-start gap-1.5 text-xs text-slate-600">
                        <MapPin size={13} className="mt-0.5 shrink-0 text-slate-400" />
                        <span>{issue.address || 'Address not provided'}</span>
                      </div>

                      {onTrack && (
                        <button
                          type="button"
                          onClick={() => onTrack(issue.tracking_id)}
                          className="w-full rounded-lg bg-primary-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-primary-700"
                        >
                          Track {issue.tracking_id}
                        </button>
                      )}
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </div>
      </div>
    </section>
  );
}
