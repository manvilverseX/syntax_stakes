import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  TrendingUp,
  Clock,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Shield,
  Flame,
} from 'lucide-react'
import { getQueue, CATEGORY_LABELS } from '../api/client'
import type { QueueItem, GrievanceStatus } from '../api/types'
import StatusBadge from '../components/ui/StatusBadge'
import PriorityBadge from '../components/ui/PriorityBadge'
import SLATimer from '../components/ui/SLATimer'
import Spinner from '../components/ui/Spinner'

interface Stats {
  total: number
  open: number
  resolved: number
  escalated: number
  needsReview: number
  overdueSLA: number
  byStatus: Record<GrievanceStatus, number>
}

function computeStats(items: QueueItem[]): Stats {
  const OPEN: GrievanceStatus[] = ['new', 'assigned', 'in_progress', 'reopened']
  const byStatus = {} as Record<GrievanceStatus, number>

  let open = 0, resolved = 0, escalated = 0, needsReview = 0, overdueSLA = 0

  for (const item of items) {
    byStatus[item.status] = (byStatus[item.status] ?? 0) + 1
    if (OPEN.includes(item.status)) open++
    if (item.status === 'resolved' || item.status === 'closed') resolved++
    if (item.status === 'escalated') escalated++
    if (item.needs_human_review) needsReview++
    if (item.sla_due_at && new Date(item.sla_due_at).getTime() < Date.now() && OPEN.includes(item.status)) {
      overdueSLA++
    }
  }

  return { total: items.length, open, resolved, escalated, needsReview, overdueSLA, byStatus }
}

