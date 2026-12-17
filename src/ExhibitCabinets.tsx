import{IoTInterior}from'./IoTCabinet';
import{CabinetPrint,ExhibitBook,TapedDoorPrint}from'./CabinetMedia';
export{CabinetPrint,ExhibitBook}from'./CabinetMedia';
import{Suspense,useEffect,useMemo,useState}from'react';
import{useTexture}from'@react-three/drei';
import * as THREE from'three';
import{SolidBox}from'./SolidBox';
import{MacBookModel}from'./DeviceModels';
import{NativeDesignPhone}from'./NativeDesignPhone';
import{VoiceBubbles}from'./VoiceBubbles';
import{ClothesRail,InternshipHat,InternshipSneakers}from'./InternshipProps';
import{InternshipDress,InternshipJersey}from'./HangingGarments';
import{MusicCabinet}from'./SoulSymphony';import{PlayableSax}from'./PlayableSax';
import{wrapPrint}from'./AboutPoster';
import{CABINET_ASSETS as A,CABINET_DOCS as D,CURRENT_SLIDES_DOCS as C,CABINET_NOTES,INTERNSHIP_DECORATIONS,VOICE_SCREENS,VOICE_DECORATIONS,OBJECT_GALLERY,type FilledCabinet}from'./cabinet-content';
import{type Lang,label}from'./data';
import{AR_DOOR_ART}from'./ar-door-art';
import{DeferredCabinetPart}from'./DeferredCabinetPart';

function useOpened(active:boolean){const[opened,setOpened]=useState(active);useEffect(()=>{if(active)setOpened(true);},[active]);return active||opened;}
function noteMap(id:FilledCabinet,index:number,lang:Lang){
 const copy=CABINET_NOTES[id][index],c=document.createElement('canvas');c.width=c.height=768;const x=c.getContext('2d')!;
 x.fillStyle=copy.color;x.fillRect(0,0,768,768);const g=x.createLinearGradient(0,0,0,768);g.addColorStop(0,'#fff2');g.addColorStop(1,'#8b805000');x.fillStyle=g;x.fillRect(0,0,768,768);
 x.fillStyle=id==='future1'?'#29283f':'#354b43';x.font='bold 48px "Fira Sans","Noto Sans CJK SC",sans-serif';const titleBottom=wrapPrint(x,label(lang,copy.title,copy.titleEn),48,85,672,57,lang==='en');
 if(copy.bullets){
  let y=Math.max(210,titleBottom+50);x.font='32px "Fira Sans","Noto Sans CJK SC",sans-serif';
  for(const bullet of copy.bullets){x.beginPath();x.arc(60,y-10,5,0,Math.PI*2);x.fill();y=wrapPrint(x,label(lang,bullet.summary,bullet.summaryEn),86,y,628,46,lang==='en')+32;}
 }else{x.font='42px "Fira Sans","Noto Sans CJK SC",sans-serif';wrapPrint(x,label(lang,copy.summary,copy.summaryEn),48,240,672,65,lang==='en');}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}
