import {useEffect,useMemo} from 'react';
import {useTexture} from '@react-three/drei';
import * as THREE from 'three';
import {SolidBox} from './SolidBox';

// XY corner radius is independent of the extrusion thickness. RoundedBox
// cannot express a thin phone with the broad corners of an iPhone enclosure.
function panel(w:number,h:number,r:number,depth=0){
 const x=-w/2,y=-h/2,s=new THREE.Shape();
 s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);
 s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
 s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);
 s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
 const g=depth?new THREE.ExtrudeGeometry(s,{depth,steps:1,curveSegments:16,bevelEnabled:true,bevelSize:.0015,bevelThickness:.0015,bevelSegments:3}):new THREE.ShapeGeometry(s,24);
 if(depth)g.translate(0,0,-depth/2);
 const p=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setXY(i,(p.getX(i)+w/2)/w,(p.getY(i)+h/2)/h);
 return g;
}
export function NativeDesignPhone({url,position,scale=1,onClick,name,visible=true,crop:displayCrop}:{url:string;position:[number,number,number];scale?:number;onClick:()=>void;name:string;visible?:boolean;crop?:[number,number,number,number]}){
 const source=useTexture(url),crop=displayCrop??[41,41,214,436],height=.43*crop[3]/crop[2];
 const asset=useMemo(()=>{
  const map=source.clone(),im=source.image as{width:number;height:number};
  map.repeat.set(crop[2]/im.width,crop[3]/im.height);map.offset.set(crop[0]/im.width,1-(crop[1]+crop[3])/im.height);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  return{map,body:panel(.439,height+.010,.060,.029),bezel:panel(.433,height+.004,.057),display:panel(.425,height-.004,.054)};
 },[source,height,crop.join(':')]);
 useEffect(()=>()=>{asset.map.dispose();asset.body.dispose();asset.bezel.dispose();asset.display.dispose();},[asset]);
 return <group name={name} visible={visible} position={position} scale={scale} rotation={[-.08,0,0]} userData={{cornerRadius:.060,displayCornerRadius:.054}} onClick={e=>{e.stopPropagation();onClick();}}>
  <mesh geometry={asset.body} castShadow receiveShadow><meshPhysicalMaterial color="#7b858e" metalness={.8} roughness={.28}/></mesh>
  <mesh geometry={asset.bezel} position={[0,0,.0165]}><meshStandardMaterial color="#090d12" roughness={.26}/></mesh>
  <mesh name={`${name}-display`} geometry={asset.display} position={[0,0,.018]}><meshBasicMaterial map={asset.map} toneMapped={false}/></mesh>
  <SolidBox position={[-.221,.12,0]} args={[.006,.060,.017]} radius={.002} castShadow><meshStandardMaterial color="#a3adb5" metalness={.8} roughness={.26}/></SolidBox>
  <SolidBox position={[.221,.12,0]} args={[.006,.078,.017]} radius={.002} castShadow><meshStandardMaterial color="#a3adb5" metalness={.8} roughness={.26}/></SolidBox>
  <SolidBox args={[.28,.025,.25]} radius={.008} position={[0,-height/2-.19,-.06]} castShadow receiveShadow><meshStandardMaterial color="#a1a8a4" metalness={.75} roughness={.34}/></SolidBox>
  <mesh position={[0,-height/2-.09,-.095]} rotation={[-.2,0,0]} castShadow><boxGeometry args={[.10,.20,.018]}/><meshStandardMaterial color="#9da6a5" metalness={.72} roughness={.34}/></mesh>
 </group>;
}
