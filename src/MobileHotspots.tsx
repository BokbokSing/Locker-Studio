import {Html} from '@react-three/drei';
import {label,type Lang} from './data';
import type {SceneView} from './scene-layout';
export function MobileHotspots({view,lang,onView,onAction}:{view:SceneView;lang:Lang;onView:(v:SceneView)=>void;onAction:(a:string)=>void}){
 const spots=view==='cafe'?[
  {p:[-12,1.4,-1.5],zh:'画作与刊物',en:'Art & publications',v:'artwall'},
  {p:[-12.4,-2.3,4.8],zh:'茶桌',en:'At the table',v:'table'},
  {p:[-7.6,1,-1.5],zh:'关于我',en:'About me',v:'about'},
 ]:view==='artwall'?[
  {p:[-12.15,-.56,-1.1],zh:'刊物架',en:'Publications',v:'publications'},
  {p:[-7.6,1,-1.5],zh:'关于我',en:'About me',v:'about'},
 ]:view==='about'?[{p:[-7.6,1,-1.4],zh:'阅读介绍',en:'Read about me',a:'about'}]:view==='publications'?[{p:[-12.6,-.5,-1.1],zh:'翻阅作品集',en:'Read portfolio',a:'book:portfolio'}]:[];
 return <>{spots.map((s,i)=><Html key={i} position={s.p as [number,number,number]} center zIndexRange={[12,8]}><button className={`mobile-hotspot ${'v'in s&&s.v==='about'?'mobile-hotspot-profile':''}`} onPointerDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();if('a'in s&&s.a)onAction(s.a);else if('v'in s)onView(s.v as SceneView);}}>{label(lang,s.zh,s.en)} <span>↗</span></button></Html>)}</>;
}
