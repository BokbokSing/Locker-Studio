import{useEffect,useMemo,useRef}from'react';
import{useFrame,useThree}from'@react-three/fiber';
import * as THREE from'three';
import{SolidBox}from'./SolidBox';
import{useArchitecture,sampleLamp}from'./ArchitectureState';
import{ARCHITECTURE_STUDIO as SETTINGS}from'./architecture-projects';
import{getLockerPosition,INTERIOR_Z}from'./scene-layout';
import{markSceneMotion,useSceneRuntime}from'./scene-runtime';

// Original 1227 proportions: stepped base, parallel lower links, spring balance
// and a spun bell shade. Authored geometry, no downloaded third-party model.
const black={color:'#1b1d20',roughness:.34,metalness:.24,clearcoat:.28,clearcoatRoughness:.36};
const chrome={color:'#afb5b6',roughness:.27,metalness:.88};
const down=new THREE.Vector3(0,-1,0);
function lampJoints(angles:readonly number[],elbow:THREE.Vector3,head:THREE.Vector3){elbow.set(.46*Math.sin(angles[0]),.12+.46*Math.cos(angles[0]),0);head.copy(elbow).add(new THREE.Vector3(.47*Math.sin(angles[1]),.47*Math.cos(angles[1]),0));}
function Spring({offset}:{offset:number}){
 const geometry=useMemo(()=>{const points=Array.from({length:97},(_,i)=>{const t=i/96,a=t*Math.PI*14;return new THREE.Vector3(Math.cos(a)*.010,t,Math.sin(a)*.010);});return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),96,.0018,4,false);},[]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 return <mesh name="1227-coil" position={[0,.16,offset]} scale={[1,.19,1]} geometry={geometry} castShadow><meshStandardMaterial {...chrome}/></mesh>;
}
export function ArchitectureLamp({interactive}:{interactive:boolean}){
 const studio=useArchitecture(),runtime=useSceneRuntime(),invalidate=useThree(s=>s.invalidate),lower=useRef<THREE.Group>(null),upper=useRef<THREE.Group>(null),shade=useRef<THREE.Group>(null);
 const work=useMemo(()=>({elbow:new THREE.Vector3(),head:new THREE.Vector3(),direction:new THREE.Vector3(),target:new THREE.Vector3(...SETTINGS.lampTarget).sub(new THREE.Vector3(...SETTINGS.lampBase))}),[]);
 const shadeGeometry=useMemo(()=>new THREE.LatheGeometry([new THREE.Vector2(.116,-.12),new THREE.Vector2(.112,-.10),new THREE.Vector2(.094,-.035),new THREE.Vector2(.067,.025),new THREE.Vector2(.052,.09),new THREE.Vector2(.035,.12)],32),[]);
 const cable=useMemo(()=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0,.07,-.02),new THREE.Vector3(-.05,.02,-.08),new THREE.Vector3(-.13,.007,-.11),new THREE.Vector3(-.12,.004,-.31),new THREE.Vector3(.01,.004,-.43)]),36,.004,5,false),[]);
 useEffect(()=>()=>{shadeGeometry.dispose();cable.dispose();},[shadeGeometry,cable]);
 useEffect(()=>{markSceneMotion(runtime,true);invalidate();},[studio.pose,studio.lampOn,invalidate,runtime]);
 useFrame(()=>{const now=performance.now(),angles=sampleLamp(studio.lampMotion.current,now);lampJoints(angles,work.elbow,work.head);if(lower.current)lower.current.rotation.z=-angles[0];if(upper.current){upper.current.position.copy(work.elbow);upper.current.rotation.z=-angles[1];}if(shade.current){shade.current.position.copy(work.head);work.direction.copy(work.target).sub(work.head).normalize();shade.current.quaternion.setFromUnitVectors(down,work.direction);}if(now<studio.lampMotion.current.at+SETTINGS.poseDuration)markSceneMotion(runtime,true);});
 const armClick=(e:{stopPropagation:()=>void})=>{e.stopPropagation();if(interactive)studio.cyclePose();};
 return <group name="architecture-lamp" position={SETTINGS.lampBase}>
  <SolidBox args={[.255,.026,.255]} position={[0,.013,0]} radius={.009} castShadow receiveShadow><meshPhysicalMaterial {...black}/></SolidBox>
  <SolidBox args={[.205,.028,.19]} position={[0,.040,-.004]} radius={.008} castShadow><meshPhysicalMaterial {...black}/></SolidBox>
  <mesh position={[0,.085,0]} castShadow><cylinderGeometry args={[.024,.030,.07,16]}/><meshPhysicalMaterial {...black}/></mesh>
  <group name="architecture-lamp-arm" onClick={armClick}>
   <group ref={lower} position={[0,.12,0]}>{[-.022,.022].map(z=><SolidBox key={z} args={[.018,.46,.010]} radius={.003} position={[0,.23,z]} castShadow><meshPhysicalMaterial {...black}/></SolidBox>)}{[-.016,0,.016].map(z=><Spring key={z} offset={z}/>)}</group>
   <group ref={upper}><SolidBox args={[.021,.47,.020]} position={[0,.235,0]} radius={.004} castShadow><meshPhysicalMaterial {...black}/></SolidBox>{[0,.47].map(y=><mesh key={y} position={[0,y,0]} rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[.026,.026,.065,16]}/><meshStandardMaterial {...chrome}/></mesh>)}</group>
   <mesh position={[0,.12,0]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.022,.022,.072,16]}/><meshStandardMaterial {...chrome}/></mesh>
  </group>
  <group ref={shade} name="architecture-lamp-shade" onClick={e=>{e.stopPropagation();if(interactive)studio.toggleLamp();}}>
   <mesh geometry={shadeGeometry} castShadow><meshPhysicalMaterial {...black} side={THREE.FrontSide}/></mesh>
   <mesh geometry={shadeGeometry} scale={[.97,.99,.97]}><meshStandardMaterial color="#f5f1df" roughness={.55} side={THREE.BackSide}/></mesh>
   <mesh position={[0,-.118,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.115,.003,5,32]}/><meshPhysicalMaterial {...black}/></mesh>
   <mesh position={[0,.137,0]}><cylinderGeometry args={[.015,.031,.035,12]}/><meshPhysicalMaterial {...black}/></mesh>
   <mesh position={[0,-.034,0]}><sphereGeometry args={[.029,12,8]}/><meshStandardMaterial color="#fff4ce" emissive="#ffdb9a" emissiveIntensity={studio.lampOn?.55:0} roughness={.35}/></mesh>
  </group>
  <mesh geometry={cable}><meshStandardMaterial color="#25272a" roughness={.7}/></mesh>
  <SolidBox name="architecture-lamp-switch" args={[.034,.014,.065]} position={[-.12,.009,-.27]} radius={.004} onClick={e=>{e.stopPropagation();if(interactive)studio.toggleLamp();}}><meshPhysicalMaterial {...black}/></SolidBox>
 </group>;
}

