import{useEffect}from'react';
import{useThree}from'@react-three/fiber';
import{SolidBox}from'./SolidBox';
import{CabinetPrint,ExhibitBook}from'./CabinetMedia';
import{IoTPreviewScreen,useIoTMedia}from'./IoTMedia';
import{markSceneMotion,useSceneRuntime}from'./scene-runtime';

function Divider({y}:{y:number}){return <SolidBox name={`iot-divider:${y}`} args={[1.46,.028,1.40]} position={[0,y,-.47]} radius={.005} castShadow receiveShadow><meshStandardMaterial color="#929da1" roughness={.7} metalness={.08}/></SolidBox>;}
export function IoTInterior({onAction,interactive}:{onAction:(action:string)=>void;interactive:boolean}){
 const media=useIoTMedia(),runtime=useSceneRuntime(),invalidate=useThree(s=>s.invalidate),action=(a:string)=>{if(interactive)onAction(a);};
 useEffect(()=>{markSceneMotion(runtime,true);invalidate();},[media.heldBook,runtime,invalidate]);
 return <group name="iot-curated-interior">
  <Divider y={.62}/><Divider y={-.66}/>
  <CabinetPrint name="iot-system-overview" url="/assets/iot_p3_1.png" width={1.16} height={.62} position={[0,1.32,-1.25]} onClick={()=>action('exhibit:objects:gallery:4')}/>
  <group visible={media.heldBook!=='objects-slides'}><ExhibitBook id="objects-slides" cover="/documents/slides-current-20261117/objects-slides/cover.jpg" width={.88} ratio={16/9} position={[-.12,.64,-.39]} color="#c2b7d4" onRead={()=>action('book:objects-slides')}/></group>
  <SolidBox args={[1.01,.020,.025]} radius={.004} position={[-.12,.67,-.33]} castShadow><meshStandardMaterial color="#b8bec2" roughness={.3} metalness={.75}/></SolidBox>
  <group name="iot-monitor" position={[0,-.64,-.28]} rotation={[-.025,0,0]} onClick={e=>{e.stopPropagation();action('exhibit:objects:video');}}>
   <SolidBox args={[1.34,.80,.065]} radius={.02} position={[0,.60,0]} castShadow receiveShadow><meshPhysicalMaterial color="#252b31" roughness={.38} metalness={.22} clearcoat={.18}/></SolidBox>
   <IoTPreviewScreen interactive={interactive} onOpen={()=>action('exhibit:objects:video')}/>
   <SolidBox args={[.068,.23,.062]} radius={.009} position={[0,.12,-.025]} castShadow><meshStandardMaterial color="#59616a" metalness={.6} roughness={.38}/></SolidBox>
   <SolidBox args={[.57,.024,.40]} radius={.010} position={[0,.012,.02]} castShadow receiveShadow><meshStandardMaterial color="#565d66" metalness={.52} roughness={.38}/></SolidBox>
   <mesh position={[.55,.235,.037]}><sphereGeometry args={[.005,8,6]}/><meshBasicMaterial color="#a5c7b5"/></mesh>
  </group>
  <group visible={media.heldBook!=='iot-reviewed'}><ExhibitBook id="iot-reviewed" cover="/documents/iot-reviewed-20261118/cover.webp" width={.54} ratio={.7071} position={[-.405,-1.68,-.32]} color="#b2c5bb" onRead={()=>action('book:iot-reviewed')}/></group>
  <group name="iot-presentation-stand" position={[.295,-1.68,-.37]}>
   {[-.28,.28].map(x=><SolidBox key={x} args={[.025,.19,.12]} radius={.004} position={[x,.095,-.08]} castShadow><meshStandardMaterial color="#7f7898" roughness={.65}/></SolidBox>)}
   <SolidBox args={[.80,.022,.24]} radius={.004} position={[0,.195,0]} castShadow><meshStandardMaterial color="#9a95ad" roughness={.65}/></SolidBox>
  </group>
  <group visible={media.heldBook!=='iot'}><ExhibitBook id="iot" cover="/documents/iot/page-01.jpg" width={.76} ratio={1.77696} position={[.295,-1.473,-.34]} color="#bab2cc" onRead={()=>action('book:iot')}/></group>
 </group>;
}
