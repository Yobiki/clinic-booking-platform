import { motion } from 'framer-motion'
export default function SectionHeading({eyebrow,title,description,center=false,dark=false}){
  return <motion.div initial={{opacity:0,y:24}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{duration:.5}} className={`${center?'mx-auto text-center':'text-left'} mb-10 max-w-2xl`}>
    {eyebrow&&<div className="mb-3 text-xs font-black uppercase tracking-[.22em] text-teal-600">{eyebrow}</div>}
    <h2 className={`text-balance text-3xl font-black tracking-tight md:text-4xl ${dark?'text-white':'text-slate-950'}`}>{title}</h2>
    {description&&<p className={`mt-4 text-base leading-7 ${dark?'text-slate-400':'text-slate-600'}`}>{description}</p>}
  </motion.div>
}
