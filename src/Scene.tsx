import {CabinetBoundary,createCabinetPreparation,useCabinetPreparation} from './CabinetPreparation';
import {displayImage} from './display-images';
import {MobileHotspots} from './MobileHotspots';
import {MOBILE_QUALITY,type MobileQuality} from './mobile-profile';
import{ArchiveInterior,ArchiveInnerDoor}from'./ArchiveCabinet';
import{ArchitectureInterior,ArchitectureInnerDoor}from'./ArchitectureCabinet';
import{ArchitectureLampLight}from'./ArchitectureLamp';
import{CabinetTitle}from'./CabinetTitle';
import{ExhibitInterior,ExhibitInnerDoor,InternshipOuterDoor,AROuterDoor,VoiceOuterDoor}from'./ExhibitCabinets';
import{isFilledCabinet}from'./cabinet-content';
import{makeAboutPoster}from'./AboutPoster';import{PROFILE_PHOTO}from'./profile-data';
import{PaperverseInterior,PaperverseOuterDoor,PaperverseInnerDoor,PAPER_SHELVES}from'./PaperverseCabinet';
import{StudioPublications}from'./StudioPublications';
import{PixelDoorBoard}from'./PixelCabinet';
import{PixelAquarium}from'./Aquarium';
import{VillaSavoyeModel,BankOfChinaModel}from'./PaperArchitecture';
import{PERSONAL}from'./personal-data';
import{installStudioShadowFilter}from'./StudioShadowFilter';
import{STUDIO_LIGHTING as LIGHT,STUDIO_MATERIALS as MAT}from'./studio-lighting';
import{MagnetDragLayer}from'./MagnetDrag';
import { memo, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Center, OrbitControls, useGLTF, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { lockers, label, type Lang, type LockerData, type LockerId } from './data';
import { SHELL, CASE, CAFE, SCENE_FOV, INTERIOR_Z, BEAD_BOARD, INITIAL_BEADS, cameraPose, getLockerPosition, DOOR_OPEN_ANGLE, type SceneView } from './scene-layout';
import { usePaintedSteel, makeDoorPanel } from './locker-materials';
import { useEditor } from './Editor';
import { Placed } from './Editable';
import { DaylightFinish, roomSurface } from './Daylight';
import { WindowSunlight } from './WindowSunlight';
import { RoomEnvironment } from './RoomEnvironment';
import{DoorTools}from'./DoorTools';
import{TOOL_RACK_DOOR}from'./door-tools-data';
import {RoomArchitecture} from './RoomArchitecture';
import { CabinetFrame, CabinetHinges, DoorScrews, DoorMetalwork, type BoxPart } from './Hardware';
import { SolidBox as RoundedBox } from './SolidBox';
import { Lounge } from './Lounge';
import { VisitorSurface, MagnetWarmup } from './VisitorSurface';
import { useVisitor } from './VisitorState';
import { DoorMotion } from './DoorMotion';
import { CameraRig } from './CameraRig';
import { ScenePreparation } from './ScenePreparation';
import { SceneRuntimeContext, markSceneMotion, useSceneRuntime, type SceneRuntime } from './scene-runtime';


export type BeadPosition = {x:number;y:number};
export const beadArt = ['duck','butterfly','jellyfish','crown','ship','elephant'];
export const initialBeads:BeadPosition[]=INITIAL_BEADS.map(p=>({...p}));
type SceneProps={onCabinetPreparing?:(state:{id:LockerId;error?:string}|null)=>void;mobileMode?:boolean;mobileActive?:boolean;mobileQuality?:MobileQuality;heldArchiveBook:string|null;heldExhibit:string|null;heldPaper:'fox'|'hamster'|'corgi'|'computer'|null;bubbleTrigger:number;heldPixel:number|'phone'|null;onBack:()=>void;lightsOn:boolean;onToggleLights:()=>void;lang:Lang;focused:LockerId|null;onFocusLocker:(id:LockerId)=>void;selected:LockerId|null;hovered:LockerId|null;onSelect:(id:LockerId)=>void;onHover:(id:LockerId|null)=>void;onAction:(action:string)=>void;beads:BeadPosition[];onBeadMove:(i:number,p:BeadPosition)=>void;mobileColumn:number;pan:number;lockedShake:LockerId|null;reducedMotion:boolean;pauseAmbient:boolean;onReady:()=>void;resetView:number;onZoomChange:(zoomed:boolean)=>void;view:SceneView;onViewChange:(view:SceneView)=>void};
const W=SHELL.width,H=SHELL.height,STEP=SHELL.columnStep,ROW=SHELL.rowStep;
export const lockerPosition=getLockerPosition;
function seeded(seed:number){let n=seed;return()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};}
function paintTexture(color:string,seed:number){
 const c=document.createElement('canvas');c.width=512;c.height=1024;const x=c.getContext('2d')!;const random=seeded(seed+43);
 x.fillStyle=color;x.fillRect(0,0,512,1024);
 const wash=x.createLinearGradient(0,0,512,1024);wash.addColorStop(0,'#ffffff22');wash.addColorStop(.5,'#ffffff00');wash.addColorStop(1,'#30221519');x.fillStyle=wash;x.fillRect(0,0,512,1024);
 for(let i=0;i<18000;i++){const v=random();x.fillStyle=v>.5?'rgba(255,255,255,.045)':'rgba(35,28,22,.035)';x.fillRect(random()*512,random()*1024,random()*2+.4,random()*2+.4);}
 for(let i=0;i<140;i++){const side=random()>.5;const px=side?(random()>.5?random()*20:492+random()*20):random()*512;const py=side?random()*1024:(random()>.5?random()*15:1008+random()*16);x.strokeStyle=random()>.4?'rgba(70,51,36,.24)':'rgba(224,219,203,.52)';x.lineWidth=random()*1.5+.3;x.beginPath();x.moveTo(px,py);x.lineTo(px+random()*14-7,py+random()*16-8);x.stroke();}
 for(let i=0;i<9;i++){let px=random()*512,py=random()*1024;x.fillStyle='rgba(52,40,28,.10)';x.fillRect(px,py,random()*4+1,random()*14+2);}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}
