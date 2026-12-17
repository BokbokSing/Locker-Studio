import {useEffect,useMemo} from 'react';
import * as THREE from 'three';
import {SolidBox} from './SolidBox';

type Point=[number,number,number];
const V=(p:Point)=>new THREE.Vector3(...p);
export function surface(fn:(u:number,v:number)=>Point,nu=40,nv=24){
 const p:number[]=[],uv:number[]=[],ix:number[]=[];
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){p.push(...fn(i/nu,j/nv));uv.push(i/nu,j/nv);}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;ix.push(a,b,a+1,a+1,b,b+1);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;
}
export function Tube({points,radius=.004,color='#b9b9ad',metalness=0,closed=false}:{points:Point[];radius?:number;color?:string;metalness?:number;closed?:boolean}){
 const pointKey=points.flat().join(',');
 const g=useMemo(()=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(V),closed,'centripetal'),Math.max(16,points.length*5),radius,6,closed),[pointKey,radius,closed]);
 useEffect(()=>()=>g.dispose(),[g]);
 return <mesh geometry={g} castShadow><meshStandardMaterial color={color} roughness={metalness ? .34 : .87} metalness={metalness}/></mesh>;
}
export function Hanger({height,width}:{height:number;width:number}){
 const top=height-.15;
 return <group name="wooden-clothes-hanger">
  <Tube radius={.006} color="#b3b9b6" metalness={.8} points={[[0,top+.012,0],[0,top+.068,0],[.015,height-.010,0],[-.014,height+.013,0],[-.046,height-.002,0],[-.048,height-.033,0]]}/>
  <Tube radius={.017} color="#b48a56" points={[[-width,top-.115,0],[-width*.85,top-.081,.002],[-.055,top-.012,.008],[0,top,.008],[.055,top-.012,.008],[width*.85,top-.081,.002],[width,top-.115,0]]}/>
  <Tube radius={.009} color="#cba16a" points={[[-width,top-.115,0],[-width*.9,top-.143,0],[0,top-.149,0],[width*.9,top-.143,0],[width,top-.115,0]]}/>
 </group>;
}
export function ClothesRail(){return <group name="internship-clothes-rail" position={[0,1.45,-.35]}>
 <mesh rotation={[0,0,Math.PI/2]} castShadow><cylinderGeometry args={[.020,.020,1.49,24]}/><meshStandardMaterial color="#bfc3bd" metalness={.8} roughness={.28}/></mesh>
 {[-1,1].map(s=><group key={s} position={[s*.746,0,0]}><mesh rotation={[0,0,Math.PI/2]} castShadow><cylinderGeometry args={[.042,.042,.018,24]}/><meshStandardMaterial color="#a7aca6" metalness={.7} roughness={.35}/></mesh><mesh position={[-s*.018,0,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.026,.026,.035,20]}/><meshStandardMaterial color="#d5d7ce" metalness={.75} roughness={.3}/></mesh></group>)}
 </group>;}

export function InternshipHat(){return <group name="internship-hat" position={[-.38,1.535,-.35]} rotation={[.13,0,-.13]}>
 <mesh castShadow scale={[1,1,.88]}><cylinderGeometry args={[.114,.143,.125,48]}/><meshStandardMaterial color="#ddcaa0" roughness={.98}/></mesh>
 <mesh position={[0,-.058,0]} scale={[1,1,.88]} castShadow><cylinderGeometry args={[.235,.237,.014,64]}/><meshStandardMaterial color="#d3be8c" roughness={.98}/></mesh>
 <mesh position={[0,-.033,0]} scale={[1,1,.88]}><cylinderGeometry args={[.136,.143,.029,48]}/><meshStandardMaterial color="#55527e" roughness={.85}/></mesh>
 <Tube closed radius={.002} color="#bcaa7d" points={Array.from({length:49},(_,i)=>[.234*Math.cos(i/48*Math.PI*2),-.057,.206*Math.sin(i/48*Math.PI*2)])}/>
 </group>;}