export default function Overview() {
  const navigate = useNavigate()
  const [items, setItems] = useState<QueueItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setItems(await getQueue())
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  if (loading) {
    return (
      <div className="flex justify-center items-center py-24">
        <Spinner size="lg" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-2xl px-5 py-4 text-sm max-w-lg">
        <AlertTriangle size={16} className="shrink-0" />
        {error}
        <button onClick={load} className="ml-auto text-xs underline">Retry</button>
      </div>
    )
  }

  const stats = computeStats(items)

  // Top 5 critical/high priority open items
  const urgent = items
    .filter(i => ['new', 'assigned', 'in_progress', 'reopened'].includes(i.status))
    .filter(i => i.priority === 'critical' || i.priority === 'high')
    .slice(0, 5)

  // Top 5 flagged for human review
  const flagged = items.filter(i => i.needs_human_review).slice(0, 5)

  // Category breakdown
  const catCount: Record<string, number> = {}
  for (const item of items) {
    catCount[item.category] = (catCount[item.category] ?? 0) + 1
  }
  const topCategories = Object.entries(catCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)

  const resolutionRate = stats.total > 0
    ? Math.round((stats.resolved / stats.total) * 100)
    : 0

  return (
    <div className="max-w-6xl mx-auto space-y-10 px-4 sm:px-6 lg:px-8 py-8">

      {/* Hero banner with city photo */}
      <div className="relative rounded-3xl overflow-hidden aspect-[16/9] sm:aspect-[21/8] bg-[#0f1115]">
        <img src="/city.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-black/10" />
        <div className="absolute inset-0 flex items-end p-6 sm:p-10">
          <div className="w-full text-white">
            <div className="flex items-center gap-2 mb-3">
              <Shield size={14} className="text-blue-400" />
              <span className="text-[11px] uppercase tracking-[0.18em] bg-white/10 text-white/80 px-3 py-1 rounded-full backdrop-blur-sm">
                Officer Dashboard
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-tight">
              Good to see you, <span className="serif italic font-normal">Officer</span>.
            </h1>
            <p className="text-white/70 text-sm sm:text-base mt-2 max-w-xl">
              {stats.open} open grievance{stats.open !== 1 ? 's' : ''} need your attention today.
            </p>
            <button
              onClick={() => navigate('/queue')}
              className="mt-5 flex items-center gap-2 bg-white text-[#0f1115] text-sm font-semibold px-5 py-2.5 rounded-full hover:bg-gray-100 transition shrink-0"
            >
              View queue <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Stat cards - primary row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
        <StatCard
          icon={<TrendingUp size={20} className="text-blue-500" />}
          iconBg="bg-blue-50"
          label="Total Grievances"
          value={stats.total}
        />
        <StatCard
          icon={<Clock size={20} className="text-amber-500" />}
          iconBg="bg-amber-50"
          label="Open"
          value={stats.open}
          sub={`${resolutionRate}% resolved`}
        />
        <StatCard
          icon={<CheckCircle2 size={20} className="text-emerald-500" />}
          iconBg="bg-emerald-50"
          label="Resolved / Closed"
          value={stats.resolved}
        />
        <StatCard
          icon={<AlertTriangle size={20} className="text-red-500" />}
          iconBg="bg-red-50"
          label="Escalated"
          value={stats.escalated}
          alert={stats.escalated > 0}
        />
      </div>

      {/* Secondary stat cards */}
      <div className="grid grid-cols-2 gap-5 sm:gap-6">
        <div className="bg-white rounded-3xl border border-gray-100 p-6 flex items-center gap-5">
          <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center shrink-0">
            <Flame size={20} className="text-orange-500" />
          </div>
          <div>
            <p className="text-4xl font-semibold tracking-tight text-[#0f1115]">{stats.overdueSLA}</p>
            <p className="text-xs text-gray-500 mt-1">Overdue SLA</p>
          </div>
        </div>
        <div className="bg-white rounded-3xl border border-gray-100 p-6 flex items-center gap-5">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center shrink-0">
            <Shield size={20} className="text-purple-500" />
          </div>
          <div>
            <p className="text-4xl font-semibold tracking-tight text-[#0f1115]">{stats.needsReview}</p>
            <p className="text-xs text-gray-500 mt-1">Need human review</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">

        {/* Urgent items */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-[0.18em] bg-gray-100 text-gray-600 px-3 py-1.5 rounded-full">
                Urgent
              </span>
              <h3 className="text-sm font-semibold text-gray-800">High &amp; Critical</h3>
            </div>
            <button
              onClick={() => navigate('/queue')}
              className="text-xs text-blue-500 hover:underline flex items-center gap-1"
            >
              View all <ArrowRight size={11} />
            </button>
          </div>
          {urgent.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-10">No urgent items right now.</p>
          ) : (
            <div className="space-y-3">
              {urgent.map(item => (
                <div
                  key={item.tracking_id}
                  onClick={() => navigate(`/queue/${item.tracking_id}`)}
                  className="flex items-center gap-4 px-4 py-4 bg-gray-50 rounded-2xl cursor-pointer hover:bg-blue-50/50 transition"
                >
                  <span className="font-mono text-xs font-semibold text-blue-500 shrink-0">
                    {item.tracking_id}
                  </span>
                  <p className="text-sm text-gray-700 flex-1 truncate">{item.summary ?? '—'}</p>
                  <div className="flex items-center gap-2 shrink-0">
                    <PriorityBadge priority={item.priority} />
                    <SLATimer sla_due_at={item.sla_due_at} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Category breakdown */}
        <div className="bg-white rounded-3xl border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-5">
            <span className="text-[11px] uppercase tracking-[0.18em] bg-gray-100 text-gray-600 px-3 py-1.5 rounded-full">
              Breakdown
            </span>
            <h3 className="text-sm font-semibold text-gray-800">By Category</h3>
          </div>
          {topCategories.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-10">No data yet.</p>
          ) : (
            <div className="space-y-4">
              {topCategories.map(([cat, count]) => (
                <div key={cat}>
                  <div className="flex justify-between text-xs text-gray-600 mb-1.5">
                    <span>{CATEGORY_LABELS[cat as keyof typeof CATEGORY_LABELS] ?? cat}</span>
                    <span className="font-semibold text-gray-900">{count}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full transition-all"
                      style={{ width: `${Math.round((count / stats.total) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Flagged for review */}
      {flagged.length > 0 && (
        <div className="bg-white rounded-3xl border border-orange-100 p-6">
          <div className="flex items-center gap-2 mb-5">
            <AlertTriangle size={15} className="text-orange-500" />
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-[0.18em] bg-orange-50 text-orange-600 px-3 py-1.5 rounded-full">
                Review Required
              </span>
              <h3 className="text-sm font-semibold text-gray-800">Needs Human Review</h3>
            </div>
            <span className="ml-auto text-xs text-gray-400">{flagged.length} items</span>
          </div>
          <div className="space-y-3">
            {flagged.map(item => (
              <div
                key={item.tracking_id}
                onClick={() => navigate(`/queue/${item.tracking_id}`)}
                className="flex items-center gap-4 px-4 py-4 bg-orange-50/50 rounded-2xl cursor-pointer hover:bg-orange-50 transition"
              >
                <span className="font-mono text-xs font-semibold text-blue-500 shrink-0">
                  {item.tracking_id}
                </span>
                <p className="text-sm text-gray-700 flex-1 truncate">{item.summary ?? '—'}</p>
                <div className="flex items-center gap-2 shrink-0">
                  <StatusBadge status={item.status} />
                  <PriorityBadge priority={item.priority} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({
  icon, iconBg, label, value, sub, alert,
}: {
  icon: React.ReactNode
  iconBg: string
  label: string
  value: number
  sub?: string
  alert?: boolean
}) {
  return (
    <div className={`bg-white rounded-3xl border p-6 ${alert && value > 0 ? 'border-red-200' : 'border-gray-100'} hover:shadow-lg hover:shadow-gray-900/5 transition-shadow`}>
      <div className={`w-12 h-12 rounded-2xl ${iconBg} flex items-center justify-center mb-4`}>
        {icon}
      </div>
      <p className="text-4xl font-semibold tracking-tight text-[#0f1115]">{value}</p>
      <p className="text-xs text-gray-500 mt-1">{label}</p>
      {sub && <p className="text-[11px] text-gray-400 mt-1">{sub}</p>}
    </div>
  )
}
