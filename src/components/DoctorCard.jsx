import { motion } from 'framer-motion'
import { ArrowRight, CalendarDays, IndianRupee } from 'lucide-react'
import { Link } from 'react-router-dom'
import RatingStars from './RatingStars'

export default function DoctorCard({doctor}) {
  const id = doctor.slug || doctor.id
  const reviews = doctor.reviewCount ?? doctor.reviews ?? 0
  const days = doctor.daysLabel || doctor.days || 'By appointment'
  return <motion.article whileHover={{y:-7}} transition={{duration:.22}} className="overflow-hidden rounded-[28px] border border-slate-200/70 bg-white card-shadow">
    <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">{doctor.image ? <img src={doctor.image} alt={doctor.name} loading="lazy" className="h-full w-full object-cover object-top transition duration-500 hover:scale-105"/> : <div className="grid h-full place-items-center bg-teal-50 text-6xl font-black text-teal-200">{doctor.name?.[0] || 'D'}</div>}<span className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-xs font-extrabold ${doctor.availableToday?'bg-emerald-500 text-white':'bg-white/90 text-slate-700'}`}>{doctor.availableToday?'Available Today':'Next Slot Later'}</span></div>
    <div className="p-5"><div className="text-xs font-bold uppercase tracking-wider text-teal-600">{doctor.specialty}</div><h3 className="mt-1 text-xl font-black text-slate-950">{doctor.name}</h3><p className="mt-1 text-sm text-slate-500">{doctor.degree || 'Medical Specialist'} · {doctor.experience || 0}+ Years</p><div className="mt-4 flex items-center justify-between"><span className="flex items-center gap-1 text-sm font-bold"><RatingStars value={Number(doctor.rating || 0)}/><span>{Number(doctor.rating || 0).toFixed(1)}</span><span className="font-normal text-slate-400">({reviews})</span></span><span className="flex items-center text-sm font-bold text-slate-700"><IndianRupee size={15}/>{doctor.fee || 0}</span></div><div className="mt-4 flex items-center gap-2 text-sm text-slate-500"><CalendarDays size={16}/>{days}</div>
      <div className="mt-5 grid grid-cols-2 gap-2"><Link to={`/doctors/${id}`} className="rounded-full border border-slate-200 px-4 py-2.5 text-center text-sm font-bold text-slate-700 hover:bg-slate-50">Profile</Link><Link to={`/book?doctor=${id}`} className="flex items-center justify-center gap-1 rounded-full bg-teal-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-700">Book <ArrowRight size={15}/></Link></div>
    </div>
  </motion.article>
}
