import {useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as THREE from 'three';
import {SolidBox} from './SolidBox';
import {Tube} from './InternshipProps';
import{Violin,AcousticGuitar,HandDrum}from'./MapStrings';
import type {InstrumentId} from './sound-map-data';
const brass='#d7aa52',highlight='#f0ce7c';
function Brass({color=brass}:{color?:string}){return <meshPhysicalMaterial color={color} metalness={.52} roughness={.37} clearcoat={.12}/>;}
function Bell({position,rotation,scale=1}:{position:[number,number,number];rotation:[number,number,number];scale?:number}){return <group position={position} rotation={rotation} scale={scale}>
 <mesh castShadow><cylinderGeometry args={[.049,.015,.078,32,1,true]}/><Brass/></mesh>
 <mesh position={[0,.038,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.049,.0036,8,40]}/><Brass color={highlight}/></mesh>
 <mesh position={[0,.018,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.032,32]}/><meshStandardMaterial color="#6e5534" roughness={.8} side={THREE.DoubleSide}/></mesh>
 </group>;}
function Saxophone(){return <group rotation={[0,0,-.10]}>
 <Tube points={[[-.053,.14,0],[-.018,.128,0],[.003,.08,0],[-.009,-.065,0],[-.006,-.12,.008],[.032,-.14,.022],[.074,-.10,.040],[.070,-.05,.05]]} radius={.016} color={brass} metalness={.6}/>
 <Tube points={[[-.053,.14,0],[-.070,.153,.002],[-.089,.149,.002]]} radius={.009} color="#454147"/>
 <Bell position={[.073,-.046,.065]} rotation={[1.0,0,-.15]} scale={1.08}/>
 {[.073,.031,-.011,-.053].map((y,i)=><group key={i} position={[.005,y,.024]}><mesh rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[.011,.010,.006,16]}/><Brass color={highlight}/></mesh><mesh position={[.016,0,-.005]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.0025,.0025,.035,8]}/><Brass/></mesh></group>)}
 <Tube radius={.0026} color={highlight} metalness={.55} points={[[.028,.079,.014],[.033,-.07,.014],[.018,-.10,.02]]}/>
 </group>;}
function Flute(){return <group rotation={[0,0,-.18]}>
 <mesh rotation={[0,0,Math.PI/2]} castShadow><cylinderGeometry args={[.014,.014,.29,28]}/><meshStandardMaterial color="#d6b877" roughness={.68}/></mesh>
 {[-.128,-.105,.108,.13].map(x=><mesh key={x} position={[x,0,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.0148,.0148,.009,20]}/><meshStandardMaterial color="#745c3d" roughness={.8}/></mesh>)}
 {[-.063,-.034,-.005,.024,.053,.082].map(x=><mesh key={x} position={[x,0,.0142]}><circleGeometry args={[.0047,16]}/><meshStandardMaterial color="#3c423a" roughness={.9}/></mesh>)}
 <mesh position={[-.10,0,.0145]}><circleGeometry args={[.006,16]}/><meshStandardMaterial color="#34493d" roughness={.9}/></mesh>
 <Tube points={[[-.112,-.01,0],[-.12,-.049,.004],[-.104,-.073,.01]]} radius={.002} color="#9c5e60"/>
 <mesh position={[-.104,-.079,.01]}><coneGeometry args={[.010,.026,10]}/><meshStandardMaterial color="#b06e72" roughness={.9}/></mesh>
 </group>;}
function Accordion({pulse}:{pulse:()=>number}){const bellows=useRef<THREE.Group>(null);useFrame(()=>{if(bellows.current)bellows.current.scale.x=1+pulse()*.065;});return <group rotation={[0,0,.055]}>
 <group ref={bellows}>{Array.from({length:13},(_,i)=><mesh key={i} position={[-.073+i*.0122,0,0]} castShadow><boxGeometry args={[.010,.166,.088]}/><meshStandardMaterial color={i%2?'#b9766d':'#e0c5ac'} roughness={.85}/></mesh>)}</group>
 {[-1,1].map(side=><SolidBox key={side} position={[side*.105,0,.004]} args={[.064,.195,.105]} radius={.010} castShadow receiveShadow><meshPhysicalMaterial color="#ad6662" roughness={.48} clearcoat={.18}/></SolidBox>)}
 {Array.from({length:10},(_,i)=><group key={i}><mesh position={[-.113,-.079+i*.0175,.060]}><boxGeometry args={[.041,.015,.010]}/><meshStandardMaterial color="#f8f0df" roughness={.5}/></mesh>{![2,6,9].includes(i)&&<mesh position={[-.104,-.071+i*.0175,.067]}><boxGeometry args={[.023,.006,.007]}/><meshStandardMaterial color="#49404c" roughness={.48}/></mesh>}</group>)}
 {Array.from({length:12},(_,i)=><mesh key={i} position={[.091+(i%3)*.012,-.054+Math.floor(i/3)*.035,.061]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.004,.004,.006,10]}/><meshStandardMaterial color="#f0e1c5" roughness={.55}/></mesh>)}
 <Tube radius={.006} color="#6a4c4e" points={[[-.10,.07,-.042],[-.085,.13,-.06],[.07,.13,-.06],[.10,.07,-.042]]}/>
 </group>;}
function Trumpet(){return <group rotation={[0,-.27,.12]}>
 <Tube radius={.0105} color={brass} metalness={.6} points={[[-.14,.028,0],[-.055,.028,0],[.025,.028,0],[.054,-.030,0],[.024,-.060,0],[-.068,-.060,0],[-.084,-.035,0],[-.064,-.010,0],[.091,-.010,0]]}/>
 <Bell position={[.112,-.010,.014]} rotation={[0,0,-Math.PI/2]} scale={.97}/>
 {[-.045,-.010,.025].map(x=><group key={x}><mesh position={[x,.014,.006]}><cylinderGeometry args={[.011,.011,.065,16]}/><Brass/></mesh><mesh position={[x,.054,.006]}><cylinderGeometry args={[.0035,.0035,.024,10]}/><Brass/></mesh><mesh position={[x,.068,.006]}><cylinderGeometry args={[.012,.012,.005,16]}/><Brass color={highlight}/></mesh></group>)}
 <mesh position={[-.15,.028,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.009,.006,.023,16]}/><meshStandardMaterial color="#c1bfb3" metalness={.8} roughness={.35}/></mesh>
 </group>;}
export function CartoonInstrument({id,pulse=()=>0}:{id:InstrumentId;pulse?:()=>number}){return id==='sax'?<Saxophone/>:id==='flute'?<Flute/>:id==='accordion'?<Accordion pulse={pulse}/>:id==='violin'?<Violin/>:id==='guitar'?<AcousticGuitar/>:id==='drum'?<HandDrum pulse={pulse}/>:<Trumpet/>;}
