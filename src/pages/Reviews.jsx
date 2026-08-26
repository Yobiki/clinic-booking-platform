import { useEffect, useMemo, useState } from 'react'
import RatingStars from '../components/RatingStars'
import SectionHeading from '../components/SectionHeading'
import { getDoctors, getReviews, submitReview } from '../services/api'

export default function Reviews() {
  const [items, setItems] = useState([])
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [form, setForm] = useState({ name:'', type:'clinic', doctor:'', rating:5, title:'', text:'' })

  async function load() {
    setLoading(true)
    try {
      const [reviewData, doctorData] = await Promise.all([getReviews(), getDoctors()])
      setItems(Array.isArray(reviewData) ? reviewData : [])
      setDoctors(Array.isArray(doctorData) ? doctorData : [])
    } catch (e) {
      setError(e.message || 'Could not load reviews')
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const selectedDoctor = useMemo(()=>doctors.find(d=>(d.slug||d.id)===form.doctor),[doctors,form.doctor])

  async function submit(e) {
    e.preventDefault()
    if (!form.name.trim() || !form.text.trim()) return
    setSending(true)
    setError('')
    setMessage('')
    try {
      await submitReview({
        type: form.type,
        doctor: form.type === 'doctor' ? form.doctor : '',
        doctorName: form.type === 'doctor' ? (selectedDoctor?.name || '') : '',
        rating: Number(form.rating),
        name: form.name.trim(),
        title: form.title.trim(),
        text: form.text.trim()
      })
      setMessage('Thank you. Your review was submitted and is waiting for admin approval.')
      setForm({ name:'', type:'clinic', doctor:'', rating:5, title:'', text:'' })
    } catch (e) {
      setError(e.message || 'Could not submit review')
    } finally { setSending(false) }
  }

  return <section className="section-pad"><div className="container-shell"><SectionHeading eyebrow="Reviews & Ratings" title="What patients say" description="Approved patient feedback from our live review system."/>{error&&<div className="mb-5 rounded-2xl bg-rose-50 p-4 text-sm font-semibold text-rose-700">{error}</div>}{message&&<div className="mb-5 rounded-2xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">{message}</div>}<div className="grid gap-8 lg:grid-cols-[1.1fr_.9fr]"><div className="grid gap-4">{loading ? <div className="rounded-[28px] border border-slate-200 bg-white p-10 text-center font-bold text-slate-500">Loading reviews…</div> : items.length ? items.map((r,i)=><article key={r._id || `${r.name}-${i}`} className="rounded-[28px] border border-slate-200 bg-white p-6 card-shadow"><div className="flex items-center justify-between gap-3"><RatingStars value={Number(r.rating)}/><span className="text-xs font-bold text-slate-400">{r.type==='doctor' ? (r.doctorName || r.doctor) : 'Clinic'}</span></div>{r.title&&<h3 className="mt-4 text-lg font-black">{r.title}</h3>}<p className="mt-2 leading-7 text-slate-600">“{r.text}”</p><div className="mt-5 text-sm font-bold">{r.name}{r.verified&&<span className="ml-2 text-emerald-600">Verified Patient</span>}</div>{r.adminResponse&&<div className="mt-4 rounded-2xl bg-teal-50 p-4 text-sm text-teal-900"><div className="font-black">Clinic response</div><p className="mt-1">{r.adminResponse}</p></div>}</article>) : <div className="rounded-[28px] border border-slate-200 bg-white p-10 text-center text-slate-500">No approved reviews yet. Be the first to submit one.</div>}</div><form onSubmit={submit} className="h-fit rounded-[30px] bg-slate-950 p-6 text-white lg:sticky lg:top-28"><h2 className="text-2xl font-black">Share your experience</h2><p className="mt-2 text-sm text-slate-400">New reviews are sent to the admin panel for approval.</p><div className="mt-5 grid gap-4"><label className="text-sm font-bold">Name<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required className="mt-2 w-full rounded-2xl bg-white px-4 py-3 font-normal text-slate-900"/></label><label className="text-sm font-bold">Review type<select value={form.type} onChange={e=>setForm({...form,type:e.target.value,doctor:''})} className="mt-2 w-full rounded-2xl bg-white px-4 py-3 font-normal text-slate-900"><option value="clinic">Clinic</option><option value="doctor">Doctor</option></select></label>{form.type==='doctor'&&<label className="text-sm font-bold">Doctor<select required value={form.doctor} onChange={e=>setForm({...form,doctor:e.target.value})} className="mt-2 w-full rounded-2xl bg-white px-4 py-3 font-normal text-slate-900"><option value="">Select doctor</option>{doctors.map(d=><option key={d.slug||d.id} value={d.slug||d.id}>{d.name}</option>)}</select></label>}<label className="text-sm font-bold">Rating<select value={form.rating} onChange={e=>setForm({...form,rating:e.target.value})} className="mt-2 w-full rounded-2xl bg-white px-4 py-3 font-normal text-slate-900">{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} Stars</option>)}</select></label><label className="text-sm font-bold">Title <span className="font-normal text-slate-400">(optional)</span><input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} className="mt-2 w-full rounded-2xl bg-white px-4 py-3 font-normal text-slate-900"/></label><label className="text-sm font-bold">Review<textarea value={form.text} onChange={e=>setForm({...form,text:e.target.value})} required rows="5" className="mt-2 w-full rounded-2xl bg-white px-4 py-3 font-normal text-slate-900"/></label><button disabled={sending} className="rounded-full bg-teal-500 px-5 py-3 font-bold disabled:opacity-50">{sending?'Submitting…':'Submit Review'}</button></div></form></div></div></section>
}
