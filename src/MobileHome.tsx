import {initialLanguage,chooseLanguage} from './language';
import {MOBILE_PREVIEWS} from './mobile-previews';
import {useEffect, useState} from 'react';
import {ArrowRight, ArrowUpRight, BookOpen, Compass, X} from 'lucide-react';
import {lockers, label, type Lang, type Project} from './data';
import type {Book} from './Panels';
import {BookPages, Overlay} from './ReadingApp';
import {About} from './AboutPanel';
import {PROFILE_INTRO, PROFILE_TAGS, PROFILE_JOURNEY} from './profile-data';
import {ARCHIVE_RESEARCH_IDS} from './archive-content';

export default function MobileHome({onExplore}:{onExplore:(id?:string)=>void}){
 const [lang,setLang]=useState<Lang>(initialLanguage);
 const [books,setBooks]=useState<Book[]>([]),[error,setError]=useState(false),[retry,setRetry]=useState(0);
 const [modal,setModal]=useState<Book|Project|'about'|'journey'|null>(null);
 const [architectureBooks,setArchitectureBooks]=useState<Book[]>([]);
 const [pendingBook,setPendingBook]=useState<string|null>(null);
 const t=(zh:string,en:string)=>label(lang,zh,en);
 useEffect(()=>{document.documentElement.lang=lang==='zh'?'zh-CN':'en';localStorage.setItem('locker-lang',lang);},[lang]);
 useEffect(()=>{const controller=new AbortController();setError(false);fetch('/documents/catalog.json',{signal:controller.signal}).then(r=>{if(!r.ok)throw Error('catalog');return r.json();}).then(setBooks).catch(e=>{if(e.name!=='AbortError')setError(true);});return()=>controller.abort();},[retry]);
 const read=(id:string)=>{const b=[...books,...architectureBooks].find(b=>b.id===id);if(b){setPendingBook(null);setModal(b);}else setPendingBook(id);};
 useEffect(()=>{if(pendingBook&&books.length){const b=books.find(b=>b.id===pendingBook);if(b){setModal(b);setPendingBook(null);}}},[books,pendingBook]);
 const close=()=>{setModal(null);setPendingBook(null);};
 useEffect(()=>{fetch('/assets/architecture-20261117/manifest.json').then(r=>{if(!r.ok)throw Error();return r.json();}).then(({projects})=>setArchitectureBooks(projects.map((p:{id:string;title:string;titleEn:string;pages:{url:string;width:number;height:number}[]})=>({id:'architecture-'+p.id,title:p.title,titleEn:p.titleEn,pdf:'',pages:p.pages.map(v=>v.url),pageCount:p.pages.length,pageRatio:p.pages[0].width/p.pages[0].height,summary:'',summaryEn:'',type:'architecture',status:''})))).catch(()=>{});},[]);
 const work=lockers.filter(l=>!l.locked&&l.projects.length&&l.id!=='voice');
 const project=(p:Project,id:string)=> <article className="mobile-project" key={id+ p.title}>
  {p.image&&<button className="mobile-project-image" onClick={()=>setModal(p)} aria-label={t('查看','View ')+t(p.title,p.titleEn)}><img src={MOBILE_PREVIEWS[p.image]??`/assets/${p.image}`} alt={t(p.title,p.titleEn)} loading="lazy" decoding="async"/></button>}
  <div><small>{p.date} · {t(p.status,p.statusEn)}</small><h3><button onClick={()=>setModal(p)}>{t(p.title,p.titleEn)} <ArrowUpRight size={18}/></button></h3><p>{t(p.description,p.descriptionEn)}</p><div className="mobile-inline-actions">{p.book&&<button onClick={()=>read(p.book!)}><BookOpen size={16}/>{t('阅读资料','Read more')}</button>}<button onClick={()=>onExplore(id)}>{t('在房间中查看','View in the room')} <ArrowRight size={16}/></button></div></div>
 </article>;
 return <div className="mobile-home">
  <header className="mobile-home-header"><a href="#mobile-top">WEIQING XU</a><button onClick={()=>{const next=lang==='zh'?'en':'zh';chooseLanguage(next);setLang(next);}} aria-label={t('Switch to English','切换中文')}>{lang==='zh'?'EN':'中'}</button></header>
  <nav className="mobile-section-nav" aria-label={t('内容导航','Content navigation')}><a href="#mobile-work">{t('作品','Work')}</a><a href="#mobile-research">{t('研究','Research')}</a><button onClick={()=>setModal('about')}>{t('关于我','About')}</button><button onClick={()=>read('cv')}>CV</button></nav>
  <main id="mobile-top"><section className="mobile-hero"><span>RESEARCH, DESIGN & LITTLE THINGS</span><h1>{t('你好，我是 Weiqing。',"Hello, I’m Weiqing.")}</h1><p>{t(PROFILE_INTRO.zh,PROFILE_INTRO.en)}</p><div className="mobile-tags">{PROFILE_TAGS.map(tag=><span key={tag}>{tag}</span>)}</div>
   <button className="mobile-room-preview mobile-explore" onClick={()=>onExplore()}><img src="/assets/mobile-room-preview.webp" alt={t('阳光下的个人创作工作室','A sunlit personal studio')} width="1000" height="720" fetchPriority="high"/><span><Compass size={19}/>{t('探索房间','Explore the room')} <ArrowRight size={18}/></span></button>
   <p className="mobile-preview-note">{t('先随意看看，也可以进入 3D 房间打开一扇柜门。','Read at your own pace, or open a door in the 3D room.')}</p>
  </section>

  {(pendingBook||error)&&<div className="mobile-load-status" role="status">{error?<>{t('资料未能加载，请重试。','Documents could not load. Please retry.')}<button onClick={()=>setRetry(n=>n+1)}>{t('重试','Retry')}</button></>:t('正在打开资料…','Opening the document…')}{pendingBook&&<button onClick={()=>setPendingBook(null)}><X size={16}/>{t('取消','Cancel')}</button>}</div>}
  <section id="mobile-work" className="mobile-content-section"><h2>{t('作品与探索','Selected work')}</h2>{work.map(l=><section className="mobile-project-group" key={l.id}><h3 className="mobile-group-title">{t(l.title,l.titleEn)}</h3>{l.projects.map(p=>project(p,l.id))}</section>)}</section>
  <section id="mobile-research" className="mobile-content-section"><h2>{t('研究','Research')}</h2>{lockers.find(l=>l.id==='voice')!.projects.map(p=>project(p,'voice'))}<div className="mobile-reading-list">{books.filter(b=>ARCHIVE_RESEARCH_IDS.some(id=>id===b.id)||b.id==='msc-thesis').map(b=><button key={b.id} onClick={()=>read(b.id)}>{t(b.title,b.titleEn)}<ArrowRight size={18}/></button>)}</div></section>
  <section className="mobile-content-section"><h2>{t('资料架','Reading shelf')}</h2><div className="mobile-reading-list">{[...books,...architectureBooks].filter(b=>!b.localReviewOnly).map(b=><button key={b.id} onClick={()=>read(b.id)}><span>{t(b.title,b.titleEn)}<small>{b.pageCount} {t('页','pages')}</small></span><ArrowRight size={18}/></button>)}</div>{error&&<button onClick={()=>setRetry(n=>n+1)}>{t('重新载入资料架','Reload the reading shelf')}</button>}</section>
  <footer className="mobile-home-footer"><button onClick={()=>setModal('about')}>{t('关于我与联系方式','About me & say hello')} <ArrowUpRight size={18}/></button><a href="reading/">LO-FI</a></footer></main>
  {modal&&<Overlay title={typeof modal==='string'?t('关于我','About me'):t(modal.title,modal.titleEn)} onClose={close}>{modal==='about'?<About lang={lang} onRead={read} onJourney={()=>setModal('journey')}/>:modal==='journey'?<div className="mobile-journey"><h2>{t('教育与工作经历','Education & work')}</h2><p>{t('可双指放大查看。','Pinch to zoom for a closer look.')}</p><img src={PROFILE_JOURNEY} alt={t('教育与工作时间线','Education and work timeline')}/><button onClick={()=>setModal('about')}>{t('返回介绍','Back to about')}</button></div>:typeof modal==='object'&&'pages'in modal?<BookPages key={modal.id} book={modal} lang={lang} onOpenDocument={read}/>:typeof modal==='object'?<article className="mobile-project-detail"><small>{modal.date} · {t(modal.status,modal.statusEn)}</small><h2>{t(modal.title,modal.titleEn)}</h2>{modal.image&&<img src={`/assets/${modal.image}`} alt={t(modal.title,modal.titleEn)}/>}<p>{t(modal.description,modal.descriptionEn)}</p>{modal.role&&<p>{t(modal.role,modal.roleEn||modal.role)}</p>}{modal.book&&<button onClick={()=>read(modal.book!)}>{t('阅读完整资料','Read the full document')}</button>}{modal.link&&<a href={modal.link} target="_blank" rel="noreferrer">{t('查看原始作品','Open original work')} ↗</a>}{modal.titleEn==='Architecture portfolio'&&architectureBooks.map(b=><button key={b.id} onClick={()=>read(b.id)}>{t(b.title,b.titleEn)} ↗</button>)}{!modal.book&&!modal.link&&<button onClick={()=>{close();onExplore(lockers.find(l=>l.projects.includes(modal))?.id);}}>{t('在房间中探索','Explore in the room')}</button>}</article>:null}</Overlay>}
 </div>;
}
