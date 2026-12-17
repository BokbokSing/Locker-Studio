import {useProgressiveTexture} from './useProgressiveTexture';
import{useLayoutEffect,useMemo,useRef}from'react';import{useTexture}from'@react-three/drei';import{useFrame,useThree}from'@react-three/fiber';import * as THREE from'three';import{useSceneRuntime,markSceneMotion}from'./scene-runtime';
export function EaselArtwork({url,inspecting,onClick,reducedMotion}:{url:string;inspecting:boolean;onClick:()=>void;reducedMotion:boolean}){
 const map=useProgressiveTexture(url,inspecting),paper=useRef<THREE.Group>(null),runtime=useSceneRuntime(),{camera,invalidate}=useThree(),aspect=useThree(s=>s.size.width/s.size.height);
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;const image=map.image as{width:number;height:number},ratio=image.width/image.height;
 const width=Math.min(1.56,1.80*ratio),height=width/ratio;
 const heldZoom=useRef(1);
 useLayoutEffect(()=>{if(inspecting)heldZoom.current=(camera as THREE.PerspectiveCamera).zoom;},[inspecting,aspect,width,height,camera]);
 const scratch=useMemo(()=>({position:new THREE.Vector3(),direction:new THREE.Vector3(),scale:new THREE.Vector3(1,1,1),quaternion:new THREE.Quaternion(),parentQuaternion:new THREE.Quaternion()}),[]);
 useFrame((_,dt)=>{const g=paper.current;if(!g?.parent)return;const s=scratch;
  s.position.set(0,0,.036);s.quaternion.identity();s.scale.setScalar(1);
  if(inspecting){const c=camera as THREE.PerspectiveCamera,distance=3,availableHeight=2*distance*Math.tan(c.fov*Math.PI/360)/heldZoom.current,fit=Math.min(availableHeight*.76/height,availableHeight*aspect*.78/width);
   camera.getWorldDirection(s.direction);s.position.copy(camera.position).addScaledVector(s.direction,distance);g.parent.worldToLocal(s.position);g.parent.getWorldQuaternion(s.parentQuaternion);s.quaternion.copy(s.parentQuaternion).invert().multiply(camera.quaternion);s.scale.setScalar(fit);
  }
  const error=g.position.distanceTo(s.position)+g.quaternion.angleTo(s.quaternion)+g.scale.distanceTo(s.scale);
  if(error>.0003){const alpha=1-Math.exp(-(reducedMotion?35:10)*Math.min(dt,.1));g.position.lerp(s.position,alpha);g.quaternion.slerp(s.quaternion,alpha);g.scale.lerp(s.scale,alpha);markSceneMotion(runtime);invalidate();}else{g.position.copy(s.position);g.quaternion.copy(s.quaternion);g.scale.copy(s.scale);}
 });
 return <group ref={paper} name="easel-artwork" position={[0,0,.036]} onClick={e=>{e.stopPropagation();onClick();}} onPointerOver={e=>{e.stopPropagation();document.body.style.cursor='zoom-in';}} onPointerOut={()=>{document.body.style.cursor='auto';}}>
  <mesh name="easel-paper"><boxGeometry args={[width+.055,height+.055,.005]}/><meshStandardMaterial color="#fffefb" roughness={.95}/></mesh>
  <mesh name="easel-print" position={[0,0,.0045]}><planeGeometry args={[width,height]}/><meshBasicMaterial map={map} toneMapped={false} transparent alphaTest={.01} depthWrite={false}/></mesh>
 </group>;
}