// Keep this light in the ROOT scene, at intensity zero when closed. Changing
// light count on first opening would recompile every lit material in the room.
export function ArchitectureLampLight(){
 const studio=useArchitecture(),runtime=useSceneRuntime(),invalidate=useThree(s=>s.invalidate),light=useRef<THREE.SpotLight>(null);
 const work=useMemo(()=>{const origin=new THREE.Vector3(...getLockerPosition(7)).add(new THREE.Vector3(0,0,INTERIOR_Z)),base=origin.clone().add(new THREE.Vector3(...SETTINGS.lampBase)),target=new THREE.Object3D();target.position.copy(origin).add(new THREE.Vector3(...SETTINGS.lampTarget));return{base,target,elbow:new THREE.Vector3(),head:new THREE.Vector3(),direction:new THREE.Vector3()};},[]);
 useEffect(()=>{invalidate();},[studio.open,studio.lampOn,studio.pose,invalidate]);
 useFrame(()=>{if(!light.current)return;const now=performance.now();lampJoints(sampleLamp(studio.lampMotion.current,now),work.elbow,work.head);work.head.add(work.base);work.direction.copy(work.target.position).sub(work.head).normalize();light.current.position.copy(work.head).addScaledVector(work.direction,.115);light.current.intensity=studio.open&&studio.lampOn?SETTINGS.lampPower:0;if(now<studio.lampMotion.current.at+SETTINGS.poseDuration)markSceneMotion(runtime,true);});
 return <><primitive object={work.target}/><spotLight ref={light} name="Architecture task light" target={work.target} intensity={0} color="#ffdcaa" distance={2.3} angle={.78} penumbra={.7} decay={2} castShadow={false}/></>;
}
