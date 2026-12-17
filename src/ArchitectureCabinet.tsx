import{useEffect,useMemo}from'react';
import{useTexture}from'@react-three/drei';
import * as THREE from'three';
import{label,type Lang}from'./data';
import{SolidBox}from'./SolidBox';
import{useArchitecture}from'./ArchitectureState';
import{ARCHITECTURE_PROJECTS,ARCHITECTURE_BOARD_SHEETS,architectureBoardLayout,ARCHITECTURE_MODEL_PHOTO,ARCHITECTURE_STUDIO,type ArchitectureProjectId}from'./architecture-projects';
import{ArchitectureLamp}from'./ArchitectureLamp';
import{ArchitectureDrawingTube,ArchitectureTSquare,CurledDrawing,DrawingRoll}from'./ArchitectureProps';

// Only these small previews enter the room's GPU texture cache.
function Print({url,width,height,position=[0,0,0]}:{url:string;width:number;height:number;position?:[number,number,number]}){const map=useTexture(url);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;return <mesh position={position} receiveShadow><planeGeometry args={[width,height]}/><meshStandardMaterial map={map} roughness={.95}/></mesh>;}
function PaperLabel({text,width=.34,height=.074,color='#f3eddc',ink='#4a4d46'}:{text:string;width?:number;height?:number;color?:string;ink?:string}){
 const map=useMemo(()=>{const c=document.createElement('canvas');c.width=768;c.height=Math.round(768*height/width);const x=c.getContext('2d')!;x.fillStyle=color;x.fillRect(0,0,c.width,c.height);x.fillStyle=ink;x.font=`500 ${Math.round(c.height*.47)}px "Fira Sans","Noto Sans CJK SC",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(text,c.width/2,c.height/2,c.width*.9);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;},[text,width,height,color,ink]);useEffect(()=>()=>map.dispose(),[map]);
 return <><SolidBox args={[width,height,.003]} radius={.001} castShadow><meshStandardMaterial color={color} roughness={.98}/></SolidBox><mesh position={[0,0,.002]}><planeGeometry args={[width,height]}/><meshStandardMaterial map={map} roughness={.98}/></mesh></>;
}
function Clip({x,y}:{x:number;y:number}){return <group position={[x,y,.034]}><SolidBox args={[.068,.042,.019]} radius={.003} castShadow><meshStandardMaterial color="#383c3d" roughness={.48} metalness={.65}/></SolidBox><mesh position={[0,.024,.005]}><torusGeometry args={[.018,.002,4,12,Math.PI]}/><meshStandardMaterial color="#b5b9b7" roughness={.3} metalness={.9}/></mesh></group>;}
const slots=[
 ...[-.445,-.267,-.089,.089,.267,.445].map((x,i)=>({x,y:-1.58,p:[0,0,1,1,2,2][i]})),
 ...[-.356,-.178,0,.178,.356].map((x,i)=>({x,y:-1.432,p:[0,3,1,4,2][i]})),
 ...[-.267,-.089,.089,.267].map((x,i)=>({x,y:-1.284,p:[3,3,4,4][i]})),
];
const tags=[[-.43,-1.555,.15],[0,-1.555,.17],[.43,-1.555,.15],[-.24,-1.265,.13],[.24,-1.265,.17]] as const;
export function ArchitectureInterior({lang,interactive,onAction}:{lang:Lang;interactive:boolean;onAction:(name:string)=>void}){
 const studio=useArchitecture(),p=ARCHITECTURE_PROJECTS.find(p=>p.id===studio.projectId)!,sheets=architectureBoardLayout(ARCHITECTURE_BOARD_SHEETS[p.id]);
 const project=(id:ArchitectureProjectId,page=0)=>{if(interactive)onAction(`architecture:project:${id}:${page}`);};
 return <group name="architecture-studio-interior">
  <SolidBox name="architecture-worktop" args={[1.46,.035,1.42]} position={[0,ARCHITECTURE_STUDIO.shelfY,-.46]} radius={.006} castShadow receiveShadow><meshStandardMaterial color="#a08063" roughness={.73}/></SolidBox>
  <SolidBox args={[1.47,.026,.040]} position={[0,-.51,.23]} radius={.004} castShadow><meshStandardMaterial color="#9c988a" roughness={.58} metalness={.25}/></SolidBox>
  <group name="architecture-t-square" position={[-.57,-.472,-.87]} rotation={[0,0,-.025]} visible={!(studio.inspecting&&studio.view==='ruler')} onClick={e=>{e.stopPropagation();if(interactive)onAction('architecture:ruler');}}><ArchitectureTSquare/></group>
  <group name="architecture-drawing-board" position={[.07,.48,-.99]} rotation={[-.08,0,0]} onClick={e=>{e.stopPropagation();project(p.id,sheets[0].index);}}>
   <SolidBox args={[1.14,1.86,.043]} radius={.008} castShadow receiveShadow><meshStandardMaterial color="#b79873" roughness={.82}/></SolidBox>
   <SolidBox args={[1.075,1.79,.006]} radius={.002} position={[0,0,.025]} receiveShadow><meshStandardMaterial color="#d8c5a5" roughness={.98}/></SolidBox>
   {sheets.map(sheet=><group key={`${p.id}:${sheet.index}`} name={`architecture-board-sheet:${p.id}:${sheet.index+1}`} position={[0,sheet.y,.030]} userData={{pageIndex:sheet.index,projectId:p.id}} onClick={e=>{e.stopPropagation();project(p.id,sheet.index);}}>
    <SolidBox args={[sheet.width,sheet.height,.002]} radius={.0005} castShadow receiveShadow><meshStandardMaterial color="#fffdf7" roughness={.98}/></SolidBox>
    <Print url={sheet.url} width={sheet.width} height={sheet.height} position={[0,0,.0016]}/>
   </group>)}
   {sheets.flatMap(sheet=>[-1,1].map(side=><Clip key={`${sheet.index}:${side}`} x={side*Math.min(.32,sheet.width*.31)} y={sheet.y+sheet.height/2-.006}/>))}
   <group position={[.11,-.842,.032]}><PaperLabel text={label(lang,p.title,p.titleEn)} width={.78} height={.055}/></group>
   {[-.42,.42].map(x=><SolidBox key={x} args={[.045,.06,.13]} position={[x,-.945,.035]} radius={.004} castShadow><meshStandardMaterial color="#84664d" roughness={.8}/></SolidBox>)}
  </group>
  <CurledDrawing url={sheets[0].url} aspect={sheets[0].aspect} onClick={()=>project(p.id,sheets[0].index)}/>
  <ArchitectureLamp interactive={interactive}/>
  <ArchitectureDrawingTube interactive={interactive}/>
  <SolidBox args={[1.41,.018,1.31]} position={[0,-1.69,-.46]} radius={.004} receiveShadow><meshStandardMaterial color="#b2a082" roughness={.9}/></SolidBox>
  <group name="architecture-roll-storage">{slots.map((s,i)=><group key={i} position={[s.x,s.y,-.40+(i%3-1)*.025]} rotation={[0,(i%3-1)*.009,(i%5-2)*.009]}><DrawingRoll name={`architecture-roll:${ARCHITECTURE_PROJECTS[s.p].id}:${i}`} url={ARCHITECTURE_PROJECTS[s.p].cover} seed={i} length={.82+(i%3-1)*.045} onClick={()=>project(ARCHITECTURE_PROJECTS[s.p].id)}/></group>)}
   {ARCHITECTURE_PROJECTS.map((p,i)=><group key={p.id} name={`architecture-roll-tag:${p.id}`} position={[...tags[i]]} rotation={[0,0,(i%2?.025:-.025)]} onClick={e=>{e.stopPropagation();project(p.id);}}><PaperLabel text={label(lang,p.short,p.shortEn)} width={.30} height={.084}/></group>)}
  </group>
 </group>;
}

const doorLayout=[[-.35,1.12,.60,-.035],[.35,.93,.62,.028],[-.34,.36,.62,.027],[.35,.16,.62,-.032],[-.29,-.48,.64,-.025]] as const;
function TapedSheet({url,width,aspect,x,y,tilt,onClick,name}:{url:string;width:number;aspect:number;x:number;y:number;tilt:number;onClick:()=>void;name:string}){const h=width/aspect;return <group name={name} position={[x,y,.017]} rotation={[0,0,tilt]} onClick={e=>{e.stopPropagation();onClick();}}>
 <SolidBox args={[width+.025,h+.025,.005]} radius={.001} castShadow receiveShadow><meshStandardMaterial color="#fffdf5" roughness={.98}/></SolidBox><Print url={url} width={width} height={h} position={[0,0,.0035]}/>
 <mesh position={[width*.08,h/2+.009,.009]} rotation={[0,0,-.07]}><boxGeometry args={[.18,.051,.002]}/><meshStandardMaterial color="#d9cda8" roughness={.98} transparent opacity={.78}/></mesh>
 </group>;}
export function ArchitectureInnerDoor({lang,interactive,onAction}:{lang:Lang;interactive:boolean;onAction:(name:string)=>void}){
 // Mounted behind the closed door so ScenePreparation can warm this once.
 const project=(id:string,page=0)=>{if(interactive)onAction(`architecture:project:${id}:${page}`);};
 return <group name="architecture-inner-door">
  {ARCHITECTURE_PROJECTS.map((p,i)=>{const[x,y,w,tilt]=doorLayout[i];return <group key={p.id}><TapedSheet url={p.cover} width={w} aspect={p.aspect} x={x} y={y} tilt={tilt} name={`architecture-door-sheet:${p.id}`} onClick={()=>project(p.id)}/><group position={[x,y-w/p.aspect/2-.065,.02]} rotation={[0,0,tilt]} onClick={e=>{e.stopPropagation();project(p.id);}}><PaperLabel text={label(lang,p.title,p.titleEn)+(p.id==='green'?label(lang,' · 团队',' · Team'):'')} width={w} height={.065}/></group></group>;})}
  <TapedSheet name="architecture-door-model-photo" url={ARCHITECTURE_MODEL_PHOTO} width={.55} aspect={2048/1448} x={.37} y={-.60} tilt={.028} onClick={()=>project('graduation',9)}/>
  <group position={[0,-1.21,.021]} rotation={[0,0,.018]} onClick={e=>{e.stopPropagation();if(interactive)onAction('architecture');}}><PaperLabel text={label(lang,'建筑 · 从图纸到空间','Architecture · From drawings to space')} width={1.15} height={.21} color="#dddca9"/></group>
 </group>;
}
