import{GalleryTrack}from'./GalleryTrack';
import{CeilingCove}from'./CeilingCove';
import{STUDIO_MATERIALS as MAT}from'./studio-lighting';
import {useMemo} from 'react';
import {useTexture} from '@react-three/drei';
import * as THREE from 'three';
import{useBackdropReturn}from'./BackdropReturn';
import {SolidBox} from './SolidBox';
import {CAFE,ROOM_CEILING,ROOM_FLOOR,SHELL} from './scene-layout';
import {roomSurface} from './Daylight';
const floorFiles=['/assets/floor/diff.webp','/assets/floor/rough.webp','/assets/floor/nor_gl.webp'];
useTexture.preload(floorFiles);
function OakFloor(){
 const textures=useTexture(floorFiles);
 const {material,geometry}=useMemo(()=>{
  const [map,roughnessMap,normalMap]=textures.map(t=>{const copy=t.clone();copy.wrapS=copy.wrapT=THREE.RepeatWrapping;copy.anisotropy=4;copy.needsUpdate=true;return copy;});
  map.colorSpace=THREE.SRGBColorSpace;roughnessMap.colorSpace=normalMap.colorSpace=THREE.NoColorSpace;
  const material=new THREE.MeshPhysicalMaterial({name:'Neutral smoked oak floor',map,roughnessMap,normalMap,normalScale:new THREE.Vector2(MAT.floorNormal,MAT.floorNormal),color:MAT.floorTint,metalness:0,roughness:MAT.floorRoughness,clearcoat:MAT.floorCoat,clearcoatRoughness:.54});
  material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat oakLuma=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));\ndiffuseColor.rgb=mix(vec3(oakLuma),diffuseColor.rgb,.78);').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor,.48,.82);');};
  material.customProgramCacheKey=()=> 'smoked-oak-v2';
  const geometry=new THREE.PlaneGeometry(35-(CAFE.windowX+.025),160),p=geometry.attributes.position,uv=geometry.attributes.uv;
  // Real-scale repeating planks, running along the corridor rather than a
  // stretched photograph covering the whole floor. One tile = 5 world units.
  for(let i=0;i<p.count;i++)uv.setXY(i,p.getY(i)/5,p.getX(i)/5);uv.needsUpdate=true;
  return{material,geometry};
 },[textures[0],textures[1],textures[2]]);
 return <mesh name="oak-floor" position={[(35+CAFE.windowX+.025)/2,ROOM_FLOOR,50]} rotation={[-Math.PI/2,0,0]} geometry={geometry} material={material} receiveShadow/>;
}
export function RoomArchitecture({lightsOn,onToggleLights,onBack}:{lightsOn:boolean;onToggleLights:()=>void;onBack:(surface:string,point:THREE.Vector3)=>void}){
 const back=useBackdropReturn(event=>onBack(event.object.name,event.point));
 const plaster=useMemo(()=>roomSurface('plaster'),[]),rearZ=SHELL.backZ-.22,left=CAFE.windowX-.18,right=30,height=ROOM_CEILING-ROOM_FLOOR;
 const trim=new THREE.Color('#535b60');
 return <group name="room-architecture" onClick={back}>
  {/* Volumetric rear/ceiling overlap the window wall: no open corner seams. */}
  <mesh name="rear-wall-solid" castShadow position={[(left+right)/2,ROOM_FLOOR+height/2,rearZ-.14]} receiveShadow><boxGeometry args={[right-left,height+.12,.28]}/><meshStandardMaterial color={MAT.wall} roughness={MAT.wallRoughness} bumpMap={plaster} bumpScale={MAT.plasterBump}/></mesh>
  <mesh name="room-ceiling" castShadow position={[(left+right)/2,ROOM_CEILING+.12,15]} receiveShadow><boxGeometry args={[right-left,.24,34.5]}/><meshStandardMaterial color={MAT.ceiling} roughness={.95} shadowSide={THREE.FrontSide}/></mesh>
  <OakFloor/>
  <SolidBox name="cabinet-ground-plinth" position={[SHELL.columnStep*2,ROOM_FLOOR+.018,-.826]} args={[SHELL.columnStep*10-.012,.036,1.70]} radius={.005} castShadow receiveShadow><meshStandardMaterial color="#363e41" roughness={.78} metalness={0}/></SolidBox>
  <SolidBox name="rear-skirting" args={[right-(CAFE.windowX+.14),.27,.09]} radius={.009} position={[(CAFE.windowX+.14+right)/2,ROOM_FLOOR+.135,rearZ+.045]} castShadow receiveShadow><meshStandardMaterial color={trim} roughness={.68}/></SolidBox>
  <SolidBox name="side-skirting" args={[.09,.27,34.5]} radius={.009} position={[CAFE.windowX+.095,ROOM_FLOOR+.135,15]} castShadow receiveShadow><meshStandardMaterial color={trim} roughness={.68}/></SolidBox>
  <GalleryTrack lightsOn={lightsOn}/><CeilingCove on={lightsOn}/>
  <group name="gallery-light-switch" position={[-15.2,-.65,rearZ+.04]} onClick={e=>{e.stopPropagation();onToggleLights();}} onPointerOver={()=>{document.body.style.cursor='pointer';}} onPointerOut={()=>{document.body.style.cursor='auto';}}>
   <SolidBox args={[.24,.35,.045]} radius={.025} castShadow receiveShadow><meshStandardMaterial color="#f8faf9" roughness={.45}/></SolidBox>
   <SolidBox name="gallery-switch-rocker" position={[0,0,.038]} rotation={[lightsOn?-.12:.12,0,0]} args={[.13,.22,.035]} radius={.012} castShadow><meshStandardMaterial color="#e9eeed" roughness={.36}/></SolidBox>
   <mesh position={[0,.115,.027]}><planeGeometry args={[.032,.009]}/><meshBasicMaterial color={lightsOn?'#7fac88':'#67716c'} toneMapped={false}/></mesh>
  </group>
 </group>;
}