function labelTexture(lines:string[],options:{bg?:string;fg?:string;size?:number;italic?:boolean;width?:number;height?:number;border?:boolean}={}){
 const c=document.createElement('canvas');c.width=options.width??512;c.height=options.height??256;const ctx=c.getContext('2d')!;
 if(options.bg){ctx.fillStyle=options.bg;ctx.fillRect(0,0,c.width,c.height);}if(options.border){ctx.strokeStyle='#5d5b4c55';ctx.lineWidth=3;ctx.strokeRect(8,8,c.width-16,c.height-16);}
 ctx.fillStyle=options.fg??'#47483e';ctx.textAlign='center';ctx.textBaseline='middle';
 lines.forEach((line,i)=>{ctx.font=`${options.italic?'italic ':''}${i===0?'500':'400'} ${i===0?(options.size??42):(options.size??42)*.62}px ${options.italic?'Georgia':'"Courier Prime", "Noto Serif CJK SC", serif'}`;ctx.fillText(line,c.width/2,c.height/2+(i-(lines.length-1)/2)*(options.size??42)*1.15,c.width-40);});
 const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;return texture;
}
function Label({lines,position=[0,0,0],size=[1,.42],bg='#e6dfcc',fg='#414238',rotation=0,fontSize=42,italic=false,border=false}:{lines:string[];position?:[number,number,number];size?:[number,number];bg?:string;fg?:string;rotation?:number;fontSize?:number;italic?:boolean;border?:boolean}){
 const texture=useMemo(()=>labelTexture(lines,{bg,fg,size:fontSize,italic,border,width:Math.max(128,Math.round(256*size[0]/size[1])),height:256}),[lines.join('|'),bg,fg,fontSize,italic,border,size[0],size[1]]);
 return <mesh position={position} rotation={[0,0,rotation]} receiveShadow userData={{skipContactOcclusion:true}}><planeGeometry args={size}/><meshStandardMaterial map={texture} roughness={.86} metalness={0} envMapIntensity={.35} side={THREE.DoubleSide}/></mesh>;
}
function Art({url,position=[0,0,0],size=[.6,.6],rotation=0,onClick}:{url:string;position?:[number,number,number];size?:[number,number];rotation?:number;onClick?:()=>void}){
 const texture=useTexture(url);texture.colorSpace=THREE.SRGBColorSpace;texture.magFilter=url.includes('pixel-')?THREE.NearestFilter:THREE.LinearFilter;
 const source=texture.image as {width:number;height:number};const fit=Math.min(size[0]/source.width,size[1]/source.height);const fitted:[number,number]=[source.width*fit,source.height*fit];
 return <mesh position={position} rotation={[0,0,rotation]} receiveShadow onClick={onClick?e=>{e.stopPropagation();onClick();}:undefined}><planeGeometry args={fitted}/><meshStandardMaterial map={texture} transparent forceSinglePass alphaTest={.1} roughness={.78} side={THREE.DoubleSide}/></mesh>;
}
function Star({position,scale=.2,color='#cab85f',rotation=.15}:{position:[number,number,number];scale?:number;color?:string;rotation?:number}){
 const shape=useMemo(()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*Math.PI*2-Math.PI/2,r=i%2?.45:1;const px=Math.cos(a)*r,py=-Math.sin(a)*r;i?s.lineTo(px,py):s.moveTo(px,py);}s.closePath();return s;},[]);
 return <mesh position={position} rotation={[0,0,rotation]} scale={scale}><extrudeGeometry args={[shape,{depth:.025,bevelEnabled:true,bevelSize:.015,bevelThickness:.005,bevelSegments:1,steps:1}]}/><meshStandardMaterial color={color} metalness={.25} roughness={.7}/></mesh>;
}
function Decorations({anchor}:{anchor:string}){
 const e=useEditor();return <>{e.layout.items.filter(p=>p.anchor===anchor&&p.kind!=='object'&&!['sticker-voice','sticker-objects','sticker-apps','sticker-future1'].includes(p.id)&&!(anchor==='door:ai'&&['sticker-ai','star-ai','made-ideas'].includes(p.id))).map(p=><Placed key={p.id} id={p.id}>{p.kind==='image'?<Art url={p.url!} size={[p.size[0],p.size[1]]}/>:p.kind==='star'?<Star position={[0,0,0]} scale={p.size[0]/2} color={p.bg??'#b4a369'} rotation={0}/>:<Label lines={p.lines??[]} size={[p.size[0],p.size[1]]} bg={p.bg} fg={p.fg} fontSize={p.lines?.length===1?55:65}/>}</Placed>)}</>;
}
function Fox({position=[0,0,0],scale=.8,rotate=false}:{position?:[number,number,number];scale?:number;rotate?:boolean}){
 const {scene}=useGLTF('/assets/fox-model.glb');const group=useRef<THREE.Group>(null);
 const clone=useMemo(()=>{const s=scene.clone(true);const bounds=new THREE.Box3().setFromObject(s);const center=bounds.getCenter(new THREE.Vector3());s.position.sub(center);const size=bounds.getSize(new THREE.Vector3());return {object:s,factor:1/Math.max(size.x,size.y,size.z)};},[scene]);
 useFrame((_,dt)=>{if(group.current&&rotate)group.current.rotation.y+=dt*.12;});
 return <group ref={group} position={position} scale={scale*clone.factor}><primitive object={clone.object}/></group>;
}
export function ModelViewer({rotate=false}:{rotate?:boolean}){return <Canvas camera={{position:[2,1.1,3.3],fov:36}} dpr={[1,1.7]}><color attach="background" args={['#e8e2d7']}/><ambientLight intensity={1.4}/><directionalLight position={[3,6,4]} intensity={2.4}/><Suspense fallback={null}><Center><Fox scale={2} rotate={rotate}/></Center></Suspense><OrbitControls enablePan={false} minDistance={2} maxDistance={7} autoRotate={false} enableDamping/></Canvas>;}
function Interior({data,lang,onAction,active,animate,bubbleTrigger,heldPaper,heldExhibit,heldArchiveBook}:{data:LockerData;heldArchiveBook:SceneProps['heldArchiveBook'];lang:Lang;heldExhibit:SceneProps['heldExhibit'];heldPaper:SceneProps['heldPaper'];onAction:SceneProps['onAction'];beads:BeadPosition[];onBeadMove:SceneProps['onBeadMove'];active:boolean;animate:boolean;bubbleTrigger:number}){
 const editor=useEditor();const action=(name:string)=>{if(!editor.enabled)onAction(name);};
 if(isFilledCabinet(data.id))return <ExhibitInterior id={data.id} active={active} animate={animate} onAction={action} held={heldExhibit?.startsWith(data.id+':')?heldExhibit.split(':')[1]:null}/>;
 if(data.id==='ai')return <PaperverseInterior held={heldPaper} lang={lang} onAction={onAction} active={active} animate={animate}/>;
 if(data.id==='pixel')return <PixelAquarium animate={animate} interactive={active&&!editor.enabled} trigger={bubbleTrigger}/>;
 if(data.id==='space')return <ArchitectureInterior lang={lang} interactive={active&&!editor.enabled} onAction={action}/>;
 if(data.id==='archive')return <ArchiveInterior lang={lang} interactive={active&&!editor.enabled} held={heldArchiveBook} onAction={action}/>;
 if(data.id==='xr')return <><Label lines={[label(lang,'留给以后的一个想法','a thought for later'),'SOUND × OBJECT × SPACE',label(lang,'让虚拟与真实空间开始对话','What if the room could respond?')]} position={[0,.13,-1.21]} size={[1.23,.95]} bg="#ddd89a" fg="#5c624d" rotation={.06} fontSize={41}/><Star position={[.36,-.75,-1.19]} color="#c1aa63" scale={.18}/></>;
 if(data.locked)return null;
 return <><Art url="/assets/jersey_product.png" position={[.18,-.06,-1.20]} size={[.65,1.23]} rotation={-.04} onClick={()=>action('projects')}/><Label lines={['make it useful','↖  click & explore']} position={[-.16,-.66,-.17]} size={[1.13,.49]} bg="#bdc3a2" fg="#4c5d48" rotation={.04} fontSize={49}/></>;
}
function Locker({data,index,props}:{data:LockerData;index:number;props:SceneProps}){
 const door=useRef<THREE.Group>(null),inside=useRef<THREE.Group>(null),backside=useRef<THREE.Group>(null),runtime=useSceneRuntime(),visitor=useVisitor(),editor=useEditor();
 const {selected,lang,onSelect,onHover}=props;
 const active=selected===data.id,ajar=!selected&&data.id==='ai'&&props.view==='wall'&&!visitor.active;
 const preparation=useCabinetPreparation(data.id);
 const wear=[.16,.08,.28,.12,.19,.06,.23,.45,.36,.08,.17,.10][index%12];
 const steel=usePaintedSteel(data.color,index*43+81,wear);
 const panelGeometry=useMemo(()=>sharedDoorPanel(),[]);
 const parts=useMemo<BoxPart[]>(()=>[-1,1].flatMap(side=>[{position:[side*(CASE.width-SHELL.frameThickness)/2,0,CASE.frontZ-SHELL.depth/2],size:[SHELL.frameThickness,CASE.height,SHELL.depth]},{position:[0,side*(CASE.height-SHELL.frameThickness)/2,CASE.frontZ-SHELL.depth/2],size:[CASE.width-2*SHELL.frameThickness-.001,SHELL.frameThickness,SHELL.depth]}]),[]);
 const frameColor=useMemo(()=>new THREE.Color(data.color).multiplyScalar(.91),[data.color]);
 const insideColor=useMemo(()=>new THREE.Color(data.color).multiplyScalar(.82),[data.color]);
 useLayoutEffect(()=>{if(door.current)runtime.doors.set(data.id,door.current);return()=>{runtime.doors.delete(data.id);};},[runtime,data.id]);
 useFrame(()=>{const visible=runtime.cabinets.ready.has(data.id)&&(active||Math.abs(door.current?.rotation.y??0)>.02);if(inside.current)inside.current.visible=visible;if(backside.current)backside.current.visible=visible;});
 const click=(e:ThreeEvent<MouseEvent>)=>{e.stopPropagation();if(visitor.activeRef.current||performance.now()<visitor.suppressClickUntil.current){visitor.setDoor(data.id);return;}onSelect(data.id);};
 return <group name={`locker:${data.id}`} position={lockerPosition(index)}>
  <mesh position={[0,0,SHELL.backZ]} receiveShadow><boxGeometry args={[W,H,.025]}/><meshStandardMaterial color={insideColor} metalness={.05} roughness={.82}/></mesh>
  <CabinetFrame parts={parts} color={insideColor}/>
  {!['pixel','ai','apps','future1','space','archive','objects'].includes(data.id)&&<mesh position={[0,SHELL.shelfY,-.80]} castShadow receiveShadow><boxGeometry args={[CASE.width-2*SHELL.frameThickness-.01,.022,SHELL.depth-.07]}/><meshStandardMaterial color={insideColor} metalness={.05} roughness={.72} envMapIntensity={.35}/></mesh>}
  {data.id==='ai'&&PAPER_SHELVES.map(y=><mesh key={y} name={`paperverse-shelf:${y}`} position={[0,y,-.80]} castShadow receiveShadow><boxGeometry args={[CASE.width-2*SHELL.frameThickness-.01,.022,SHELL.depth-.07]}/><meshStandardMaterial color={insideColor} metalness={.05} roughness={.72}/></mesh>)}
  <group ref={inside} name={`interior:${data.id}`} userData={{cabinetBundleId:data.id,deferredWarmup:true}} position={[0,0,INTERIOR_Z]} visible={(active||ajar)&&preparation.ready}><CabinetBoundary id={data.id} runtime={runtime}>{preparation.mounted&&<Suspense fallback={null}><Interior heldArchiveBook={props.heldArchiveBook} heldExhibit={props.heldExhibit} heldPaper={props.heldPaper} data={data} lang={lang} onAction={active||ajar?props.onAction:ignoreAction} beads={props.beads} onBeadMove={props.onBeadMove} active={active&&preparation.ready&&!props.pauseAmbient} bubbleTrigger={props.bubbleTrigger} animate={active&&preparation.ready&&!props.pauseAmbient&&!props.reducedMotion&&['wall','collection','roof'].includes(props.view)}/></Suspense>}</CabinetBoundary></group>
  <group ref={door} name={`door:${data.id}`} position={[W/2,0,SHELL.frontZ]} onClick={click} onPointerDown={e=>e.stopPropagation()} onPointerOver={e=>{e.stopPropagation();onHover(data.id);document.body.style.cursor='pointer';}} onPointerOut={()=>{onHover(null);document.body.style.cursor='auto';}}>
   <group position={[-W,0,0]}>
    <mesh geometry={panelGeometry} position={[W/2,0,0]} castShadow receiveShadow>
     {/* metalness is multiplied by ORM.B: intact paint = 0; only exposed steel is metallic. */}
     <meshPhysicalMaterial name="Paint with exposed-steel wear mask" map={steel.map} roughnessMap={steel.orm} metalnessMap={steel.orm} bumpMap={steel.bump} bumpScale={.0006} roughness={MAT.paintRoughness} metalness={1} clearcoat={MAT.paintCoat} clearcoatRoughness={MAT.paintCoatRoughness} envMapIntensity={1.0}/>
    </mesh>
    <DoorMetalwork color={data.color}/>
    <CabinetTitle data={data} lang={lang}/>
    <group position={[W/2,1.28,.020]}>
     <RoundedBox args={[.29,.213,.019]} radius={.018} smoothness={3} castShadow><meshPhysicalMaterial color="#bfc5bf" roughness={.35} metalness={.2} clearcoat={.3}/></RoundedBox>
     <Label lines={[data.year]} position={[0,-.015,.013]} size={[.25,.151]} bg="#c5cbc5" fg="#59615d" fontSize={110}/>

    </group>
    <group position={[.18,-.28,.024]}>
     <RoundedBox args={[.15,.17,.023]} radius={.025} smoothness={3}><meshPhysicalMaterial color="#bcc4ce" metalness={.92} roughness={.22} envMapIntensity={1.2}/></RoundedBox>
     <mesh rotation={[Math.PI/2,0,0]} position={[0,0,.022]}><cylinderGeometry args={[.043,.043,.013,24]}/><meshStandardMaterial color="#d2d7df" metalness={.95} roughness={.19} envMapIntensity={1.2}/></mesh>
     <mesh position={[0,0,.031]}><torusGeometry args={[.035,.003,5,24]}/><meshStandardMaterial color="#666d66" metalness={.8} roughness={.4}/></mesh>
     <mesh position={[0,0,.035]}><boxGeometry args={[.004,.025,.003]}/><meshStandardMaterial color="#424a44"/></mesh>
    </group>
    <group position={[.18,-.85,.025]}>
     <RoundedBox args={[.105,.78,.019]} radius={.015} smoothness={3}><meshPhysicalMaterial color={frameColor} metalness={0} roughness={.42}/></RoundedBox>
     <RoundedBox args={[.075,.62,.047]} radius={.009} smoothness={3} position={[0,0,.039]} castShadow><meshPhysicalMaterial color={data.color} metalness={0} roughness={.42} clearcoat={.19}/></RoundedBox>

    </group>
    <group position={[1.14,-1.44,.018]}>
     <mesh><boxGeometry args={[.64,.18,.007]}/><meshStandardMaterial color="#a5ada5" metalness={.72} roughness={.42}/></mesh>
     <Label lines={[label(lang,data.title,data.titleEn),label(lang,data.tag,data.tagEn)]} position={[0,0,.008]} size={[.615,.155]} bg="#ded9c9" fg="#4e564c" fontSize={83}/>
     {[-1,1].map(side=><mesh key={side} position={[side*.317,0,.011]}><boxGeometry args={[.006,.18,.010]}/><meshStandardMaterial color="#acb3aa" metalness={.75} roughness={.4}/></mesh>)}
    </group>
    <DoorScrews/>
    {data.id==='voice'&&<Suspense fallback={null}><VoiceOuterDoor/></Suspense>}
    {data.id==='future1'&&<Suspense fallback={null}><AROuterDoor/></Suspense>}
    <Decorations anchor={`door:${data.id}`}/>{data.id==='apps'&&<Suspense fallback={null}><InternshipOuterDoor/></Suspense>}{data.id==='ai'&&<Suspense fallback={null}><PaperverseOuterDoor/></Suspense>}
    {data.id==='ai'&&preparation.mounted&&<CabinetBoundary id={data.id} runtime={runtime}><group userData={{cabinetBundleId:data.id,deferredWarmup:true}} ref={backside} visible={active} position={[W/2,0,-.036]} rotation={[0,Math.PI,0]}><Suspense fallback={null}><PaperverseInnerDoor lang={lang} onAction={props.onAction} interactive={active&&!editor.enabled&&!props.pauseAmbient}/></Suspense></group></CabinetBoundary>}
    {data.id==='archive'&&preparation.mounted&&<CabinetBoundary id={data.id} runtime={runtime}><group userData={{cabinetBundleId:data.id,deferredWarmup:true}} ref={backside} visible={active} position={[W/2,0,-.036]} rotation={[0,Math.PI,0]}><Suspense fallback={null}><ArchiveInnerDoor lang={lang} interactive={active&&!editor.enabled&&!props.pauseAmbient} onAction={props.onAction}/></Suspense></group></CabinetBoundary>}
    {data.id==='space'&&preparation.mounted&&<CabinetBoundary id={data.id} runtime={runtime}><group userData={{cabinetBundleId:data.id,deferredWarmup:true}} ref={backside} visible={active} position={[W/2,0,-.036]} rotation={[0,Math.PI,0]}><Suspense fallback={null}><ArchitectureInnerDoor lang={lang} interactive={active&&!editor.enabled&&!props.pauseAmbient} onAction={props.onAction}/></Suspense></group></CabinetBoundary>}
    {isFilledCabinet(data.id)&&preparation.mounted&&<CabinetBoundary id={data.id} runtime={runtime}><group userData={{cabinetBundleId:data.id,deferredWarmup:true}} ref={backside} visible={active} position={[W/2,0,-.036]} rotation={[0,Math.PI,0]}><ExhibitInnerDoor id={data.id} lang={lang} active={active&&!editor.enabled&&!props.pauseAmbient} onAction={props.onAction}/></group></CabinetBoundary>}
    {data.id===TOOL_RACK_DOOR&&<DoorTools onPick={()=>props.onAction('tool-picked')}/>}
    <VisitorSurface doorId={data.id}/>
    {data.id==='pixel'&&preparation.mounted&&<CabinetBoundary id={data.id} runtime={runtime}><group userData={{cabinetBundleId:data.id,deferredWarmup:true}} ref={backside} visible={active} position={[W/2,0,-.036]} rotation={[0,Math.PI,0]}><Suspense fallback={null}><PixelDoorBoard held={props.heldPixel} beads={props.beads} onMove={props.onBeadMove} onAction={props.onAction} lang={lang} active={active&&!editor.enabled&&!props.pauseAmbient}/></Suspense></group></CabinetBoundary>}

   </group>
  </group>
  <CabinetHinges color={frameColor}/>
 </group>;
}
// A lamp switch must not reconcile twelve cabinets and their material trees.
const MemoLocker=memo(Locker,(a,b)=>a.data===b.data&&a.index===b.index&&(Object.keys(a.props) as (keyof SceneProps)[]).every(k=>k==='lightsOn'||k==='onToggleLights'||a.props[k]===b.props[k]));

