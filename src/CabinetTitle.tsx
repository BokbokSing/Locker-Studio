import {useEffect,useMemo} from 'react';
import * as THREE from 'three';
import {label,type Lang,type LockerData} from './data';

// A is the agreed first trial. B can be reviewed later by changing this one
// layout setting; it is intentionally not another visitor-facing control.
export const CABINET_TITLE_LAYOUT:{surface:'outside'|'inside'}={surface:'outside'};
export function CabinetTitle({data,lang}:{data:LockerData;lang:Lang}){
 const text=label(lang,data.title,data.titleEn);
 const map=useMemo(()=>{
  const c=document.createElement('canvas');c.width=1024;c.height=224;const x=c.getContext('2d')!;
  const words=lang==='en'?text.split(' '):Array.from(text);let lines:string[]=[];
  x.font='700 82px "Fira Sans", "Noto Sans CJK SC", sans-serif';
  for(const word of words){const i=Math.max(0,lines.length-1),next=(lines[i]??'')+(lines[i]&&lang==='en'?' ':'')+word;
   if(x.measureText(next).width>910&&lines[i])lines.push(word);else lines[i]=next;}
  const font=lines.length>1?68:82;x.font=`700 ${font}px "Fira Sans", "Noto Sans CJK SC", sans-serif`;x.textAlign='center';x.textBaseline='middle';
  lines.forEach((line,i)=>{const y=112+(i-(lines.length-1)/2)*(font+8);x.shadowColor='#ffffff80';x.shadowBlur=2;x.fillStyle='#ffffffa0';x.fillText(line,512,y,910);x.shadowBlur=0;x.fillStyle='#fffffff0';x.fillText(line,512,y,910);});
  // Small regular stencil bridges and deterministic dry overspray. No random
  // regeneration on opening, and no opaque label-shaped background.
  x.globalCompositeOperation='destination-out';x.fillStyle='#fff';
  for(let i=0;i<23;i++)x.fillRect(34+i*43,25+(i%3)*5,2,175);
  let seed=93;for(let i=0;i<1600;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const px=seed%1024;seed=(Math.imul(seed,1664525)+1013904223)>>>0;x.fillStyle='#ffffff45';x.fillRect(px,seed%224,1.3,1.3);}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
 },[text,lang]);
 useEffect(()=>()=>map.dispose(),[map]);
 const dark=['ai','future1'].includes(data.id),color=dark?'#fff5e7':'#31313b',inside=CABINET_TITLE_LAYOUT.surface==='inside';
 return <mesh name={`spray-title:${data.id}`} position={[.78,inside?1.51:.98,inside?-.041:.025]} rotation={[0,inside?Math.PI:0,0]} renderOrder={1} userData={{title:text,surface:CABINET_TITLE_LAYOUT.surface}}>
  <planeGeometry args={[1.24,.27125]}/><meshStandardMaterial map={map} color={color} transparent alphaTest={.03} depthWrite={false} roughness={.94} polygonOffset polygonOffsetFactor={-1}/>
 </mesh>;
}
