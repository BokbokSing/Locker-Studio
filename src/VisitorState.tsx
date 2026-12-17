import{createContext,useCallback,useContext,useEffect,useRef,useState}from'react';import{lockers,type LockerId,type Lang}from'./data';import{MAGNET_ART,type ArtName}from'./magnet-data';
export{MAGNET_ART,type ArtName}from'./magnet-data';
export const VISITOR_KEY='locker-visitor-art-v1';
export const CRAYON_COLORS=['#b84d55','#375e84','#e0ad42','#537c61','#735580','#f0e6d1','#343934'];
export type InkPoint={x:number;y:number}|null;
export type CrayonStroke={id:string;color:string;width:number;points:InkPoint[]};
export type GuestMagnet={id:string;art:ArtName;x:number;y:number;rotation:number;scale:number};
export type DoorArt={strokes:CrayonStroke[];magnets:GuestMagnet[]};
export type GuestArt={version:2;doors:Partial<Record<LockerId,DoorArt>>};
export type MagnetDrag={art:ArtName;pointerId:number;clientX:number;clientY:number;startX:number;startY:number;grabX:number;grabY:number;fromDoor:LockerId|null;edgeSince:number;edgeDirection:number};
const empty=():GuestArt=>({version:2,doors:{}});
function load():GuestArt{try{
 const raw=localStorage.getItem(VISITOR_KEY),value=JSON.parse(raw||'null');if(![1,2].includes(value?.version)||!value.doors||typeof value.doors!=='object')return empty();
 const result=empty(),seen=new Set<ArtName>();for(const l of lockers){const d=value.doors[l.id];if(!d)continue;
 const strokes=(Array.isArray(d.strokes)?d.strokes:[]).slice(-40).filter((s:CrayonStroke)=>typeof s.id==='string'&&/^#[0-9a-f]{6}$/i.test(s.color)&&Number.isFinite(s.width)&&s.width>=.006&&s.width<=.08&&Array.isArray(s.points)&&s.points.length<=600&&s.points.every(p=>p===null||Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=1.56&&Math.abs(p.y)<=1.71));
 const magnets:GuestMagnet[]=[];for(const m of(Array.isArray(d.magnets)?d.magnets:[])){if(!m||!MAGNET_ART.includes(m.art)||seen.has(m.art)||![m.x,m.y,m.rotation].every(Number.isFinite)||m.x<0||m.x>1.56||Math.abs(m.y)>1.71)continue;seen.add(m.art);magnets.push({id:`magnet-${m.art}`,art:m.art,x:m.x,y:m.y,rotation:m.rotation,scale:1});}
 result.doors[l.id]={strokes,magnets};
 }if(value.version===1&&raw&&!localStorage.getItem(VISITOR_KEY+'-before-finite'))localStorage.setItem(VISITOR_KEY+'-before-finite',raw);return result;
 }catch{return empty();}}
export function useVisitorStudio(lang:Lang){
 const[art,setArt]=useState<GuestArt>(load),[active,updateActive]=useState(false),activeRef=useRef(false),[phase,setPhase]=useState<'choosing'|'using'>('using'),[held,setHeld]=useState(false),[dragging,setDragging]=useState<ArtName|null>(null),dragRef=useRef<MagnetDrag|null>(null),pendingDragRef=useRef<Omit<MagnetDrag,'startX'|'startY'|'edgeSince'|'edgeDirection'>|null>(null),suppressClickUntil=useRef(0),browseRef=useRef<((direction:number)=>void)|null>(null);
 const[tool,setTool]=useState<'crayon'|'magnet'|'move'|'erase'>('move'),[color,setColor]=useState(CRAYON_COLORS[0]),[width,setWidth]=useState(.018),[magnet,setMagnet]=useState<ArtName>('duck'),[door,setDoor]=useState<LockerId>('future2'),[selection,setSelection]=useState<{door:LockerId;id:string}|null>(null),[message,setMessage]=useState(''),[saved,setSaved]=useState(true);
 const current=useRef(art),history=useRef<GuestArt[]>([]),gesture=useRef(false);current.current=art;
 const setActive=useCallback((value:boolean)=>{activeRef.current=value;updateActive(value);},[]);
 const checkpoint=useCallback(()=>{history.current=[...history.current.slice(-29),structuredClone(current.current)];},[]);
 const update=useCallback((id:LockerId,fn:(d:DoorArt)=>DoorArt,remember=true)=>{if(remember)checkpoint();const next={...current.current,doors:{...current.current.doors,[id]:fn(current.current.doors[id]??{strokes:[],magnets:[]})}};current.current=next;setArt(next);},[checkpoint]);
 const begin=useCallback(()=>{if(!gesture.current){checkpoint();gesture.current=true;}},[checkpoint]);const finish=useCallback(()=>{gesture.current=false;},[]);
 const endDrag=useCallback(()=>{const wasDragging=!!dragRef.current;dragRef.current=null;pendingDragRef.current=null;setDragging(null);setHeld(false);setTool('move');if(wasDragging)suppressClickUntil.current=performance.now()+400;},[]);
 const undo=useCallback(()=>{endDrag();const prev=history.current.pop();if(prev){current.current=prev;setArt(prev);setSelection(null);}},[endDrag]);
 const moveMagnet=useCallback((artName:ArtName,destination:LockerId|null,position?:{x:number;y:number;rotation:number},remember=true)=>{if(remember)checkpoint();const next=structuredClone(current.current);for(const d of Object.values(next.doors))if(d)d.magnets=d.magnets.filter(m=>m.art!==artName);if(destination&&position){const d=next.doors[destination]??{strokes:[],magnets:[]};d.magnets.push({id:`magnet-${artName}`,art:artName,...position,scale:1});next.doors[destination]=d;setSelection({door:destination,id:`magnet-${artName}`});setDoor(destination);}else setSelection(null);current.current=next;setArt(next);},[checkpoint]);
 const clearDoor=useCallback(()=>{update(door,()=>({strokes:[],magnets:[]}));setSelection(null);},[door,update]);
 const removeSelected=useCallback(()=>{if(selection){update(selection.door,d=>({...d,magnets:d.magnets.filter(m=>m.id!==selection.id)}));setSelection(null);}},[selection,update]);
 const changeSelected=useCallback((patch:Partial<GuestMagnet>)=>{if(selection)update(selection.door,d=>({...d,magnets:d.magnets.map(m=>m.id===selection.id?{...m,...patch,scale:1}:m)}));},[selection,update]);
 useEffect(()=>{const timer=window.setTimeout(()=>{try{localStorage.setItem(VISITOR_KEY,JSON.stringify(art));setSaved(true);}catch{setSaved(false);}},280);return()=>window.clearTimeout(timer);},[art]);
 const pick=useCallback((nextTool:'crayon'|'magnet',value:string)=>{if(nextTool==='magnet')return;setActive(true);setTool('crayon');setColor(value);setHeld(true);setPhase('using');setSelection(null);setMessage('');},[setActive]);
 const startDrag=useCallback((drag:Omit<MagnetDrag,'startX'|'startY'|'edgeSince'|'edgeDirection'>)=>{setActive(true);dragRef.current={...drag,startX:drag.clientX,startY:drag.clientY,edgeSince:0,edgeDirection:0};setDragging(drag.art);setSelection(drag.fromDoor?{door:drag.fromDoor,id:`magnet-${drag.art}`}:null);setMagnet(drag.art);setTool('magnet');setHeld(true);setPhase('using');setMessage('');},[setActive]);
 const putDown=useCallback(()=>{endDrag();setMessage('');gesture.current=false;},[endDrag]);
 return{lang,art,artRef:current,active,activeRef,setActive,phase,setPhase,held,setHeld,dragging,dragRef,pendingDragRef,startDrag,endDrag,browseRef,suppressClickUntil,pick,putDown,moveMagnet,tool,setTool,color,setColor,width,setWidth,magnet,setMagnet,door,setDoor,selection,setSelection,message,setMessage,saved,update,begin,finish,undo,clearDoor,removeSelected,changeSelected};
}
export type VisitorStudio=ReturnType<typeof useVisitorStudio>;export const VisitorContext=createContext<VisitorStudio|null>(null);export function useVisitor(){return useContext(VisitorContext)!;}