function Rack({y,z=-.66}:{y:number;z?:number}){return <group name="exhibit-book-rack" position={[0,y,z]}><SolidBox args={[1.34,.025,.60]} radius={.008} castShadow receiveShadow><meshStandardMaterial color="#787974" roughness={.58}/></SolidBox><SolidBox position={[0,.09,.29]} args={[1.34,.026,.025]} radius={.006} castShadow><meshStandardMaterial color="#b9bfbc" metalness={.75} roughness={.3}/></SolidBox></group>;}
function FoamPhoto({url,x,y,width,height,onClick,tilt=0,name}:{url:string;x:number;y:number;width:number;height:number;onClick:()=>void;tilt?:number;name?:string}){
 return <group name={name} position={[x,y,.012]} rotation={[0,0,tilt]} onClick={e=>{e.stopPropagation();onClick();}}><SolidBox args={[width+.03,height+.03,.008]} radius={.002} castShadow receiveShadow><meshStandardMaterial color="#f8f5eb" roughness={.95}/></SolidBox><CabinetPrint url={url} width={width} height={height} position={[0,0,.005]}/><mesh position={[0,height/2+.012,.009]} rotation={[0,0,.05]}><boxGeometry args={[.18,.055,.002]}/><meshStandardMaterial color="#d6c99d" roughness={.98} transparent opacity={.75}/></mesh></group>;
}
export function ExhibitInnerDoor({id,lang,active,onAction}:{id:FilledCabinet;lang:Lang;active:boolean;onAction:(a:string)=>void}){
 const opened=useOpened(true),maps=useMemo(()=>opened?CABINET_NOTES[id].map((_,i)=>noteMap(id,i,lang)):[],[id,lang,opened]);useEffect(()=>()=>maps.forEach(m=>m.dispose()),[maps]);if(!opened)return null;
 const action=(a:string)=>{if(active)onAction(a);},gallery=(n:number)=>action(`exhibit:${id}:gallery:${n}`);
 if(id==='future1')return <group name="exhibit-door:future1">
  {maps.map((map,i)=><group key={i} name={`exhibit-note:future1:${i}`} position={[i? .35:-.35,i?1.09:1.15,.016]} rotation={[0,0,i?-.035:.026]} onClick={e=>{e.stopPropagation();action('exhibit:future1:intro');}}>
   <SolidBox args={[.63,.63,.004]} radius={.001} castShadow receiveShadow><meshStandardMaterial color={CABINET_NOTES[id][i].color} roughness={.98}/></SolidBox>
   <mesh position={[0,0,.0026]} receiveShadow><planeGeometry args={[.63,.63]}/><meshStandardMaterial map={map} roughness={.98}/></mesh>
  </group>)}
  <Suspense fallback={null}><ARInnerArt onOpen={i=>action(`exhibit:future1:ar-art:${i}`)}/></Suspense>
 </group>;
 const imgs=id==='objects'?[OBJECT_GALLERY[0].url,OBJECT_GALLERY[1].url]:[`${A}/slide-32-image147.png`,`${A}/slide-33-image159.png`];
 return <group name={`exhibit-door:${id}`}>
  <Suspense fallback={null}>{id==='voice'?<VoiceInnerArt onOpen={i=>action(`exhibit:voice:voice-art:${i}`)}/>:id==='apps'?<>
   <Suspense fallback={null}><FoamPhoto url={imgs[0]} x={-.20} y={1.15} width={.84} height={.49} tilt={-.035} onClick={()=>gallery(0)} name="exhibit-door-photo:apps:0"/></Suspense>
   <Suspense fallback={null}><InternshipDecoration index={3} position={[.455,1.10,.026]} width={.37} tilt={.045} onAction={action}/></Suspense>
   <Suspense fallback={null}><FoamPhoto url={imgs[1]} x={.015} y={.34} width={1.13} height={.64} tilt={.025} onClick={()=>action('exhibit:apps:phone:1')} name="exhibit-door-photo:apps:1"/></Suspense>
  </>:<><TapedDoorPrint url={imgs[0]} position={[-.015,1.08,.022]} width={1.18} height={.69} tilt={-.025} onClick={()=>gallery(0)} name="iot-door-print:0"/><TapedDoorPrint url={imgs[1]} position={[.04,.18,.023]} width={1.13} height={.86} tilt={.028} quarterTurn onClick={()=>gallery(1)} name="iot-door-print:1"/></>}</Suspense>
  {maps.map((map,i)=><group name={`exhibit-note:${id}:${i}`} key={i} position={id==='apps'?([[-.29,-.385,.016],[-.35,-1.13,.016],[.35,-1.17,.016]][i] as [number,number,number]):[i===0?-.35:.35,-.97+(i===0?.045:-.025),.016]} rotation={[0,0,id==='apps'?[-.023,.025,-.024][i]:i===0?.025:-.024]} onClick={e=>{e.stopPropagation();action(`exhibit:${id}:intro`);}}><SolidBox args={[.64,.64,.004]} radius={.001} castShadow receiveShadow><meshStandardMaterial color={CABINET_NOTES[id][i].color} roughness={.98}/></SolidBox><mesh position={[0,0,.0026]} receiveShadow><planeGeometry args={[.64,.64]}/><meshStandardMaterial map={map} roughness={.98}/></mesh></group>)}
 </group>;
}
function ARInnerArt({onOpen}:{onOpen:(index:number)=>void}){
 // Two staggered studies lead down to a larger landscape concept print.
 // Smaller AR references sit between them; every original remains uncropped.
 const prints=[[-.345,.36,.61,.623,.025],[.35,.17,.65,.652,-.035],[-.31,-.48,.70,.459,-.026],[.50,-.79,.27,.549,.03],[-.18,-1.205,.94,.627,.018]];
 return <group name="ar-inner-art-collage">
  {prints.map(([x,y,w,h,tilt],i)=><FoamPhoto key={i} name={`ar-door-art:${i}`} url={AR_DOOR_ART[i].url} x={x} y={y} width={w} height={h} tilt={tilt} onClick={()=>onOpen(i)}/>)}
 </group>;
}
export function AROuterDoor(){
 // Printed beneath the projecting metalwork. The ribbon fills the lower
 // door, meeting the right and bottom seams beneath the metalwork.
 // Clicking this cover bubbles to the normal cabinet-opening interaction.
 return <group name="ar-outer-illustration">
  <CabinetPrint name="ar-outer-art:5" url={AR_DOOR_ART[5].url} width={1.40} position={[.86,-1.01,.014]}/>
  <CabinetPrint name="ar-outer-art:6" url={AR_DOOR_ART[6].url} width={.48} position={[.51,.04,.0145]}/>
  <CabinetPrint name="ar-outer-art:7" url={AR_DOOR_ART[7].url} width={.38} position={[.95,-.98,.015]}/>
 </group>;
}
export function InternshipOuterDoor(){
 const poses:[number,number,number,number][]=[[.62,0,.40,-.065],[1.18,-.47,.34,.075],[.50,-.88,.32,-.055]];
 return <group name="internship-outer-stickers">{poses.map(([x,y,width,tilt],i)=><group name={`internship-outer-sticker:${i}`} key={i} position={[x,y,.032]} rotation={[0,0,tilt]}><CabinetPrint url={INTERNSHIP_DECORATIONS[i].displayUrl??INTERNSHIP_DECORATIONS[i].url} width={width}/></group>)}</group>;
}
function VoiceInnerArt({onOpen}:{onOpen:(index:number)=>void}){
 // Complete transparent originals, staggered around the two notes below.
 const poses=[[.37,1.19,.29,-.04],[-.32,.86,.33,.045],[.36,.38,.43,-.045],[-.31,-.12,.29,.035],[.29,-.20,.23,-.025]];
 const indices=[4,0,1,2,3];
 return <group name="voice-inner-character-art">{poses.map(([x,y,width,tilt],i)=><CabinetPrint key={i} name={`voice-inner-art:${indices[i]}`} url={VOICE_DECORATIONS[indices[i]].url} width={width} position={[x,y,.021]} rotation={tilt} onClick={()=>onOpen(indices[i])}/>)}</group>;
}
export function VoiceOuterDoor(){
 const poses=[[.63,-.08,.31,-.05],[1.12,-.66,.39,.045],[.61,-1.10,.30,-.035]],indices=[0,1,2];
 return <group name="voice-outer-character-art">{poses.map(([x,y,width,tilt],i)=><CabinetPrint key={i} name={`voice-outer-art:${i}`} url={VOICE_DECORATIONS[indices[i]].url} width={width} position={[x,y,.014]} rotation={tilt}/>)}</group>;
}
function VoiceInterior({onAction,held,animate}:{onAction:(a:string)=>void;held:string|null;animate:boolean}){return <group name="voice-curated-interior">
 <Rack y={.805}/>{[['msc-thesis','/documents/publications-20261116/msc-thesis/cover.jpg'],['chi','/documents/chi/page-01.jpg'],['jmir',`${D}/jmir/cover.jpg`]].map(([id,cover],i)=><ExhibitBook key={id} id={id} cover={cover} width={.405} position={[(i-1)*.45,.82,-.76]} color={['#d8d4b8','#b1adc6','#9db9b1'][i]} onRead={()=>onAction(`book:${id}`)}/>)}
 <VoiceBubbles animate={animate} onOpen={page=>onAction(`exhibit:voice:phone:${page}`)}/>
 <NativeDesignPhone name="voice-design-phone" visible={held!=='phone'} url={VOICE_SCREENS[0].url} crop={VOICE_SCREENS[0].crop} position={[-.16,-.83,-.12]} scale={1.3} onClick={()=>onAction('exhibit:voice:phone')}/>
 <group name="voice-folio-compartment">
  <SolidBox name="voice-folio-divider" args={[1.45,.026,1.40]} position={[0,-.05,-.47]} radius={.006} castShadow receiveShadow><meshStandardMaterial color="#8c939e" roughness={.7}/></SolidBox>
  <ExhibitBook id="voice-design" cover={`${C}/voice-design/cover.jpg`} width={1.18} ratio={16/9} position={[0,-.033,-.37]} color="#aaa3bf" onRead={()=>onAction('book:voice-design')}/>
  <SolidBox name="voice-folio-guard" args={[1.32,.024,.024]} position={[0,.027,-.27]} radius={.006} castShadow><meshStandardMaterial color="#b9bfbc" metalness={.75} roughness={.3}/></SolidBox>
 </group>
 </group>;}
