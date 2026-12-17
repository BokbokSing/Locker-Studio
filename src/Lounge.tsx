import{useSillWood}from'./StudioSurfaces';import{roomSurface}from'./Daylight';
import{PersonalGallery,WallArt}from'./PersonalGallery';
import{StudioMailbox}from'./StudioMailbox';
import{STUDIO_LIGHTING as LIGHT,STUDIO_MATERIALS as MAT}from'./studio-lighting';
import {Suspense,useMemo} from 'react';
import * as THREE from 'three';
import{NoguchiTable,TacTeaService}from'./StudioClassics';
import{StudioGlass}from'./StudioGlass';
import {SolidBox} from './SolidBox';
import {SpunChair} from './SpunChair';
import {CAFE,ROOM_FLOOR,ROOM_CEILING,WINDOW} from './scene-layout';
import {SillGarden} from './SillGarden';
import{useBackdropReturn}from'./BackdropReturn';
import {StudioEasel} from './StudioEasel';
import {WindowLandscape} from './WindowLandscape';
import type {Lang} from './data';
type Props={view:import('./scene-layout').SceneView;onCafe:()=>void;onPhotos:()=>void;onArtWall:()=>void;lang:Lang;reducedMotion:boolean;onBack:()=>void;onEasel:()=>void;easelActive:boolean;onLetter:()=>void;onTable:()=>void;onWindow:()=>void;onPhoto:(index:number)=>void;onArt:(index:number)=>void;windowActive:boolean;interactive:boolean;animate:boolean};
function Window({detail,animate,interactive,onWindow,onBack,onPhoto}:{detail:boolean;animate:boolean;interactive:boolean;onWindow:()=>void;onBack:()=>void;onPhoto:(index:number)=>void}){
 const back=useBackdropReturn(onBack),wood=useSillWood(),plaster=useMemo(()=>{const t=roomSurface('plaster');t.repeat.set(.65,.65);return t;},[]);
 const wall=useMemo(()=>{
  const shape=new THREE.Shape();shape.moveTo(-32,ROOM_FLOOR-WINDOW.centerY-.2);shape.lineTo(CAFE.windowZ+2.25,ROOM_FLOOR-WINDOW.centerY-.2);shape.lineTo(CAFE.windowZ+2.25,ROOM_CEILING-WINDOW.centerY+.25);shape.lineTo(-32,ROOM_CEILING-WINDOW.centerY+.25);shape.closePath();
  const hole=new THREE.Path(),w=WINDOW.roughWidth/2,h=WINDOW.roughHeight/2;hole.moveTo(-w,-h);hole.lineTo(-w,h);hole.lineTo(w,h);hole.lineTo(w,-h);hole.closePath();shape.holes.push(hole);
  const geo=new THREE.ExtrudeGeometry(shape,{depth:WINDOW.wallDepth,bevelEnabled:false,steps:1});geo.translate(0,0,WINDOW.innerFaceZ-WINDOW.wallDepth);geo.computeVertexNormals();return geo;
 },[]);
 const grid=useMemo(()=>{const shape=new THREE.Shape();shape.moveTo(-3.35,-4.11);shape.lineTo(3.35,-4.11);shape.lineTo(3.35,4.11);shape.lineTo(-3.35,4.11);shape.closePath();const xs=[[-3.32,-1.1575],[-1.0825,1.0825],[1.1575,3.32]],ys=[[-4.075,-1.4175],[-1.3425,1.3425],[1.4175,4.075]];for(const[a,b]of xs)for(const[c,d]of ys){const hole=new THREE.Path();hole.moveTo(a,c);hole.lineTo(a,d);hole.lineTo(b,d);hole.lineTo(b,c);hole.closePath();shape.holes.push(hole);}const geometry=new THREE.ExtrudeGeometry(shape,{depth:.12,bevelEnabled:false,steps:1});geometry.translate(0,0,-.06);return geometry;},[]);
 return <group name="corridor-window" onClick={interactive?e=>{e.stopPropagation();onWindow();}:undefined} position={[CAFE.windowX,WINDOW.centerY,CAFE.windowZ]} rotation={[0,Math.PI/2,0]}>
  <mesh name="window-surround-solid" geometry={wall} castShadow receiveShadow onClick={interactive?back:undefined}><meshStandardMaterial color={MAT.wall} roughness={MAT.wallRoughness} bumpMap={plaster} bumpScale={MAT.plasterBump}/></mesh>
  <Suspense fallback={<mesh position={[0,0,-1.15]}><planeGeometry args={[16,13]}/><meshBasicMaterial color="#d4ddc3"/></mesh>}><WindowLandscape animate={animate} detail={detail}/></Suspense>
  <PersonalGallery interactive={interactive} onOpen={onPhoto}/>
  <StudioGlass interactive={interactive} onWindow={onWindow}/>
  {[-3.4,3.4].map(x=><SolidBox name="window-outer-upright" castShadow receiveShadow key={x} position={[x,0,-.03]} args={[.16,WINDOW.height,.21]} radius={.01}><meshStandardMaterial color="#36564b" roughness={.52} metalness={0}/></SolidBox>)}
  {[-4.15,4.15].map(y=><SolidBox name="window-outer-rail" castShadow receiveShadow key={y} position={[0,y,-.03]} args={[WINDOW.width,.16,.21]} radius={.01}><meshStandardMaterial color="#36564b" roughness={.52} metalness={0}/></SolidBox>)}
  <mesh name="window-inner-grid" geometry={grid} castShadow position={[0,0,-.055]} receiveShadow><meshStandardMaterial color="#36564b" roughness={.52} metalness={0}/></mesh>
  <SolidBox name="window-sill" position={[0,WINDOW.sillY-WINDOW.centerY,.20]} castShadow receiveShadow args={[7.1,.14,1.42]} radius={.018}><primitive object={wood} attach="material"/></SolidBox>
  <Suspense fallback={null}><SillGarden interactive={interactive} onFocus={onWindow}/></Suspense>
 </group>;
}
export function Lounge({view,onCafe,onPhotos,onArtWall,lang,reducedMotion,onBack,onEasel,easelActive,onLetter,onTable,onWindow,onPhoto,onArt,windowActive,interactive,animate}:Props){
 const cursor=(active:boolean)=>{document.body.style.cursor=active?'pointer':'auto';};
 return <group name="coffee-corner">
  <rectAreaLight name="Window sky fill" position={[CAFE.windowX+.65,WINDOW.centerY,CAFE.windowZ]} width={5.8} height={6.5} intensity={LIGHT.windowSky} color="#f3f7ff" onUpdate={light=>light.lookAt(CAFE.table[0],-1.8,CAFE.table[2])}/>
  <group name="coffee-corner-assets">
  <Window detail={windowActive||view==='photos'} animate={animate} interactive={interactive} onWindow={onWindow} onBack={view==='photos'||view==='window'?onBack:onPhotos} onPhoto={view==='photos'?onPhoto:()=>onPhotos()}/>
  <WallArt onOpen={view==='artwall'?onArt:()=>onArtWall()} interactive={interactive}/>
  <SpunChair position={CAFE.purple} scale={CAFE.chairScale} name="Spun chair / purple" color="#55527e" yaw={2.2} reducedMotion={reducedMotion} interactive={interactive} onApproach={view!=='cafe'?onCafe:undefined}/>
  <SpunChair position={CAFE.orange} scale={CAFE.chairScale} name="Spun chair / orange" color="#cf7836" yaw={.8} reducedMotion={reducedMotion} interactive={interactive} onApproach={view!=='cafe'?onCafe:undefined}/>
  <group name="cafe-table" position={CAFE.table} onClick={interactive?e=>{e.stopPropagation();if(view==='cafe'||view==='table')onTable();else onCafe();}:undefined}>
   <NoguchiTable/><TacTeaService/>
   <group position={[.58,CAFE.tableTop+.001,-.44]} scale={.82} rotation={[0,.15,0]}><StudioMailbox interactive={interactive} reducedMotion={reducedMotion} onOpen={onLetter}/></group>
  </group>
  <StudioEasel lang={lang} active={easelActive} interactive={interactive} onFocus={onEasel} reducedMotion={reducedMotion}/>
 </group></group>;
}
