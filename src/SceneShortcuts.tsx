import{ArrowLeft,Lightbulb,Mail,Move}from'lucide-react';import{label,type Lang}from'./data';import{type SceneView}from'./scene-layout';
type Destination=SceneView|'lights'|'decorate'|'letter'|'back';
type Shortcut={id:Destination;zh:string;en:string};
const back:Shortcut={id:'back',zh:'返回',en:'Back'},lights:Shortcut={id:'lights',zh:'灯光',en:'Gallery lights'};
export const SCENE_SHORTCUTS:Record<SceneView,Shortcut[]>={
 wall:[{id:'roof',zh:'柜顶收藏',en:'On the cabinet'},{id:'decorate',zh:'装饰柜门',en:'Decorate a door'},lights],
 collection:[{id:'roof',zh:'柜顶收藏',en:'On the cabinet'},{id:'decorate',zh:'装饰柜门',en:'Decorate a door'},lights],
 cafe:[{id:'window',zh:'窗边近看',en:'Look outside'},{id:'table',zh:'茶桌近看',en:'Look at the table'},{id:'artwall',zh:'作品与刊物',en:'Art & publications'},lights],
 photos:[{id:'window',zh:'窗户与画架',en:'Window & easel'},lights],
 table:[back,{id:'letter',zh:'写张卡片',en:'Leave a letter'}],
 window:[back],easel:[back],
 artwall:[back,{id:'publications',zh:'刊物架',en:'Publications'},{id:'about',zh:'个人介绍',en:'About me'},lights],
 publications:[back],about:[back],roof:[back],tools:[{id:'collection',zh:'柜墙全景',en:'Cabinet wall'},{id:'decorate',zh:'装饰柜门',en:'Decorate a door'},lights],
};
export function SceneShortcuts({view,lang,hidden,focused,lightsOn,onView,onBack,onLights,onDecorate,onLetter}:{view:SceneView;lang:Lang;hidden:boolean;focused:boolean;lightsOn:boolean;onView:(view:SceneView)=>void;onBack:()=>void;onLights:()=>void;onDecorate:()=>void;onLetter:()=>void}){
 const items=focused?[lights]:SCENE_SHORTCUTS[view];
 return <nav className="explore-controls" hidden={hidden||!items.length} aria-label={label(lang,'当前视角快捷操作','Current view shortcuts')} data-context-view={focused?'cabinet':view}>{items.map(item=>{const icon=item.id==='back'?<ArrowLeft size={14}/>:item.id==='lights'?<Lightbulb size={14}/>:item.id==='decorate'?<Move size={14}/>:item.id==='letter'?<Mail size={14}/>:null;return <button key={item.id} data-shortcut={item.id} aria-pressed={item.id==='lights'?lightsOn:undefined} aria-label={item.id==='lights'?label(lang,lightsOn?'关闭射灯':'开启射灯',lightsOn?'Turn gallery lights off':'Turn gallery lights on'):undefined} onClick={()=>item.id==='back'?onBack():item.id==='lights'?onLights():item.id==='decorate'?onDecorate():item.id==='letter'?onLetter():onView(item.id)}>{icon}<span>{label(lang,item.zh,item.en)}</span></button>;})}</nav>;
}
