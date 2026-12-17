import {useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as THREE from 'three';
import {SolidBox} from './SolidBox';
import {Tube} from './InternshipProps';

function WoodenBody({violin=false}:{violin?:boolean}){
 const geometry=useMemo(()=>{
  const s=new THREE.Shape();
  s.moveTo(0,-.105);s.bezierCurveTo(-.090,-.105,-.086,-.035,-.052,-.012);
  s.bezierCurveTo(-.025,.009,-.073,.029,-.057,.064);
  s.bezierCurveTo(-.043,.099,.043,.099,.057,.064);
  s.bezierCurveTo(.073,.029,.025,.009,.052,-.012);
  s.bezierCurveTo(.086,-.035,.090,-.105,0,-.105);s.closePath();
  return new THREE.ExtrudeGeometry(s,{depth:violin?.027:.035,bevelEnabled:true,bevelSize:.004,bevelThickness:.003,bevelSegments:2,steps:1});
 },[violin]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 return <mesh geometry={geometry} castShadow receiveShadow><meshPhysicalMaterial color={violin?'#c9834f':'#e0b26b'} roughness={.48} clearcoat={.25} clearcoatRoughness={.45}/></mesh>;
}
function String({x,y1,y2,z}:{x:number;y1:number;y2:number;z:number}){return <Tube points={[[x,y1,z],[x,y2,z]]} radius={.0009} color="#eee5ce" metalness={.25}/>;}
export function Violin(){return <group name="cartoon-violin" rotation={[0,0,-.15]} scale={.94}>
 <WoodenBody violin/>
 <SolidBox position={[0,.108,.028]} args={[.019,.171,.012]} radius={.003}><meshStandardMaterial color="#53413b" roughness={.65}/></SolidBox>
 <mesh position={[0,.201,.027]} castShadow><sphereGeometry args={[.015,14,10]}/><meshStandardMaterial color="#9e613c" roughness={.6}/></mesh>
 <SolidBox position={[0,-.074,.034]} args={[.025,.041,.010]} radius={.004}><meshStandardMaterial color="#473c37" roughness={.6}/></SolidBox>
 {[-1,1].map(side=><group key={side}><Tube points={[[side*.035,.022,.033],[side*.028,.004,.034],[side*.035,-.018,.034]]} radius={.0023} color="#744b37"/>{[.166,.184].map(y=><mesh key={y} position={[side*.017,y,.028]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.005,.005,.019,8]}/><meshStandardMaterial color="#53413b"/></mesh>)}</group>)}
 <mesh position={[0,-.007,.037]}><boxGeometry args={[.036,.006,.013]}/><meshStandardMaterial color="#f2d6a4" roughness={.8}/></mesh>
 {[-1.5,-.5,.5,1.5].map(i=><String key={i} x={i*.004} y1={-.078} y2={.19} z={.046}/>)}
 <group rotation={[0,0,-.35]} position={[.097,.027,.054]}><Tube points={[[0,-.16,0],[.004,.16,.005]]} radius={.003} color="#936440"/><Tube points={[[.010,-.15,.001],[.014,.15,.006]]} radius={.0014} color="#f5e9cc"/></group>
 </group>;}
export function AcousticGuitar(){return <group name="cartoon-acoustic-guitar" rotation={[0,0,.17]} scale={.94}>
 <WoodenBody/>
 <mesh position={[0,.014,.040]}><circleGeometry args={[.022,28]}/><meshStandardMaterial color="#594337" roughness={.85}/></mesh>
 <mesh position={[0,.014,.041]}><ringGeometry args={[.023,.027,30]}/><meshStandardMaterial color="#f2d8a1" roughness={.6}/></mesh>
 <SolidBox position={[0,.126,.026]} args={[.023,.15,.018]} radius={.002}><meshStandardMaterial color="#79563c" roughness={.65}/></SolidBox>
 <SolidBox position={[0,.216,.027]} args={[.033,.053,.016]} radius={.006} rotation={[0,0,-.06]} castShadow><meshStandardMaterial color="#bc8c50" roughness={.58}/></SolidBox>
 <mesh position={[0,-.064,.044]}><boxGeometry args={[.045,.012,.008]}/><meshStandardMaterial color="#795039" roughness={.7}/></mesh>
 {Array.from({length:7},(_,i)=><mesh key={i} position={[0,.075+i*.016,.038]}><boxGeometry args={[.023,.001,.002]}/><meshStandardMaterial color="#c8bdab" metalness={.3} roughness={.5}/></mesh>)}
 {Array.from({length:6},(_,i)=><String key={i} x={(i-2.5)*.0032} y1={-.067} y2={.232} z={.048}/>)}
 {[-1,1].flatMap(side=>[.204,.217,.23].map(y=><mesh key={`${side}:${y}`} position={[side*.022,y,.027]} castShadow><sphereGeometry args={[.005,10,8]}/><meshStandardMaterial color="#d4cdc0" metalness={.5} roughness={.4}/></mesh>))}
 </group>;}
export function HandDrum({pulse}:{pulse:()=>number}){
 const skin=useRef<THREE.Mesh>(null);useFrame(()=>{if(skin.current)skin.current.position.z=.050+pulse()*.003;});
 return <group name="cartoon-hand-drum" rotation={[.20,-.13,-.12]}>
  <mesh rotation={[Math.PI/2,0,0]} castShadow receiveShadow><cylinderGeometry args={[.082,.073,.066,28]}/><meshPhysicalMaterial color="#c68d5c" roughness={.56} clearcoat={.17}/></mesh>
  <mesh ref={skin} position={[0,0,.05]} castShadow><circleGeometry args={[.078,36]}/><meshStandardMaterial color="#f3dfb7" roughness={.87} side={THREE.DoubleSide}/></mesh>
  <mesh position={[0,0,.040]}><torusGeometry args={[.081,.006,8,36]}/><meshPhysicalMaterial color="#c76c69" roughness={.45} clearcoat={.18}/></mesh>
  <mesh position={[0,0,-.032]}><torusGeometry args={[.073,.004,7,32]}/><meshStandardMaterial color="#8d6448" roughness={.65}/></mesh>
  {Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return <mesh key={i} position={[Math.cos(a)*.079,Math.sin(a)*.079,.009]} rotation={[0,0,a]}><boxGeometry args={[.010,.012,.046]}/><meshStandardMaterial color="#d2c7b2" metalness={.3} roughness={.5}/></mesh>;})}
 </group>;
}
