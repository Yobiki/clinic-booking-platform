import { motion } from 'framer-motion'
import { CalendarCheck2, CheckCircle2, Clock3 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getAvailability } from '../services/api'
export default function AvailabilityPanel({compact=false}){
 const [data,setData]=useState({total:50,booked:32,available:18}); useEffect(()=>{getAvailability().then(setData)},[])
 const p=Math.round((data.booked/data.total)*100), status=data.available===0?'Fully Booked':data.available<=5?'Almost Full':data.available<=12?'Limited Availability':'Available'
 return <div className={`overflow-hidden rounded-[32px] border border-teal-100 bg-white soft-shadow ${compact?'p-6':'p-7 md:p-9'}`}>
   <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center"><div><div className="text-xs font-black uppercase tracking-[.18em] text-teal-600">Today’s Clinic Availability</div><h3 className="mt-2 text-3xl font-black tracking-tight text-slate-950">{data.available} Slots Available</h3><p className="mt-2 text-sm text-slate-500">{data.available} of {data.total} appointment slots currently available</p></div><span className="self-start rounded-full bg-emerald-50 px-4 py-2 text-sm font-extrabold text-emerald-700">{status}</span></div>
   <div className="mt-7 grid gap-3 sm:grid-cols-3">{[[CalendarCheck2,'Total Capacity',data.total],[Clock3,'Booked',data.booked],[CheckCircle2,'Available',data.available]].map(([Icon,l,v])=><div key={l} className="rounded-2xl bg-slate-50 p-4"><Icon className="mb-3 text-teal-600" size={20}/><div className="text-2xl font-black text-slate-950">{v}</div><div className="text-xs font-bold uppercase tracking-wide text-slate-400">{l}</div></div>)}</div>
   <div className="mt-6"><div className="mb-2 flex justify-between text-xs font-bold text-slate-500"><span>Daily capacity used</span><span>{p}%</span></div><div className="h-3 overflow-hidden rounded-full bg-slate-100"><motion.div initial={{width:0}} whileInView={{width:`${p}%`}} viewport={{once:true}} transition={{duration:1}} className="h-full rounded-full bg-gradient-to-r from-teal-400 to-cyan-500"/></div></div>
 </div>
}
