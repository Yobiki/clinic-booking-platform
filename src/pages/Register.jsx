import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function Register(){
  const {register}=useAuth(),navigate=useNavigate()
  const [form,setForm]=useState({name:'',email:'',phone:'',password:'',confirm:''}),[error,setError]=useState(''),[busy,setBusy]=useState(false)
  const set=(k,v)=>setForm(f=>({...f,[k]:v}))
  async function submit(e){
    e.preventDefault();setError('')
    if(form.password!==form.confirm)return setError('Passwords do not match')
    setBusy(true)
    try{
      const data=await register({name:form.name,email:form.email,phone:form.phone,password:form.password})
      if(data.requiresVerification){
        localStorage.setItem('carepoint_pending_email', form.email.trim().toLowerCase())
        navigate(`/verify-email?email=${encodeURIComponent(form.email.trim().toLowerCase())}`,{replace:true,state:{emailSent:data.emailSent,message:data.message}})
      }else navigate('/appointments',{replace:true})
    }catch(e){
      if(e.code==='EMAIL_NOT_VERIFIED'){
        const email=e.data?.email||form.email
        localStorage.setItem('carepoint_pending_email', email)
        navigate(`/verify-email?email=${encodeURIComponent(email)}`,{replace:true})
      } else setError(e.message)
    }finally{setBusy(false)}
  }
  return <section className="section-pad"><div className="container-shell max-w-lg"><div className="rounded-[32px] border border-slate-200 bg-white p-7 soft-shadow"><div className="text-xs font-black uppercase tracking-[.18em] text-teal-600">Patient Account</div><h1 className="mt-2 text-3xl font-black">Create your account</h1><p className="mt-2 text-sm text-slate-500">Register once, verify your email, then book and manage appointments securely.</p>{error&&<div className="mt-5 rounded-2xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{error}</div>}<form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">{[['Full name','name','text'],['Phone','phone','tel'],['Email','email','email'],['Password','password','password'],['Confirm password','confirm','password']].map(([l,k,t])=><label key={k} className={`text-sm font-bold text-slate-600 ${k==='email'||k==='confirm'?'sm:col-span-2':''}`}>{l}<input required={k!=='phone'} type={t} value={form[k]} onChange={e=>set(k,e.target.value)} minLength={k==='password'||k==='confirm'?8:undefined} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-teal-500"/></label>)}<button disabled={busy} className="sm:col-span-2 rounded-full bg-teal-600 px-5 py-3 font-bold text-white disabled:opacity-50">{busy?'Creating account…':'Create Account'}</button></form><p className="mt-5 text-center text-sm text-slate-500">Already registered? <Link to="/login" className="font-bold text-teal-700">Sign in</Link></p></div></div></section>
}
