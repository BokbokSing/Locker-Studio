import{useEffect,useRef,useState}from'react';
import{useFrame,useThree}from'@react-three/fiber';
import{useTexture}from'@react-three/drei';
import * as THREE from'three';
import{VOICE_DECORATIONS,VOICE_ROUTES}from'./cabinet-content';
import{markSceneMotion,useSceneRuntime}from'./scene-runtime';

const roles=[
 {index:0,route:VOICE_ROUTES.monitor,position:[.43,-1.34,-.10],radius:.205,tint:'#efbed8'},
 {index:1,route:VOICE_ROUTES.training,position:[.43,-.33,-.10],radius:.218,tint:'#c4b7f2'},
 {index:2,route:VOICE_ROUTES.expression,position:[.43,-.85,-.10],radius:.193,tint:'#b7e4c1'},
] as const;
function VoiceBubble({role,animate,onOpen}:{role:typeof roles[number];animate:boolean;onOpen:(page:number)=>void}){
 const image=VOICE_DECORATIONS[role.index],texture=useTexture(image.url),group=useRef<THREE.Group>(null),[hover,setHover]=useState(false),{invalidate}=useThree(),runtime=useSceneRuntime(),time=useRef(0),[reduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 const mobile=useThree(s=>s.size.width<700),baseScale=mobile?.70:1;
 // On phones, keep the same vertical order above the cabinet's bottom menu.
 const origin:[number,number,number]=[role.position[0],mobile?[-.87,-.25,-.56][role.index]:role.position[1],role.position[2]];
 texture.colorSpace=THREE.SRGBColorSpace;
 const artH=role.radius*1.40,artW=Math.min(artH*image.aspect,role.radius*1.50),height=artW/image.aspect;
 useEffect(()=>()=>{if(hover)document.body.style.cursor='auto';},[hover]);
 useFrame((_,dt)=>{
  if(!group.current||!animate)return;
  time.current+=Math.min(dt,.06);const t=time.current,i=role.index;
  group.current.position.set(origin[0]+(reduced?0:Math.sin(t*.65+i*2.1)*.018*baseScale),origin[1]+(reduced?0:Math.sin(t*.82+i*2)*.030*baseScale),origin[2]+(reduced?0:Math.cos(t*.55+i)*.013*baseScale));
  group.current.rotation.z=reduced?0:Math.sin(t*.43+i)*.025;
  const target=(hover?1.065:1)*baseScale,s=THREE.MathUtils.damp(group.current.scale.x,target,11,dt);group.current.scale.setScalar(s);
  if(!reduced||Math.abs(s-target)>.001){markSceneMotion(runtime);invalidate();}
 });
 return <group ref={group} name={`voice-bubble:${role.index}`} position={origin} scale={baseScale} userData={{phonePage:role.route,character:image.titleEn}} onPointerOver={e=>{e.stopPropagation();setHover(true);document.body.style.cursor='pointer';invalidate();}} onPointerOut={()=>{setHover(false);document.body.style.cursor='auto';invalidate();}} onClick={e=>{e.stopPropagation();onOpen(role.route);}}>
  <mesh><sphereGeometry args={[role.radius,32,24]}/><meshPhysicalMaterial color={role.tint} transparent opacity={.19} roughness={.12} metalness={.12} clearcoat={1} clearcoatRoughness={.12} envMapIntensity={1.35} depthWrite={false}/></mesh>
  <mesh position={[0,0,role.radius*.72]}><planeGeometry args={[artW,height]}/><meshBasicMaterial map={texture} transparent alphaTest={.05} toneMapped={false}/></mesh>
  <mesh position={[0,0,.01]} rotation={[0,0,.65]}><torusGeometry args={[role.radius*.91,.0035,5,42,1.10]}/><meshBasicMaterial color="#fff9ff" transparent opacity={.75} depthWrite={false}/></mesh>
  <mesh position={[-role.radius*.45,role.radius*.56,role.radius*.65]}><sphereGeometry args={[.012,8,6]}/><meshBasicMaterial color="#ffffff" transparent opacity={.85}/></mesh>
 </group>;
}
export function VoiceBubbles({animate,onOpen}:{animate:boolean;onOpen:(page:number)=>void}){
 return <group name="voice-character-bubbles">{roles.map(role=><VoiceBubble key={role.index} role={role} animate={animate} onOpen={onOpen}/>)}</group>;
}
