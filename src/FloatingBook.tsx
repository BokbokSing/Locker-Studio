import{DocumentLinks,type DocumentNavigation}from'./DocumentLinks';
import{canDownloadDocument}from'./media-save-policy';
import{TopBoundBook}from'./TopBoundBook';
import{useEffect,useRef,useState,type CSSProperties,type PointerEvent}from'react';import{ArrowDownToLine,ArrowLeft,ChevronLeft,ChevronRight,Grid2X2,ZoomIn,ZoomOut}from'lucide-react';import{label,type Lang}from'./data';import{playSound}from'./audio';import type{Book}from'./Panels';
type Turn={direction:number;progress:number;settling:boolean;target:number;bend:number;complete?:boolean};
function SideBoundReader({book,lang,sound,onBack,onOpenDocument,onArchitecture,onAcademics}:{book:Book;lang:Lang;sound:boolean;onBack:()=>void}&DocumentNavigation){
 const[page,setPage]=useState(0),[zoom,setZoom]=useState(false),[toc,setToc]=useState(false),[size,setSize]=useState({width:innerWidth,height:innerHeight}),[ratio,setRatio]=useState(book.pageRatio??1/Math.SQRT2),[turn,setTurn]=useState<Turn|null>(null);
 const leaf=useRef<HTMLDivElement>(null);
 const gesture=useRef<{x:number;direction:number;width:number;bend:number}|null>(null),busy=useRef(false),timer=useRef<ReturnType<typeof setTimeout>|null>(null),currentTurn=useRef(turn),stage=useRef<HTMLDivElement>(null),[reduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);currentTurn.current=turn;
 const mobile=size.width<700,step=mobile?1:2,target=(direction:number)=>direction>0?(page+step<book.pages.length?page+step:page):Math.max(0,page-step);
 useEffect(()=>{const resize=()=>{setSize({width:innerWidth,height:innerHeight});busy.current=false;gesture.current=null;setTurn(null);if(timer.current)clearTimeout(timer.current);};addEventListener('resize',resize);return()=>{removeEventListener('resize',resize);if(timer.current)clearTimeout(timer.current);};},[]);
 useEffect(()=>{let live=true;const image=new Image();image.onload=()=>{if(live)setRatio(image.width/image.height);};image.src=book.pages[0];return()=>{live=false;};},[book]);
 useEffect(()=>{for(let i=Math.max(0,page-2);i<Math.min(book.pages.length,page+5);i++){const image=new Image();image.src=book.pages[i];}},[book,page]);
 const end=(next:number)=>{setPage(next);setTurn(null);busy.current=false;gesture.current=null;stage.current?.scrollTo({top:0,left:0});};
 const finish=(complete:boolean)=>{const t=currentTurn.current;if(!t)return;gesture.current=null;setTurn({...t,settling:true,complete});};
 const flip=(direction:number)=>{if(busy.current||target(direction)===page)return;if(reduced){setPage(target(direction));playSound('paper',sound);return;}busy.current=true;setTurn({direction,progress:0,settling:true,target:target(direction),bend:0,complete:true});};
 useEffect(()=>{
  if(!turn?.settling||!leaf.current)return;
  const destination=turn.complete?1:0,angle=(turn.direction>0?-180:180),from=`rotateY(${angle*turn.progress}deg) rotateZ(${Math.sin(turn.progress*Math.PI)*turn.bend*5}deg)`,to=`rotateY(${angle*destination}deg) rotateZ(0deg)`;
  playSound('paper',sound);
  const animation=leaf.current.animate([{transform:from},{transform:to}],{duration:reduced?0:Math.max(180,540*Math.abs(destination-turn.progress)),easing:'cubic-bezier(.22,.64,.21,1)',fill:'forwards'});
  animation.onfinish=()=>end(turn.complete?turn.target:page);
  return()=>{animation.onfinish=null;animation.cancel();};
 },[turn?.settling]);
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if((e.target as HTMLElement).tagName==='INPUT')return;if(e.key==='ArrowRight'){e.preventDefault();flip(1);}if(e.key==='ArrowLeft'){e.preventDefault();flip(-1);}};addEventListener('keydown',key);return()=>removeEventListener('keydown',key);},[page,step,sound]);
 const down=(e:PointerEvent<HTMLDivElement>)=>{if(zoom||busy.current||e.button!==0)return;const b=e.currentTarget.getBoundingClientRect(),direction=e.clientX-b.left>b.width/2?1:-1;if(target(direction)===page)return;e.preventDefault();busy.current=true;gesture.current={x:e.clientX,direction,width:b.width/(mobile?1:2),bend:(e.clientY-b.top)/b.height-.5};const t={direction,progress:0,settling:false,target:target(direction),bend:gesture.current.bend};currentTurn.current=t;setTurn(t);e.currentTarget.setPointerCapture(e.pointerId);};
 const move=(e:PointerEvent<HTMLDivElement>)=>{const g=gesture.current;if(!g||!currentTurn.current)return;const progress=Math.max(0,Math.min(1,(g.x-e.clientX)*g.direction/g.width)),t={...currentTurn.current,progress};currentTurn.current=t;setTurn(t);};
 const up=(e:PointerEvent<HTMLDivElement>)=>{if(!gesture.current)return;const complete=(currentTurn.current?.progress??0)>.20;finish(complete);e.currentTarget.releasePointerCapture(e.pointerId);};
 const pageWidth=Math.min((size.width-(mobile?80:160))/step,(size.height-180)*ratio),width=pageWidth*step,height=pageWidth/ratio;
 const displayed=(i:number,side:string)=><div className={`paper-page ${side}`} key={side}>{book.pages[i]?<><img src={book.pages[i]} alt={`${label(lang,book.title,book.titleEn)} · ${i+1}`} draggable={false}/><DocumentLinks book={book} index={i} lang={lang} disabled={!!turn} onOpenDocument={onOpenDocument} onArchitecture={onArchitecture}/></>:<div className="end-page">fin.</div>}</div>;
 const jump=(next:number)=>{if(timer.current)clearTimeout(timer.current);end(Math.max(0,Math.min(book.pages.length-1,next)));};
 const leafFront=turn?(turn.direction>0?(mobile?page:page+1):page):0,leafBack=turn?(turn.direction>0?turn.target:(mobile?turn.target:turn.target+1)):0;
 return <div className="reader floating-reader" data-media-save={canDownloadDocument(book)?'allowed':'restricted'} data-page={page+1}>
  <header className="reader-header"><button className="float-pill" onClick={onBack}><ArrowLeft size={15}/>{label(lang,'书架','Bookshelf')}</button><div className="reader-title">{label(lang,book.title,book.titleEn)}</div><div className="reader-tools">{book.id==='cv'&&onAcademics&&<button className="float-pill cv-academic-button" onClick={onAcademics}>{label(lang,'学业材料','Academic records')}</button>}<button className="icon-button" onClick={()=>setToc(!toc)} aria-label={label(lang,'页面目录','Page index')}><Grid2X2 size={18}/></button><button className="icon-button" onClick={()=>setZoom(!zoom)} aria-label={label(lang,'放大或缩小','Zoom in or out')}>{zoom?<ZoomOut size={18}/>:<ZoomIn size={18}/>}</button>{canDownloadDocument(book)&&<a className="icon-button" href={book.pdf} download aria-label={label(lang,'下载 PDF','Download PDF')}><ArrowDownToLine size={18}/></a>}</div></header>
  {toc&&<div className="page-index">{book.pages.map((url,i)=><button key={url} onClick={()=>{jump(i);setToc(false);}} aria-label={`${label(lang,'第','Page ')}${i+1}${lang==='zh'?' 页':''}`}><img src={url} loading="lazy" alt=""/><span>{i+1}</span></button>)}</div>}
  <div className={`reader-stage ${zoom?'is-zoomed':''}`} ref={stage}>
   <div aria-label={label(lang,'拖动页面翻页','Drag a page to turn')} title={label(lang,'拖动页面翻页','Drag a page to turn')} className={`book-spread ${mobile?'single':''} ${turn?'is-turning':''}`} style={{width:width*(zoom?1.7:1),height:height*(zoom?1.7:1),maxWidth:'none',maxHeight:'none'}} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={()=>{if(gesture.current)finish(false);}} onLostPointerCapture={()=>{if(gesture.current)finish(false);}}>
    {displayed(turn&&turn.direction<0?turn.target:page,'left-page')}{!mobile&&displayed(turn&&turn.direction>0?turn.target+1:page+1,'right-page')}
    {turn&&<div ref={leaf} className={`turning-page ${turn.direction>0?'turn-forward':'turn-backward'} ${turn.settling?'is-settling':''}`} style={{'--turn-progress':turn.progress,transform:`rotateY(${(turn.direction>0?-180:180)*turn.progress}deg) rotateZ(${Math.sin(turn.progress*Math.PI)*turn.bend*5}deg)`} as CSSProperties}>
     <div className="turn-face turn-front"><img src={book.pages[leafFront]} draggable={false} alt=""/><span className="page-curve-shade" style={{opacity:Math.sin(turn.progress*Math.PI)*.40}}/></div>
     <div className="turn-face turn-reverse"><img src={book.pages[leafBack]} draggable={false} alt=""/><span className="page-curve-shade" style={{opacity:Math.sin(turn.progress*Math.PI)*.40}}/></div>
    </div>}
   </div>
  </div>
  <button className="book-flip book-flip-left" onClick={()=>flip(-1)} disabled={page===0||!!turn} aria-label={label(lang,'上一页','Previous page')}><ChevronLeft/></button><button className="book-flip book-flip-right" onClick={()=>flip(1)} disabled={page+step>=book.pages.length||!!turn} aria-label={label(lang,'下一页','Next page')}><ChevronRight/></button>
  <footer className="reader-footer"><label className="page-position"><input aria-label={label(lang,'跳转页码','Go to page')} type="number" min="1" max={book.pages.length} value={page+1} onChange={e=>{const n=parseInt(e.target.value);if(Number.isFinite(n))jump(n-1);}}/><span>{!mobile&&page+1<book.pages.length?`– ${page+2}`:''} / {book.pages.length}</span></label></footer>
 </div>;
}

export function Reader(props:{book:Book;lang:Lang;sound:boolean;onBack:()=>void}&DocumentNavigation){return props.book.binding==='top'?<TopBoundBook {...props}/>:<SideBoundReader {...props}/>;}
