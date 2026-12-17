import{useEffect,useMemo,useRef,type RefObject}from'react';
import{useFrame,useThree}from'@react-three/fiber';
import * as THREE from'three';
import{INSTRUMENTS,SOURCE_BY_ID,type InstrumentId}from'./sound-map-data';
import type{SoundMapEngine}from'./SoundMapEngine';
import{MusicSculpture}from'./MusicSculptures';
import{FIGURE_NAMES}from'./music-sculpture-data';
import{CapturedMusic}from'./CapturedMusic';
import{visibleMeshRaycast}from'./map-raycast';
type Frame={point:THREE.Vector3;tangent:THREE.Vector3;side:THREE.Vector3;normal:THREE.Vector3};
const NO_RAYCAST=()=>{};
const FIGURE_SIZES=[.67,1.28,.82,1.45,.72,1.17,.87,1.37];
export function createRibbonPath(id:InstrumentId,compact=false){
 const i=SOURCE_BY_ID[id],sign=i.x<0?-1:1,v=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
 const source=v(i.x+(id==='sax'?.060:id==='flute'?.125:id==='trumpet'?.12:0),i.y+(id==='sax'?-.04:id==='accordion'?.06:0),.23);
 // Leave the cabinet depth first; only then sweep sideways. The shared tangent
 // at the join prevents the sharp kinks of a point-interpolating path.
 const mouth=v(compact?THREE.MathUtils.clamp(source.x+sign*.16,-.52,.52):source.x+sign*.16,source.y+.10,1.38),joinTangent=v((mouth.x-source.x)*.30,.026,.32),endX=sign*(compact?1.18:2.42),endY=id==='sax'?-.10:id==='flute'?-.26:id==='accordion'?-.60:id==='violin'?.45:id==='guitar'?-.45:id==='drum'?.10:.30;
 const path=new THREE.CurvePath<THREE.Vector3>();path.add(new THREE.CubicBezierCurve3(source,source.clone().lerp(mouth,.30).setZ(.65),mouth.clone().sub(joinTangent),mouth));
 path.add(new THREE.CubicBezierCurve3(mouth,mouth.clone().add(joinTangent),v(sign*(compact?.72:Math.max(1.28,Math.abs(mouth.x)+.35)),id==='trumpet'?(compact?-1.10:-1.35):id==='accordion'?(compact?.40:.85):(compact?1.20:1.95),2.08),v(endX,endY,2.62)));
 return path;
}
function makeFrames(path:THREE.CurvePath<THREE.Vector3>,n:number){
 const frames:Frame[]=[],side=new THREE.Vector3(),prior=new THREE.Vector3(1,0,0);
 for(let j=0;j<=n;j++){const t=j/n,point=path.getPointAt(t),tangent=path.getTangentAt(t).normalize();side.set(tangent.y,-tangent.x,0);if(side.lengthSq()<.00001)side.copy(prior);side.normalize();if(j&&side.dot(prior)<0)side.negate();const normal=new THREE.Vector3().crossVectors(side,tangent).normalize();frames.push({point,tangent,side:side.clone(),normal});prior.copy(side);}return frames;
}