const solePoint=(a:number,expand=0):Point=>{
 const z=.015+.335*Math.cos(a),w=.128+.013*Math.cos(a)-.021*Math.exp(-(((z+.20)/.09)**2));
 return[(w+expand)*Math.sin(a),0,z+expand*Math.cos(a)];
};
function soleGeometry(expand=0,depth=.033){
 const s=new THREE.Shape();for(let i=0;i<=80;i++){const p=solePoint(i/80*Math.PI*2,expand);if(i)s.lineTo(p[0],-p[2]);else s.moveTo(p[0],-p[2]);}s.closePath();
 const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:.008,bevelThickness:.006,bevelSegments:3,steps:1,curveSegments:24});g.rotateX(-Math.PI/2);return g;
}
const shoeUpper=(u:number,v:number):Point=>{
 const a=u*Math.PI*2,p=solePoint(a),inner:[number,number]=[.068*Math.sin(a),-.176+.095*Math.cos(a)],t=Math.sin(v*Math.PI/2);
 const x=THREE.MathUtils.lerp(p[0],inner[0],v),z=THREE.MathUtils.lerp(p[2],inner[1],v);
 // Low rounded toe, raised heel quarter and a real open collar, rather than a box upper.
 const y=.066+(.105+.054*(1-Math.cos(a)))*t+.016*Math.sin(v*Math.PI);
 return[x,y,z];
};
function Sneaker(){
 const g=useMemo(()=>({outsole:soleGeometry(.002,.025),midsole:soleGeometry(0,.038),upper:surface(shoeUpper,80,28),toe:surface((u,v)=>{const p=shoeUpper((1+(u-.5)*.44)%1,.06+v*.21);p[1]+=.0015;return p;},32,8),tongue:surface((u,v)=>{const z=.125-v*.275;return[(u-.5)*(.115-.015*v),.168+v*.089+.005*Math.cos(u*Math.PI*2),z];},16,20)}),[]);
 useEffect(()=>()=>Object.values(g).forEach(x=>x.dispose()),[g]);
 const collar=Array.from({length:49},(_,i)=>{const p=shoeUpper(i/48,1);return[p[0],p[1]+.002,p[2]] as Point;});
 return <group>
  <mesh geometry={g.outsole} position={[0,.006,0]} castShadow receiveShadow><meshStandardMaterial color="#7d7972" roughness={.88}/></mesh>
  <mesh geometry={g.midsole} position={[0,.029,0]} castShadow receiveShadow><meshStandardMaterial color="#eae5da" roughness={.82}/></mesh>
  <mesh geometry={g.upper} castShadow receiveShadow><meshStandardMaterial color="#d4d1c5" roughness={.93} side={THREE.DoubleSide}/></mesh>
  <mesh geometry={g.toe} castShadow><meshStandardMaterial color="#e4e0d5" roughness={.95} side={THREE.DoubleSide}/></mesh>
  <mesh geometry={g.tongue} castShadow><meshStandardMaterial color="#f0ece0" roughness={.98} side={THREE.DoubleSide}/></mesh>
  <mesh position={[0,.115,-.175]} scale={[.066,.039,.093]}><sphereGeometry args={[1,20,12]}/><meshStandardMaterial color="#45463f" roughness={1}/></mesh>
  <Tube points={collar} closed radius={.013} color="#a8aa9c"/>
  <Tube points={Array.from({length:41},(_,i)=>{const p=solePoint(i/40*Math.PI*2,.005);return[p[0],.056,p[2]];})} closed radius={.0024} color="#b8b3a6"/>
  {[-1,1].map(side=><group key={side}>
   <Tube points={[[side*.068,.251,-.16],[side*.076,.231,-.08],[side*.079,.203,.01],[side*.070,.176,.105]]} radius={.011} color="#c2beb3"/>
   <Tube points={[[side*.107,.17,-.24],[side*.121,.136,-.12],[side*.124,.107,.01],[side*.13,.095,.13]]} radius={.004} color="#b2b0a4"/>
   <Tube points={[[side*.121,.158,-.13],[side*.128,.125,-.025],[side*.131,.109,.105]]} radius={.014} color="#55527e"/>
   {[0,1,2,3,4].map(i=>{const z=.105-i*.052,y=.18+i*.014;return <mesh key={i} position={[side*.067,y,z]} rotation={[Math.PI/2-.32,0,0]}><torusGeometry args={[.008,.0025,5,12]}/><meshStandardMaterial color="#aaa99e" metalness={.55} roughness={.4}/></mesh>;})}
  </group>)}
  {[0,1,2,3].flatMap(i=>[-1,1].map(side=>{const z=.105-i*.052,y=.183+i*.014;return <Tube key={`${i}:${side}`} radius={.0045} color="#fcf7eb" points={[[side*.065,y,z],[0,y+.009,z-.023],[-side*.065,y+.014,z-.052]]}/>;}))}
  <Tube radius={.0045} color="#fcf7eb" points={[[0,.245,-.11],[-.045,.265,-.14],[-.055,.254,-.085],[0,.247,-.11],[.047,.266,-.14],[.053,.255,-.083],[0,.247,-.11],[.035,.238,-.04]]}/>
  <SolidBox position={[0,.22,-.272]} args={[.09,.055,.016]} radius={.006} rotation={[-.2,0,0]} castShadow><meshStandardMaterial color="#55527e" roughness={.87}/></SolidBox>
 </group>;
}
export function InternshipSneakers(){return <group name="internship-sneakers" position={[.05,-.48,-.21]} rotation={[0,.76,0]}>
 {[-1,1].map(side=><group key={side} name={`internship-sneaker:${side}`} position={[side*.195,0,side*.025]} rotation={[0,side*.06,0]}><Sneaker/></group>)}
 </group>;}
