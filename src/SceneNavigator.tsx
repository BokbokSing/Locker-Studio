import{ChevronLeft,ChevronRight}from'lucide-react';import{label,type Lang}from'./data';import{type SceneView}from'./scene-layout';
export const ROOM_ROUTE=['photos','cafe','wall','collection'] as const;
export function sceneRegion(view:SceneView):typeof ROOM_ROUTE[number]{return view==='photos'?'photos':['cafe','table','window','easel','artwall','publications','about'].includes(view)?'cafe':view==='wall'?'wall':'collection';}
export function SceneNavigator({view,lang,hidden,onChange}:{view:SceneView;lang:Lang;hidden:boolean;onChange:(v:SceneView)=>void}){
 const region=sceneRegion(view),index=ROOM_ROUTE.indexOf(region),names={photos:['摄影墙','Photography'],cafe:['窗边休息角','Window corner'],wall:['柜墙入口','Cabinet entrance'],collection:['整面柜墙','The full collection']} as const;
 return <nav className="scene-route" hidden={hidden} aria-label={label(lang,'连续浏览房间','Browse the room')}>
 <button aria-label={label(lang,'上一个区域','Previous area')} disabled={index===0} onClick={()=>onChange(ROOM_ROUTE[index-1])}><ChevronLeft size={17}/></button>
 <div><span className="route-title" aria-live="polite">{label(lang,names[region][0],names[region][1])}</span><div className="route-stops">{ROOM_ROUTE.map(v=><button key={v} aria-label={label(lang,'前往'+names[v][0],'Go to '+names[v][1])} aria-current={v===region?'location':undefined} onClick={()=>onChange(v)}><span/></button>)}</div></div>
 <button aria-label={label(lang,'下一个区域','Next area')} disabled={index===ROOM_ROUTE.length-1} onClick={()=>onChange(ROOM_ROUTE[index+1])}><ChevronRight size={17}/></button>
 </nav>;
}
