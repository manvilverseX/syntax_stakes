import { useState, useEffect } from 'react'
import {
  BrainCircuit,
  Users,
  Landmark,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react'
import type { Role, AuthMode, Department } from './types'
import { login, signup, getDepartments } from './lib/api'

// Same-origin paths — the backend serves all three apps off one port (see
// Backend/app/main.py). Override via env only if serving them separately.
const CITIZEN_URL = import.meta.env.VITE_CITIZEN_URL ?? '/citizen/'
const OFFICER_URL = import.meta.env.VITE_OFFICER_URL ?? '/officer/'

interface Props {
  initialRole: Role
  onBack: () => void
}

export default function AuthScreen({ initialRole, onBack }: Props) {
  const [role, setRole] = useState<Role>(initialRole)
  const [mode, setMode] = useState<AuthMode>('login')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [departments, setDepartments] = useState<Department[]>([])

  // form fields
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [departmentId, setDepartmentId] = useState<number | ''>('')
  const [inviteCode, setInviteCode] = useState('')

  // Load departments for officer signup
  useEffect(() => {
    if (role === 'officer' && mode === 'signup' && departments.length === 0) {
      getDepartments()
        .then(setDepartments)
        .catch(() => {
          // fallback static list when backend not reachable
          setDepartments([
            { id: 1, name: 'Water Board', sla_hours: 24 },
            { id: 2, name: 'Roads', sla_hours: 48 },
            { id: 3, name: 'Sanitation', sla_hours: 24 },
            { id: 4, name: 'Electricity', sla_hours: 12 },
            { id: 5, name: 'Parks', sla_hours: 72 },
          ])
        })
    }
  }, [role, mode, departments.length])

  function resetForm() {
    setName('')
    setEmail('')
    setPassword('')
    setDepartmentId('')
    setInviteCode('')
    setError('')
  }

  function handleRoleSwitch(r: Role) {
    setRole(r)
    resetForm()
  }

  function handleModeSwitch(m: AuthMode) {
    setMode(m)
    resetForm()
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      let data

      if (mode === 'login') {
        data = await login(email, password)
      } else {
        if (!name.trim()) { setError('Name is required'); setLoading(false); return }
        if (role === 'officer' && !departmentId) { setError('Please select a department'); setLoading(false); return }
        if (role === 'officer' && !inviteCode.trim()) { setError('Invite code is required for officer accounts'); setLoading(false); return }

        data = await signup({
          name: name.trim(),
          email,
          password,
          role,
          ...(role === 'officer' && departmentId ? { department_id: Number(departmentId) } : {}),
          ...(role === 'officer' ? { invite_code: inviteCode.trim() } : {}),
        })
      }

      localStorage.setItem('grievance_token', data.access_token)
      localStorage.setItem('grievance_role', data.account.role)

      // redirect to the appropriate app
      window.location.href = data.account.role === 'officer' ? OFFICER_URL : CITIZEN_URL
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 font-['Inter',sans-serif] flex flex-col">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center gap-3">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft size={16} />
            Back
          </button>
          <span className="text-gray-200">|</span>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#0f1115] flex items-center justify-center">
              <BrainCircuit size={15} className="text-white" />
            </div>
            <span className="font-semibold text-[#0f1115] tracking-tight">CivicSahayak</span>
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-xl">

          {/* Hero banner with city image */}
          <div className="relative rounded-3xl overflow-hidden mb-8 aspect-[16/9] sm:aspect-[4/3]">
            <img src="/city.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
            <div className="absolute inset-0 flex flex-col justify-end p-8">
              <span className="text-[11px] uppercase tracking-[0.18em] bg-white/10 text-white px-4 py-1.5 rounded-full w-fit mb-4 backdrop-blur-sm">
                {role === 'citizen' ? 'Citizen Portal' : 'Officer Portal'}
              </span>
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white leading-tight">
                {mode === 'login' ? 'Welcome back' : 'Create your account'}
              </h1>
              <p className="text-white/80 text-sm sm:text-base mt-2 max-w-md">
                {role === 'citizen'
                  ? mode === 'login'
                    ? 'Sign in to track and manage your complaints.'
                    : 'Register to submit and track civic complaints.'
                  : mode === 'login'
                    ? 'Sign in to access your officer dashboard.'
                    : 'Create an officer account with your department invite code.'}
              </p>
            </div>
          </div>

          {/* Role toggle - pill chips */}
          <div className="flex gap-3 mb-8">
            <button
              onClick={() => handleRoleSwitch('citizen')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-full text-sm font-semibold transition-all ${
                role === 'citizen'
                  ? 'bg-[#0f1115] text-white shadow-sm'
                  : 'bg-white text-gray-500 border border-gray-200 hover:border-gray-300 hover:text-gray-700 shadow-sm'
              }`}
            >
              <Users size={16} />
              Citizen
            </button>
            <button
              onClick={() => handleRoleSwitch('officer')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-full text-sm font-semibold transition-all ${
                role === 'officer'
                  ? 'bg-[#0f1115] text-white shadow-sm'
                  : 'bg-white text-gray-500 border border-gray-200 hover:border-gray-300 hover:text-gray-700 shadow-sm'
              }`}
            >
              <Landmark size={16} />
              Officer
            </button>
          </div>

          {/* Card */}
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8 hover:shadow-lg transition-shadow duration-300">
            {/* Mode tabs */}
            <div className="flex border-b border-gray-100 mb-8">
              <button
                onClick={() => handleModeSwitch('login')}
                className={`flex-1 pb-4 text-sm font-semibold border-b-2 transition-colors ${
                  mode === 'login'
                    ? 'border-[#0f1115] text-[#0f1115]'
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                Log in
              </button>
              <button
                onClick={() => handleModeSwitch('signup')}
                className={`flex-1 pb-4 text-sm font-semibold border-b-2 transition-colors ${
                  mode === 'signup'
                    ? 'border-[#0f1115] text-[#0f1115]'
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                Create account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name — signup only */}
              {mode === 'signup' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Full name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Priya Sharma"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  />
                </div>
              )}

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Email address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder={mode === 'signup' ? 'Min. 8 characters' : '••••••••'}
                    className="w-full px-4 py-3 pr-12 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(v => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Officer-only: department + invite code */}
              {role === 'officer' && mode === 'signup' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Department
                    </label>
                    <select
                      required
                      value={departmentId}
                      onChange={e => setDepartmentId(Number(e.target.value))}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition appearance-none"
                    >
                      <option value="">Select your department</option>
                      {departments.map(d => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Officer invite code
                    </label>
                    <input
                      type="text"
                      required
                      value={inviteCode}
                      onChange={e => setInviteCode(e.target.value)}
                      placeholder="Provided by your department admin"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    />
                    <p className="text-xs text-gray-400 mt-1.5">
                      Contact your department administrator for the invite code.
                    </p>
                  </div>
                </>
              )}

              {/* Error */}
              {error && (
                <div className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-[#0f1115] hover:bg-[#0f1115]/90 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-full transition-colors mt-1 shadow-sm shadow-[#0f1115]/20"
              >
                {loading && <Loader2 size={18} className="animate-spin" />}
                {loading
                  ? 'Please wait…'
                  : mode === 'login'
                    ? 'Sign in'
                    : 'Create account'}
              </button>
            </form>
          </div>

          <p className="text-center text-xs text-gray-400 mt-6">
            CivicSahayak · Smart India Hackathon 2026
          </p>
        </div>
      </div>
    </div>
  )
}
