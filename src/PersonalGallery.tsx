import{Suspense}from'react';import{useTexture}from'@react-three/drei';import * as THREE from'three';import{SolidBox}from'./SolidBox';import{PERSONAL}from'./personal-data';import{WALL_ART}from'./wall-art-data';
// Three staggered columns. Each pair shares its left/right outside edges.
export const PHOTO_LAYOUT=[{left:-12.28,top:4.0,width:1.8},{left:-9.86,top:2.65,width:1.95},{left:-7.29,top:1.0,width:2.2},{left:-12.28,top:1.0,width:1.8},{left:-9.86,top:-.55,width:1.95},{left:-7.29,top:-1.25,width:2.2}];
export function FramedPrint({url,width,height,name,position,onOpen}:{url:string;width:number;height:number;name:string;position:[number,number,number];onOpen?:()=>void}){
 const map=useTexture(url);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 return <group name={name} position={position} onClick={onOpen?e=>{e.stopPropagation();onOpen();}:undefined} onPointerOver={onOpen?e=>{e.stopPropagation();document.body.style.cursor='pointer';}:undefined} onPointerOut={()=>{document.body.style.cursor='auto';}}>
 <SolidBox args={[width+.22,height+.22,.07]} radius={.008} castShadow receiveShadow><meshStandardMaterial color="#655543" roughness={.62}/></SolidBox>
 <mesh position={[0,0,.039]} receiveShadow><planeGeometry args={[width+.17,height+.17]}/><meshStandardMaterial color="#fafbf8" roughness={.95}/></mesh>
 <mesh name={name.replace('frame','print')} position={[0,0,.042]}><planeGeometry args={[width,height]}/><meshBasicMaterial map={map} toneMapped={false}/></mesh>
 </group>;
}
export function PersonalGallery({onOpen,interactive}:{onOpen:(index:number)=>void;interactive:boolean}){return <group name="personal-photography-wall">{PERSONAL.photography.map((p,i)=>{const l=PHOTO_LAYOUT[i],h=l.width*p.height/p.width;return <Suspense key={p.id} fallback={null}><FramedPrint url={p.thumbUrl} name={`photography-frame:${i}`} width={l.width} height={h} position={[l.left+l.width/2,l.top-h/2,.102]} onOpen={interactive?()=>onOpen(i):undefined}/></Suspense>;})}</group>;}
export function WallArt({onOpen,interactive}:{onOpen:(index:number)=>void;interactive:boolean}){
 const places:[number,number,number][]=[[-14.05,3.25,4.4],[-13.3,1.2,2.0],[-10.9,1.2,2.0]];
 return <group name="personal-drawings-wall">{WALL_ART.map((w,i)=>{const[x,y,width]=places[i];return <Suspense key={w.id} fallback={null}><FramedPrint url={i===2?'/assets/paper-architecture-20261116/sketch3-frame-thumb.webp':w.thumbUrl} name={`wall-art-frame:${i}`} width={width} height={i===2?2*1360/2000:width*w.height/w.width} position={[x,y,-1.745]} onOpen={interactive?()=>onOpen(i):undefined}/></Suspense>;})}</group>;
}
