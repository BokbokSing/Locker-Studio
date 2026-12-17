import{useThree}from'@react-three/fiber';
import{useEffect,useMemo}from'react';import * as THREE from'three';import{useGLTF,useTexture}from'@react-three/drei';import{PERSONAL}from'./personal-data';
export function IPhoneModel({onClick,lang='en'}:{onClick:()=>void;lang?:'zh'|'en'}){
 const panels=useMemo(()=>{const make=(w:number,h:number,r:number,depth=0)=>{const a=-w/2,b=-h/2,s=new THREE.Shape();s.moveTo(a+r,b);s.lineTo(a+w-r,b);s.quadraticCurveTo(a+w,b,a+w,b+r);s.lineTo(a+w,b+h-r);s.quadraticCurveTo(a+w,b+h,a+w-r,b+h);s.lineTo(a+r,b+h);s.quadraticCurveTo(a,b+h,a,b+h-r);s.lineTo(a,b+r);s.quadraticCurveTo(a,b,a+r,b);const g=depth?new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:.001,bevelThickness:.001,bevelSegments:1,steps:1,curveSegments:8}):new THREE.ShapeGeometry(s,16);if(depth)g.translate(0,0,-depth/2);const pos=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,(pos.getX(i)+w/2)/w,(pos.getY(i)+h/2)/h);return g;};return{body:make(.35,.7583,.040,.025),bezel:make(.343,.749,.037),screen:make(.326,.706,.032)};},[]);
 const icons=useTexture([PERSONAL.apps.typewriter.url,PERSONAL.apps.sea.url]);
 const screen=useMemo(()=>{const c=document.createElement('canvas');c.width=360;c.height=780;const x=c.getContext('2d')!,g=x.createLinearGradient(0,0,140,780);g.addColorStop(0,'#1acbd6');g.addColorStop(.48,'#137dd8');g.addColorStop(1,'#102e80');x.fillStyle=g;x.fillRect(0,0,360,780);const glow=x.createRadialGradient(360,640,0,360,640,260);glow.addColorStop(0,'#57e0db80');glow.addColorStop(1,'#57e0db00');x.fillStyle=glow;x.fillRect(0,0,360,780);x.fillStyle='#fff';x.font='600 12px system-ui';x.fillText('9:41',24,28);x.fillText('▰ ▮',304,28);x.fillStyle='#03080d';x.beginPath();x.roundRect(133,8,94,27,18);x.fill();
  const positions=[36,148,260],names=lang==='zh'?['泡泡打字机','泡泡海','小红书']:['Typewriter','Bubble Sea','Xiaohongshu'];
  positions.forEach((px,i)=>{x.save();x.beginPath();x.roundRect(px,83,64,64,15);x.clip();if(i<2){x.imageSmoothingEnabled=false;x.drawImage(icons[i].image as CanvasImageSource,px,83,64,64);}else{x.fillStyle='#ff2442';x.fillRect(px,83,64,64);x.fillStyle='white';x.font='800 16px system-ui';x.textAlign='center';x.fillText('小红书',px+32,122);}x.restore();x.fillStyle='white';x.textAlign='center';x.font='500 11px system-ui';x.fillText(names[i],px+32,169);});
  x.fillStyle='white';x.beginPath();x.roundRect(128,766,104,5,3);x.fill();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;},[icons[0],icons[1],lang]);
 return <group name="iphone-cabinet" onClick={e=>{e.stopPropagation();onClick();}}>
 <mesh geometry={panels.body} castShadow><meshPhysicalMaterial color="#456a86" metalness={.8} roughness={.28}/></mesh>
 <mesh geometry={panels.bezel} position={[0,0,.014]}><meshStandardMaterial color="#080c10" roughness={.23}/></mesh>
 <mesh name="iphone-home-screen" geometry={panels.screen} position={[0,0,.016]}><meshBasicMaterial map={screen} toneMapped={false}/></mesh>
 <mesh position={[-.178,.15,0]}><boxGeometry args={[.005,.060,.018]}/><meshStandardMaterial color="#7e9bb0" metalness={.8} roughness={.25}/></mesh><mesh position={[.178,.11,0]}><boxGeometry args={[.005,.070,.018]}/><meshStandardMaterial color="#7e9bb0" metalness={.8} roughness={.25}/></mesh>
 </group>;
}
// Same licensed mesh is used on the cutting mat and in the picked-up viewer.
export const MACBOOK_SCREEN={position:[0,.4113095,-.4051917] as [number,number,number],rotation:[-.34906585,0,0] as [number,number,number],width:1.11364739,height:.69845449};
const DEFAULT_MACBOOK_SCREEN='/assets/paperverse-20261116/screens/Desktop-ActiveProject.webp';
export function MacBookModel({onClick,screenUrl=DEFAULT_MACBOOK_SCREEN,front=false}:{onClick?:()=>void;screenUrl?:string;front?:boolean}){
 const{scene}=useGLTF('/assets/paperverse-20261116/macbook.glb'),initial=useTexture(DEFAULT_MACBOOK_SCREEN),invalidate=useThree(s=>s.invalidate);
 const asset=useMemo(()=>{
  const canvas=document.createElement('canvas');canvas.width=1600;canvas.height=1004;const context=canvas.getContext('2d')!;
  const draw=(image:HTMLImageElement)=>{const scale=Math.min(canvas.width/image.width,canvas.height/image.height);context.fillStyle='#102c28';context.fillRect(0,0,canvas.width,canvas.height);context.drawImage(image,(canvas.width-image.width*scale)/2,(canvas.height-image.height*scale)/2,image.width*scale,image.height*scale);};
  draw(initial.image as HTMLImageElement);const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.flipY=true;map.anisotropy=4;
  const object=scene.clone(true),owned:THREE.Material[]=[];
  if(front){const lid=object.getObjectByName('MacBookLid');if(lid)lid.rotation.x+=Math.PI/9;}
  object.updateMatrixWorld(true);
  object.traverse(child=>{if(child instanceof THREE.Mesh){child.castShadow=true;child.receiveShadow=true;
   if(child.name==='MacBookScreen'){
    // The source glass covers the complete display and was only 35–69 µm
    // behind its image in normalised scene units. Separate them physically.
    const normal=front?new THREE.Vector3(0,0,1):new THREE.Vector3(0,.342020143,.939692621);
    const position=child.getWorldPosition(new THREE.Vector3()).addScaledVector(normal,.003);
    child.position.copy(child.parent!.worldToLocal(position));child.renderOrder=2;child.castShadow=false;child.receiveShadow=false;
    child.material=new THREE.MeshBasicMaterial({map,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
   }else{const material=(child.material as THREE.MeshStandardMaterial).clone();material.envMapIntensity=.7;child.material=material;}
   owned.push(child.material as THREE.Material);
  }});
  return{object,map,draw,owned,meta:{screenUrl:DEFAULT_MACBOOK_SCREEN,screenUpdates:0,presentation:front?'front':'cabinet',screenSeparation:.003}};
 },[scene,initial,front]);
 useEffect(()=>{
  let cancelled=false;const image=new Image();
  const update=async()=>{try{await image.decode();}catch{return;}if(cancelled)return;asset.draw(image);asset.map.needsUpdate=true;asset.meta.screenUrl=screenUrl;asset.meta.screenUpdates++;invalidate();};
  image.src=screenUrl;void update();return()=>{cancelled=true;};
 },[screenUrl,asset,invalidate]);
 useEffect(()=>()=>{asset.map.dispose();asset.owned.forEach(m=>m.dispose());},[asset]);
 return <group name="macbook-cabinet" dispose={null} userData={asset.meta} onClick={onClick?e=>{e.stopPropagation();onClick();}:undefined}><primitive object={asset.object}/></group>;
}
