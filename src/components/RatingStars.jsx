import { Star } from 'lucide-react'
export default function RatingStars({value=5}){return <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>{[1,2,3,4,5].map(n=><Star key={n} size={15} className={n<=Math.round(value)?'fill-amber-400 text-amber-400':'text-slate-300'}/>)}</span>}
