import{useMemo,useRef,useEffect}from'react';import{useFrame,useThree}from'@react-three/fiber';import{markSceneMotion,useSceneRuntime}from'./scene-runtime';import * as THREE from'three';import{SolidBox}from'./SolidBox';
export function StudioMailbox({onOpen,interactive,reducedMotion}:{onOpen:()=>void;interactive:boolean;reducedMotion:boolean}){
 const runtime=useSceneRuntime(),invalidate=useThree(s=>s.invalidate);
 const lid=useRef<THREE.Group>(null),opening=useRef(0),timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
 const shape=useMemo(()=>{const s=new THREE.Shape();s.moveTo(-.30,0);s.lineTo(.30,0);s.lineTo(.30,.28);s.absarc(0,.28,.30,0,Math.PI,false);s.lineTo(-.30,0);return s;},[]);
 const shell=useMemo(()=>{const s=shape.clone(),h=new THREE.Path();h.moveTo(-.278,.023);h.lineTo(-.278,.28);h.absarc(0,.28,.278,Math.PI,0,true);h.lineTo(.278,.023);h.closePath();s.holes.push(h);return s;},[shape]);
 const material=<meshPhysicalMaterial color="#244e45" metalness={0} roughness={.38} clearcoat={.3}/>;
 useFrame((_,dt)=>{if(lid.current){const next=opening.current>performance.now()?1.18:0;lid.current.rotation.x=THREE.MathUtils.damp(lid.current.rotation.x,next,10,Math.min(dt,.05));if(Math.abs(lid.current.rotation.x-next)>.005){markSceneMotion(runtime);invalidate();}}});
 const click=()=>{if(timer.current)return;opening.current=performance.now()+950;markSceneMotion(runtime);invalidate();timer.current=setTimeout(()=>{timer.current=null;onOpen();},reducedMotion?0:240);};
 return <group name="lounge-letterbox" onClick={interactive?e=>{e.stopPropagation();click();}:undefined} onPointerOver={interactive?()=>{document.body.style.cursor='pointer';}:undefined} onPointerOut={()=>{document.body.style.cursor='auto';}}>
  <mesh position={[0,0,-.30]} castShadow receiveShadow><extrudeGeometry args={[shell,{depth:.60,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.008,bevelThickness:.006}]}/>{material}</mesh>
  <mesh position={[0,0,-.306]}><shapeGeometry args={[shape,24]}/><meshStandardMaterial color="#244e45" roughness={.42} side={THREE.DoubleSide}/></mesh>
  <group name="mailbox-front-lid" ref={lid} position={[0,.014,.315]}><mesh><shapeGeometry args={[shape,24]}/>{material}</mesh><SolidBox position={[0,.42,.013]} args={[.15,.025,.035]} radius={.009}><meshStandardMaterial color="#b69a60" metalness={.8} roughness={.28}/></SolidBox><mesh position={[0,.24,.011]}><planeGeometry args={[.39,.025]}/><meshBasicMaterial color="#102920"/></mesh></group>
  <SolidBox position={[.315,.39,-.04]} args={[.014,.32,.025]} radius={.005}><meshStandardMaterial color="#b69a60" metalness={.75} roughness={.31}/></SolidBox><SolidBox position={[.315,.54,.035]} args={[.018,.10,.16]} radius={.005}><meshStandardMaterial color="#b69a60" metalness={.75} roughness={.31}/></SolidBox>
  <SolidBox position={[0,.015,0]} args={[.66,.04,.65]} radius={.012}>{material}</SolidBox>
 </group>;
}
