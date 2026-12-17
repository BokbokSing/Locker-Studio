import {useEffect,useRef,useState} from 'react';
import {Mail,Send,Check,ArrowLeft} from 'lucide-react';
import {label,type Lang} from './data';
import { LETTER_RECIPIENT } from './contact';
export const LETTER_ENDPOINT=`https://formsubmit.co/ajax/${LETTER_RECIPIENT}`;
let letterDraft={name:'',email:'',message:''};
export function Letterbox({lang}:{lang:Lang}){
 const [status,setStatus]=useState<'writing'|'sending'|'sent'|'error'|'activation'>('writing'),[name,setName]=useState(letterDraft.name),[email,setEmail]=useState(letterDraft.email),[message,setMessage]=useState(letterDraft.message),[error,setError]=useState(''),honey=useRef<HTMLInputElement>(null),controller=useRef<AbortController|null>(null);
 useEffect(()=>{letterDraft={name,email,message};},[name,email,message]);
 useEffect(()=>()=>controller.current?.abort(),[]);
 const submit=async(event:React.FormEvent)=>{
  event.preventDefault();
  if (!LETTER_RECIPIENT) {
    setError(label(lang,'本地预览已关闭投递。','Delivery is disabled in this preview.'));
    return;
  }
  if(status==='sending')return;if(message.trim().length<2||message.length>3000){setError(label(lang,'写下 2–3000 个字，再把卡片投进去。','Write between 2 and 3000 characters.'));return;}
  controller.current?.abort();const request=new AbortController();controller.current=request;const timeout=window.setTimeout(()=>request.abort(),20000);setStatus('sending');setError('');
  try{
   const response=await fetch(LETTER_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({name:name.trim()||'一位来访的朋友',...(email.trim()?{email:email.trim(),_replyto:email.trim()}:{}),message:message.trim(),_subject:'一封来自作品柜墙的私信',_template:'table',_honey:honey.current?.value||'',_url:location.href}),signal:request.signal});
   const result=await response.json();const description=String(result.message??'');
   if(/activat|verif|confirm|check (?:your )?email/i.test(description)){setStatus('activation');return;}
   if(!response.ok||!([true,'true'].includes(result.success)))throw Error(description||label(lang,'暂时未能投递，请稍后再试。','The letter could not be delivered yet.'));
   setStatus('sent');setMessage('');
  }catch(e){setStatus('error');setError(e instanceof Error&&e.name==='AbortError'?label(lang,'投递等待超时，文字仍保留。可以稍后重试，或通过邮箱联系。','Delivery timed out. Your note is still here; try again or use email.'):label(lang,'暂时未能确认投递，文字仍保留。请稍后重试，或通过邮箱联系。','Delivery could not be confirmed. Your note is still here; try again or use email.'));}
  finally{window.clearTimeout(timeout);controller.current=null;}
 };
 return <div className={`letter-desk ${status==='sent'?'is-posted':''}`}>
  {status==='sent'?<div className="letter-posted" role="status"><div className="eyebrow">POSTED / THANK YOU</div><div className="posted-envelope"><Mail size={46}/><Check size={20}/></div><h3>{label(lang,'卡片已交给投递服务。','Your letter is on its way.')}</h3><p>{label(lang,'谢谢你在这里停留。这封私信会送到我的邮箱。','Thank you for stopping by. Your private note will be sent to my inbox.')}</p><button className="text-button" onClick={()=>setStatus('writing')}><ArrowLeft size={14}/>{label(lang,'再写一张','Write another')}</button></div>:<>
   <section className="letter-copy"><h2>{label(lang,'写张卡片，','A LITTLE NOTE,')}<span>{label(lang,'留一点想法。','JUST BETWEEN US.')}</span></h2><div className="letter-checks"><span><i>✓</i>{label(lang,'这是一封私信，不会展示给其他访客。','A private letter, never a public comment.')}</span><span><i>✓</i>{label(lang,'想收到回复，可以留下你的邮箱。','Leave your email if you would like a reply.')}</span></div><div className="postcard-dots"/></section>
   <section className="letter-address"><div className="postage-stamp"><Mail/><span>ONE LITTLE HELLO</span></div><form onSubmit={submit}>
    <label>{label(lang,'怎么称呼你（可选）','Written by (optional)')}<input name="name" autoComplete="name" maxLength={80} value={name} onChange={e=>setName(e.target.value)} placeholder={label(lang,'一位来访的朋友','A visitor to the room')}/></label>
    <label>{label(lang,'回复到（邮箱可选）','Reply to (email, optional)')}<input name="email" type="email" autoComplete="email" maxLength={150} value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>
    <label>{label(lang,'想对我说的话','Your message')}<textarea aria-label={label(lang,'想对我说的话','Your message')} name="message" required minLength={2} maxLength={3000} rows={4} value={message} onChange={e=>setMessage(e.target.value)} placeholder={label(lang,'你好，Weiqing…','Hello, Weiqing…')}/></label>
    <label className="letter-honey" aria-hidden="true">Leave empty<input ref={honey} name="_honey" tabIndex={-1} autoComplete="off"/></label>
    {status==='activation'&&<p className="letter-error" role="status">{label(lang,'收信箱正在等待邮箱确认，这张卡片还未完成投递。文字已保留，请稍后再试。','This mailbox is awaiting email activation. Your note has not been delivered; the text is still here.')}</p>}
    {error&&<p className="letter-error" role="alert">{error}</p>}
    <div className="letter-bottom"><small>{message.length} / 3000</small><button className="solid-button" type="submit" disabled={status==='sending'}><Send size={14}/>{label(lang,status==='sending'?'正在投递…':'投递卡片',status==='sending'?'POSTING…':'SEND CARD')}</button></div>

   </form></section>
  </>}
 </div>;
}
