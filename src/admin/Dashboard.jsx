import { useEffect, useMemo, useState } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CalendarCheck, CircleCheckBig, Clock3, RefreshCw, Star, Stethoscope, Users } from 'lucide-react'
import { adminListAppointments, adminListReviews, getAdminDashboard } from '../services/api'

function buildWeeklyChart(items) {
  const days = []
  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() - offset)
    const key = date.toISOString().slice(0, 10)
    days.push({ key, day: date.toLocaleDateString([], { weekday: 'short' }), appointments: 0 })
  }
  const map = Object.fromEntries(days.map(day => [day.key, day]))
  items.forEach(item => {
    if (map[item.date] && item.status !== 'Cancelled') map[item.date].appointments += 1
  })
  return days
}

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  async function load({ quiet = false } = {}) {
    if (quiet) setRefreshing(true)
    else setLoading(true)
    setError('')
    try {
      const [dashboard, allAppointments, allReviews] = await Promise.all([getAdminDashboard(), adminListAppointments(), adminListReviews()])
      setData(dashboard)
      setAppointments(Array.isArray(allAppointments) ? allAppointments : [])
      setReviews(Array.isArray(allReviews) ? allReviews : [])
    } catch (e) {
      setError(e.message || 'Could not load admin dashboard')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    load()
    const timer = window.setInterval(() => load({ quiet: true }), 15000)
    const onFocus = () => load({ quiet: true })
    window.addEventListener('focus', onFocus)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', onFocus)
    }
  }, [])

  const chart = useMemo(() => buildWeeklyChart(appointments), [appointments])
  const recent = useMemo(() => [...appointments].sort((a,b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0,5), [appointments])
  const recentReviews = useMemo(() => [...reviews].sort((a,b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0,4), [reviews])

  const stats = [
    [CalendarCheck, 'Appointments Today', data?.appointmentsToday ?? '—'],
    [Clock3, 'Available Slots', data?.availableSlots ?? '—'],
    [Stethoscope, 'Total Doctors', data?.totalDoctors ?? '—'],
    [Users, 'Total Patients', data?.totalPatients ?? '—'],
    [CircleCheckBig, 'Completed', data?.completedAppointments ?? '—'],
    [Star, 'Average Rating', data?.averageRating ?? '—']
  ]

  return <>
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <div className="text-sm font-bold text-teal-600">Admin Dashboard</div>
        <h1 className="mt-1 text-3xl font-black">Clinic overview</h1>
        <p className="mt-2 text-sm text-slate-500">Live information from your Render API and MongoDB database.</p>
      </div>
      <button onClick={() => load({ quiet: true })} disabled={refreshing} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 disabled:opacity-50">
        <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''}/>{refreshing ? 'Refreshing…' : 'Refresh now'}
      </button>
    </div>

    {error && <div className="mt-5 rounded-2xl bg-rose-50 p-4 text-sm font-semibold text-rose-700">{error}</div>}
    {loading ? <div className="mt-7 rounded-[28px] border border-slate-200 bg-white p-10 text-center font-bold text-slate-500">Loading live dashboard…</div> : <>
      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{stats.map(([Icon, label, value]) => <div key={label} className="rounded-[24px] border border-slate-200 bg-white p-5 card-shadow"><Icon className="text-teal-600"/><div className="mt-5 text-3xl font-black">{value}</div><div className="text-sm font-semibold text-slate-500">{label}</div></div>)}</div>

      <div className="mt-7 grid gap-6 xl:grid-cols-[1.3fr_.9fr]">
        <div className="rounded-[28px] border border-slate-200 bg-white p-5 card-shadow">
          <h2 className="font-black">Appointments in the last 7 days</h2>
          <div className="mt-5 h-72"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chart}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="day"/><YAxis allowDecimals={false}/><Tooltip/><Area type="monotone" dataKey="appointments" stroke="#0f766e" fill="#ccfbf1" strokeWidth={3}/></AreaChart></ResponsiveContainer></div>
        </div>
        <div className="grid gap-6">
          <div className="rounded-[28px] border border-slate-200 bg-white p-5 card-shadow">
            <div className="flex items-center justify-between gap-3"><h2 className="font-black">Latest bookings</h2><span className="text-xs font-bold text-teal-600">Live</span></div>
            <div className="mt-4 grid gap-3">{recent.slice(0,3).length ? recent.slice(0,3).map(a => <div key={a.appointmentId || a.id || a._id} className="rounded-2xl bg-slate-50 p-4"><div className="flex items-start justify-between gap-3"><div><div className="font-bold text-slate-800">{a.name}</div><div className="mt-1 text-xs text-slate-500">{a.doctorName || a.doctor} · {a.date} · {a.time}</div></div><span className="rounded-full bg-white px-2 py-1 text-[11px] font-bold text-slate-600">{a.status}</span></div></div>) : <div className="rounded-2xl bg-slate-50 p-5 text-sm text-slate-500">No bookings yet.</div>}</div>
          </div>
          <div className="rounded-[28px] border border-slate-200 bg-white p-5 card-shadow">
            <div className="flex items-center justify-between gap-3"><h2 className="font-black">Latest reviews</h2><span className="text-xs font-bold text-teal-600">Live</span></div>
            <div className="mt-4 grid gap-3">{recentReviews.length ? recentReviews.map(r => <div key={r._id} className="rounded-2xl bg-slate-50 p-4"><div className="flex items-start justify-between gap-3"><div><div className="font-bold text-slate-800">{r.name} · {r.rating}/5</div><div className="mt-1 line-clamp-2 text-xs text-slate-500">{r.text}</div></div><span className={`rounded-full px-2 py-1 text-[11px] font-bold ${r.status==='pending'?'bg-amber-100 text-amber-700':'bg-white text-slate-600'}`}>{r.status}</span></div></div>) : <div className="rounded-2xl bg-slate-50 p-5 text-sm text-slate-500">No reviews yet.</div>}</div>
          </div>
        </div>
      </div>
    </>}
  </>
}
