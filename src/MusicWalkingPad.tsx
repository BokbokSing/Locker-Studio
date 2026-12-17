import {useEffect,useLayoutEffect,useRef,useState,type RefObject} from 'react';
import {ArrowDown,ArrowLeft,ArrowRight,ArrowUp} from 'lucide-react';
import {label,type Lang} from './data';
import type {SoundMapEngine} from './SoundMapEngine';

const directions=[
 {key:'w',arrow:'arrowup',x:0,y:1,zh:'向上走',en:'Walk up',icon:ArrowUp},
 {key:'a',arrow:'arrowleft',x:-1,y:0,zh:'向左走',en:'Walk left',icon:ArrowLeft},
 {key:'s',arrow:'arrowdown',x:0,y:-1,zh:'向下走',en:'Walk down',icon:ArrowDown},
 {key:'d',arrow:'arrowright',x:1,y:0,zh:'向右走',en:'Walk right',icon:ArrowRight},
] as const;
type HeldPointer={key:string;at:number;start:{x:number;y:number}};

export function MusicWalkingPad({engine,lang,stage}:{engine:SoundMapEngine;lang:Lang;stage:RefObject<HTMLDivElement|null>}){
 const root=useRef<HTMLElement>(null),physical=useRef(new Set<string>()),pointers=useRef(new Map<number,HeldPointer>()),[active,setActive]=useState<string[]>([]);
 const update=()=>{
  const keys=directions.filter(d=>physical.current.has(d.key)||physical.current.has(d.arrow)||[...pointers.current.values()].some(p=>p.key===d.key)).map(d=>d.key);
  setActive(keys);engine.setInput(Number(keys.includes('d'))-Number(keys.includes('a')),Number(keys.includes('w'))-Number(keys.includes('s')));
 };
 useEffect(()=>{
  const accepted=(key:string)=>directions.some(d=>d.key===key||d.arrow===key);
  const down=(event:KeyboardEvent)=>{
   const key=event.key.toLowerCase();if(event.ctrlKey||event.metaKey||event.altKey||!accepted(key)||(event.target instanceof HTMLElement&&event.target.closest('input,textarea,select,[contenteditable=true]')))return;
   event.preventDefault();event.stopPropagation();if(physical.current.has(key))return;physical.current.add(key);update();
  };
  const up=(event:KeyboardEvent)=>{const key=event.key.toLowerCase();if(!accepted(key))return;event.preventDefault();physical.current.delete(key);update();};
  const clear=()=>{physical.current.clear();pointers.current.clear();setActive([]);engine.setInput(0,0);};
  const visibility=()=>{if(document.hidden)clear();};
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',clear);document.addEventListener('visibilitychange',visibility);
  return()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',clear);document.removeEventListener('visibilitychange',visibility);physical.current.clear();pointers.current.clear();engine.setInput(0,0);};
 },[engine]);
 useLayoutEffect(()=>{
  const pad=root.current,map=stage.current;if(!pad||!map)return;let frame=0;
  const place=()=>{
   frame=0;const projection=map.querySelector<HTMLElement>('[data-close-rect]')?.dataset.closeRect;if(!projection)return;
   try{
    const b=JSON.parse(projection) as {left:number;right:number;top:number;bottom:number},parent=pad.parentElement!.getBoundingClientRect(),width=pad.offsetWidth,height=pad.offsetHeight,mobile=innerWidth<700;
    const left=mobile?(parent.width-width)/2:Math.max(16,b.left-parent.left-width-22);
    const top=mobile?Math.min(b.bottom-parent.top+14,parent.height-height-194):Math.max(90,Math.min(parent.height-height-145,(b.top+b.bottom)/2-parent.top-height/2));
    pad.style.left=`${Math.round(left)}px`;pad.style.top=`${Math.round(top)}px`;pad.dataset.placed='true';
   }catch{/* Wait for the first complete map projection. */}
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(place);};
  const changes=new MutationObserver(schedule);changes.observe(map,{subtree:true,childList:true,attributes:true,attributeFilter:['data-close-rect']});
  const resize=new ResizeObserver(schedule);resize.observe(map);resize.observe(pad);window.addEventListener('resize',schedule);place();
  return()=>{cancelAnimationFrame(frame);changes.disconnect();resize.disconnect();window.removeEventListener('resize',schedule);};
 },[stage]);
 const release=(pointerId:number,cancelled=false)=>{
  const held=pointers.current.get(pointerId);if(!held)return;pointers.current.delete(pointerId);update();
  // A quick tap may fall entirely between the engine's 33 ms ticks. Give it
  // one small step, without advancing the music clock or leaving a key held.
  if(!cancelled&&performance.now()-held.at<180&&Math.hypot(engine.state.position.x-held.start.x,engine.state.position.y-held.start.y)<.001){const d=directions.find(d=>d.key===held.key)!;engine.nudge(d.x,d.y);}
 };
 return <aside ref={root} className="symphony-walking-pad" data-placed="false" aria-label={label(lang,'移动小人','Move the listener')}>
  <span className="walking-pad-label">{label(lang,'移动小人','Move the listener')}</span>
  <div className="walking-pad-keys" role="group" aria-label="WASD">
   {directions.map(d=><button key={d.key} type="button" data-walk-key={d.key} data-direction={d.arrow.slice(5)} aria-label={`${d.key.toUpperCase()} · ${label(lang,d.zh,d.en)}`} aria-pressed={active.includes(d.key)}
    onPointerDown={event=>{if(event.button!==0)return;event.preventDefault();event.stopPropagation();event.currentTarget.setPointerCapture(event.pointerId);pointers.current.set(event.pointerId,{key:d.key,at:performance.now(),start:{...engine.state.position}});update();}}
    onPointerUp={event=>release(event.pointerId)} onPointerCancel={event=>release(event.pointerId,true)} onLostPointerCapture={event=>release(event.pointerId,true)}
    onClick={event=>{if(event.detail===0)engine.nudge(d.x,d.y);}}>
    <kbd>{d.key.toUpperCase()}</kbd><d.icon size={12} aria-hidden="true"/>
   </button>)}
  </div>
 </aside>;
}
