import{Suspense}from'react';import{isVisibleToolHit}from'./tool-pointer';import{useSceneRuntime}from'./scene-runtime';import{SolidBox}from'./SolidBox';import{useVisitor,CRAYON_COLORS,type ArtName}from'./VisitorState';import{useEditor}from'./Editor';import{RACK_MAGNETS}from'./door-tools-data';import{BeadObject}from'./BeadObject';import{useMagnetDragStart}from'./MagnetDrag';
export function DoorTools({onPick}:{onPick:()=>void}){
 const v=useVisitor(),runtime=useSceneRuntime(),editor=useEditor(),start=useMagnetDragStart(),pick=(tool:'crayon'|'magnet',value:string)=>{if(editor.enabled)return;v.pick(tool,value);onPick();};
 return <group name="magnetic-door-tools" onPointerDown={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()} onPointerOver={e=>{e.stopPropagation();if(!editor.enabled)document.body.style.cursor='grab';}} onPointerOut={()=>{document.body.style.cursor='auto';}}>
  <group name="magnetic-crayon-cup" position={[.44,-.51,.055]}>
   <SolidBox position={[0,-.16,0]} args={[.39,.035,.14]} radius={.012} castShadow receiveShadow><meshPhysicalMaterial color="#55786b" roughness={.43} metalness={0} clearcoat={.18}/></SolidBox>
   <SolidBox name="magnetic-cup-front" position={[0,-.02,.065]} args={[.36,.27,.025]} radius={.008} castShadow receiveShadow><meshPhysicalMaterial color="#55786b" roughness={.43} metalness={0} clearcoat={.18}/></SolidBox>
   {[-.18,.18].map(x=><mesh key={x} position={[x,-.02,0]} castShadow><boxGeometry args={[.018,.27,.14]}/><meshStandardMaterial color="#496d60" roughness={.50}/></mesh>)}
   <mesh position={[0,.015,-.065]} castShadow><boxGeometry args={[.36,.34,.022]}/><meshStandardMaterial color="#496d60" roughness={.55}/></mesh>
   {CRAYON_COLORS.map((color,i)=>v.active&&v.held&&v.tool==='crayon'&&v.color===color?null:<group name={`rack-crayon:${i}`} key={color} position={[-.135+(i%4)*.09,i<4?.13:.17,i<4?.025:-.025]} rotation={[0,0,(i-3)*.028]} onPointerDown={e=>{e.stopPropagation();if(e.button===0&&runtime.warmupDone&&!runtime.doorsMoving&&isVisibleToolHit(e))pick('crayon',color);}}>
    <mesh position={[0,.12,0]} castShadow><cylinderGeometry args={[.025,.025,.35,12]}/><meshStandardMaterial color={color} roughness={.88}/></mesh>
    <mesh position={[0,.312,0]} castShadow><coneGeometry args={[.025,.035,12]}/><meshStandardMaterial color={color} roughness={.94}/></mesh>
    <mesh position={[0,.06,0]}><cylinderGeometry args={[.026,.026,.12,12]}/><meshStandardMaterial color={color} roughness={1}/></mesh>
   </group>)}
  </group>
  <Suspense fallback={null}>{RACK_MAGNETS.filter(m=>v.dragging!==m.art&&!Object.values(v.art.doors).some(d=>d?.magnets.some(p=>p.art===m.art))).map(m=><BeadObject key={m.art} name={`rack-magnet:${m.art}`} art={m.art as ArtName} position={[m.x,m.y,.014]} onPointerDown={e=>{if(!editor.enabled)start(e,m.art,null,m.x,m.y);}} onClick={e=>e.stopPropagation()}/>)}</Suspense>
 </group>;
}
