import { Facebook, HeartPulse, Instagram, Linkedin, Mail, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
export default function Footer(){
  return <footer className="bg-slate-950 text-slate-300">
    <div className="container-shell grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-5">
      <div className="lg:col-span-2"><div className="mb-4 flex items-center gap-2 text-lg font-black text-white"><HeartPulse className="text-teal-400"/>CarePoint Clinic</div><p className="max-w-md text-sm leading-7 text-slate-400">Modern, accessible healthcare with experienced doctors, transparent availability and a simple online booking experience.</p><div className="mt-5 flex gap-2"><span className="rounded-full border border-slate-800 p-2"><Facebook size={17}/></span><span className="rounded-full border border-slate-800 p-2"><Instagram size={17}/></span><span className="rounded-full border border-slate-800 p-2"><Linkedin size={17}/></span></div></div>
      <div><h4 className="mb-4 font-bold text-white">Clinic</h4><div className="grid gap-3 text-sm"><Link to="/about">About Us</Link><Link to="/doctors">Doctors</Link><Link to="/reviews">Reviews</Link></div></div>
      <div><h4 className="mb-4 font-bold text-white">Patient</h4><div className="grid gap-3 text-sm"><Link to="/book">Book Appointment</Link><Link to="/appointments">Appointment Status</Link><Link to="/contact">Contact</Link></div></div>
      <div><h4 className="mb-4 font-bold text-white">Contact</h4><div className="grid gap-3 text-sm"><span className="flex gap-2"><Phone size={16}/>+91 9134646427</span><span className="flex gap-2"><Mail size={16}/>care@carepoint.in</span><span className="flex gap-2"><MapPin size={16}/>Kolkata, West Bengal</span></div></div>
    </div><div className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">© 2026 Oplstechnologies</div>
      <div className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">
  © 2026{' '}
  <a 
    href="https://www.oplstechnologies.com/" 
    target="_blank" 
    rel="noopener noreferrer"
    className="hover:underline hover:text-slate-300 transition-colors"
  >
    Oplstechnologies
  </a>
</div>

  
  </footer>
}
