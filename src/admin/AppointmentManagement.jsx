import { useEffect, useMemo, useState } from 'react'
import { RefreshCw, Search } from 'lucide-react'
import { adminListAppointments, adminUpdateAppointmentStatus } from '../services/api'

const statusClasses = {
  Pending: 'bg-amber-50 text-amber-700',
  Confirmed: 'bg-emerald-50 text-emerald-700',
  Completed: 'bg-slate-100 text-slate-600',
  Cancelled: 'bg-rose-50 text-rose-700'
}

function formatCreated(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
}

export default function AppointmentManagement() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [doctor, setDoctor] = useState('')
  const [status, setStatus] = useState('')
  const [updatingId, setUpdatingId] = useState('')

  async function load({ quiet = false } = {}) {
    if (quiet) setRefreshing(true)
    else setLoading(true)
    setError('')
    try {
      const data = await adminListAppointments()
      setItems(Array.isArray(data) ? data : [])
    } catch (e) {
      setError(e.message || 'Could not load appointments')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    load()
    const timer = window.setInterval(() => load({ quiet: true }), 10000)
    const onFocus = () => load({ quiet: true })
    window.addEventListener('focus', onFocus)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', onFocus)
    }
  }, [])

  const doctors = useMemo(() => [...new Set(items.map(a => a.doctorName || a.doctor).filter(Boolean))].sort(), [items])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return [...items]
      .filter(a => !doctor || (a.doctorName || a.doctor) === doctor)
      .filter(a => !status || a.status === status)
      .filter(a => {
        if (!q) return true
        return [a.appointmentId, a.id, a.name, a.email, a.phone, a.doctorName, a.doctor, a.reason]
          .some(value => String(value || '').toLowerCase().includes(q))
      })
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
  }, [items, search, doctor, status])

  async function changeStatus(appointment, nextStatus) {
    const id = appointment.appointmentId || appointment.id
    if (!id || nextStatus === appointment.status) return
    if (nextStatus === 'Cancelled' && !window.confirm(`Cancel appointment ${id}?`)) return
    setUpdatingId(id)
    setError('')
    try {
      const updated = await adminUpdateAppointmentStatus(id, nextStatus)
      setItems(current => current.map(item =>
        (item.appointmentId || item.id) === id ? { ...item, ...updated } : item
      ))
    } catch (e) {
      setError(e.message || 'Could not update appointment')
    } finally {
      setUpdatingId('')
    }
  }

  return <>
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-3xl font-black">Appointment Management</h1>
        <p className="mt-1 text-sm text-slate-500">Live bookings from MongoDB. This page refreshes automatically every 10 seconds.</p>
      </div>
      <button onClick={() => load({ quiet: true })} disabled={refreshing} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 disabled:opacity-50">
        <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''}/>
        {refreshing ? 'Refreshing…' : 'Refresh now'}
      </button>
    </div>

    {error && <div className="mt-5 rounded-2xl bg-rose-50 p-4 text-sm font-semibold text-rose-700">{error}</div>}

    <div className="mt-6 grid gap-3 lg:grid-cols-[1.5fr_1fr_1fr]">
      <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4">
        <Search size={17} className="text-slate-400"/>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search ID, patient, email or phone" className="w-full bg-transparent py-3 text-sm outline-none"/>
      </label>
      <select value={doctor} onChange={e => setDoctor(e.target.value)} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm">
        <option value="">All Doctors</option>
        {doctors.map(name => <option key={name} value={name}>{name}</option>)}
      </select>
      <select value={status} onChange={e => setStatus(e.target.value)} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm">
        <option value="">All Statuses</option>
        {['Pending', 'Confirmed', 'Completed', 'Cancelled'].map(value => <option key={value} value={value}>{value}</option>)}
      </select>
    </div>

    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-500">
      <span>{filtered.length} appointment{filtered.length === 1 ? '' : 's'} shown</span>
      <span>•</span>
      <span>{items.length} total in database</span>
    </div>

    <div className="mt-5 overflow-x-auto rounded-[26px] border border-slate-200 bg-white">
      {loading ? <div className="p-10 text-center font-bold text-slate-500">Loading live appointments…</div> :
      filtered.length === 0 ? <div className="p-10 text-center text-slate-500">No appointments match these filters.</div> :
      <table className="w-full min-w-[1180px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-400">
          <tr>{['ID', 'Patient', 'Doctor', 'Appointment', 'Booked At', 'Reason', 'Status', 'Change Status'].map(x => <th className="p-4" key={x}>{x}</th>)}</tr>
        </thead>
        <tbody>{filtered.map(a => {
          const id = a.appointmentId || a.id || a._id
          return <tr className="border-t border-slate-100 align-top" key={id}>
            <td className="p-4 font-bold text-slate-700">{id}</td>
            <td className="p-4"><div className="font-bold text-slate-800">{a.name || '—'}</div><div className="mt-1 text-xs text-slate-500">{a.email || '—'}</div><div className="text-xs text-slate-500">{a.phone || '—'}</div></td>
            <td className="p-4"><div className="font-semibold">{a.doctorName || a.doctor || '—'}</div>{a.fee !== undefined && <div className="mt-1 text-xs text-slate-500">₹{a.fee}</div>}</td>
            <td className="p-4"><div className="font-semibold">{a.date || '—'}</div><div className="mt-1 text-xs text-slate-500">{a.time || '—'}</div></td>
            <td className="p-4 text-xs text-slate-500">{formatCreated(a.createdAt)}</td>
            <td className="max-w-[220px] p-4 text-xs text-slate-500">{a.reason || '—'}</td>
            <td className="p-4"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusClasses[a.status] || 'bg-slate-100 text-slate-600'}`}>{a.status || '—'}</span></td>
            <td className="p-4">
              <select disabled={updatingId === id} value={a.status || 'Confirmed'} onChange={e => changeStatus(a, e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold disabled:opacity-50">
                {['Pending', 'Confirmed', 'Completed', 'Cancelled'].map(value => <option key={value} value={value}>{value}</option>)}
              </select>
              {updatingId === id && <div className="mt-1 text-[11px] font-semibold text-teal-600">Saving…</div>}
            </td>
          </tr>
        })}</tbody>
      </table>}
    </div>
  </>
}
