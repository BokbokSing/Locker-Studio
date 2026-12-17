import{useMemo,useLayoutEffect,useRef,useEffect}from'react';
import * as THREE from'three';
import{Tube}from'./InternshipProps';
const C={red:'#fa627f',blue:'#28bde0',yellow:'#f9d53f',ink:'#4c4179',cream:'#fff0bd',mint:'#49d6b4'};
function Clay({color,glass=false}:{color:string;glass?:boolean}){return <meshPhysicalMaterial color={color} roughness={glass?.30:.42} clearcoat={.30} clearcoatRoughness={.40} transparent={glass} opacity={glass?.78:1}/>;}
function Orb({p,r,color}:{p:[number,number,number];r:number;color:string}){return <mesh position={p} castShadow><sphereGeometry args={[r,18,14]}/><Clay color={color}/></mesh>;}
function Disc({p,r,color,rotation=[0,0,0],glass=false}:{p:[number,number,number];r:number;color:string;rotation?:[number,number,number];glass?:boolean}){return <mesh position={p} rotation={[Math.PI/2+rotation[0],rotation[1],rotation[2]]} castShadow><cylinderGeometry args={[r,r,.014,36]}/><Clay color={color} glass={glass}/></mesh>;}
function Ring({p,r,color,rotation=[0,0,0],arc=Math.PI*2,tube=.004}:{p:[number,number,number];r:number;color:string;rotation?:[number,number,number];arc?:number;tube?:number}){return <mesh position={p} rotation={rotation}><torusGeometry args={[r,tube,7,40,arc]}/><Clay color={color}/></mesh>;}
function Rod({a,b,color=C.ink,r=.003}:{a:[number,number,number];b:[number,number,number];color?:string;r?:number}){return <Tube points={[a,b]} radius={r} color={color}/>;}
function Wedge({p,scale=1,color,rotation=[0,0,0]}:{p:[number,number,number];scale?:number;color:string;rotation?:[number,number,number]}){
 const geometry=useMemo(()=>{const s=new THREE.Shape();s.moveTo(-.047,-.038);s.lineTo(.047,-.038);s.lineTo(-.006,.062);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:.023,bevelEnabled:true,bevelSize:.002,bevelThickness:.002,bevelSegments:2,steps:1});g.center();return g;},[]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 return <mesh position={p} geometry={geometry} scale={scale} rotation={rotation} castShadow><Clay color={color}/></mesh>;
}
const spiral=Array.from({length:55},(_,i)=>{const t=i/54,a=t*Math.PI*4.6,r=.010+t*.059;return[Math.cos(a)*r,Math.sin(a)*r,t*.033] as[number,number,number];});
export function MusicSculpture({kind}:{kind:number}){
 const k=kind%8,root=useRef<THREE.Group>(null);useLayoutEffect(()=>{root.current?.traverse(o=>{if(o instanceof THREE.Mesh)o.raycast=()=>{};});},[kind]);
 return <group ref={root} name={`kandinsky-form:${k}`}>
 {k===0&&<><Orb p={[-.016,-.006,.0]} r={.050} color={C.blue}/><Ring p={[0,.005,.005]} r={.082} color={C.yellow} rotation={[.45,-.45,.2]} tube={.006}/><Orb p={[.068,.049,.025]} r={.020} color={C.red}/><Rod a={[-.081,-.075,.016]} b={[.055,.094,.027]}/><Disc p={[-.069,.064,.018]} r={.025} color={C.cream}/></>}
 {k===1&&<><Wedge p={[-.013,0,0]} color={C.yellow} scale={1.25} rotation={[.15,-.25,-.19]}/><Ring p={[.012,-.008,.027]} r={.078} color={C.ink} rotation={[.2,.2,.6]} arc={Math.PI*1.45}/><Orb p={[.055,.047,.043]} r={.023} color={C.red}/><Rod a={[-.083,-.065,.035]} b={[.085,-.042,.052]} color={C.blue} r={.005}/></>}
 {k===2&&<><Disc p={[-.032,.018,0]} r={.061} color={C.blue} rotation={[.12,.2,0]}/><Disc p={[.034,-.018,.025]} r={.049} color={C.red} rotation={[-.2,-.2,0]} glass/><Ring p={[.038,.025,.045]} r={.048} color={C.ink}/><Orb p={[-.012,-.055,.043]} r={.019} color={C.yellow}/><Rod a={[-.086,.065,.04]} b={[.083,-.071,.06]}/></>}
 {k===3&&<>{[-1.5,-.5,.5,1.5].map((i,n)=><Rod key={i} a={[-.067,i*.027,.012+n*.006]} b={[.067,i*.027+.029,.012+n*.006]} r={.004}/>)}<Tube points={[[-.045,-.082,.04],[-.019,-.025,.057],[-.032,.035,.075],[.010,.081,.085]]} radius={.006} color={C.yellow}/><Orb p={[.047,-.065,.035]} r={.025} color={C.red}/><Wedge p={[.056,.064,.0]} scale={.55} color={C.blue}/></>}
 {k===4&&<><Tube points={spiral} radius={.0055} color={C.red}/><Rod a={[-.089,-.067,.015]} b={[.090,.065,.065]}/><Orb p={[.064,.067,.015]} r={.024} color={C.blue}/><Disc p={[-.068,.052,-.015]} r={.034} color={C.yellow}/></>}
 {k===5&&<><Wedge p={[0,0,0]} scale={1.65} color={C.cream} rotation={[.18,.25,.08]}/><Wedge p={[.027,.013,.031]} color={C.yellow} scale={.65} rotation={[.4,.25,-.18]}/><Ring p={[-.022,.005,.048]} r={.075} color={C.ink} arc={Math.PI*1.2} rotation={[.1,.2,-.2]}/><Disc p={[-.047,-.047,.028]} r={.029} color={C.blue}/><Orb p={[.062,-.047,.04]} r={.015} color={C.red}/></>}
 {k===6&&<><Ring p={[0,-.016,0]} r={.072} color={C.blue} arc={Math.PI*1.65} tube={.012} rotation={[.25,-.25,-.4]}/><Rod a={[-.082,-.064,.04]} b={[.087,.073,.071]} r={.004}/><Orb p={[.067,.070,.052]} r={.022} color={C.red}/><Disc p={[-.020,.055,.04]} r={.027} color={C.yellow}/><Orb p={[.012,-.046,.018]} r={.015} color={C.cream}/></>}
 {k===7&&<><mesh position={[-.031,-.018,0]} rotation={[Math.PI/2+.2,.1,-.2]} castShadow><cylinderGeometry args={[.035,.058,.064,24]}/><Clay color={C.red}/></mesh><Orb p={[.029,.038,.025]} r={.042} color={C.blue}/><Ring p={[.015,-.025,.055]} r={.076} color={C.ink} rotation={[.42,0,.25]}/><Rod a={[-.071,.074,.035]} b={[.075,-.059,.055]} color={C.yellow} r={.007}/><Orb p={[-.054,.07,.045]} r={.017} color={C.mint}/></>}
 </group>;
}
