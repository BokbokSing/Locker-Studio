import{createContext,useCallback,useContext,useEffect,useMemo,useRef,useState}from'react';
import{ARCHITECTURE_STUDIO,LAMP_POSES,type ArchitectureProjectId}from'./architecture-projects';
export type LampMotion={from:readonly number[];to:readonly number[];at:number};
export function sampleLamp(motion:LampMotion,now:number){const t=Math.min(1,Math.max(0,(now-motion.at)/ARCHITECTURE_STUDIO.poseDuration)),s=t*t*(3-2*t);return[motion.from[0]+(motion.to[0]-motion.from[0])*s,motion.from[1]+(motion.to[1]-motion.from[1])*s] as const;}
export function useArchitectureStudio(open:boolean,inspecting:boolean){
 const[projectId,setProjectId]=useState<ArchitectureProjectId>('graduation'),[view,setView]=useState<'index'|'sheets'|'ruler'>('index'),[initialPage,setInitialPage]=useState(0),[lampOn,setLampOn]=useState(true),[pose,setPose]=useState(1),[tubeOpen,setTubeOpen]=useState(false);
 const lampMotion=useRef<LampMotion>({from:LAMP_POSES[1],to:LAMP_POSES[1],at:0}),poseRef=useRef(1),wasOpen=useRef(false);
 useEffect(()=>{if(open&&!wasOpen.current){setProjectId('graduation');setView('index');setInitialPage(8);}if(!open)setTubeOpen(false);wasOpen.current=open;},[open]);
 const showProject=useCallback((id:ArchitectureProjectId,page=0)=>{setProjectId(id);setInitialPage(page);setView('sheets');},[]),showIndex=useCallback(()=>setView('index'),[]),showRuler=useCallback(()=>setView('ruler'),[]),toggleLamp=useCallback(()=>setLampOn(v=>!v),[]),toggleTube=useCallback(()=>setTubeOpen(v=>!v),[]);
 const cyclePose=useCallback(()=>{const next=(poseRef.current+1)%LAMP_POSES.length,now=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;poseRef.current=next;lampMotion.current={from:reduced?LAMP_POSES[next]:sampleLamp(lampMotion.current,now),to:LAMP_POSES[next],at:reduced?now-ARCHITECTURE_STUDIO.poseDuration:now};setPose(next);},[]);
 return useMemo(()=>({open,inspecting,projectId,view,initialPage,lampOn,pose,tubeOpen,lampMotion,showProject,showIndex,showRuler,toggleLamp,cyclePose,toggleTube}),[open,inspecting,projectId,view,initialPage,lampOn,pose,tubeOpen,showProject,showIndex,showRuler,toggleLamp,cyclePose,toggleTube]);
}
export type ArchitectureStudio=ReturnType<typeof useArchitectureStudio>;
export const ArchitectureContext=createContext<ArchitectureStudio|null>(null);
export function useArchitecture(){const state=useContext(ArchitectureContext);if(!state)throw Error('Architecture studio provider is missing');return state;}