function InternshipDecoration({index,position,width,tilt=0,onAction}:{index:number;position:[number,number,number];width:number;tilt?:number;onAction:(a:string)=>void}){
 const image=INTERNSHIP_DECORATIONS[index],height=width/image.aspect;
 return <group name={`internship-decoration:${index}`} position={position} rotation={[0,0,tilt]}>
  <CabinetPrint url={image.displayUrl??image.url} width={width} height={height} onClick={()=>onAction(`exhibit:apps:decorations:${index}`)}/>
  <mesh position={[0,height/2-.01,.004]} rotation={[0,0,-.035]} castShadow><boxGeometry args={[width*.25,.035,.002]}/><meshStandardMaterial color="#ddd0a7" transparent opacity={.73} roughness={.95}/></mesh>
 </group>;
}
function InternshipInterior({onAction,held,active}:{onAction:(a:string)=>void;held:string|null;active:boolean}){return <group name="internship-curated-interior">
 <ClothesRail/>
 <SolidBox name="internship-shoe-shelf" args={[1.40,.022,.98]} position={[0,-.493,-.40]} radius={.005} castShadow receiveShadow><meshStandardMaterial color="#d9c382" roughness={.65}/></SolidBox>
 <group onClick={e=>{e.stopPropagation();onAction('exhibit:apps:phone:0');}}><InternshipHat/></group>
 <DeferredCabinetPart name="dress" order={0} active={active}><group onClick={e=>{e.stopPropagation();onAction('exhibit:apps:phone:0');}}><InternshipDress/></group></DeferredCabinetPart>
 <DeferredCabinetPart name="jersey" order={1} active={active}><group onClick={e=>{e.stopPropagation();onAction('exhibit:apps:phone:1');}}><InternshipJersey/></group></DeferredCabinetPart>
 <DeferredCabinetPart name="shoes" order={2} active={active}><group onClick={e=>{e.stopPropagation();onAction('exhibit:apps:computer');}}><InternshipSneakers/></group></DeferredCabinetPart>
 <DeferredCabinetPart name="phone" order={3} active={active}><NativeDesignPhone name="internship-phone" visible={held!=='phone'} url={`${A}/slide-32-image139.png`} position={[.47,-1.12,-.90]} scale={.85} onClick={()=>onAction('exhibit:apps:phone')}/></DeferredCabinetPart>
 <DeferredCabinetPart name="computer" order={4} active={active}><group name="internship-macbook" visible={held!=='computer'} position={[-.1,-1.68,-.14]} scale={.82}><MacBookModel screenUrl={`${A}/shoes-home.jpg`} onClick={()=>onAction('exhibit:apps:computer')}/></group></DeferredCabinetPart>
 <DeferredCabinetPart name="card-4" order={5} active={active}><InternshipDecoration index={4} position={[-.34,.02,-1.25]} width={.43} tilt={-.025} onAction={onAction}/></DeferredCabinetPart>
 <DeferredCabinetPart name="card-5" order={6} active={active}><InternshipDecoration index={5} position={[.34,.065,-1.248]} width={.43} tilt={.025} onAction={onAction}/></DeferredCabinetPart>
 </group>;}
