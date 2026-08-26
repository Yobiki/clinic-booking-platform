import { useEffect, useMemo, useState } from 'react'
import { Check, MessageSquareReply, RefreshCw, Search, Star, Trash2, X } from 'lucide-react'
import { adminDeleteReview, adminListReviews, adminModerateReview } from '../services/api'

function ReviewStars({ value }) {
  return <div className="flex gap-0.5 text-amber-400">{[1,2,3,4,5].map(n=><Star key={n} size={15} fill={n<=Number(value)?'currentColor':'none'}/>)}</div>
}

export default function ReviewManagement() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('all')
  const [type, setType] = useState('all')
  const [search, setSearch] = useState('')
  const [responding, setResponding] = useState(null)
  const [responseText, setResponseText] = useState('')

  async function load({ quiet = false } = {}) {
    quiet ? setRefreshing(true) : setLoading(true)
    setError('')
    try {
      const result = await adminListReviews()
      setReviews(Array.isArray(result) ? result : [])
    } catch (e) {
      setError(e.message || 'Could not load reviews')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    load()
    const timer = window.setInterval(()=>load({quiet:true}), 10000)
    const onFocus = () => load({quiet:true})
    window.addEventListener('focus', onFocus)
    return () => { window.clearInterval(timer); window.removeEventListener('focus', onFocus) }
  }, [])

  const visible = useMemo(() => reviews.filter(r => {
    if (status !== 'all' && r.status !== status) return false
    if (type !== 'all' && r.type !== type) return false
    const q = search.trim().toLowerCase()
    if (!q) return true
    return [r.name,r.doctorName,r.text,r.title].some(v=>String(v||'').toLowerCase().includes(q))
  }), [reviews,status,type,search])

  async function moderate(review, nextStatus) {
    try {
      await adminModerateReview(review._id, { status: nextStatus })
      await load({ quiet: true })
    } catch (e) { setError(e.message || 'Could not update review') }
  }

  async function remove(review) {
    if (!window.confirm(`Delete this review from ${review.name}? This cannot be undone.`)) return
    try {
      await adminDeleteReview(review._id)
      await load({ quiet: true })
    } catch (e) { setError(e.message || 'Could not delete review') }
  }

  async function saveResponse() {
    if (!responding) return
    try {
      await adminModerateReview(responding._id, { adminResponse: responseText })
      setResponding(null)
      setResponseText('')
      await load({ quiet: true })
    } catch (e) { setError(e.message || 'Could not save response') }
  }

  const pendingCount = reviews.filter(r=>r.status==='pending').length

  return <>
    <div className="flex flex-wrap items-start justify-between gap-4"><div><div className="text-sm font-bold text-teal-600">{pendingCount} pending</div><h1 className="mt-1 text-3xl font-black">Review Moderation</h1><p className="mt-1 text-sm text-slate-500">Latest submitted reviews arrive here from MongoDB automatically.</p></div><button onClick={()=>load({quiet:true})} disabled={refreshing} className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold"><RefreshCw size={16} className={refreshing?'animate-spin':''}/>{refreshing?'Refreshing…':'Refresh'}</button></div>
    {error && <div className="mt-5 rounded-2xl bg-rose-50 p-4 text-sm font-semibold text-rose-700">{error}</div>}
    <div className="mt-6 grid gap-3 md:grid-cols-[1fr_auto_auto]"><div className="relative"><Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search patient or review…" className="w-full rounded-full border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-teal-500"/></div><select value={status} onChange={e=>setStatus(e.target.value)} className="rounded-full border border-slate-200 bg-white px-4 py-3 text-sm font-bold"><option value="all">All statuses</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="hidden">Hidden</option></select><select value={type} onChange={e=>setType(e.target.value)} className="rounded-full border border-slate-200 bg-white px-4 py-3 text-sm font-bold"><option value="all">All types</option><option value="clinic">Clinic</option><option value="doctor">Doctor</option></select></div>
    <div className="mt-7 grid gap-4">{loading ? <div className="rounded-[24px] border border-slate-200 bg-white p-10 text-center font-bold text-slate-500">Loading reviews…</div> : visible.length ? visible.map(r=><div key={r._id} className="rounded-[24px] border border-slate-200 bg-white p-5 card-shadow"><div className="flex flex-wrap justify-between gap-3"><div><div className="flex flex-wrap items-center gap-2"><div className="font-black">{r.name}</div><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${r.status==='approved'?'bg-emerald-50 text-emerald-700':r.status==='hidden'?'bg-slate-100 text-slate-500':'bg-amber-50 text-amber-700'}`}>{r.status}</span><span className="rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-teal-700">{r.type}</span></div><div className="mt-1 text-xs font-bold text-teal-600">{r.type==='doctor' ? (r.doctorName || r.doctor) : 'Clinic review'}</div><div className="mt-1 text-xs text-slate-400">{r.createdAt ? new Date(r.createdAt).toLocaleString() : ''}</div></div><div className="flex items-center gap-2"><ReviewStars value={r.rating}/><span className="text-sm font-black">{r.rating}/5</span></div></div>{r.title&&<h3 className="mt-4 font-black">{r.title}</h3>}<p className="mt-2 text-sm leading-6 text-slate-600">{r.text}</p>{r.adminResponse&&<div className="mt-4 rounded-2xl bg-teal-50 p-4 text-sm text-teal-900"><div className="font-black">Admin response</div><p className="mt-1">{r.adminResponse}</p></div>}<div className="mt-4 flex flex-wrap gap-2"><button onClick={()=>moderate(r,'approved')} className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700"><Check size={14}/>Approve</button><button onClick={()=>moderate(r,'hidden')} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-4 py-2 text-xs font-bold"><X size={14}/>Hide</button><button onClick={()=>remove(r)} className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-4 py-2 text-xs font-bold text-rose-600"><Trash2 size={14}/>Delete</button><button onClick={()=>{setResponding(r);setResponseText(r.adminResponse||'')}} className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-4 py-2 text-xs font-bold text-teal-700"><MessageSquareReply size={14}/>Respond</button></div></div>) : <div className="rounded-[24px] border border-slate-200 bg-white p-10 text-center text-slate-500">No reviews match these filters.</div>}</div>
    {responding && <div className="fixed inset-0 z-[100] grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm"><div className="w-full max-w-xl rounded-[28px] bg-white p-6"><div className="flex items-start justify-between gap-4"><div><div className="text-sm font-bold text-teal-600">Reply to review</div><h2 className="mt-1 text-xl font-black">{responding.name}</h2></div><button onClick={()=>setResponding(null)} className="rounded-xl bg-slate-100 p-2"><X size={18}/></button></div><textarea autoFocus rows="6" value={responseText} onChange={e=>setResponseText(e.target.value)} className="mt-5 w-full rounded-2xl border border-slate-200 p-4 outline-none focus:border-teal-500" placeholder="Write a clinic response…"/><div className="mt-4 flex justify-end gap-2"><button onClick={()=>setResponding(null)} className="rounded-full border border-slate-200 px-4 py-2.5 text-sm font-bold">Cancel</button><button onClick={saveResponse} className="rounded-full bg-teal-600 px-5 py-2.5 text-sm font-bold text-white">Save response</button></div></div></div>}
  </>
}
