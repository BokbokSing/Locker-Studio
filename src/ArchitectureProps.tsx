import{useEffect,useLayoutEffect,useMemo,useRef}from'react';
import{useFrame,useThree}from'@react-three/fiber';
import{useTexture}from'@react-three/drei';
import * as THREE from'three';
import{SolidBox}from'./SolidBox';
import{useArchitecture}from'./ArchitectureState';
import{markSceneMotion,useSceneRuntime}from'./scene-runtime';

function rulerMarkings(){const c=document.createElement('canvas');c.width=192;c.height=1536;const x=c.getContext('2d')!;x.clearRect(0,0,c.width,c.height);x.strokeStyle=x.fillStyle='#3c4345';x.lineWidth=2;for(let i=0;i<=100;i++){const y=28+i*14.8;x.beginPath();x.moveTo(0,y);x.lineTo(i%10===0?78:i%5===0?51:28,y);x.stroke();if(i%10===0){x.font='23px sans-serif';x.fillText(String(i/10),96,y+8);}}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
export function ArchitectureTSquare(){
 const map=useMemo(rulerMarkings,[]);useEffect(()=>()=>map.dispose(),[map]);
 return <group name="architecture-t-square-model">
  <SolidBox args={[.087,1.94,.014]} position={[0,.97,0]} radius={.003} castShadow receiveShadow><meshStandardMaterial color="#c3c9c6" roughness={.48} metalness={.38}/></SolidBox>
  <mesh position={[0,.97,.0075]}><planeGeometry args={[.084,1.90]}/><meshStandardMaterial map={map} transparent roughness={.75} depthWrite={false}/></mesh>
  <SolidBox args={[.43,.092,.046]} position={[0,1.925,0]} radius={.006} castShadow receiveShadow><meshStandardMaterial color="#765442" roughness={.62}/></SolidBox>
  <mesh position={[0,1.922,.024]}><boxGeometry args={[.41,.012,.001]}/><meshStandardMaterial color="#9d7960" roughness={.7}/></mesh>
  {[-.065,.065].map(x=><mesh key={x} position={[x,1.925,.025]}><sphereGeometry args={[.006,8,6]}/><meshStandardMaterial color="#9da4a2" metalness={.8} roughness={.3}/></mesh>)}
 </group>;
}

function rolledPaper(length:number,seed:number){
 const thetaSegments=72,lengthSegments=5,positions:number[]=[],uv:number[]=[],indices:number[]=[],edge:THREE.Vector3[]=[];
 for(let j=0;j<=lengthSegments;j++)for(let i=0;i<=thetaSegments;i++){const t=i/thetaSegments,a=t*Math.PI*2*1.36+seed*.36,r=.052+t*.040,along=j/lengthSegments,z=(along-.5)*length+.004*Math.sin(a*2+seed)*Math.pow(Math.abs(along-.5)*2,3),px=r*Math.cos(a),py=r*Math.sin(a)*.94;positions.push(px,py,z);uv.push(along,t);if(j===lengthSegments)edge.push(new THREE.Vector3(px,py,z+.0003));}
 for(let j=0;j<lengthSegments;j++)for(let i=0;i<thetaSegments;i++){const a=j*(thetaSegments+1)+i,b=a+thetaSegments+1;indices.push(a,b,a+1,b,b+1,a+1);}
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();
 return{geometry,edge:new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge),72,.0014,3,false)};
}
export function DrawingRoll({url,length=.8,seed=0,name,onClick}:{url:string;length?:number;seed?:number;name:string;onClick:()=>void}){
 const map=useTexture(url),shape=useMemo(()=>rolledPaper(length,seed),[length,seed]);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 useEffect(()=>()=>{shape.geometry.dispose();shape.edge.dispose();},[shape]);
 return <group name={name} onClick={e=>{e.stopPropagation();onClick();}}>
  <mesh geometry={shape.geometry} castShadow receiveShadow><meshStandardMaterial color="#faf8ee" map={map} roughness={.97} side={THREE.DoubleSide}/></mesh>
  <mesh geometry={shape.edge}><meshStandardMaterial color="#e9dfc7" roughness={.98}/></mesh>
 </group>;
}
export function CurledDrawing({url,aspect,onClick}:{url:string;aspect:number;onClick:()=>void}){
 const map=useTexture(url),geometry=useMemo(()=>{const w=.70,d=w/aspect,g=new THREE.PlaneGeometry(w,d,20,20);g.rotateX(-Math.PI/2);const a=g.attributes.position;for(let i=0;i<a.count;i++){const z=a.getZ(i),t=(z+d/2)/d;a.setY(i,.002+.026*Math.pow(t,7)+.005*Math.sin(a.getX(i)*5)*Math.pow(t,3));}g.computeVertexNormals();return g;},[aspect]);map.colorSpace=THREE.SRGBColorSpace;
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 return <mesh name="architecture-working-sheet" position={[.16,-.472,-.36]} rotation={[0,-.10,0]} geometry={geometry} onClick={e=>{e.stopPropagation();onClick();}} castShadow receiveShadow><meshStandardMaterial map={map} color="#fffdf5" roughness={.95} side={THREE.DoubleSide}/></mesh>;
}
export function ArchitectureDrawingTube({interactive}:{interactive:boolean}){
 const studio=useArchitecture(),runtime=useSceneRuntime(),invalidate=useThree(s=>s.invalidate),cap=useRef<THREE.Group>(null),motion=useRef({at:0,from:0,to:0});
 const geometry=useMemo(()=>new THREE.LatheGeometry([new THREE.Vector2(.065,-.46),new THREE.Vector2(.075,-.46),new THREE.Vector2(.075,.46),new THREE.Vector2(.067,.46),new THREE.Vector2(.067,-.448)],24),[]);
 const strap=useMemo(()=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-.075,-.31,0),new THREE.Vector3(-.14,-.1,.02),new THREE.Vector3(-.15,.17,0),new THREE.Vector3(-.075,.33,0)]),24,.009,5,false),[]);
 useEffect(()=>()=>{geometry.dispose();strap.dispose();},[geometry,strap]);
 useLayoutEffect(()=>{const now=performance.now(),m=motion.current,t=Math.min(1,(now-m.at)/380),v=m.from+(m.to-m.from)*(t*t*(3-2*t));motion.current={at:now,from:v,to:studio.tubeOpen?1:0};markSceneMotion(runtime,true);invalidate();},[studio.tubeOpen,runtime,invalidate]);
 useFrame(()=>{const m=motion.current,t=Math.min(1,(performance.now()-m.at)/380),v=m.from+(m.to-m.from)*(t*t*(3-2*t));if(cap.current){cap.current.position.set(-v*.09,.47+v*.12,v*.02);cap.current.rotation.z=v*.45;}if(t<1)markSceneMotion(runtime,true);});
 return <group name="architecture-drawing-tube" position={[-.51,-1.17,-1.04]} rotation={[0,0,-.24]} onClick={e=>{e.stopPropagation();if(interactive)studio.toggleTube();}}>
  <mesh geometry={geometry} castShadow receiveShadow><meshStandardMaterial color="#354d4c" roughness={.68}/></mesh>
  <mesh geometry={strap} castShadow><meshStandardMaterial color="#252e31" roughness={.85}/></mesh>
  {[-.032,.026].map((x,i)=><mesh key={i} position={[x,.42,i*.02-.01]} castShadow><cylinderGeometry args={[.022,.023,.16,12,1,true]}/><meshStandardMaterial color="#efe7d3" roughness={.98} side={THREE.DoubleSide}/></mesh>)}
  <group ref={cap} name="architecture-tube-cap"><mesh castShadow><cylinderGeometry args={[.079,.079,.045,24]}/><meshStandardMaterial color="#263c3b" roughness={.65}/></mesh><mesh position={[0,.024,0]}><cylinderGeometry args={[.066,.066,.006,24]}/><meshStandardMaterial color="#3e5651" roughness={.6}/></mesh></group>
 </group>;
}
