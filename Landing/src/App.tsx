import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  LogIn,
  Droplets,
  Construction,
  Trash2,
  Zap,
  Lightbulb,
  Waves,
  Trees,
  Sparkles,
  Mic,
} from 'lucide-react'
import AuthScreen from './AuthScreen'
import type { Role } from './types'

type Screen = 'home' | 'auth'

// The 8 routable departments (the 9th, "other", goes to a human).
const CATEGORIES = [
  { name: 'Roads', img: '/cats/roads.jpg', dept: 'Roads', sla: '48h', icon: Construction, example: 'Pothole outside the bus stop has been growing for weeks.', tint: 'from-amber-500 to-orange-700' },
  { name: 'Water Supply', img: '/cats/water.jpg', dept: 'Water Board', sla: '24h', icon: Droplets, example: 'No water in our lane since Monday morning.', tint: 'from-sky-500 to-blue-800' },
  { name: 'Streetlights', img: '/cats/streetlights.jpg', dept: 'Electricity', sla: '12h', icon: Lightbulb, example: 'Three lights on the main road are out after 9 pm.', tint: 'from-yellow-400 to-amber-700' },
  { name: 'Garbage', img: '/cats/garbage.jpg', dept: 'Sanitation', sla: '24h', icon: Trash2, example: 'Bins near the market have not been cleared in days.', tint: 'from-emerald-500 to-teal-800' },
  { name: 'Drainage', img: '/cats/drainage.jpg', dept: 'Sanitation', sla: '24h', icon: Waves, example: 'Drain overflows onto the road every time it rains.', tint: 'from-cyan-500 to-slate-800' },
  { name: 'Electricity', img: '/cats/electricity.jpg', dept: 'Electricity', sla: '12h', icon: Zap, example: 'Loose wire hanging from the pole near the school.', tint: 'from-violet-500 to-indigo-800' },
  { name: 'Parks', img: '/cats/parks.jpg', dept: 'Parks', sla: '72h', icon: Trees, example: 'Broken swings and no lighting in the ward park.', tint: 'from-lime-500 to-green-800' },
  { name: 'Sanitation', img: '/cats/sanitation.jpg', dept: 'Sanitation', sla: '24h', icon: Sparkles, example: 'Public toilet near the station is locked and unclean.', tint: 'from-rose-500 to-pink-800' },
]

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [authRole, setAuthRole] = useState<Role>('citizen')
  const [active, setActive] = useState(2)

  // Hackathon demo: sign judges straight in as a demo account (no form).
  // Falls back to the normal login screen if the demo login ever fails.
  async function goToAuth(role: Role) {
    const demo = role === 'officer'
      ? { email: 'officer@demo.civic', password: 'demo-officer-2026' }
      : { email: 'citizen@demo.civic', password: 'demo-citizen-2026' }
    try {
      const res = await fetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(demo),
      })
      if (!res.ok) throw new Error('demo login failed')
      const data = await res.json()
      localStorage.setItem('grievance_token', data.access_token)
      localStorage.setItem('grievance_role', data.account.role)
      window.location.href = role === 'officer' ? '/officer/' : '/citizen/'
    } catch {
      setAuthRole(role)
      setScreen('auth')
    }
  }

  if (screen === 'auth') {
    return <AuthScreen initialRole={authRole} onBack={() => setScreen('home')} />
  }

  const n = CATEGORIES.length
  const step = (d: number) => setActive((a) => (a + d + n) % n)

  return (
    <div className="min-h-screen bg-white text-[#0f1115]">
      {/* ── Hero ── */}
      <header className="relative h-[92vh] min-h-[600px] max-h-[860px] overflow-hidden">
        <img
          src="/city.jpg"
          alt="Mumbai skyline at dusk, reflected in a lake"
          className="absolute inset-0 w-full h-full object-cover object-[center_60%]"
        />
        <div data-img className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/10 to-black/70" />

        <nav className="relative z-10 max-w-6xl mx-auto px-6 h-20 flex items-center justify-between text-white">
          <span className="font-semibold tracking-tight">CivicSahayak</span>
          <div className="hidden md:flex items-center gap-8 text-sm text-white/85">
            <a href="#how" className="hover:text-white">How it works</a>
            <a href="#categories" className="hover:text-white">Departments</a>
            <a href="#about" className="hover:text-white">About</a>
            <a href="/interview.html" className="hover:text-white">Hire or Fire</a>
            <a href="/feedback.html" className="hover:text-white">Feedback</a>
          </div>
          <button
            onClick={() => goToAuth('officer')}
            className="flex items-center gap-2 text-sm hover:opacity-80"
          >
            <span className="w-8 h-8 rounded-full border border-white/60 flex items-center justify-center">
              <LogIn size={15} />
            </span>
            Officer login
          </button>
        </nav>

        <div className="relative z-10 max-w-4xl mx-auto px-6 pt-20 text-center text-white">
          <h1 className="text-5xl sm:text-7xl font-semibold tracking-tight leading-[1.05]">
            Your city, <span className="serif italic font-normal">heard.</span>
            <br />
            Report it once.
          </h1>
        </div>

        <div className="absolute z-10 bottom-16 inset-x-0 px-6 text-center text-white">
          <p className="max-w-md mx-auto text-white/90 text-sm sm:text-base leading-relaxed mb-6">
            Type it, say it, or snap a photo — in English, Hindi or your own
            language. Our AI sends it to the right department and tracks it
            until it's fixed.
          </p>
          <button
            data-runaway
            onClick={() => goToAuth('citizen')}
            className="bg-white text-[#0f1115] text-sm font-medium px-10 py-3.5 rounded-full hover:bg-white/90 transition shadow-lg"
          >
            Report an issue
          </button>
        </div>
      </header>

      {/* ── Departments carousel ── */}
      <section id="categories" className="py-24 overflow-hidden">
        <div className="text-center px-6">
          <span className="inline-block text-[11px] uppercase tracking-[0.18em] bg-gray-100 text-gray-600 px-5 py-2 rounded-full">
            Where it goes
          </span>
          <h2 className="mt-6 text-4xl sm:text-6xl font-semibold tracking-tight leading-[1.05]">
            One complaint. <span className="serif italic font-normal">The right</span>
            <br />
            <span className="serif italic font-normal">department,</span> every time.
          </h2>
        </div>

        <div className="relative mt-16 h-[380px] flex items-center justify-center">
          {[-2, -1, 0, 1, 2].map((offset) => {
            const c = CATEGORIES[(active + offset + n) % n]
            const Icon = c.icon
            const centre = offset === 0
            return (
              <div
                key={c.name}
                className="absolute transition-all duration-500 ease-out"
                style={{
                  transform: `translateX(${offset * 235}px) scale(${centre ? 1 : 0.86})`,
                  zIndex: 10 - Math.abs(offset),
                  opacity: Math.abs(offset) === 2 ? 0.85 : 1,
                }}
              >
                <div
                  className={`relative overflow-hidden w-[230px] h-[340px] rounded-3xl p-5 flex flex-col text-white shadow-xl transition-shadow duration-500 ${centre ? 'ring-4 ring-white shadow-2xl' : ''}`}
                >
                  {/* Real photo with a slow zoom on the centre card, tinted for readable text. */}
                  <img
                    src={c.img}
                    alt=""
                    loading="lazy"
                    className={`absolute inset-0 w-full h-full object-cover transition-transform duration-[6000ms] ease-out ${centre ? 'scale-110' : 'scale-100'}`}
                  />
                  <div className={`absolute inset-0 bg-gradient-to-br ${c.tint} opacity-40 mix-blend-multiply`} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />
                  <div className="relative flex items-center justify-between">
                    <span className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
                      <Icon size={22} />
                    </span>
                    <span className="text-[10px] uppercase tracking-wider bg-black/40 backdrop-blur px-2.5 py-1 rounded-full">
                      AI-routed
                    </span>
                  </div>
                  <h3 className="relative mt-auto text-2xl font-semibold">{c.name}</h3>
                  <div className="relative mt-2 flex flex-wrap gap-1.5 text-[11px]">
                    <span className="bg-white/15 backdrop-blur px-2 py-0.5 rounded-full">→ {c.dept}</span>
                    <span className="bg-white/15 backdrop-blur px-2 py-0.5 rounded-full">Fix in {c.sla}</span>
                  </div>
                  <p className="relative mt-2 text-sm text-white/85 leading-snug">"{c.example}"</p>
                  <button
                    onClick={() => goToAuth('citizen')}
                    className="relative mt-4 bg-white text-[#0f1115] text-sm font-medium py-2.5 rounded-xl hover:bg-white/90"
                  >
                    Report
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-10 flex items-center justify-center gap-6">
          <button
            onClick={() => step(-1)}
            aria-label="Previous department"
            className="w-12 h-12 rounded-full border border-gray-200 text-gray-400 flex items-center justify-center hover:text-gray-900 hover:border-gray-400"
          >
            <ArrowLeft size={18} />
          </button>
          <span className="text-sm font-medium">{CATEGORIES[active].name}</span>
          <button
            onClick={() => step(1)}
            aria-label="Next department"
            className="w-12 h-12 rounded-full border border-gray-900 flex items-center justify-center hover:bg-gray-900 hover:text-white"
          >
            <ArrowRight size={18} />
          </button>
        </div>
      </section>

      {/* ── About + bento ── */}
      <section id="about" className="max-w-6xl mx-auto px-6 pb-20">
        <div className="grid md:grid-cols-2 gap-6 items-start mb-10">
          <span className="justify-self-start text-[11px] uppercase tracking-[0.18em] bg-gray-100 text-gray-600 px-5 py-2 rounded-full">
            About CivicSahayak
          </span>
          <p className="text-lg leading-relaxed">
            A complaint is more than a form — it's a street you walk every day.
            From a pothole to a dark lane, every report reaches an officer who
            can fix it, with a deadline attached.
          </p>
        </div>

        <div id="how" className="grid md:grid-cols-3 gap-5">
          {/* Dark card */}
          <div className="bg-[#0f1115] text-white rounded-3xl p-6 flex flex-col min-h-[300px]">
            <div className="flex items-center justify-between text-xs text-white/60">
              <Mic size={18} className="text-white" />
              <span className="flex items-center gap-2">
                AI triage
                <span className="w-9 h-5 rounded-full bg-blue-500 relative">
                  <span className="absolute right-0.5 top-0.5 w-4 h-4 rounded-full bg-white" />
                </span>
              </span>
            </div>
            <p className="mt-6 text-lg leading-snug text-white/75">
              Report in your own words and language.{' '}
              <span className="text-white font-medium">
                We work out the department, the urgency, and the deadline.
              </span>
            </p>
            <button
              onClick={() => goToAuth('citizen')}
              className="mt-auto bg-white/10 hover:bg-white/20 rounded-2xl py-3.5 text-sm font-medium"
            >
              Citizen portal
            </button>
          </div>

          {/* Photo card */}
          <div className="relative rounded-3xl overflow-hidden min-h-[300px]">
            <img
              src="/city.jpg"
              alt=""
              className="absolute inset-0 w-full h-full object-cover object-[70%_50%] scale-150"
            />
            <span className="absolute top-4 inset-x-4 text-center bg-white/20 backdrop-blur-md text-white text-sm py-2.5 rounded-2xl">
              Made for your ward
            </span>
          </div>

          {/* Urgency card */}
          <div className="bg-gray-50 rounded-3xl p-6 min-h-[300px] flex flex-col">
            <div className="text-4xl font-semibold">9</div>
            <div className="text-sm text-gray-500">civic categories</div>
            <p className="mt-4 text-sm text-gray-500 leading-relaxed">
              Every report also gets a priority, so urgent problems jump the
              queue.
            </p>
            <div className="mt-auto space-y-2.5">
              {[
                ['Critical', 12],
                ['High', 9],
                ['Medium', 6],
                ['Low', 3],
              ].map(([label, dots]) => (
                <div key={label} className="flex items-center gap-3 text-xs">
                  <span className="w-16 text-gray-600">{label}</span>
                  <span className="flex gap-1">
                    {Array.from({ length: dots as number }).map((_, i) => (
                      <span key={i} className="w-2 h-2 rounded-full bg-blue-500" />
                    ))}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Journey in photos ── */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight mb-8">
          From <span className="serif italic font-normal">reported</span> to fixed.
        </h2>
        <div className="grid md:grid-cols-3 gap-5">
          {[
            ['/cats/roads.jpg', '01 · Reported', 'A citizen snaps the pothole and writes a line in Hindi.'],
            ['/city.jpg', '02 · Routed', 'AI picks Roads, marks it High, and starts a 48-hour clock.'],
            ['/cats/parks.jpg', '03 · Fixed', 'The officer closes it, and the citizen sees it go green.'],
          ].map(([src, step, text]) => (
            <div key={step} className="group relative h-80 rounded-3xl overflow-hidden">
              <img src={src} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1500ms] group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <div className="absolute bottom-0 p-6 text-white">
                <div className="text-xs uppercase tracking-[0.18em] text-white/70">{step}</div>
                <p className="mt-2 text-lg leading-snug">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            ['93%', 'Right department'],
            ['83.5%', 'Right priority'],
            ['9', 'Civic categories'],
            ['3', 'Ways to report: text, voice, photo'],
          ].map(([value, label]) => (
            <div key={label}>
              <div className="text-4xl sm:text-5xl font-semibold tracking-tight">{value}</div>
              <div className="mt-2 text-xs text-gray-500">{label}</div>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-[11px] text-gray-400">
          Accuracy measured on 200 test complaints the AI never saw during design.
        </p>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-[#0f1115] text-white/60 text-sm">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-white font-semibold">CivicSahayak</span>
          <span>Track every issue from Reported to Fixed.</span>
          <button onClick={() => goToAuth('officer')} className="hover:text-white">
            Officer login →
          </button>
        </div>
      </footer>
    </div>
  )
}
