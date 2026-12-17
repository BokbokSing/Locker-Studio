import{useEffect,useMemo}from'react';
import{useTexture}from'@react-three/drei';
import * as THREE from'three';
import{SolidBox}from'./SolidBox';
export function CabinetPrint({url,width=1,height,position=[0,0,0],rotation=0,onClick,name,crop}:{url:string;width?:number;height?:number;position?:[number,number,number];rotation?:number;onClick?:()=>void;name?:string;crop?:[number,number,number,number]}){
 const source=useTexture(url),map=useMemo(()=>{if(!crop)return source;const t=source.clone(),im=source.image as {width:number;height:number};t.repeat.set(crop[2]/im.width,crop[3]/im.height);t.offset.set(crop[0]/im.width,1-(crop[1]+crop[3])/im.height);return t;},[source,crop?.join(':')]);
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;const im=source.image as{width:number;height:number},aspect=crop?crop[2]/crop[3]:im.width/im.height,h=height??width/aspect,fitW=Math.min(width,h*aspect),fitH=fitW/aspect;
 useEffect(()=>()=>{if(crop)map.dispose();},[map]);
 return <mesh name={name} position={position} rotation={[0,0,rotation]} onClick={onClick?e=>{e.stopPropagation();onClick();}:undefined} receiveShadow><planeGeometry args={[fitW,fitH]}/><meshStandardMaterial map={map} roughness={.9} transparent alphaTest={.05}/></mesh>;
}
export function ExhibitBook({id,cover,width=.42,ratio=.7071,position=[0,0,0],onRead,color='#d6d4c7'}:{id:string;cover:string;width?:number;ratio?:number;position?:[number,number,number];onRead:()=>void;color?:string}){
 const h=width/ratio,depth=.045;
 return <group name={`exhibit-book:${id}`} position={[position[0],position[1]+h/2,position[2]]} rotation={[-.08,0,0]} onClick={e=>{e.stopPropagation();onRead();}}>
  <SolidBox args={[width,h,depth]} radius={.004} castShadow receiveShadow><meshStandardMaterial color={color} roughness={.7}/></SolidBox>
  <CabinetPrint url={cover} width={width-.012} height={h-.012} position={[0,0,depth/2+.001]}/>
  <mesh position={[width/2-.004,0,0]}><boxGeometry args={[.008,h-.022,.03]}/><meshStandardMaterial color="#f6f4eb" roughness={.98}/></mesh>
 </group>;
}
export function TapedDoorPrint({url,width,height,position,tilt=0,quarterTurn=false,name,onClick}:{url:string;width:number;height:number;position:[number,number,number];tilt?:number;quarterTurn?:boolean;name:string;onClick:()=>void}){
 const source=useTexture(url),im=source.image as{width:number;height:number},aspect=quarterTurn?im.height/im.width:im.width/im.height;
 const w=Math.min(width,height*aspect),h=w/aspect;
 return <group position={position} rotation={[0,0,tilt]}>
  <CabinetPrint name={name} url={url} width={quarterTurn?h:w} height={quarterTurn?w:h} rotation={quarterTurn?-Math.PI/2:0} onClick={onClick}/>
  <mesh name={`${name}:tape`} position={[0,h/2,.004]} rotation={[0,0,-.06]}><boxGeometry args={[.25,.068,.002]}/><meshStandardMaterial color="#ded3ab" roughness={.97} transparent opacity={.78}/></mesh>
 </group>;
}