function Ribbon({id,engine,root,reduced,compact,interactive}:{id:InstrumentId;engine:SoundMapEngine;root:RefObject<THREE.Group|null>;reduced:boolean;compact:boolean;interactive:boolean}){
 const mobile=useThree(s=>s.size.width<700),avatar=useMemo(()=>({point:new THREE.Vector3(),scale:new THREE.Vector3()}),[]);
 const captureRaycast=function(this:THREE.Mesh,raycaster:THREE.Raycaster,hits:THREE.Intersection[]){if(root.current){const p=engine.state.dragging?engine.state.dragPosition:engine.state.position;avatar.point.set(p.x,p.y,.32);root.current.localToWorld(avatar.point);root.current.getWorldScale(avatar.scale);if(raycaster.ray.distanceToPoint(avatar.point)<(mobile?(compact?.11:.24):.078)*avatar.scale.x)return;for(const instrument of INSTRUMENTS){avatar.point.set(instrument.x,instrument.y,.20);root.current.localToWorld(avatar.point);if(raycaster.ray.distanceToPoint(avatar.point)<.165*avatar.scale.x)return;}}visibleMeshRaycast.call(this,raycaster,hits);};
 const group=useRef<THREE.Group>(null),mesh=useRef<THREE.Mesh>(null),figures=useRef<THREE.Group>(null),scratch=useMemo(()=>({p:new THREE.Vector3(),side:new THREE.Vector3(),normal:new THREE.Vector3(),tangent:new THREE.Vector3(),matrix:new THREE.Matrix4(),color:new THREE.Color()}),[]);
 const data=useMemo(()=>{const path=createRibbonPath(id,compact),n=144,positions=new Float32Array((n+1)*6),colors=new Float32Array((n+1)*8),indices:number[]=[];for(let j=0;j<n;j++){const a=j*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));geometry.setAttribute('color',new THREE.BufferAttribute(colors,4).setUsage(THREE.DynamicDrawUsage));geometry.setIndex(indices);return{path,n,geometry,frames:makeFrames(path,n),color:new THREE.Color(SOURCE_BY_ID[id].color),cream:new THREE.Color('#f5f1e8')};},[id,compact]);
 useEffect(()=>()=>data.geometry.dispose(),[data]);
 const at=(t:number,time:number)=>{const f=t*data.n,a=Math.floor(f),b=Math.min(data.n,a+1),u=f-a,A=data.frames[a],B=data.frames[b],s=scratch;s.p.copy(A.point).lerp(B.point,u);s.side.copy(A.side).lerp(B.side,u).normalize();s.tangent.copy(A.tangent).lerp(B.tangent,u).normalize();s.normal.copy(A.normal).lerp(B.normal,u).normalize();
  const envelope=Math.sin(t*Math.PI);if(!reduced){s.p.addScaledVector(s.normal,Math.sin(time*.47+t*5.5)*.023*envelope);s.p.y+=Math.sin(time*.35+t*4.0)*.018*envelope;s.side.applyAxisAngle(s.tangent,Math.sin(time*.22+t*3.6)*.13*envelope);}return s;
 };
 useFrame(()=>{const s=engine.state,reveal=s.reveal[id],energy=s.energy[id],bands=s.spectrum[id],time=s.time;const onMap=!compact||(Math.abs(SOURCE_BY_ID[id].x)<.62&&Math.abs(SOURCE_BY_ID[id].y)<1.0);if(group.current)group.current.visible=onMap&&reveal>.005;if(!onMap||reveal<=.005)return;
  const pos=data.geometry.attributes.position,col=data.geometry.attributes.color;
  for(let j=0;j<=data.n;j++){const t=j/data.n,f=at(t,time),visibleT=Math.min(1,t/Math.max(reveal,.02));const width=(.028+.34*Math.pow(visibleT,.88))*(1+energy*.035),fade=Math.min(1,Math.max(0,(reveal-t)*24)),alpha=(.58*(1-visibleT)+.13)*fade;scratch.color.copy(data.color).lerp(data.cream,visibleT*.60);
   for(let side=0;side<2;side++){const amount=(side?1:-1)*width*.5;pos.setXYZ(j*2+side,f.p.x+f.side.x*amount,f.p.y+f.side.y*amount,f.p.z+f.side.z*amount);col.setXYZW(j*2+side,scratch.color.r,scratch.color.g,scratch.color.b,alpha);}
  }
  pos.needsUpdate=true;col.needsUpdate=true;data.geometry.computeVertexNormals();data.geometry.setDrawRange(0,Math.ceil(reveal*data.n)*6);
  if(mesh.current)mesh.current.userData={source:id,reveal,rootWidth:.028,tipWidth:.368,tipOpacity:.13,extendsBeyondCabinet:true};
  figures.current?.children.forEach((o,index)=>{const speed=.052,phase=time*speed+index/8,cycle=Math.floor(phase),t=phase-cycle,key=`${id}:${index}:${cycle}`,kind=(index+cycle+INSTRUMENTS.findIndex(i=>i.id===id)*2)%8;
   o.visible=t>.065&&t<reveal-.018&&!s.captured.some(c=>c.key===key);if(!o.visible)return;const f=at(t,time),lift=.035+(index%3)*.016;o.position.copy(f.p).addScaledVector(f.normal,lift);scratch.matrix.makeBasis(f.side,f.tangent,f.normal);o.quaternion.setFromRotationMatrix(scratch.matrix);o.rotateY((reduced?0:time*.26)+index*.5);o.rotateZ((reduced?0:Math.sin(time*.6+index)*.18));
   const response=index%3===0?bands[0]:index%3===1?bands[1]:bands[2],edgeFade=Math.min(1,(t-.065)*14,(reveal-t)*18),size=FIGURE_SIZES[index]*(compact?.78:mobile?1.45:.98)*(1+response*.12+s.onset[id]*.055)*Math.max(0,edgeFade);o.scale.setScalar(size);if(index%3===0)o.position.addScaledVector(f.normal,bands[0]*.012);else if(index%3===1)o.rotateZ(bands[1]*.19);else o.rotateX(Math.sin(time*3+index)*bands[2]*.14);o.userData={figure:{key,source:id,kind:index%8,size:FIGURE_SIZES[index],origin:{x:o.position.x,y:o.position.y,z:o.position.z}},flowT:t,audioBand:index%3,reactivity:response,requestedKind:kind};
  });
 });
 return <group ref={group} name={`sound-ribbon:${id}`}>
  <mesh raycast={NO_RAYCAST} ref={mesh} name={`sound-ribbon-band:${id}`} geometry={data.geometry} frustumCulled={false} renderOrder={3}><meshStandardMaterial vertexColors roughness={.65} transparent side={THREE.DoubleSide} depthWrite={false}/></mesh>
  <group ref={figures}>{Array.from({length:8},(_,index)=><group key={index} name={`music-figure:${id}:${index}`} onPointerDown={interactive?e=>{e.stopPropagation();e.nativeEvent.stopImmediatePropagation();}:undefined} onClick={interactive?e=>{e.stopPropagation();if(e.delta<7){const figure=(e.eventObject as THREE.Group).userData.figure;if(figure)engine.capture(figure);}}:undefined} onPointerOver={interactive?e=>{e.stopPropagation();document.body.style.cursor='pointer';}:undefined} onPointerOut={()=>{document.body.style.cursor='auto';}}>
   <MusicSculpture kind={index}/><mesh raycast={captureRaycast} name={`capture-hit:${id}:${index}`} position={[0,0,.025]}><sphereGeometry args={[mobile&&!compact?.18:.122,10,8]}/><meshBasicMaterial transparent opacity={0} colorWrite={false} depthWrite={false}/></mesh>
  </group>)}</group>
 </group>;
}
export function SoundRibbons({engine,root,reduced=false,compact=false,interactive=false}:{engine:SoundMapEngine;root:RefObject<THREE.Group|null>;reduced?:boolean;compact?:boolean;interactive?:boolean}){return <group name="music-ribbons" userData={{style:'Kandinsky-inspired tactile musical forms',figureNames:FIGURE_NAMES}}>{INSTRUMENTS.map(i=><Ribbon key={i.id} id={i.id} engine={engine} root={root} reduced={reduced} compact={compact} interactive={interactive}/>)}<CapturedMusic engine={engine} root={root} compact={compact} interactive={interactive} reduced={reduced}/></group>;}
