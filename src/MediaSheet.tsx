import {ResponsiveArtwork} from './ResponsiveArtwork';
import{usePixelPortfolio}from'./PixelPortfolio';
import{PROFILE_JOURNEY}from'./profile-data';
import{useEffect,useRef,useState,type PointerEvent}from'react';import{ArrowLeft,ChevronLeft,ChevronRight,ZoomIn,ZoomOut}from'lucide-react';import{PERSONAL}from'./personal-data';import{WALL_ART}from'./wall-art-data';import{label,type Lang}from'./data';
export type MediaSelection={kind:'photography'|'architecture'|'wallart'|'pixel'|'journey';index:number};
type Work={url:string};
export function MediaSheet({selection,lang,onReturn}:{selection:MediaSelection;lang:Lang;onReturn?:()=>void}){
 if(selection.kind==='pixel')return <PixelMedia index={selection.index} lang={lang} onReturn={onReturn}/>;
 if(selection.kind==='journey')return <MediaViewer selection={selection} items={[{url:PROFILE_JOURNEY}]} lang={lang} title={label(lang,'教育与工作经历','Education & work')} onReturn={onReturn}/>;
 const items=selection.kind==='wallart'?WALL_ART:PERSONAL[selection.kind];
 return <MediaViewer key={selection.kind} selection={selection} items={items} lang={lang}/>;
}
function PixelMedia({index,lang,onReturn}:{index:number;lang:Lang;onReturn?:()=>void}){const{items,error}=usePixelPortfolio();return items.length?<MediaViewer selection={{kind:'pixel',index}} items={items} lang={lang} onReturn={onReturn}/>:<div className="media-load-status" role="status">{error?label(lang,'作品未能载入。','Artwork could not load.'):label(lang,'正在载入作品…','Loading artwork…')}</div>;}
export function MediaViewer({selection,items,lang,onReturn,title}:{selection:MediaSelection;items:readonly Work[];lang:Lang;onReturn?:()=>void;title?:string}){
 const [index,setIndex]=useState(selection.index),[scale,setScale]=useState(1),[pan,setPan]=useState({x:0,y:0}),[loaded,setLoaded]=useState(false),drag=useRef<{x:number;y:number;px:number;py:number}|null>(null),work=items[index];
 const workLabel=title??label(lang,selection.kind==='architecture'?'建筑图纸':selection.kind==='wallart'?'画作':selection.kind==='pixel'?'像素作品':'摄影作品',selection.kind==='architecture'?'Architectural drawing':selection.kind==='wallart'?'Drawing':selection.kind==='pixel'?'Pixel art':'Photography');
 const step=(delta:number)=>{if(items.length<2)return;setIndex(i=>(i+delta+items.length)%items.length);setScale(1);setPan({x:0,y:0});setLoaded(false);};
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='ArrowLeft'){e.preventDefault();step(-1);}if(e.key==='ArrowRight'){e.preventDefault();step(1);}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[items.length]);
 const pointerDown=(e:PointerEvent<HTMLDivElement>)=>{if(scale===1)return;e.preventDefault();drag.current={x:e.clientX,y:e.clientY,px:pan.x,py:pan.y};e.currentTarget.setPointerCapture(e.pointerId);};
 return <div className={`floating-media ${selection.kind}`} data-media-save="restricted">
  {onReturn&&<button className="pixel-portfolio-return float-pill" onClick={onReturn}><ArrowLeft size={15}/>{label(lang,selection.kind==='journey'?'返回个人介绍':selection.kind==='architecture'?'返回建筑作品':'返回作品集',selection.kind==='journey'?'Back to about me':selection.kind==='architecture'?'Back to architecture':'Back to the collection')}</button>}
  <div className="media-sheet-caption">{workLabel}{selection.kind!=='journey'&&` · ${String(index+1).padStart(2,'0')} / ${String(items.length).padStart(2,'0')}`}</div>
  {items.length>1&&<button className="sheet-step sheet-prev" aria-label={label(lang,'上一张作品','Previous work')} onClick={()=>step(-1)}><ChevronLeft/></button>}
  <div className={`media-sheet-viewport ${scale>1?'is-enlarged':''}`} onPointerDown={pointerDown} onPointerMove={e=>{if(drag.current){const d=drag.current,image=e.currentTarget.querySelector('img'),limitX=selection.kind==='journey'?Math.max(0,((image?.offsetWidth??0)*scale-e.currentTarget.clientWidth)/2):innerWidth*1.5,limitY=selection.kind==='journey'?Math.max(0,((image?.offsetHeight??0)*scale-e.currentTarget.clientHeight)/2):innerHeight*1.5;setPan({x:Math.max(-limitX,Math.min(limitX,d.px+e.clientX-d.x)),y:Math.max(-limitY,Math.min(limitY,d.py+e.clientY-d.y))});}}} onPointerUp={e=>{drag.current=null;e.currentTarget.releasePointerCapture(e.pointerId);}} onPointerCancel={()=>{drag.current=null;}}>
   {selection.kind==='architecture'&&!loaded&&<span className="sheet-loading" role="status">{label(lang,'正在展开图纸…','Unfolding the sheet…')}</span>}
   <ResponsiveArtwork detail={scale>1.2} className={loaded?'is-loaded':''} src={work.url} alt={`${workLabel} ${index+1}`} onLoad={()=>setLoaded(true)} draggable={false} style={{transform:`translate(${pan.x}px,${pan.y}px) scale(${scale})`}}/>
  </div>
  {items.length>1&&<button className="sheet-step sheet-next" aria-label={label(lang,'下一张作品','Next work')} onClick={()=>step(1)}><ChevronRight/></button>}
  <div className="sheet-tools"><button onClick={()=>{setScale(s=>s===1?(selection.kind==='journey'&&innerWidth<700?5:2.5):1);setPan({x:0,y:0});}} aria-label={label(lang,'放大或缩小作品','Zoom work')}>{scale>1?<ZoomOut size={17}/>:<ZoomIn size={17}/>}</button></div>
 </div>;
}
