import{Suspense,useCallback,useEffect,useState}from'react';
import{Canvas}from'@react-three/fiber';
import{Environment,OrbitControls}from'@react-three/drei';
import{ArrowLeft,RotateCcw}from'lucide-react';
import * as THREE from'three';
import{ArchitectureTSquare}from'./ArchitectureProps';
import{ModelCloseBounds}from'./ModelCloseBounds';
import{label,type Lang}from'./data';
function Ready({onReady}:{onReady:()=>void}){useEffect(onReady,[onReady]);return null;}
export default function ArchitectureRulerInspector({lang,onReturn}:{lang:Lang;onReturn:()=>void}){const[reset,setReset]=useState(0),[isReady,setReady]=useState(false),onReady=useCallback(()=>setReady(true),[]);return <div className="architecture-ruler-inspector" data-media-save="restricted" data-ruler-ready={isReady}>
 <Canvas key={reset} frameloop="demand" dpr={[1,1.5]} camera={{position:[0,0,4.0],fov:36}} gl={{alpha:true,antialias:true}} onCreated={({gl})=>{gl.toneMapping=THREE.NeutralToneMapping;gl.toneMappingExposure=1.05;}}>
  <ambientLight intensity={.8}/><directionalLight position={[-2,4,5]} intensity={2.2}/><directionalLight position={[3,1,-2]} intensity={.6}/>
  <Suspense fallback={null}><Environment files="/assets/lighting/lebombo_512.hdr" environmentIntensity={.4}/><group name="architecture-held-ruler" rotation={[0,-.14,-.20]} position={[-.16,-.95,0]}><ArchitectureTSquare/></group><ModelCloseBounds name="architecture-held-ruler"/><Ready onReady={onReady}/></Suspense>
  <OrbitControls enablePan={false} minDistance={2.8} maxDistance={6} enableDamping={false}/>
 </Canvas>
 {!isReady&&<div className="architecture-loading" role="status">{label(lang,'正在拿起 T 型尺…','Picking up the T-square…')}</div>}
 <div className="architecture-ruler-tools"><button className="float-pill" onClick={()=>{setReady(false);setReset(v=>v+1);}}><RotateCcw size={16}/>{label(lang,'恢复角度','Reset angle')}</button><button className="float-pill" onClick={onReturn}><ArrowLeft size={16}/>{label(lang,'放回 T 型尺','Put the T-square back')}</button></div>
 </div>;}
