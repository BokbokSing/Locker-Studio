import{Suspense}from'react';import{useTexture}from'@react-three/drei';import * as THREE from'three';
import{PublicationShelfModel}from'./PublicationShelfModel';import{SolidBox}from'./SolidBox';
// Aalto 112B with two original documents, front facing. Their covers keep native proportions.
export const PUBLICATIONS_POSITION:[number,number,number]=[-12.15,-1.12,-1.874];
export function PublicationBook({id,width,ratio,x,onOpen,interactive,namePrefix='publication'}:{namePrefix?:string;id:string;width:number;ratio:number;x:number;onOpen:()=>void;interactive:boolean}){
 const map=useTexture(`/documents/publications-20261116/${id}/cover.jpg`);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;const height=width/ratio,depth=id==='portfolio'?.075:.060;
 return <group name={`${namePrefix}:${id}`} position={[x,height/2+.003,.29]} rotation={[-.10,0,0]} onClick={interactive?e=>{e.stopPropagation();onOpen();}:undefined} onPointerOver={interactive?()=>{document.body.style.cursor='pointer';}:undefined} onPointerOut={()=>{document.body.style.cursor='auto';}}>
 <SolidBox args={[width,height,depth]} radius={.004} castShadow receiveShadow><meshStandardMaterial color={id==='portfolio'?'#d9dfd6':'#e8e9e3'} roughness={.62}/></SolidBox>
 <mesh position={[0,0,depth/2+.001]}><planeGeometry args={[width-.012,height-.012]}/><meshStandardMaterial map={map} roughness={.55}/></mesh>
 <mesh position={[width/2-.008,0,0]}><boxGeometry args={[.008,height-.025,depth-.015]}/><meshStandardMaterial color="#f5f5ee" roughness={.94}/></mesh>
 {id==='portfolio'&&<mesh position={[0,height/2-.004,depth/2+.003]}><boxGeometry args={[width,.008,.006]}/><meshStandardMaterial color="#aeb8ad" roughness={.55}/></mesh>}
 </group>;
}
export function StudioPublications({interactive,onFocus,onRead,close}:{interactive:boolean;onFocus:()=>void;onRead:(id:string)=>void;close:boolean}){
 return <group name="studio-publications" position={PUBLICATIONS_POSITION} onClick={interactive?e=>{e.stopPropagation();onFocus();}:undefined}>
 <PublicationShelfModel width={4.4}/>
 <Suspense fallback={null}><PublicationBook id="portfolio" width={2.4} ratio={2.66637554585} x={-.65} interactive={interactive} onOpen={()=>close?onRead('portfolio'):onFocus()}/><PublicationBook id="msc-thesis" width={.84} ratio={.707098084626} x={1.30} interactive={interactive} onOpen={()=>close?onRead('msc-thesis'):onFocus()}/></Suspense>
 </group>;
}