export function ExhibitInterior({id,active,animate,onAction,held=null}:{id:FilledCabinet;active:boolean;animate:boolean;onAction:(a:string)=>void;held?:string|null}){
 const opened=useOpened(true);if(!opened)return null;
 return <Suspense fallback={null}>{id==='voice'?<VoiceInterior onAction={onAction} held={held} animate={animate&&active}/>:id==='objects'?<IoTInterior onAction={onAction} interactive={active}/>:id==='apps'?<InternshipInterior onAction={onAction} held={held} active={active}/>:<group name="soul-symphony-curated-interior"><SolidBox name="sound-map-divider" args={[1.45,.035,1.40]} position={[0,-.70,-.47]} radius={.006} castShadow receiveShadow><meshStandardMaterial color="#68618a" roughness={.75}/></SolidBox><group visible={held!=='music'}><MusicCabinet animate={animate} interactive={active} onOpen={()=>onAction('exhibit:future1:music')}/></group><PlayableSax interactive={active}/><Rack y={-1.64} z={-.43}/><ExhibitBook id="ar-music" cover={`${D}/ar-music/cover.jpg`} width={1.32} ratio={2.6663755} position={[0,-1.62,-.37]} color="#9994bf" onRead={()=>onAction('book:ar-music')}/></group>}</Suspense>;
}
