import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { HeartPulse, LogOut, Menu, ShieldCheck, UserRound, X } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'

const links = [['/','Home'],['/doctors','Doctors'],['/availability','Availability'],['/appointments','Appointments'],['/reviews','Reviews'],['/about','About'],['/contact','Contact']]

export default function Navbar(){
  const [open,setOpen]=useState(false), [scrolled,setScrolled]=useState(false)
  const { user, logout } = useAuth(); const navigate=useNavigate()
  useEffect(()=>{ const fn=()=>setScrolled(window.scrollY>18); fn(); addEventListener('scroll',fn); return()=>removeEventListener('scroll',fn)},[])
  function signOut(){logout();setOpen(false);navigate('/')}
  return <header className={`sticky top-0 z-50 transition-all ${scrolled?'border-b border-slate-200/70 bg-white/90 shadow-sm backdrop-blur-xl':'bg-white/75 backdrop-blur-lg'}`}>
    <div className="container-shell flex h-20 items-center justify-between gap-4">
      <Link to="/" className="flex items-center gap-2 font-black tracking-tight text-slate-900"><span className="grid h-10 w-10 place-items-center rounded-2xl bg-teal-600 text-white"><HeartPulse size={21}/></span><span>CarePoint <span className="text-teal-600">Clinic</span></span></Link>
      <nav className="hidden items-center gap-1 lg:flex">{links.map(([to,label])=><NavLink key={to} to={to} className={({isActive})=>`rounded-full px-3 py-2 text-sm font-semibold transition ${isActive?'bg-teal-50 text-teal-700':'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}>{label}</NavLink>)}</nav>
      <div className="hidden items-center gap-2 lg:flex">{user?.role==='admin'&&<Link to="/admin" className="flex items-center gap-1 rounded-full border border-slate-200 px-4 py-2.5 text-sm font-bold"><ShieldCheck size={16}/>Admin</Link>}{user?<><span className="max-w-28 truncate text-sm font-bold text-slate-600">{user.name}</span><button onClick={signOut} className="grid h-10 w-10 place-items-center rounded-full border border-slate-200" title="Sign out"><LogOut size={17}/></button></>:<Link to="/login" className="flex items-center gap-1 rounded-full border border-slate-200 px-4 py-2.5 text-sm font-bold"><UserRound size={16}/>Login</Link>}<Link to="/book" className="rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-slate-900/10 transition hover:-translate-y-0.5 hover:bg-teal-700">Book Appointment</Link></div>
      <button className="grid h-11 w-11 place-items-center rounded-full border border-slate-200 lg:hidden" onClick={()=>setOpen(v=>!v)} aria-label="Toggle navigation">{open?<X/>:<Menu/>}</button>
    </div>
    <AnimatePresence>{open&&<motion.div initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}} className="overflow-hidden border-t border-slate-100 bg-white lg:hidden"><div className="container-shell grid gap-1 py-4">{links.map(([to,label])=><Link onClick={()=>setOpen(false)} key={to} to={to} className="rounded-xl px-3 py-3 font-semibold text-slate-700 hover:bg-slate-50">{label}</Link>)}{user?.role==='admin'&&<Link onClick={()=>setOpen(false)} to="/admin" className="rounded-xl px-3 py-3 font-semibold text-slate-700">Admin Dashboard</Link>}{user?<button onClick={signOut} className="rounded-xl px-3 py-3 text-left font-semibold text-rose-600">Sign Out</button>:<Link onClick={()=>setOpen(false)} to="/login" className="rounded-xl px-3 py-3 font-semibold text-slate-700">Login / Register</Link>}<Link onClick={()=>setOpen(false)} to="/book" className="mt-2 rounded-xl bg-teal-600 px-4 py-3 text-center font-bold text-white">Book Appointment</Link></div></motion.div>}</AnimatePresence>
  </header>
}
