import { motion, useScroll, useSpring } from 'framer-motion'
export default function ScrollProgress(){
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress,{stiffness:140,damping:28,mass:.3})
  return <motion.div style={{scaleX}} className="fixed left-0 top-0 z-[100] h-1 w-full origin-left bg-teal-500" />
}
