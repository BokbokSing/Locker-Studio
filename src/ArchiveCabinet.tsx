import{useEffect,useMemo}from'react';
import{useTexture}from'@react-three/drei';
import * as THREE from'three';
import{label,type Lang}from'./data';
import{SolidBox}from'./SolidBox';
import{PublicationBook}from'./StudioPublications';
import{ARCHIVE_DIRECTORY,ARCHIVE_PRINTS}from'./archive-content';

const ink='#34333d',accent='#55527e';
function captionTexture(text:string,width:number,height:number,bg:string){const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*height/width);const x=c.getContext('2d')!;x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);x.fillStyle=ink;x.font=`500 ${Math.round(c.height*.49)}px "Fira Sans","Noto Sans CJK SC",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(text,512,c.height/2,950);const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;return map;}
function Caption({text,width,height,bg='#f7f4e9'}:{text:string;width:number;height:number;bg?:string}){const map=useMemo(()=>captionTexture(text,width,height,bg),[text,width,height,bg]);useEffect(()=>()=>map.dispose(),[map]);return <mesh><planeGeometry args={[width,height]}/><meshStandardMaterial map={map} roughness={.95}/></mesh>;}
function DocumentPrint({id,width,height}:{id:keyof typeof ARCHIVE_PRINTS;width:number;height:number}){const map=useTexture(ARCHIVE_PRINTS[id].url);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;const image=map.image as{width:number;height:number},w=Math.min(width,height*image.width/image.height),h=w*image.height/image.width;return <mesh receiveShadow><planeGeometry args={[w,h]}/><meshStandardMaterial map={map} roughness={.97}/></mesh>;}
function Shelf({y}:{y:number}){return <group name={`archive-shelf:${y}`}><SolidBox position={[0,y,-.45]} args={[1.46,.025,1.34]} radius={.004} castShadow receiveShadow><meshStandardMaterial color="#a8aba1" metalness={.12} roughness={.63}/></SolidBox><SolidBox position={[0,y-.015,.215]} args={[1.46,.048,.019]} radius={.003} castShadow><meshStandardMaterial color="#969c95" metalness={.25} roughness={.48}/></SolidBox></group>;}
function BookStand(){return <group name="archive-portfolio-stand" position={[-.23,.637,-.41]}>
 {[-.34,.34].map(x=><group key={x}><SolidBox position={[x,.11,-.12]} args={[.025,.22,.035]} radius={.004} castShadow><meshStandardMaterial color={accent} metalness={.3} roughness={.48}/></SolidBox><SolidBox position={[x,.012,-.06]} args={[.04,.024,.32]} radius={.004} castShadow receiveShadow><meshStandardMaterial color={accent} metalness={.3} roughness={.48}/></SolidBox></group>)}
 <SolidBox position={[0,.225,.012]} args={[.97,.028,.11]} radius={.004} castShadow><meshStandardMaterial color={accent} metalness={.25} roughness={.5}/></SolidBox><SolidBox position={[0,.25,.060]} args={[.97,.025,.014]} radius={.003} castShadow><meshStandardMaterial color="#9698ad" metalness={.6} roughness={.35}/></SolidBox>
 </group>;}
function ResearchBundle({id,x,lang,onOpen}:{id:'chi'|'jmir';x:number;lang:Lang;onOpen:()=>void}){
 const width=.58,height=width/ARCHIVE_PRINTS[id].aspect,base=-.510,bg=id==='chi'?'#c4badb':'#b9c8bc';
 return <group name={`archive-document:${id}`} position={[x,base+height/2,-.18]} rotation={[-.065,0,id==='chi'?-.025:.024]} onClick={e=>{e.stopPropagation();onOpen();}}>
  <SolidBox args={[width+.026,height+.024,.012]} radius={.003} position={[0,0,-.022]} castShadow receiveShadow><meshStandardMaterial color={bg} roughness={.88}/></SolidBox>
  <SolidBox args={[width,height,.034]} radius={.002} castShadow receiveShadow><meshStandardMaterial color="#ebe7db" roughness={.98}/></SolidBox>
  <SolidBox args={[width-.008,height-.006,.003]} position={[0,0,.0185]} radius={.0007} receiveShadow><meshStandardMaterial color="#fffdfa" roughness={.97}/></SolidBox>
  <group position={[0,.052,.021]}><DocumentPrint id={id} width={width-.04} height={height-.13}/></group>
  <group position={[0,-height/2+.052,.023]}><Caption text={label(lang,id==='chi'?'嗓音训练 · 早期稿':'声学分析 · 手稿',id==='chi'?'Voice practice · Earlier draft':'Voice analysis · Manuscript')} width={width-.02} height={.080} bg={bg}/></group>
  {[0,.022].map(y=><SolidBox key={y} args={[.027,.004,.006]} radius={.001} position={[-width/2+.035,height/2-.026-y,.023]}><meshStandardMaterial color="#a3a6a8" roughness={.3} metalness={.8}/></SolidBox>)}
  {[0,1,2].map(i=><mesh key={i} position={[width/2+.0005,0,(i-1)*.008]}><boxGeometry args={[.001,height-.02,.001]}/><meshStandardMaterial color="#b6b0a4" roughness={.96}/></mesh>)}
 </group>;
}
function CVFolder({lang,onOpen}:{lang:Lang;onOpen:()=>void}){return <group name="archive-document:cv" position={[-.38,-1.682,-.13]} rotation={[-.055,0,-.025]} onClick={e=>{e.stopPropagation();onOpen();}}>
 <SolidBox position={[0,.40,-.018]} args={[.55,.80,.009]} radius={.002} castShadow receiveShadow><meshStandardMaterial color="#b4a9cb" roughness={.94}/></SolidBox>
 <SolidBox position={[.13,.823,-.018]} args={[.22,.062,.009]} radius={.002} castShadow><meshStandardMaterial color={accent} roughness={.8}/></SolidBox>
 <SolidBox position={[0,.43,0]} args={[.515,.735,.022]} radius={.002} castShadow><meshStandardMaterial color="#f8f5ea" roughness={.97}/></SolidBox>
 <group position={[0,.43,.012]}><DocumentPrint id="cv" width={.50} height={.72}/></group>
 <SolidBox position={[0,.23,.026]} args={[.55,.46,.009]} radius={.002} castShadow receiveShadow><meshStandardMaterial color="#c6bdd8" roughness={.94}/></SolidBox>
 <group position={[0,.25,.0315]}><Caption text={label(lang,'个人简历','Curriculum vitae')} width={.49} height={.10} bg="#c6bdd8"/></group>
 <mesh position={[0,.045,.032]}><boxGeometry args={[.51,.003,.001]}/><meshStandardMaterial color="#9a8caf" roughness={.98}/></mesh>
 </group>;}
function ProjectFolder({lang,onOpen}:{lang:Lang;onOpen:()=>void}){return <group name="archive-project-folder" position={[.30,-1.680,-.18]} rotation={[-.055,0,.025]} onClick={e=>{e.stopPropagation();onOpen();}}>
 {(['iot','voice-design','internship-slides'] as const).map((id,i)=><group key={id} position={[(i-1)*.013,.43+i*.018,-.036+i*.023]} rotation={[0,0,(i-1)*.025]}>
  <SolidBox args={[.59,.82,.009]} radius={.003} castShadow><meshStandardMaterial color={['#a9b9b0','#c6bed6','#d5cfbe'][i]} roughness={.94}/></SolidBox>
  <SolidBox position={[[-.19,.005,.19][i],.435,0]} args={[.17,.065,.009]} radius={.002} castShadow><meshStandardMaterial color={['#768e82','#9286b1','#b3a486'][i]} roughness={.89}/></SolidBox>
  <group position={[0,.235,.005]}><DocumentPrint id={id} width={.51} height={.15}/></group>
 </group>)}
 <SolidBox position={[0,.29,.048]} args={[.65,.58,.012]} radius={.003} castShadow receiveShadow><meshStandardMaterial color="#839a8c" roughness={.9}/></SolidBox>
 <group position={[0,.32,.055]}><Caption text={label(lang,'项目资料','Project files')} width={.56} height={.13} bg="#839a8c"/></group>
 <SolidBox position={[0,.064,.057]} args={[.14,.023,.004]} radius={.001}><meshStandardMaterial color="#b8c4b9" roughness={.88}/></SolidBox>
 </group>;}
export function ArchiveInterior({lang,interactive,onAction,held}:{lang:Lang;interactive:boolean;onAction:(name:string)=>void;held:string|null}){
 const action=(name:string)=>{if(interactive)onAction(name);};
 return <group name="archive-curated-interior">
  <Shelf y={.62}/><Shelf y={-.53}/>
  <SolidBox position={[0,-1.692,-.45]} args={[1.44,.012,1.31]} radius={.002} receiveShadow><meshStandardMaterial color="#b7b0a1" roughness={.87}/></SolidBox>
  <BookStand/>
  <group visible={held!=='portfolio'} position={[0,.871,-.70]}><PublicationBook namePrefix="archive-publication" id="portfolio" width={.93} ratio={2.66637554585} x={-.23} interactive={interactive} onOpen={()=>action('book:portfolio')}/></group>
  <group visible={held!=='msc-thesis'} position={[0,.636,-.64]}><PublicationBook namePrefix="archive-publication" id="msc-thesis" width={.43} ratio={.707098084626} x={.49} interactive={interactive} onOpen={()=>action('book:msc-thesis')}/></group>
  <group visible={held!=='chi'}><ResearchBundle id="chi" x={-.34} lang={lang} onOpen={()=>action('book:chi')}/></group>
  <group visible={held!=='jmir'}><ResearchBundle id="jmir" x={.34} lang={lang} onOpen={()=>action('book:jmir')}/></group>
  <group visible={held!=='cv'}><CVFolder lang={lang} onOpen={()=>action('book:cv')}/></group>
  <ProjectFolder lang={lang} onOpen={()=>action('archive:projects')}/>
 </group>;
}

const rowY=(index:number)=>.93-index*.285;
function directoryTexture(lang:Lang){const c=document.createElement('canvas');c.width=1024;c.height=2356;const x=c.getContext('2d')!,px=(y:number)=>(1.45-y)/2.9*c.height;
 x.fillStyle='#faf8ef';x.fillRect(0,0,c.width,c.height);x.fillStyle=ink;x.textBaseline='middle';x.font='600 76px "Fira Sans","Noto Sans CJK SC",sans-serif';x.fillText(label(lang,'目录','Contents'),82,px(1.25));
 ARCHIVE_DIRECTORY.forEach((row,i)=>{const y=px(rowY(i));if(row.id==='all'){x.fillStyle='#e2ddef';x.fillRect(65,y-75,894,150);}x.fillStyle=row.id==='all'?accent:ink;x.font='600 57px "Fira Sans","Noto Sans CJK SC",sans-serif';x.fillText(label(lang,row.title,row.titleEn),84,y,780);x.strokeStyle=row.id==='all'?accent:'#8d8990';x.lineWidth=3;x.beginPath();x.moveTo(889,y);x.lineTo(927,y);x.moveTo(912,y-14);x.lineTo(927,y);x.lineTo(912,y+14);x.stroke();if(row.id!=='all'){x.strokeStyle='#d6d0c6';x.lineWidth=1.3;x.beginPath();x.moveTo(83,y+93);x.lineTo(941,y+93);x.stroke();}});
 const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;return map;
}
export function ArchiveInnerDoor({lang,interactive,onAction}:{lang:Lang;interactive:boolean;onAction:(name:string)=>void}){const map=useMemo(()=>directoryTexture(lang),[lang]);useEffect(()=>()=>map.dispose(),[map]);return <group name="archive-door-directory" position={[0,.04,.02]} rotation={[0,0,-.012]}>
 <SolidBox args={[1.26,2.90,.006]} radius={.001} castShadow receiveShadow><meshStandardMaterial color="#faf8ef" roughness={.98}/></SolidBox>
 <mesh position={[0,0,.004]} receiveShadow><planeGeometry args={[1.26,2.90]}/><meshStandardMaterial map={map} roughness={.98}/></mesh>
 {ARCHIVE_DIRECTORY.map((row,i)=><mesh name={`archive-directory:${row.id}`} key={row.id} position={[0,rowY(i),.006]} onClick={e=>{e.stopPropagation();if(interactive)onAction(row.action);}} onPointerOver={interactive?e=>{e.stopPropagation();document.body.style.cursor='pointer';}:undefined} onPointerOut={interactive?()=>{document.body.style.cursor='auto';}:undefined}><planeGeometry args={[1.18,.265]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>)}
 {[-.44,.44].map(x=><SolidBox key={x} args={[.095,.055,.019]} radius={.004} position={[x,1.43,.012]} castShadow><meshStandardMaterial color="#727d77" roughness={.4} metalness={.55}/></SolidBox>)}
 </group>;}
