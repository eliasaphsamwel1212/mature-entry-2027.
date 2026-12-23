import React, { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { GraduationCap, Users, ClipboardList, LogIn, LogOut, Search, Download, RefreshCw, Globe, ShieldCheck } from 'lucide-react';

const url = import.meta.env.VITE_SUPABASE_URL;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = url && anon ? createClient(url, anon) : null;

const words = {
 en: {
  title:'BUGEMA UNIVERSITY TANZANIA', subtitle:'MATURE AGE ENTRY MANAGEMENT SYSTEM • 2027 INTAKE',
  intro:'Welcome to the Mature Age Entry application portal. Complete the form carefully and submit your application.',
  apply:'Applicant application', admin:'Administrator login', dashboard:'Administrator dashboard',
  name:'Full name', gender:'Gender', male:'Male', female:'Female', dob:'Date of birth', phone:'Phone number',
  email:'Email address', region:'Region', district:'District', union:'Union', conf:'Conference / Field',
  churchDistrict:'Church district', church:'Local church', pastor:'Pastor’s name', centre:'Registration centre',
  programme:'Preferred programme', extra:'Additional information', payment:'Payment status', unpaid:'Not yet paid',
  paid:'Paid', partial:'Partially paid', reference:'Payment reference (optional)', send:'Submit application',
  required:'Required fields are marked *.', login:'Sign in', username:'Administrator email', password:'Password',
  logout:'Sign out', total:'Total applicants', pending:'Pending review', accepted:'Accepted', rejected:'Rejected',
  applicants:'Registered applicants', search:'Search by name, phone, centre or church', status:'Review status',
  submitted:'Submitted', approve:'Accept', decline:'Reject', save:'Save status', refresh:'Refresh',
  export:'Export CSV', noRows:'No applications found.', success:'Application submitted successfully.',
  loginErr:'Sign-in failed. Check your email and password.', setup:'System setup required',
  setupText:'Add your Supabase project URL and anon key to the .env file, then run the SQL setup script.',
  centre1:'Dar es Salaam – Magomeni SDA Church', centre2:'Dodoma – Dodoma Center SDA Church',
  centre3:'Mwanza – Shimalia SDA Church', other:'Other', select:'Select',
  fee:'Fees summary', exam:'Exam fees: TSh 111,000', seminar:'Tuition seminar: TSh 100,000',
  totalFee:'Total: TSh 211,000', notice:'Follow official payment instructions. Never enter a bank PIN or password here.',
  applicantTab:'Apply', adminTab:'Administrator', notes:'Applications are stored in the connected database.',
  centreOther:'Other / Specify in additional information'
 },
 sw: {
  title:'BUGEMA UNIVERSITY TANZANIA', subtitle:'MFUMO WA USIMAMIZI WA MAOMBI YA MATURE AGE ENTRY • 2027',
  intro:'Karibu kwenye mfumo wa maombi ya Mature Age Entry. Jaza fomu kwa usahihi kisha tuma maombi yako.',
  apply:'Fomu ya mwombaji', admin:'Ingia kama msimamizi', dashboard:'Dashibodi ya msimamizi',
  name:'Majina kamili', gender:'Jinsia', male:'Mwanaume', female:'Mwanamke', dob:'Tarehe ya kuzaliwa', phone:'Namba ya simu',
  email:'Barua pepe', region:'Mkoa', district:'Wilaya', union:'Union', conf:'Conference / Field',
  churchDistrict:'Jimbo la kanisa', church:'Kanisa la mahali', pastor:'Jina la mchungaji', centre:'Kituo cha usajili',
  programme:'Programu unayopendelea', extra:'Maelezo ya ziada', payment:'Hali ya malipo', unpaid:'Bado haijalipwa',
  paid:'Imelipwa', partial:'Imelipwa sehemu', reference:'Kumbukumbu ya malipo (si lazima)', send:'Tuma maombi',
  required:'Sehemu zenye alama * ni lazima.', login:'Ingia', username:'Barua pepe ya msimamizi', password:'Nenosiri',
  logout:'Toka', total:'Jumla ya waombaji', pending:'Yanasubiri ukaguzi', accepted:'Yamekubaliwa', rejected:'Yamekataliwa',
  applicants:'Waombaji waliosajiliwa', search:'Tafuta kwa jina, simu, kituo au kanisa', status:'Hali ya ukaguzi',
  submitted:'Yamepokelewa', approve:'Kubali', decline:'Kataa', save:'Hifadhi hali', refresh:'Onyesha upya',
  export:'Pakua CSV', noRows:'Hakuna maombi yaliyopatikana.', success:'Maombi yametumwa kikamilifu.',
  loginErr:'Imeshindikana kuingia. Hakiki barua pepe na nenosiri.', setup:'Usanidi wa mfumo unahitajika',
  setupText:'Weka Supabase Project URL na anon key kwenye faili la .env, kisha endesha SQL ya usanidi.',
  centre1:'Dar es Salaam – Magomeni SDA Church', centre2:'Dodoma – Dodoma Center SDA Church',
  centre3:'Mwanza – Shimalia SDA Church', other:'Nyingine', select:'Chagua',
  fee:'Muhtasari wa ada', exam:'Ada ya mtihani: TSh 111,000', seminar:'Semina ya masomo: TSh 100,000',
  totalFee:'Jumla: TSh 211,000', notice:'Fuata maelekezo rasmi ya malipo. Usiweke PIN au nenosiri la benki hapa.',
  applicantTab:'Omba nafasi', adminTab:'Msimamizi', notes:'Maombi yanahifadhiwa kwenye database iliyounganishwa.',
  centreOther:'Nyingine / Eleza kwenye maelezo ya ziada'
 }
};
const empty = {full_name:'',gender:'',date_of_birth:'',phone:'',email:'',region:'',district:'',union_name:'',conference_field:'',church_district:'',local_church:'',pastor_name:'',registration_centre:'',preferred_programme:'',additional_information:'',payment_status:'Not yet paid',payment_reference:''};

export default function App(){
 const [lang,setLang]=useState('sw'), [tab,setTab]=useState('apply'), [form,setForm]=useState(empty);
 const [busy,setBusy]=useState(false), [message,setMessage]=useState(''), [session,setSession]=useState(null);
 const [email,setEmail]=useState(''), [password,setPassword]=useState('');
 const [rows,setRows]=useState([]), [query,setQuery]=useState(''), [filter,setFilter]=useState('all');
 const [review,setReview]=useState({});
 const t=words[lang];
 useEffect(()=>{ if(!supabase)return; supabase.auth.getSession().then(({data})=>setSession(data.session)); const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setSession(s)); return ()=>subscription.unsubscribe(); },[]);
 useEffect(()=>{ if(session) loadRows(); },[session]);
 async function loadRows(){ if(!supabase)return; setBusy(true); const {data,error}=await supabase.from('applications').select('*').order('created_at',{ascending:false}); if(error)setMessage(error.message); else {setRows(data||[]);setReview(Object.fromEntries((data||[]).map(x=>[x.id,x.review_status])))} setBusy(false); }
 async function submit(e){ e.preventDefault(); if(!supabase){setMessage(t.setupText);return;} setBusy(true);setMessage('');
  const payload={...form, email:form.email||null, date_of_birth:form.date_of_birth||null};
  const {error}=await supabase.from('applications').insert(payload);
  setBusy(false); if(error)setMessage(error.message); else {setMessage(t.success);setForm(empty);window.scrollTo({top:0,behavior:'smooth'});}
 }
 async function signIn(e){e.preventDefault();if(!supabase)return;setBusy(true);setMessage('');const {error}=await supabase.auth.signInWithPassword({email,password});setBusy(false);if(error)setMessage(t.loginErr);}
 async function signOut(){await supabase.auth.signOut();setRows([]);}
 async function updateStatus(id){const status=review[id];const {error}=await supabase.from('applications').update({review_status:status}).eq('id',id);setMessage(error?error.message:'Status updated / Hali imehifadhiwa');if(!error)loadRows();}
 const filtered=useMemo(()=>rows.filter(r=>(filter==='all'||r.review_status===filter)&&Object.values(r).some(v=>String(v??'').toLowerCase().includes(query.toLowerCase()))),[rows,query,filter]);
 function field(key,label,opts={}){const common={required:opts.required??false,value:form[key]??'',onChange:e=>setForm({...form,[key]:e.target.value})};return <label>{label}{common.required?' *':''}{opts.options?<select {...common}><option value="">{t.select}</option>{opts.options.map(o=><option key={o.value||o} value={o.value||o}>{o.label||o}</option>)}</select>:<input {...common} type={opts.type||'text'} placeholder={opts.placeholder||''}/>}</label>}
 function csv(){const cols=['full_name','gender','date_of_birth','phone','email','region','district','union_name','conference_field','church_district','local_church','pastor_name','registration_centre','preferred_programme','payment_status','payment_reference','review_status','created_at'];const esc=v=>'"'+String(v??'').replaceAll('"','""')+'"';const body=[cols.join(','),...filtered.map(r=>cols.map(c=>esc(r[c])).join(','))].join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/csv;charset=utf-8;'}));a.download='bugema-applicants-2027.csv';a.click();URL.revokeObjectURL(a.href);}
 return <div className="page">
  <header><div className="brand"><div className="mark"><GraduationCap size={27}/></div><div><div className="eyebrow">ADMISSIONS PORTAL • 2027 INTAKE</div><h1>{t.title}</h1><p>{t.subtitle}</p></div></div><button className="lang" onClick={()=>setLang(lang==='sw'?'en':'sw')}><Globe size={16}/>{lang==='sw'?'English':'Kiswahili'}</button></header>
  <main><section className="hero"><div><span className="pill">MATURE AGE ENTRY • 2027</span><h2>{lang==='sw'?'Anza safari yako ya elimu.':'Begin your university journey.'}</h2><p>{t.intro}</p></div><div className="heroIcon"><GraduationCap size={76}/></div></section>
   <nav><button className={tab==='apply'?'active':''} onClick={()=>setTab('apply')}><ClipboardList size={17}/>{t.applicantTab}</button><button className={tab==='admin'?'active':''} onClick={()=>setTab('admin')}><ShieldCheck size={17}/>{t.adminTab}</button></nav>
   {message&&<div className="notice">{message}</div>}
   {!supabase&&<div className="warning"><b>{t.setup}</b><p>{t.setupText}</p></div>}
   {tab==='apply'&&<form className="panel" onSubmit={submit}><div className="sectionHead"><h3>{t.apply}</h3><span>{t.required}</span></div>
    <h4>01 · {lang==='sw'?'Taarifa binafsi':'Personal information'}</h4><div className="grid">
     {field('full_name',t.name,{required:true})}
     {field('gender',t.gender,{required:true,options:[{value:'Male',label:t.male},{value:'Female',label:t.female}]})}
     {field('date_of_birth',t.dob,{required:true,type:'date'})}{field('phone',t.phone,{required:true,type:'tel'})}
     {field('email',t.email,{type:'email'})}{field('region',t.region,{required:true})}{field('district',t.district,{required:true})}
    </div>
    <h4>02 · {lang==='sw'?'Taarifa za kanisa na Conference':'Church & Conference information'}</h4><div className="grid">
     {field('union_name',t.union,{required:true,options:['Tanzania Union Mission','Other']})}
     {field('conference_field',t.conf,{required:true,options:['Mara Conference','Central Tanzania Field','Other']})}
     {field('church_district',t.churchDistrict,{required:true})}{field('local_church',t.church,{required:true})}{field('pastor_name',t.pastor)}
    </div>
    <h4>03 · {lang==='sw'?'Kituo na programu':'Application details'}</h4><div className="grid">
     {field('registration_centre',t.centre,{required:true,options:[{value:'Dar es Salaam – Magomeni SDA Church',label:t.centre1},{value:'Dodoma – Dodoma Center SDA Church',label:t.centre2},{value:'Mwanza – Shimalia SDA Church',label:t.centre3},{value:'Other',label:t.centreOther}]})}
     {field('preferred_programme',t.programme)}
     <label className="wide">{t.extra}<textarea value={form.additional_information} onChange={e=>setForm({...form,additional_information:e.target.value})}/></label>
    </div>
    <h4>04 · {t.fee}</h4><div className="fees"><span>{t.exam}</span><span>{t.seminar}</span><b>{t.totalFee}</b><small>{t.notice}</small></div>
    <div className="grid">{field('payment_status',t.payment,{required:true,options:[{value:'Not yet paid',label:t.unpaid},{value:'Paid',label:t.paid},{value:'Partially paid',label:t.partial}]})}{field('payment_reference',t.reference)}</div>
    <button className="primary submit" disabled={busy}>{busy?'…':t.send}</button>
   </form>}
   {tab==='admin'&&(!session?<form className="panel login" onSubmit={signIn}><div className="loginIcon"><LogIn/></div><h3>{t.admin}</h3><p>{lang==='sw'?'Tumia akaunti ya msimamizi iliyoandaliwa kwenye Supabase.':'Use the administrator account provisioned in Supabase.'}</p>{fieldLogin(t.username,email,setEmail,'email')}{fieldLogin(t.password,password,setPassword,'password')}<button className="primary" disabled={busy}>{busy?'…':t.login}</button></form>:
    <section className="panel"><div className="sectionHead"><div><h3>{t.dashboard}</h3><p>{session.user.email}</p></div><button className="outline" onClick={signOut}><LogOut size={16}/>{t.logout}</button></div>
     <div className="stats"><Stat icon={<Users/>} label={t.total} value={rows.length}/><Stat label={t.pending} value={rows.filter(r=>r.review_status==='pending').length}/><Stat label={t.accepted} value={rows.filter(r=>r.review_status==='accepted').length}/><Stat label={t.rejected} value={rows.filter(r=>r.review_status==='rejected').length}/></div>
     <div className="toolbar"><div className="search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t.search}/></div><select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All / Zote</option><option value="pending">{t.pending}</option><option value="accepted">{t.accepted}</option><option value="rejected">{t.rejected}</option></select><button className="outline" onClick={loadRows}><RefreshCw size={15}/>{t.refresh}</button><button className="outline" onClick={csv}><Download size={15}/>{t.export}</button></div>
     <div className="tableWrap"><table><thead><tr><th>{t.name}</th><th>{t.phone}</th><th>{t.conf}</th><th>{t.church}</th><th>{t.centre}</th><th>{t.payment}</th><th>{t.status}</th><th></th></tr></thead><tbody>{filtered.map(r=><tr key={r.id}><td><b>{r.full_name}</b><small>{r.email}</small></td><td>{r.phone}</td><td>{r.conference_field}</td><td>{r.local_church}</td><td>{r.registration_centre}</td><td>{r.payment_status}</td><td><select value={review[r.id]||r.review_status} onChange={e=>setReview({...review,[r.id]:e.target.value})}><option value="pending">Pending</option><option value="accepted">Accepted</option><option value="rejected">Rejected</option></select></td><td><button className="tiny" onClick={()=>updateStatus(r.id)}>{t.save}</button></td></tr>)}</tbody></table>{filtered.length===0&&<p className="empty">{t.noRows}</p>}</div>
    </section>)}
   <footer><b>BUGEMA UNIVERSITY TANZANIA</b><span>{t.notes}</span><small>Secure administration • 2027 intake</small></footer>
  </main>
 </div>;
}
function fieldLogin(label,value,set,type){return <label>{label}<input required type={type} value={value} onChange={e=>set(e.target.value)} autoComplete={type==='password'?'current-password':'username'}/></label>}
function Stat({icon,label,value}){return <div className="stat">{icon&&<span>{icon}</span>}<small>{label}</small><b>{value}</b></div>}