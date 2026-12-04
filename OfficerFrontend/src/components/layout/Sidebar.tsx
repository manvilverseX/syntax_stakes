import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  ListFilter,
  FilePlus,
  Shield,
  LogOut,
  Bell,
} from 'lucide-react'
import clsx from 'clsx'
import { signOut, DEPARTMENTS } from '../../api/client'
import type { Account } from '../../api/types'

const NAV = [
  { to: '/',       icon: LayoutDashboard, label: 'Overview'  },
  { to: '/queue',  icon: ListFilter,      label: 'Queue'     },
  { to: '/intake', icon: FilePlus,        label: 'New Intake'},
]

function initials(name: string): string {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || 'OF'
}

interface Props {
  account: Account | null
}

export default function Sidebar({ account }: Props) {
  const departmentName = account?.department_id
    ? DEPARTMENTS.find(d => d.id === account.department_id)?.name
    : undefined

  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex flex-col w-64 bg-white border-r border-gray-100">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-gray-100">
        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-[#0f1115]">
          <Shield size={18} className="text-white" />
        </div>
        <div>
          <p className="text-sm font-semibold text-[#0f1115] leading-tight tracking-tight">CivicSahayak</p>
          <p className="text-[11px] text-gray-500 leading-tight">Officer Dashboard</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        <p className="px-3 pb-3 text-[11px] uppercase tracking-[0.18em] text-gray-500">
          Menu
        </p>
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-full text-sm font-medium transition-all',
                isActive
                  ? 'bg-[#0f1115] text-white'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-[#0f1115]',
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={18}
                  className={clsx(
                    'shrink-0',
                    isActive ? 'text-white' : 'text-gray-400',
                  )}
                />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-4 py-4 border-t border-gray-100 space-y-1">
        <button className="flex w-full items-center gap-3 px-3 py-2.5 rounded-full text-sm font-medium text-gray-500 hover:bg-gray-50 hover:text-[#0f1115] transition-all">
          <Bell size={18} className="text-gray-400 shrink-0" />
          Notifications
        </button>
        <button
          onClick={signOut}
          className="flex w-full items-center gap-3 px-3 py-2.5 rounded-full text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all"
        >
          <LogOut size={18} className="text-gray-400 shrink-0" />
          Sign out
        </button>
      </div>

      {/* Officer pill */}
      <div className="px-4 pb-5">
        <div className="flex items-center gap-3 bg-gray-50 rounded-2xl px-4 py-3">
          <div className="w-9 h-9 rounded-full bg-[#0f1115] flex items-center justify-center text-white text-xs font-semibold shrink-0">
            {account ? initials(account.name) : 'OF'}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#0f1115] truncate">
              {account?.name ?? 'Officer'}
            </p>
            <p className="text-[11px] text-gray-500 truncate">
              {departmentName ?? 'Smart City Portal'}
            </p>
          </div>
        </div>
      </div>
    </aside>
  )
}
