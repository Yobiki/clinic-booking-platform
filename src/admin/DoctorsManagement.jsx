import { useEffect, useMemo, useState } from 'react'
import { ArchiveRestore, Pencil, Plus, RefreshCw, Search, Trash2, X } from 'lucide-react'
import { adminCreateDoctor, adminDeleteDoctor, adminListDoctors, adminRestoreDoctor, adminUpdateDoctor } from '../services/api'

const emptyForm = {
  name: '', degree: '', specialty: '', department: '', experience: '', fee: '', image: '',
  daysLabel: 'Mon - Sat', languages: '', bio: '', slotTimes: '', availableToday: true, availableTomorrow: true
}

function toForm(doctor) {
  return {
    name: doctor.name || '', degree: doctor.degree || '', specialty: doctor.specialty || '', department: doctor.department || '',
    experience: doctor.experience ?? '', fee: doctor.fee ?? '', image: doctor.image || '', daysLabel: doctor.daysLabel || 'Mon - Sat',
    languages: (doctor.languages || []).join(', '), bio: doctor.bio || '', slotTimes: (doctor.slotTimes || []).join(', '),
    availableToday: Boolean(doctor.availableToday), availableTomorrow: Boolean(doctor.availableTomorrow)
  }
}

function DoctorModal({ doctor, onClose, onSaved }) {
  const [form, setForm] = useState(doctor ? toForm(doctor) : emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const editing = Boolean(doctor)

  function change(key, value) { setForm(prev => ({ ...prev, [key]: value })) }

  async function submit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const payload = {
        ...form,
        experience: Number(form.experience || 0),
        fee: Number(form.fee || 0),
        languages: form.languages,
        slotTimes: form.slotTimes
      }
      if (editing) await adminUpdateDoctor(doctor.slug || doctor.id, payload)
      else await adminCreateDoctor(payload)
      onSaved()
      onClose()
    } catch (e) {
      setError(e.message || 'Could not save doctor')
    } finally {
      setSaving(false)
    }
  }

  return <div className="fixed inset-0 z-[100] grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm">
    <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-[30px] bg-white p-6 shadow-2xl md:p-8">
      <div className="flex items-start justify-between gap-4"><div><div className="text-sm font-bold text-teal-600">{editing ? 'Edit doctor' : 'New doctor'}</div><h2 className="mt-1 text-2xl font-black">{editing ? doctor.name : 'Add a doctor'}</h2></div><button onClick={onClose} className="rounded-xl bg-slate-100 p-2"><X size={18}/></button></div>
      {error && <div className="mt-5 rounded-2xl bg-rose-50 p-4 text-sm font-semibold text-rose-700">{error}</div>}
      <form onSubmit={submit} className="mt-6 grid gap-4 md:grid-cols-2">
        <label className="text-sm font-bold text-slate-700">Doctor name<input required value={form.name} onChange={e=>change('name',e.target.value)} placeholder="Dr. Arjun Sharma" className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-teal-500"/></label>
        <label className="text-sm font-bold text-slate-700">Degree<input value={form.degree} onChange={e=>change('degree',e.target.value)} placeholder="MBBS, MD" className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-teal-500"/></label>
        <label className="text-sm font-bold text-slate-700">Specialty<input required value={form.specialty} onChange={e=>change('specialty',e.target.value)} placeholder="Cardiology" className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-teal-500"/></label>
        <label className="text-sm font-bold text-slate-700">Department<input required value={form.department} onChange={e=>change('department',e.target.value)} placeholder="Cardiology" className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-teal-500"/></label>
        <label className="text-sm font-bold text-slate-700">Experience (years)<input min="0" type="number" value={form.experience} onChange={e=>change('experience',e.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-teal-500"/></label>
        <label className="text-sm font-bold text-slate-700">Consultation fee (₹)<input min="0" type="number" value={form.fee} onChange={e=>change('fee',e.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-teal-500"/></label>
        <label className="text-sm font-bold text-slate-700 md:col-span-2">Photo URL<input value={form.image} onChange={e=>change('image',e.target.value)} placeholder="https://..." className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-teal-500"/></label>
        <label className="text-sm font-bold text-slate-700">Available days label<input value={form.daysLabel} onChange={e=>change('daysLabel',e.target.value)} placeholder="Mon - Sat" className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-teal-500"/></label>
        <label className="text-sm font-bold text-slate-700">Languages<input value={form.languages} onChange={e=>change('languages',e.target.value)} placeholder="English, Hindi, Bengali" className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-teal-500"/></label>
        <label className="text-sm font-bold text-slate-700 md:col-span-2">Time slots<input value={form.slotTimes} onChange={e=>change('slotTimes',e.target.value)} placeholder="9:00 AM, 9:30 AM, 4:00 PM" className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-teal-500"/></label>
        <label className="text-sm font-bold text-slate-700 md:col-span-2">Biography<textarea rows="4" value={form.bio} onChange={e=>change('bio',e.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-teal-500"/></label>
        <div className="flex flex-wrap gap-4 md:col-span-2">
          <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={form.availableToday} onChange={e=>change('availableToday',e.target.checked)} className="h-4 w-4"/>Available today</label>
          <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={form.availableTomorrow} onChange={e=>change('availableTomorrow',e.target.checked)} className="h-4 w-4"/>Available tomorrow</label>
        </div>
        <div className="flex justify-end gap-3 md:col-span-2"><button type="button" onClick={onClose} className="rounded-full border border-slate-200 px-5 py-3 text-sm font-bold">Cancel</button><button disabled={saving} className="rounded-full bg-teal-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">{saving ? 'Saving…' : editing ? 'Save changes' : 'Add doctor'}</button></div>
      </form>
    </div>
  </div>
}

export default function DoctorsManagement() {
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [showArchived, setShowArchived] = useState(false)
  const [modal, setModal] = useState(null)

  async function load({ quiet = false } = {}) {
    quiet ? setRefreshing(true) : setLoading(true)
    setError('')
    try {
      const result = await adminListDoctors()
      setDoctors(Array.isArray(result) ? result : [])
    } catch (e) {
      setError(e.message || 'Could not load doctors')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => { load() }, [])

  const visible = useMemo(() => doctors.filter(d => {
    if (!showArchived && !d.active) return false
    const q = search.trim().toLowerCase()
    if (!q) return true
    return [d.name,d.specialty,d.department].some(v => String(v || '').toLowerCase().includes(q))
  }), [doctors, search, showArchived])

  async function remove(doctor) {
    if (!window.confirm(`Archive ${doctor.name}? They will disappear from the public doctor list.`)) return
    try {
      await adminDeleteDoctor(doctor.slug || doctor.id)
      await load({ quiet: true })
    } catch (e) { setError(e.message || 'Could not delete doctor') }
  }

  async function restore(doctor) {
    try {
      await adminRestoreDoctor(doctor.slug || doctor.id)
      await load({ quiet: true })
    } catch (e) { setError(e.message || 'Could not restore doctor') }
  }

  return <>
    <div className="flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-3xl font-black">Doctors</h1><p className="mt-1 text-sm text-slate-500">Live doctor management connected to MongoDB.</p></div><div className="flex gap-2"><button onClick={()=>load({quiet:true})} disabled={refreshing} className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-3 text-sm font-bold"><RefreshCw size={16} className={refreshing?'animate-spin':''}/>Refresh</button><button onClick={()=>setModal({type:'new'})} className="flex items-center gap-2 rounded-full bg-teal-600 px-5 py-3 text-sm font-bold text-white"><Plus size={17}/>Add Doctor</button></div></div>
    {error && <div className="mt-5 rounded-2xl bg-rose-50 p-4 text-sm font-semibold text-rose-700">{error}</div>}
    <div className="mt-6 flex flex-wrap gap-3"><div className="relative min-w-[240px] flex-1"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search doctors…" className="w-full rounded-full border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-teal-500"/></div><label className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-bold"><input type="checkbox" checked={showArchived} onChange={e=>setShowArchived(e.target.checked)}/>Show archived</label></div>
    <div className="mt-5 overflow-x-auto rounded-[26px] border border-slate-200 bg-white"><table className="w-full min-w-[860px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-400"><tr><th className="p-4">Doctor</th><th>Specialty</th><th>Fee</th><th>Availability</th><th>Status</th><th>Rating</th><th>Actions</th></tr></thead><tbody>{loading ? <tr><td colSpan="7" className="p-10 text-center font-bold text-slate-500">Loading doctors…</td></tr> : visible.length ? visible.map(d=><tr key={d._id || d.slug} className="border-t border-slate-100"><td className="p-4"><div className="flex items-center gap-3">{d.image ? <img src={d.image} alt="" className="h-11 w-11 rounded-xl object-cover object-top"/> : <div className="grid h-11 w-11 place-items-center rounded-xl bg-teal-50 font-black text-teal-700">{d.name?.[0] || 'D'}</div>}<div><div className="font-bold">{d.name}</div><div className="text-xs text-slate-400">{d.degree}</div></div></div></td><td>{d.specialty}</td><td>₹{d.fee || 0}</td><td><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${d.availableToday?'bg-emerald-50 text-emerald-700':'bg-amber-50 text-amber-700'}`}>{d.availableToday?'Available Today':'Not Today'}</span></td><td><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${d.active?'bg-teal-50 text-teal-700':'bg-slate-100 text-slate-500'}`}>{d.active?'Active':'Archived'}</span></td><td>{Number(d.rating || 0).toFixed(1)} <span className="text-xs text-slate-400">({d.reviewCount || d.reviews || 0})</span></td><td><div className="flex gap-2"><button onClick={()=>setModal({type:'edit',doctor:d})} className="rounded-lg bg-slate-100 p-2" title="Edit"><Pencil size={15}/></button>{d.active ? <button onClick={()=>remove(d)} className="rounded-lg bg-rose-50 p-2 text-rose-600" title="Archive"><Trash2 size={15}/></button> : <button onClick={()=>restore(d)} className="rounded-lg bg-emerald-50 p-2 text-emerald-700" title="Restore"><ArchiveRestore size={15}/></button>}</div></td></tr>) : <tr><td colSpan="7" className="p-10 text-center text-slate-500">No doctors found.</td></tr>}</tbody></table></div>
    {modal && <DoctorModal doctor={modal.doctor} onClose={()=>setModal(null)} onSaved={()=>load({quiet:true})}/>} 
  </>
}
