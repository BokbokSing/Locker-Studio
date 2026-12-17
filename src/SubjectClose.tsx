import{useLayoutEffect,useRef,useState,type RefObject,type CSSProperties}from'react';
import{X}from'lucide-react';
type Bounds={left:number;top:number;right:number;bottom:number};
const subjects='[data-close-subject],.paperverse-note-row,.paperverse-page,.paperverse-photo-viewport img,.paperverse-document-collection,.media-sheet-viewport img,.phone-device,.macbook-held,.top-book,.book-spread,.page-index,.door-felt-board,.future-paper';
function visibleBounds(el:HTMLElement):Bounds|null{
 const style=getComputedStyle(el);if(style.display==='none'||style.visibility==='hidden')return null;
 const r=el.getBoundingClientRect();let b:Bounds={left:r.left,top:r.top,right:r.right,bottom:r.bottom};
 if(el instanceof HTMLImageElement&&el.naturalWidth&&style.objectFit==='contain'){
  const px=(v:string)=>parseFloat(v)||0,l=px(style.paddingLeft)+px(style.borderLeftWidth),t=px(style.paddingTop)+px(style.borderTopWidth),w=(el.clientWidth-px(style.paddingLeft)-px(style.paddingRight))*r.width/el.offsetWidth,h=(el.clientHeight-px(style.paddingTop)-px(style.paddingBottom))*r.height/el.offsetHeight,scale=Math.min(w/el.naturalWidth,h/el.naturalHeight),iw=el.naturalWidth*scale,ih=el.naturalHeight*scale;
  b={left:r.left+l+(w-iw)/2,top:r.top+t+(h-ih)/2,right:r.left+l+(w+iw)/2,bottom:r.top+t+(h+ih)/2};
 }
 for(let p=el.parentElement;p;p=p.parentElement){const s=getComputedStyle(p),r=p.getBoundingClientRect();if(/auto|scroll|hidden|clip/.test(s.overflowX)){b.left=Math.max(b.left,r.left);b.right=Math.min(b.right,r.right);}if(/auto|scroll|hidden|clip/.test(s.overflowY)){b.top=Math.max(b.top,r.top);b.bottom=Math.min(b.bottom,r.bottom);}}
 b.left=Math.max(0,b.left);b.top=Math.max(0,b.top);b.right=Math.min(innerWidth,b.right);b.bottom=Math.min(innerHeight,b.bottom);return b.right>b.left&&b.bottom>b.top?b:null;
}
export function SubjectClose({root,onClose,className='modal-close'}:{root:RefObject<HTMLElement|null>;onClose:()=>void;className?:string}){
 const[position,setPosition]=useState({left:innerWidth/2+180,top:innerHeight/2-180}),[ready,setReady]=useState(false),last=useRef('');
 useLayoutEffect(()=>{const content=root.current;if(!content){const frame=requestAnimationFrame(()=>setReady(true));return()=>cancelAnimationFrame(frame);}let pending=false,alive=true;
  const update=()=>{if(!alive)return;let b:Bounds|null=null;const projected=content.querySelector<HTMLElement>('[data-close-rect]');if(projected?.dataset.closeRect){try{b=JSON.parse(projected.dataset.closeRect);}catch{/* Wait for the next complete model bounds. */}}
   if(!b){const targets=[...content.querySelectorAll<HTMLElement>(subjects)].map(visibleBounds).filter((v):v is Bounds=>!!v);if(targets.length)b={left:Math.min(...targets.map(v=>v.left)),top:Math.min(...targets.map(v=>v.top)),right:Math.max(...targets.map(v=>v.right)),bottom:Math.max(...targets.map(v=>v.bottom))};else b=visibleBounds(content);}
   if(b){const left=Math.round(Math.max(12,Math.min(innerWidth-56,b.right+8))),top=Math.round(Math.max(12,Math.min(innerHeight-56,b.top-22))),key=`${left}:${top}`;if(last.current!==key){last.current=key;setPosition({left,top});}}
  };
  // Asset loading and DOM changes must update even while the 3D renderer is
  // busy. Coalesce the observer batch without waiting for its next GPU frame.
  const schedule=()=>{if(!alive||pending)return;pending=true;queueMicrotask(()=>{pending=false;update();});};
  const decoded=new WeakMap<HTMLImageElement,string>(),resize=new ResizeObserver(schedule);resize.observe(content);const observe=()=>{content.querySelectorAll<HTMLElement>(subjects).forEach(e=>{resize.observe(e);for(let parent=e.parentElement;parent&&parent!==content;parent=parent.parentElement)resize.observe(parent);});content.querySelectorAll('img').forEach(image=>{if(image.loading==='lazy'&&!image.complete)return;if(decoded.get(image)!==image.src){decoded.set(image,image.src);void image.decode().then(schedule,schedule);}});};observe();
  const mutation=new MutationObserver(()=>{observe();schedule();});mutation.observe(content,{subtree:true,childList:true,attributes:true,attributeFilter:['src','class','data-close-rect']});
  content.addEventListener('load',schedule,true);content.addEventListener('scroll',schedule,true);content.addEventListener('animationend',schedule,true);window.addEventListener('resize',schedule);update();const settle=window.setTimeout(schedule,650);
  return()=>{alive=false;clearTimeout(settle);resize.disconnect();mutation.disconnect();content.removeEventListener('load',schedule,true);content.removeEventListener('scroll',schedule,true);content.removeEventListener('animationend',schedule,true);window.removeEventListener('resize',schedule);};
 },[root,ready]);
 return <button className={`icon-button subject-close ${className}`} style={{'--close-left':`${position.left}px`,'--close-top':`${position.top}px`} as CSSProperties} onClick={onClose} aria-label="关闭 / Close"><X size={20}/></button>;
}
