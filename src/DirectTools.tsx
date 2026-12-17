import{useEffect,useRef}from'react';import{Undo2,RotateCcw,X,Check,CornerDownLeft,ChevronLeft,ChevronRight}from'lucide-react';import{useVisitor,CRAYON_COLORS,type GuestMagnet}from'./VisitorState';import{useEditor}from'./Editor';import{guestMagnetPlacement}from'./VisitorSurface';import{validPlacement}from'./layout';import{label,type Lang}from'./data';
export function DirectTools({lang,onClose,onBrowse}:{lang:Lang;onClose:()=>void;onBrowse:(direction:number)=>void}){
 const v=useVisitor(),editor=useEditor();if(!v.active)return null;
 const selected=v.selection?v.art.doors[v.selection.door]?.magnets.find(m=>m.id===v.selection!.id):null;
 const transform=(patch:Partial<GuestMagnet>)=>{if(!selected||!v.selection)return;const next={...selected,...patch},all=[...editor.layout.items,...(v.art.doors[v.selection.door]?.magnets??[]).map(m=>guestMagnetPlacement(m,v.selection!.door))];if(!validPlacement(guestMagnetPlacement(next,v.selection.door),all))v.changeSelected(patch);};
 const rotate=()=>{if(selected)transform({rotation:selected.rotation+Math.PI/4});};

 const hint=v.dragging?label(lang,'按住拖到空白处，松手放下；靠近边缘稍候可横移。','Drag to a clear spot and release. Pause at an edge to pan.'):!v.held?label(lang,'拖动磁贴，或从空白工具柜拿蜡笔。','Drag a magnet, or pick a crayon from the blank tool door.'):v.tool==='erase'?label(lang,'点击笔迹或磁贴擦除。','Tap ink or a magnet to erase.'):v.tool==='crayon'?label(lang,'按住拖动画；点空墙放回蜡笔。','Drag to draw; tap a wall to put the crayon down.'):label(lang,'按住磁贴拖动，松手放下。','Drag a magnet and release to place it.');
 return <aside className="scene-tool-strip" aria-label={label(lang,'场景装饰工具','Scene decoration tools')} onKeyDown={event=>{const details=event.currentTarget.querySelector('details[open]');if(event.key==='Escape'&&details){details.removeAttribute('open');event.preventDefault();event.stopPropagation();}}}>
  <span role="status">{v.message||hint}</span>
  <div className="direct-door-pan"><button aria-label={label(lang,'上一列柜门','Previous cabinet column')} disabled={!!v.dragging} onClick={()=>onBrowse(-1)}><ChevronLeft size={14}/></button><button aria-label={label(lang,'下一列柜门','Next cabinet column')} disabled={!!v.dragging} onClick={()=>onBrowse(1)}><ChevronRight size={14}/></button></div>
  {v.held&&v.tool==='crayon'&&<div className="direct-colours">{CRAYON_COLORS.map((color,i)=><button key={color} style={{background:color}} aria-label={`${label(lang,'蜡笔颜色','Crayon colour')} ${i+1}`} aria-pressed={v.color===color} onClick={()=>v.setColor(color)}/>)}</div>}
  <button aria-label={label(lang,'撤销装饰','Undo decoration')} onClick={v.undo}><Undo2 size={14}/>{label(lang,'撤销','Undo')}</button>
  {selected&&<><button aria-label={label(lang,'旋转磁贴','Rotate magnet')} onClick={rotate}><RotateCcw size={14}/></button><button aria-label={label(lang,'放回工具柜','Return magnet to rack')} onClick={v.removeSelected}><CornerDownLeft size={14}/>{label(lang,'放回','Return')}</button></>}
  {v.held&&<button onClick={v.putDown}><X size={14}/>{label(lang,'放回工具','Put it down')}</button>}
  {v.phase==='using'&&<details className="direct-more"><summary aria-label={label(lang,'更多装饰操作','More decoration options')}>⋯</summary><div>
   <button onClick={()=>{v.setTool('erase');v.setHeld(true);v.setSelection(null);}}>{label(lang,'橡皮','Eraser')}</button>

   <label>{label(lang,'笔触','Stroke')}<input aria-label={label(lang,'蜡笔粗细','Crayon width')} type="range" min=".008" max=".05" step=".004" value={v.width} onChange={event=>v.setWidth(Number(event.target.value))}/></label>
   <button onClick={v.clearDoor}>{label(lang,'清空这一门','Clear this door')}</button>
  </div></details>}
  <button onClick={onClose}><Check size={14}/>{label(lang,'完成','Done')}</button>
 </aside>;
}
export function ToolCursor(){
 const v=useVisitor(),ref=useRef<HTMLDivElement>(null),show=v.active&&v.held&&!v.dragging;
 useEffect(()=>{if(!show)return;document.body.classList.add('using-tool-cursor');const move=(e:PointerEvent)=>{const n=ref.current;if(!n)return;const canvas=(e.target as HTMLElement)?.tagName==='CANVAS'&&e.pointerType!=='touch';n.style.display=canvas?'block':'none';n.style.left=e.clientX+'px';n.style.top=e.clientY+'px';};document.addEventListener('pointermove',move);const leave=()=>{if(ref.current)ref.current.style.display='none';};document.addEventListener('pointerleave',leave);return()=>{document.body.classList.remove('using-tool-cursor');document.removeEventListener('pointermove',move);document.removeEventListener('pointerleave',leave);};},[show]);
 if(!show)return null;return <div ref={ref} className={`tool-cursor tool-cursor-${v.tool}`} aria-hidden style={{display:'none'}}>{v.tool==='erase'?<i className="cursor-eraser"/>:v.tool==='magnet'?<img src={`/assets/pixel-${v.magnet}.png`} alt=""/>:<svg className="cursor-wax-pencil" width="36" height="46" viewBox="0 0 36 46"><path d="M3 43 L6 28 L15 33 Z" fill={v.color}/><path d="M6 28 L20 3 Q21 1 24 3 L29 6 Q31 7 29 10 L15 33 Z" fill={v.color} stroke="#18251f" strokeOpacity=".3" strokeWidth=".8"/><path d="M8 25 L17 30 M10 21 L19 26" stroke="#fff" strokeOpacity=".42" strokeWidth="2"/><path d="M22 5 L10 27" stroke="#fff" strokeOpacity=".22" strokeWidth="2"/></svg>}</div>;
}