function RoofDrawing(){const map=useTexture(PERSONAL.architecture[0].thumbUrl),gl=useThree(s=>s.gl);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=Math.min(16,gl.capabilities.getMaxAnisotropy());map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;return <mesh name="roof-drawing-print" position={[0,0,.003]}><planeGeometry args={[2.12,1.3203]}/><meshBasicMaterial map={map} toneMapped={false}/></mesh>;}
function TopThings({onAction}:{onAction:SceneProps['onAction']}){
 const e=useEditor();const open=(event:ThreeEvent<MouseEvent>,name:string)=>{event.stopPropagation();if(!e.enabled)onAction(name);};
 return <><Placed id="roof-model"><group name="roof-villa-savoye" position={[0,-.36,0]} onClick={ev=>open(ev,'architecture')}><VillaSavoyeModel/></group></Placed>
 <Placed id="roof-bank"><group name="roof-bank-of-china" position={[0,-1.025,0]} onClick={ev=>open(ev,'architecture')}><BankOfChinaModel/></group></Placed>
 <Placed id="roof-plans"><group name="roof-architectural-drawings" onClick={ev=>open(ev,'plans')}>
  <group position={[-.30,-.126,0]} rotation={[-Math.PI/2,0,0]}><mesh receiveShadow><boxGeometry args={[2.12,1.3203,.004]}/><meshStandardMaterial color="#fffef9" roughness={.96}/></mesh><RoofDrawing/></group>
  {[0,1,2].map(i=><group key={i} position={[.91+i*.20,-.044,0]} rotation={[Math.PI/2,0,0]}><mesh castShadow><cylinderGeometry args={[.080,.080,1.28,28,1,true]}/><meshStandardMaterial color="#ede9df" roughness={.98} side={THREE.DoubleSide}/></mesh><mesh position={[0,.641,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.075,.005,6,28]}/><meshStandardMaterial color="#b5b1a7" roughness={.94}/></mesh></group>)}
 </group></Placed>
 <Placed id="roof-books"><group><mesh position={[0,-.025,0]} castShadow><boxGeometry args={[.95,.05,.65]}/><meshStandardMaterial color="#62715b" roughness={.9}/></mesh><mesh position={[.04,.02,0]} castShadow><boxGeometry args={[.88,.04,.59]}/><meshStandardMaterial color="#c5b99c" roughness={.95}/></mesh></group></Placed></>;
}
function Gallery({lang,onAbout}:{lang:Lang;onAbout:()=>void}){const e=useEditor(),photo=useTexture(displayImage(PROFILE_PHOTO)),texture=useMemo(()=>makeAboutPoster(lang,photo.image as CanvasImageSource),[lang,photo]);useEffect(()=>()=>texture.dispose(),[texture]);return <>{e.layout.items.filter(p=>p.anchor==='wall'&&!['frame-paperverse','frame-research'].includes(p.id)).map(p=><Placed id={p.id} key={p.id}><group name={p.kind==='poster'?'about-poster':`gallery-frame:${p.id}`} userData={p.kind==='poster'?{wheelDestination:'about'}:undefined} onClick={event=>{event.stopPropagation();if(!e.enabled&&p.kind==='poster')onAbout();}}><RoundedBox args={[p.size[0]+.10,p.size[1]+.10,.06]} radius={.008} castShadow receiveShadow><meshStandardMaterial color={p.kind==='poster'?'#867f6d':'#8a715a'} roughness={.78}/></RoundedBox><mesh position={[0,0,.037]} receiveShadow><planeGeometry args={[p.size[0],p.size[1]]}/><meshStandardMaterial color="#fdfdfb" roughness={.92}/></mesh>{p.kind==='poster'?<mesh position={[0,0,.041]} receiveShadow><planeGeometry args={[p.size[0]-.15,p.size[1]-.15]}/><meshStandardMaterial map={texture} roughness={.95}/></mesh>:<Art url={p.url!} position={[0,0,.042]} size={[p.size[0]-.14,p.size[1]-.14]}/>}</group></Placed>)}</>;}
function DecorativeLockers(){return <group position={[STEP*6,0,0]}>{[0,1].flatMap(row=>[0,1,2,3].map(col=><group key={`${row}-${col}`} position={[(col-2.5)*STEP,row===0?ROW/2:-ROW/2,0]}><mesh position={[0,0,-.80]} castShadow receiveShadow><boxGeometry args={[W,H,1.76]}/><meshStandardMaterial color={['#b6b6ae','#8a9094','#bb793d','#c5bcae'][col]} roughness={.57} metalness={.08}/></mesh>{[.70,.56,.42].map(y=><RoundedBox key={y} position={[0,y,.105]} args={[1,.082,.055]} radius={.015} castShadow receiveShadow><meshStandardMaterial color={['#b6b6ae','#8a9094','#bb793d','#c5bcae'][col]} roughness={.49} metalness={.1}/></RoundedBox>)}<Label lines={['—']} position={[0,1.28,.091]} size={[.25,.20]} bg="#bdc2bc"/><mesh position={[-.60,-.85,.12]} castShadow><boxGeometry args={[.07,.62,.06]}/><meshStandardMaterial color="#7d837e" roughness={.6}/></mesh></group>))}</group>;}
let doorPanel:THREE.BufferGeometry|undefined;
function sharedDoorPanel(){return doorPanel??=makeDoorPanel(W-.027,H-.025,SHELL.panelThickness);}
function ignoreAction(){}
export default function LockerScene(props:SceneProps){

 const runtime=useMemo<SceneRuntime>(()=>({cabinets:createCabinetPreparation(),motionUntil:0,shadowDirty:true,warmupDone:false,renderAllowed:false,presentedFrames:0,doors:new Map(),doorsMoving:false}),[]),editor=useEditor(),visitor=useVisitor();
 const initialCamera=useMemo(()=>({position:cameraPose(null,window.innerWidth/window.innerHeight,window.innerWidth<700,-1).position,fov:SCENE_FOV,near:.1,far:80}),[]);
 useLayoutEffect(()=>{runtime.cabinets.requested=props.selected;runtime.cabinets.intent=props.focused??props.hovered;runtime.cabinets.allowed=props.mobileActive!==false&&!props.pauseAmbient;},[props.selected,props.focused,props.hovered,props.mobileActive,props.pauseAmbient,runtime]);
 const selectedPosition=props.selected?getLockerPosition(lockers.findIndex(l=>l.id===props.selected)):null;
 const visitorShadowKey=JSON.stringify(Object.entries(visitor.art.doors).map(([id,d])=>[id,d?.magnets]));
 useLayoutEffect(()=>{runtime.shadowDirty=true;},[editor.layout,props.selected,props.heldArchiveBook,props.lang,props.beads,props.view,visitorShadowKey,visitor.active,visitor.held,visitor.color,visitor.dragging,runtime]);
 return <Canvas frameloop={props.mobileActive===false?"never":"demand"} shadows dpr={[props.mobileMode?Math.min(1,MOBILE_QUALITY[props.mobileQuality??"balanced"].dpr):1,props.mobileMode?MOBILE_QUALITY[props.mobileQuality??"balanced"].dpr:1.7]} camera={initialCamera} gl={{antialias:true,alpha:false,powerPreference:'high-performance'}} onCreated={({gl})=>{installStudioShadowFilter();gl.toneMapping=THREE.NeutralToneMapping;gl.toneMappingExposure=LIGHT.exposure;gl.outputColorSpace=THREE.SRGBColorSpace;gl.shadowMap.type=THREE.PCFShadowMap;}} fallback={<div className="webgl-fallback"><a href="reading/">进入 LO-FI 阅读版 / Read without 3D ↗</a></div>}>
  <SceneRuntimeContext.Provider value={runtime}>
  <color attach="background" args={['#bec3c1']}/>
  <ambientLight intensity={LIGHT.ambient}/><hemisphereLight args={['#f1f5fc','#b8bec4',LIGHT.sky]}/>

  <RoomEnvironment/>
  {/* Broad neutral room bounce lifts the cabinet shadows while the window remains the key light. */}
  <rectAreaLight position={[-8.5,4,7]} width={15} height={6.5} name="Room bounce fill" intensity={LIGHT.roomBounce} color="#fafcff" onUpdate={light=>light.lookAt(-8,.8,-1.8)}/>
  <rectAreaLight name="Cabinet reflected sky" position={[1.2,3.3,6.3]} width={10.5} height={6.0} intensity={LIGHT.cabinetBounce} color="#fffdfa" onUpdate={light=>light.lookAt(0,.1,-.7)}/>
  <ArchitectureLampLight/>
  <WindowSunlight mobile={props.mobileMode} animate={!props.reducedMotion&&!props.pauseAmbient}/>
  <pointLight position={selectedPosition?[selectedPosition[0]-.1,selectedPosition[1]+.30,-.20]:[0,0,-.20]} intensity={selectedPosition?.16:0} color="#f0e8db" distance={4} decay={2}/>
  <DoorMotion selected={props.selected} preview={!editor.enabled&&!visitor.active&&props.view==='wall'} shake={props.lockedShake} reducedMotion={props.reducedMotion} onMovementChange={moving=>{if(visitor.active)visitor.setMessage(moving?label(props.lang,'等柜门合上，就可以装饰了。','Let the doors close, then make your mark.'):'');}}/>
  <CameraRig mobileMode={props.mobileMode} onInspectMap={()=>props.onAction('exhibit:future1:music')} onBack={props.onBack} decorateDoor={null} selected={props.focused} onFocusLocker={props.onFocusLocker} mobileColumn={props.mobileColumn} pan={props.pan} reducedMotion={props.reducedMotion} resetView={props.resetView} onZoomChange={props.onZoomChange} view={props.view} onViewChange={props.onViewChange} inspectionLocked={visitor.active||editor.enabled||props.pauseAmbient}/>
  {props.mobileMode&&!props.focused&&!props.pauseAmbient&&!visitor.active&&<MobileHotspots view={props.view} lang={props.lang} onView={props.onViewChange} onAction={props.onAction}/>}
  <RoomArchitecture onBack={(surface,point)=>{if(editor.enabled||props.pauseAmbient)return;if(visitor.active||props.focused||['table','window','easel','publications','about'].includes(props.view)){props.onBack();return;}if((props.view==='wall'||props.view==='cafe')&&point.x>-6.1){if(surface==='oak-floor'){props.onViewChange(props.view==='cafe'?'wall':'collection');return;}if(surface==='rear-wall-solid'&&point.y>3.35){props.onViewChange('roof');return;}}if(surface==='oak-floor'){if(['table','window','easel','publications','about'].includes(props.view))props.onBack();else if(props.view!=='cafe')props.onViewChange('cafe');return;}if(surface==='rear-wall-solid'&&point.x<-6.1){if(props.view==='artwall')props.onBack();else if(point.y>-.35)props.onViewChange('artwall');else if(props.view!=='cafe')props.onViewChange('cafe');return;}props.onBack();}} lightsOn={props.lightsOn} onToggleLights={props.onToggleLights}/>
  <Gallery lang={props.lang} onAbout={()=>props.onAction('about')}/>
  <group>{lockers.map((data,index)=><MemoLocker key={data.id} data={data} index={index} props={props}/>)}</group>
  <Lounge view={props.view} onCafe={()=>props.onViewChange('cafe')} onPhotos={()=>props.onViewChange('photos')} onArtWall={()=>props.onViewChange('artwall')} windowActive={props.view==='window'} onArt={i=>props.onAction(`wallart:${i}`)} onPhoto={i=>props.onAction(`photo:${i}`)} interactive={!editor.enabled&&!visitor.active&&!props.pauseAmbient} animate={!props.pauseAmbient&&!props.reducedMotion} lang={props.lang} reducedMotion={props.reducedMotion} onBack={()=>{if(!editor.enabled&&!props.pauseAmbient)props.onBack();}} easelActive={props.view==='easel'} onEasel={()=>{if(props.view!=='easel')props.onViewChange('easel');}} onLetter={()=>props.onAction('letter')} onTable={()=>{if(props.view!=='table')props.onViewChange('table');}} onWindow={()=>{if(props.view!=='window')props.onViewChange('window');}}/>
  <StudioPublications interactive={!editor.enabled&&!visitor.active&&!props.pauseAmbient} close={props.view==='publications'} onFocus={()=>props.onViewChange('publications')} onRead={id=>props.onAction(`book:${id}`)}/>
  <DecorativeLockers/>
  <TopThings onAction={props.onAction}/>
  <MagnetWarmup/>
  <MagnetDragLayer/>
  <ScenePreparation onReady={props.onReady} onCabinetPreparing={props.onCabinetPreparing}/>
  <DaylightFinish mobile={props.mobileMode} quality={props.mobileQuality}/>
  </SceneRuntimeContext.Provider>
 </Canvas>;
}
