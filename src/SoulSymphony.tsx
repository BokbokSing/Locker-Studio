import {InspectorReady} from './InspectorReady';
import{MusicWalkingPad}from'./MusicWalkingPad';
import{createContext,useCallback,useContext,useEffect,useMemo,useRef,useState,useSyncExternalStore}from'react';
import{Canvas,useThree,useFrame}from'@react-three/fiber';
import{OrbitControls}from'@react-three/drei';
import{BookOpen,Pause,Play,RotateCcw,Volume2,HelpCircle,Undo2}from'lucide-react';
import * as THREE from'three';
import{ModelCloseBounds}from'./ModelCloseBounds';
import{CitySoundMap}from'./CitySoundMap';
import{RoomEnvironment}from'./RoomEnvironment';
import{SoundMapEngine,MUSIC_ASSETS,type MapSnapshot}from'./SoundMapEngine';
import{SOURCE_BY_ID,type InstrumentId}from'./sound-map-data';
import{label,type Lang}from'./data';
import'./soul-symphony.css';import{useSceneRuntime}from'./scene-runtime';

export type MusicStudio=MapSnapshot&{engine:SoundMapEngine;toggle:()=>void;stop:()=>void;unlock:()=>Promise<void>;setSession:(active:boolean)=>void;setSuspended:(value:boolean)=>void;enableSound:()=>void};
const emptyEngine=new SoundMapEngine();
const empty:MusicStudio={...emptyEngine.getSnapshot(),engine:emptyEngine,toggle:()=>{},stop:()=>{},unlock:async()=>{},setSession:()=>{},setSuspended:()=>{},enableSound:()=>{}};
export const MusicContext=createContext<MusicStudio>(empty);
export const useMusic=()=>useContext(MusicContext);
export function useMusicStudio(enabled:boolean):MusicStudio{
 const engine=useMemo(()=>new SoundMapEngine(),[]),snapshot=useSyncExternalStore(engine.subscribe,engine.getSnapshot,engine.getSnapshot),unlock=useMemo(()=>()=>engine.unlock(),[engine]);
 useEffect(()=>{engine.setEnabled(enabled);},[engine,enabled]);
 useEffect(()=>{engine.retain();const change=()=>engine.setHidden(document.hidden);document.addEventListener('visibilitychange',change);return()=>{document.removeEventListener('visibilitychange',change);queueMicrotask(()=>engine.release());};},[engine]);
 return useMemo(()=>({...snapshot,engine,unlock,toggle:engine.toggle,stop:engine.stop,setSession:engine.setSession,setSuspended:engine.setSuspended,enableSound:()=>{engine.setEnabled(true);void engine.unlock();}}),[snapshot,engine,unlock]);
}
export function MusicCabinet({animate,interactive,onOpen}:{animate:boolean;interactive:boolean;onOpen:()=>void}){
 const{engine}=useMusic(),runtime=useSceneRuntime();useFrame(()=>engine.setCabinetReady(interactive&&!runtime.doorsMoving&&Math.abs(runtime.doors.get('future1')?.rotation.y??0)>2.60));const[reduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 return <group name="soul-symphony-cabinet" position={[0,.49,-.91]} onPointerOver={interactive?e=>{e.stopPropagation();document.body.style.cursor='zoom-in';}:undefined} onPointerOut={()=>{document.body.style.cursor='auto';}}>
  <CitySoundMap compact interactive={interactive} engine={engine} animate={animate||interactive} reduced={reduced} onOpen={interactive?onOpen:undefined}/>
 </group>;
}
const MOBILE_MAP_TARGET_Y=.15;
function InspectorCamera(){const{camera,size,invalidate}=useThree();useEffect(()=>{const c=camera as THREE.OrthographicCamera,mobile=size.width<700,target=mobile?MOBILE_MAP_TARGET_Y:0;c.zoom=Math.min(size.width/(mobile?4.35:6.50),size.height/(mobile?4.9:3.6));c.position.set(0,target,5);c.lookAt(0,target,0);c.updateProjectionMatrix();c.updateMatrixWorld();invalidate();},[camera,size.width,size.height,invalidate]);return null;}

export function MusicInspector({lang,onRead}:{lang:Lang;onRead:()=>void}){
 const [ready,setReady]=useState(false),markReady=useCallback(()=>setReady(true),[]);
 const music=useMusic(),{engine}=music,[hovered,setHovered]=useState<InstrumentId|null>(null),[help,setHelp]=useState(false),[reduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),stage=useRef<HTMLDivElement>(null);
 useEffect(()=>{engine.setExpanded(true);return()=>engine.setExpanded(false);},[engine]);
 const active=music.active?SOURCE_BY_ID[music.active]:null,[mobile,setMobile]=useState(()=>window.innerWidth<700);
 useEffect(()=>{const query=matchMedia('(max-width:699px)'),update=()=>setMobile(query.matches);query.addEventListener('change',update);return()=>query.removeEventListener('change',update);},[]);

 return <div className="soul-symphony-inspector" data-ready={ready} aria-busy={!ready} data-active-instrument={music.active??'quiet'} data-walking={music.walking} data-dragging={music.dragging} data-audio={music.audio} data-captured={music.captureCount} data-autopilot={music.autopilot}>
  <div className="symphony-title float-pill">Soul Symphony · XR<span className="symphony-listening-dot" style={{background:active?.color??'#b6b7ac'}}/>{music.dragging?label(lang,'放到地图上的空地','Drop onto an open space'):active?music.audible.split(',').filter(Boolean).map(id=>label(lang,SOURCE_BY_ID[id as InstrumentId].zh,SOURCE_BY_ID[id as InstrumentId].en)).join(' + '):label(lang,'循着声音，继续走走','A quiet walk between parks')}</div>
  <div ref={stage} className="symphony-stage">
   <Canvas orthographic camera={{position:[0,0,5],zoom:280,near:.1,far:20}} frameloop="demand" dpr={[1,1.5]} gl={{alpha:true,antialias:true}} onCreated={({gl})=>{gl.toneMapping=THREE.NeutralToneMapping;gl.toneMappingExposure=1.1;}}>
    <InspectorCamera/><InspectorReady onReady={markReady}/><ambientLight intensity={1.45}/><directionalLight position={[-2,4,5]} intensity={2.3} color="#fff9ef"/><directionalLight position={[3,-1,1]} intensity={.75} color="#e7edfb"/><RoomEnvironment/>
    <CitySoundMap engine={engine} interactive reduced={reduced} onHover={setHovered}/>
    <OrbitControls enabled={!music.dragging&&!music.captureDragging} enableRotate={false} target={[0,mobile?MOBILE_MAP_TARGET_Y:0,0]} enablePan={false} minAzimuthAngle={0} maxAzimuthAngle={0} minPolarAngle={Math.PI/2} maxPolarAngle={Math.PI/2} minZoom={mobile?45:90} maxZoom={mobile?260:500} enableDamping dampingFactor={.14}/><ModelCloseBounds name="sound-map-board"/>
   </Canvas>
  </div>
  {!ready&&<div className="symphony-loading" role="status">{label(lang,'正在打开音乐地图…','Opening the music map…')}</div>}
  {hovered&&<div className="symphony-hover float-pill">{label(lang,SOURCE_BY_ID[hovered].zh,SOURCE_BY_ID[hovered].en)} · {label(lang,'听一声，走过去','Preview & walk here')}</div>}
  <div className="symphony-controls float-pill">
   {!music.soundEnabled||music.audio==='blocked'?<button onClick={music.enableSound}><Volume2 size={16}/>{label(lang,'开启声音','Enable sound')}</button>:<button onClick={music.toggle} aria-label={label(lang,music.playing?'暂停探索':'继续探索',music.playing?'Pause exploration':'Resume exploration')}>{music.playing?<Pause size={16}/>:<Play size={16}/>}<span>{label(lang,music.playing?'暂停':'继续',music.playing?'Pause':'Resume')}</span></button>}
   <button onClick={engine.reset} aria-label={label(lang,'回到起点并自动漫游','Return to the start and roam')}><RotateCcw size={16}/><span>{label(lang,'回到起点','Start')}</span></button>
   <button onClick={onRead}><BookOpen size={16}/><span>{label(lang,'原始作品','Original project')}</span></button>
   <button className="symphony-collection-return" disabled={!music.captureCount} onClick={engine.returnFigures} aria-label={label(lang,'把捕捉的图形全部放回','Return all captured forms')} title={label(lang,'全部放回','Return all')}><Undo2 size={16}/><span>{label(lang,'全部放回','Return all')}</span></button>
   <button onClick={()=>setHelp(!help)} aria-label={label(lang,'地图操作说明','Map controls')} aria-expanded={help}><HelpCircle size={16}/></button>
  </div>
  <MusicWalkingPad engine={engine} lang={lang} stage={stage}/>
  {help&&<div className="symphony-help float-pill">{label(lang,'小人会自动漫游；抓起小人、点击目的地或用方向键 / WASD 即可接管。只有建筑会挡住去路；相邻乐器可合奏。点击空地或乐器自动前往；也可抓起小人直接放置。点击飘出的图形，自动收藏到地图旁，再拖动布置；拖回地图或点“全部放回”归还。滚轮或双指缩放；“回到起点”恢复自动漫游。','The listener roams automatically. Grab it, choose a destination or use arrows / WASD to take control; only buildings block your path; nearby instruments play together. Click open ground or an instrument to navigate, or pick up the listener. Click a floating form to collect it beside the map, then drag to arrange. Drop it back on the map or choose Return all. Scroll or pinch to zoom. Start restores automatic roaming.')}<a className="symphony-help-credit" href={MUSIC_ASSETS+'ATTRIBUTION.txt'} target="_blank" rel="noreferrer">{label(lang,'音源与授权','Audio sources & licenses')}</a></div>}
 </div>;
}
