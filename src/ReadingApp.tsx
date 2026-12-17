import {PAPER_INTRO} from './paperverse-data';
import {ReadingHome,type ReadingSelection} from './ReadingHome';
import {ResponsiveArtwork} from './ResponsiveArtwork';
import {initialLanguage,chooseLanguage} from './language';
import {MOBILE_DEVICE} from './mobile-profile';
import type{Book}from'./Panels';
import{DocumentLinks}from'./DocumentLinks';
import{canDownloadDocument}from'./media-save-policy';
import{SubjectClose}from'./SubjectClose';
import{useCallback,useEffect,useRef,useState,type ReactNode}from'react';
import{ArrowUpRight,ArrowLeft,ArrowRight,Mail}from'lucide-react';
import{lockers,label,type Lang,type Project}from'./data';

import'./reading.css';
export function Overlay({children,title,onClose}:{children:ReactNode;title:string;onClose:()=>void}){
 const ref=useRef<HTMLDialogElement>(null);useEffect(()=>{ref.current?.showModal();document.body.classList.add('reading-modal-open');return()=>document.body.classList.remove('reading-modal-open');},[]);
 return <dialog ref={ref} className="reading-dialog" aria-label={title} onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===e.currentTarget)onClose();}}><SubjectClose root={ref} onClose={onClose} className="reading-close"/>{children}<button className="reading-put-down" onClick={onClose}>PUT DOWN · ESC</button></dialog>;
}
export function BookPages({book,lang,onOpenDocument}:{book:Book;lang:Lang;onOpenDocument:(id:string)=>void}){
 const[page,setPage]=useState(0),[scale,setScale]=useState(1),[failed,setFailed]=useState(false);
 const links=book.links?.filter((l,i,a)=>a.findIndex(v=>v.bookId===l.bookId&&v.href===l.href)===i);
 const step=(n:number)=>{setPage(p=>Math.max(0,Math.min(book.pages.length-1,p+n)));setFailed(false);};
 return <div className="flat-reader" data-media-save={canDownloadDocument(book)?'allowed':'restricted'}>
  <header><div><small>THE READING SHELF</small><h2>{label(lang,book.title,book.titleEn)}</h2></div>{canDownloadDocument(book)&&<a href={book.pdf} target="_blank" rel="noreferrer">PDF ↗</a>}</header>
  {<button className="flat-reader-zoom" onClick={()=>setScale(s=>s===1?1.8:s===1.8?2.6:1)}>{label(lang,'放大阅读','Zoom page')} · {Math.round(scale*100)}%</button>}
  <div className="flat-document-viewport"><div className="flat-document-page" style={{width:scale>1?`${scale*100}%`:MOBILE_DEVICE?'100%':`min(100%, calc((100dvh - 300px) * ${book.pageRatio??.7071}))`}}>
   <ResponsiveArtwork detail={scale>1.2} src={book.pages[page]} alt={`${label(lang,book.title,book.titleEn)} ${page+1}`} loading="eager" onLoad={()=>setFailed(false)} onError={()=>setFailed(true)}/><DocumentLinks book={book} index={page} lang={lang} onOpenDocument={onOpenDocument}/>
  </div></div>
  {failed&&<p role="alert">{label(lang,'图片暂未载入，请换页后重试。','This page could not load. Change page and try again.')}</p>}
  <footer><button onClick={()=>step(-1)} disabled={page===0} aria-label={label(lang,'上一页','Previous page')}><ArrowLeft size={18}/></button><label>{label(lang,'页码','Page')} <input aria-label={label(lang,'页码','Page')} type="number" min={1} max={book.pages.length} value={page+1} onChange={e=>{setPage(Math.max(0,Math.min(book.pages.length-1,Number(e.target.value)-1)));setFailed(false);}}/> / {book.pages.length}</label><button onClick={()=>step(1)} disabled={page===book.pages.length-1} aria-label={label(lang,'下一页','Next page')}><ArrowRight size={18}/></button></footer>
  {!!links?.length&&<nav className="flat-document-links" aria-label={label(lang,'文档中的链接','Document links')}>{links.map((l,i)=>l.bookId?<button key={i} onClick={()=>onOpenDocument(l.bookId!)}>{label(lang,l.label,l.labelEn)} ↗</button>:<a key={i} href={l.href} target="_blank" rel="noreferrer">{label(lang,l.label,l.labelEn)} ↗</a>)}</nav>}
 </div>;
}
function ReadingProjectSheet({selection,lang,onRead}:{selection:ReadingSelection;lang:Lang;onRead:(id:string)=>void}){
 const [enlarged,setEnlarged]=useState(false),{locker,project:p}=selection,t=(zh:string,en:string)=>label(lang,zh,en);
 return <article className="flat-project-sheet reading-detail-sheet"><small>{p.date} · {t(p.status,p.statusEn)}</small><h2>{t(p.title,p.titleEn)}</h2>{locker.id!=='ai'&&<p>{t(p.description,p.descriptionEn)}</p>}{locker.id!=='ai'&&p.role&&<div className="reading-detail-role"><h3>{t('我的贡献','My contribution')}</h3><p>{t(p.role,p.roleEn||p.role)}</p></div>}{p.image&&<><div className="reading-detail-media"><ResponsiveArtwork detail={enlarged} src={`/assets/${p.image}`} alt={t(p.title,p.titleEn)} style={{width:enlarged?'170%':'100%',maxWidth:'none'}}/></div><button className="reading-outline" onClick={()=>setEnlarged(v=>!v)}>{t(enlarged?'恢复图片':'放大图片',enlarged?'Reset image':'Enlarge image')}</button></>}
 {locker.id==='ai'&&<section className="reading-paperverse-notes">{PAPER_INTRO.map(n=><div key={n.en}><h3>{t(n.zh,n.en)}</h3><p>{t(n.text,n.english)}</p></div>)}</section>}
 {locker.id==='ai'&&<section><h3>{t('项目演示','Project demonstration')}</h3><video controls playsInline preload="none" poster="/assets/context-controls-video-20261117/paperverse-poster.jpg" src="/assets/context-controls-video-20261117/paperverse-demo.mp4"/></section>}
 {locker.id==='objects'&&<section><h3>{t('原型演示','Prototype demonstration')}</h3><video controls playsInline preload="none" poster="/media/iot-20261118/poster.jpg" src="/media/iot-20261118/demo.mp4"/></section>}
 <div className="reading-detail-links">{p.book&&<button onClick={()=>onRead(p.book!)}>{t('阅读完整资料','Read the document')} ↗</button>}{locker.id==='objects'&&<button onClick={()=>onRead('iot-reviewed')}>{t('老师批注报告','Instructor-marked report')} ↗</button>}{locker.id==='apps'&&<button onClick={()=>onRead('internship-slides')}>{t('实习设计图册','Internship design folio')} ↗</button>}{p.link&&<a href={p.link} target="_blank" rel="noreferrer">{t('打开原始作品','Open original work')} ↗</a>}<a href={`../?locker=${locker.id}`}>{t('在 3D 房间里查看','View in the 3D room')} ↗</a></div></article>;
}
function bootBooks():Book[]{try{return JSON.parse(document.getElementById('reading-catalog')?.textContent||'[]');}catch{return[];}}
export default function ReadingApp(){
 const[lang,setLang]=useState<Lang>(initialLanguage),[theme,setTheme]=useState<'light'|'dark'>(()=>{try{return localStorage.getItem('locker-reading-theme')==='dark'?'dark':'light';}catch{return'light';}}),[books,setBooks]=useState<Book[]>(bootBooks),[modal,setModal]=useState<Book|ReadingSelection|null>(null),[error,setError]=useState(false),[retry,setRetry]=useState(0),[pending,setPending]=useState('');
 const architectures=useRef<Book[]>([]),parsed=useRef(false),documentRequest=useRef(0);
 useEffect(()=>{document.documentElement.classList.add('is-reading');document.body.classList.add('reading-page');return()=>{document.documentElement.classList.remove('is-reading');document.body.classList.remove('reading-page');};},[]);
 useEffect(()=>{document.documentElement.lang=lang==='zh'?'zh-CN':'en';document.title=lang==='zh'?'Weiqing Xu — 研究与作品':'Weiqing Xu — Research & work';try{localStorage.setItem('locker-lang',lang);}catch{}},[lang]);
 useEffect(()=>{document.body.dataset.readingTheme=theme;try{localStorage.setItem('locker-reading-theme',theme);}catch{}},[theme]);
 useEffect(()=>{if(books.length&&!retry)return;const controller=new AbortController();setError(false);fetch('/documents/catalog.json',{signal:controller.signal}).then(r=>{if(!r.ok)throw Error('catalog');return r.json();}).then(setBooks).catch(e=>{if(e.name!=='AbortError')setError(true);});return()=>controller.abort();},[retry]);
 const address=(kind:string,id:string)=>{const q=new URLSearchParams();q.set(kind,id);history.pushState(null,'','?'+q.toString());};
 const read=useCallback((id:string,update=true)=>{documentRequest.current++;const book=[...books,...architectures.current].find(b=>b.id===id);if(book){setModal(book);setPending('');if(update)address('book',id);}else setPending(id);},[books]);
 const architecture=useCallback(async(id:string,update=true)=>{const request=++documentRequest.current;setPending('architecture');setError(false);try{if(!architectures.current.length){const r=await fetch('/assets/architecture-20261117/manifest.json');if(!r.ok)throw Error('architecture');const data=await r.json();architectures.current=data.projects.map((p:{id:string;title:string;titleEn:string;pages:{url:string;width:number;height:number}[]})=>({id:'architecture-'+p.id,title:p.title,titleEn:p.titleEn,pdf:'',pages:p.pages.map(p=>p.url),pageCount:p.pages.length,pageRatio:p.pages[0].width/p.pages[0].height,summary:'',summaryEn:'',type:'architecture',status:''}));}const book=architectures.current.find(b=>b.id==='architecture-'+id);if(!book)throw Error('architecture project');if(request!==documentRequest.current)return;setModal(book);setPending('');if(update)address('architecture',id);}catch{if(request===documentRequest.current){setError(true);setPending('');}}},[]);
 const showProject=(v:ReadingSelection)=>{documentRequest.current++;setPending('');setModal(v);const q=new URLSearchParams({project:v.locker.id,item:String(v.locker.projects.indexOf(v.project))});history.pushState(null,'','?'+q.toString());};
 useEffect(()=>{const sync=()=>{documentRequest.current++;setPending('');const q=new URLSearchParams(location.search);if(q.has('book')){read(q.get('book')!,false);return;}if(q.has('architecture')){void architecture(q.get('architecture')!,false);return;}if(q.has('project')){const locker=lockers.find(l=>l.id===q.get('project')),project=locker?.projects[Number(q.get('item'))||0];if(locker&&project){setModal({locker,project});return;}}setModal(null);setPending('');};if(!parsed.current){parsed.current=true;sync();}window.addEventListener('popstate',sync);return()=>window.removeEventListener('popstate',sync);},[read,architecture]);
 useEffect(()=>{if(pending&&pending!=='architecture'&&books.length)read(pending,false);},[books,pending,read]);
 const close=()=>{documentRequest.current++;setModal(null);setPending('');history.pushState(null,'',location.pathname+location.hash);};
 return <><ReadingHome lang={lang} books={books} onRead={read} onProject={showProject} onArchitecture={id=>void architecture(id)} onLang={()=>{const next=lang==='zh'?'en':'zh';chooseLanguage(next);setLang(next);}} onTheme={()=>setTheme(v=>v==='light'?'dark':'light')} error={error} onRetry={()=>setRetry(n=>n+1)}/>{pending&&<div className="reading-pending" role="status">{error?label(lang,'资料暂未载入，请重试。','The document could not load. Please retry.'):label(lang,'正在打开资料…','Opening the document…')}<button onClick={()=>{documentRequest.current++;setPending('');}}>{label(lang,'取消','Cancel')}</button></div>}{modal&&<Overlay title={'pages'in modal?label(lang,modal.title,modal.titleEn):label(lang,modal.project.title,modal.project.titleEn)} onClose={close}>{'pages'in modal?<BookPages key={modal.id} book={modal} lang={lang} onOpenDocument={read}/>:<ReadingProjectSheet key={modal.project.title} selection={modal} lang={lang} onRead={read}/>}</Overlay>}</>;
}
