import{STUDIO_MATERIALS as MAT}from'./studio-lighting';
import{useMemo}from'react';
import * as THREE from'three';
import{ContactPatch}from'./ContactPatch';
import{CAFE}from'./scene-layout';

// Reconstructed from the manufacturers' photographs and nominal dimensions.
// One metre is 1.95 studio units. These are original procedural display meshes.
export const CLASSIC_UNITS=1.95;
export const CLASSIC_TABLE={length:1.27*CLASSIC_UNITS,depth:.914*CLASSIC_UNITS,thickness:.019*CLASSIC_UNITS};

function woodFinish(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const ctx=canvas.getContext('2d')!,data=ctx.createImageData(256,256);
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  const u=x+Math.sin(y*.027)*4+Math.sin(y*.008)*9,g=Math.sin(u*.27)*5+Math.sin(u*1.51)*2+Math.sin(u*.071)*7,i=(y*256+x)*4;
  data.data[i]=118+g;data.data[i+1]=77+g*.75;data.data[i+2]=48+g*.5;data.data[i+3]=255;
 }
 ctx.putImageData(data,0,0);const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=4;
 return new THREE.MeshPhysicalMaterial({name:'Walnut / Noguchi study',map,metalness:0,roughness:MAT.woodRoughness,clearcoat:MAT.woodCoat,clearcoatRoughness:.30,envMapIntensity:.85});
}
function tableTop(){
 const s=new THREE.Shape();s.moveTo(-1.22,.18);
 s.bezierCurveTo(-1.22,.68,-.30,.90,.60,.80);
 s.bezierCurveTo(1.12,.72,1.33,-.28,1.13,-.53);
 s.bezierCurveTo(.82,-.96,.25,-.83,-.20,-.64);
 s.bezierCurveTo(-.73,-.45,-1.16,-.12,-1.22,.18);s.closePath();
 const bevel=.002,depth=CLASSIC_TABLE.thickness-2*bevel;
 const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3,curveSegments:36,steps:1});g.computeBoundingBox();
 const box=g.boundingBox!,cx=(box.min.x+box.max.x)/2,cy=(box.min.y+box.max.y)/2;
 g.translate(-cx,-cy,bevel);g.scale(CLASSIC_TABLE.length/(box.max.x-box.min.x),CLASSIC_TABLE.depth/(box.max.y-box.min.y),1);g.rotateX(-Math.PI/2);g.computeVertexNormals();
 return g;
}
function legProfile(){
 const s=new THREE.Shape();s.moveTo(-.08,.372);
 s.bezierCurveTo(-.35,.53,-.25,.72,-.03,.730);
 s.lineTo(1.20,.730);s.bezierCurveTo(1.34,.730,1.34,.58,1.29,.44);
 s.bezierCurveTo(1.23,.28,1.14,.025,1.07,.014);
 s.quadraticCurveTo(1.005,.005,.975,.05);s.lineTo(.82,.42);
 s.bezierCurveTo(.77,.565,.64,.567,.45,.565);s.lineTo(.08,.565);
 s.bezierCurveTo(-.08,.56,-.02,.43,-.08,.372);s.closePath();
 const g=new THREE.ExtrudeGeometry(s,{depth:.17,bevelEnabled:true,bevelSize:.014,bevelThickness:.014,bevelSegments:4,curveSegments:28,steps:1});
 g.computeBoundingBox();const box=g.boundingBox!,height=CAFE.tableTop-CLASSIC_TABLE.thickness;
 g.translate(0,-(box.min.y+box.max.y)/2,-.085);g.scale(1,height/(box.max.y-box.min.y),1);const p=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<p.count;i++)uv.setXY(i,p.getY(i)*1.7,p.getX(i)*1.1);uv.needsUpdate=true;g.computeVertexNormals();return g;
}
export function NoguchiTable(){
 const data=useMemo(()=>({top:tableTop(),leg:legProfile(),wood:woodFinish(),glass:new THREE.MeshPhysicalMaterial({name:'Clear 19 mm glass',color:'#f3faf7',roughness:MAT.glassRoughness,metalness:0,transparent:true,opacity:MAT.glassOpacity,depthWrite:false,ior:1.5,clearcoat:1,clearcoatRoughness:.055,envMapIntensity:1.15}),edge:new THREE.MeshPhysicalMaterial({name:'Polished glass edge',color:'#82a797',roughness:.10,metalness:0,transparent:true,opacity:.32,depthWrite:false,ior:1.5,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:1.15})}),[]);
 const joint:[number,number,number]=[-.47,(CAFE.tableTop-CLASSIC_TABLE.thickness)/2,-.39],yaw1=.20,yaw2=2.05;
 return <group name="noguchi-table-model">
  <mesh name="noguchi-glass-top" position={[0,CAFE.tableTop-CLASSIC_TABLE.thickness,0]} geometry={data.top} material={[data.glass,data.edge]}/>
  <group position={joint}>
   <mesh name="noguchi-wood-leg:0" rotation={[0,yaw1,0]} geometry={data.leg} material={data.wood} castShadow receiveShadow/>
   <mesh name="noguchi-wood-leg:1" rotation={[0,yaw2,Math.PI]} geometry={data.leg} material={data.wood} castShadow receiveShadow/>
  </group>
  <group position={[joint[0]+1.07*Math.cos(yaw1),.0007,joint[2]-1.07*Math.sin(yaw1)]}><ContactPatch size={[.22,.22]}/></group>
  <group position={[joint[0]-.60*Math.cos(yaw2),.0007,joint[2]+.60*Math.sin(yaw2)]} rotation={[0,yaw2,0]}><ContactPatch size={[1.24,.18]}/></group>
 </group>;
}
function porcelain(){return new THREE.MeshPhysicalMaterial({name:'TAC / white glazed porcelain',color:'#fbfcfa',metalness:0,roughness:MAT.ceramicRoughness,clearcoat:MAT.ceramicCoat,clearcoatRoughness:MAT.ceramicCoatRoughness,envMapIntensity:1.15});}
function lathe(points:number[][]){
 const curve=new THREE.SplineCurve(points.map(([r,y])=>new THREE.Vector2(r,y))),p=curve.getPoints(points.length*5);
 // Clamp only the radial coordinate at the centreline of closed profiles.
 p.forEach(v=>v.x=Math.max(0,v.x));return new THREE.LatheGeometry(p,64);
}
function spout(){
 const curve=new THREE.CubicBezierCurve3(new THREE.Vector3(-.115,.072,0),new THREE.Vector3(-.153,.091,0),new THREE.Vector3(-.165,.15,0),new THREE.Vector3(-.188,.175,0));
 const p:number[]=[],indices:number[]=[],rings=24,sides=24;
 // The inner last few rings and rim form a real hollow mouth.
 for(let part=0;part<2;part++)for(let i=0;i<=rings;i++){
  const t=part===0?i/rings:1-i/rings*.22,c=curve.getPoint(t),d=curve.getTangent(t),a=new THREE.Vector3(d.y,-d.x,0),r=(.043*(1-t)+.014*t)-(part===1?.003:0);
  for(let j=0;j<=sides;j++){const angle=j/sides*Math.PI*2;p.push(c.x+a.x*Math.cos(angle)*r,c.y+a.y*Math.cos(angle)*r,Math.sin(angle)*r*.90);}
 }
 const count=(rings+1)*(sides+1);
 for(let part=0;part<2;part++)for(let i=0;i<rings;i++)for(let j=0;j<sides;j++){
  const a=part*count+i*(sides+1)+j,b=a+sides+1;indices.push(a,b,a+1,b,b+1,a+1);
 }
 for(let j=0;j<sides;j++){const a=rings*(sides+1)+j,b=count+j;indices.push(a,b,a+1,b,b+1,a+1);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
function potHandle(){
 const s=new THREE.Shape();s.moveTo(.103,.139);s.bezierCurveTo(.117,.164,.116,.193,.139,.188);s.bezierCurveTo(.165,.180,.203,.141,.206,.111);s.bezierCurveTo(.213,.086,.169,.045,.134,.024);s.lineTo(.124,.038);s.bezierCurveTo(.154,.060,.196,.09,.193,.111);s.bezierCurveTo(.189,.133,.158,.165,.136,.169);s.bezierCurveTo(.126,.169,.127,.146,.118,.136);s.closePath();
 const g=new THREE.ExtrudeGeometry(s,{depth:.009,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:3,curveSegments:20,steps:1});g.translate(0,0,-.0045);return g;
}
function lidHandle(){
 const s=new THREE.Shape();s.moveTo(.028,.141);s.bezierCurveTo(.039,.151,.043,.178,.041,.186);s.quadraticCurveTo(.038,.193,.024,.193);s.lineTo(-.003,.191);s.quadraticCurveTo(-.014,.188,-.005,.185);s.lineTo(.025,.183);s.quadraticCurveTo(.032,.180,.029,.168);s.lineTo(.024,.143);s.closePath();
 const g=new THREE.ExtrudeGeometry(s,{depth:.006,bevelEnabled:true,bevelSize:.002,bevelThickness:.002,bevelSegments:3,curveSegments:16,steps:1});g.translate(0,0,-.003);return g;
}
export function TacTeapot(){
 const data=useMemo(()=>({body:lathe([[0,0],[.059,0],[.078,.006],[.086,.014],[.131,.029],[.150,.043],[.143,.075],[.122,.11],[.095,.134],[.062,.143],[.054,.141],[.049,.134],[0,.131]]),lid:lathe([[0,.154],[.025,.152],[.044,.148],[.057,.142],[.058,.139],[.055,.137],[0,.139]]),spout:spout(),handle:potHandle(),lidHandle:lidHandle(),glaze:porcelain()}),[]);
 return <group name="tac-teapot" position={[-.12,CAFE.tableTop+.001,-.12]} rotation={[0,.35,0]}>
  <group position={[0,.0002,0]}><ContactPatch size={[.17,.17]}/></group>
  <mesh name="tac-teapot-body" geometry={data.body} material={data.glaze} castShadow receiveShadow/>
  <mesh name="tac-teapot-spout" geometry={data.spout} material={data.glaze} castShadow receiveShadow/>
  <mesh name="tac-teapot-handle" geometry={data.handle} material={data.glaze} castShadow receiveShadow/>
  <mesh name="tac-teapot-lid" geometry={data.lid} material={data.glaze} castShadow receiveShadow/>
  <mesh name="tac-teapot-lid-handle" geometry={data.lidHandle} material={data.glaze} castShadow receiveShadow/>
 </group>;
}
function cupHandle(){
 const s=new THREE.Shape();s.moveTo(.087,.079);s.quadraticCurveTo(.111,.09,.124,.087);s.quadraticCurveTo(.132,.082,.139,.050);s.quadraticCurveTo(.144,.039,.129,.033);s.lineTo(.084,.013);s.lineTo(.084,.025);s.lineTo(.124,.042);s.quadraticCurveTo(.129,.045,.127,.051);s.lineTo(.117,.074);s.quadraticCurveTo(.110,.08,.091,.069);s.closePath();
 const g=new THREE.ExtrudeGeometry(s,{depth:.006,bevelEnabled:true,bevelSize:.002,bevelThickness:.002,bevelSegments:3,curveSegments:16,steps:1});g.translate(0,0,-.003);return g;
}
export function TacCup({index,position,yaw}:{index:number;position:[number,number,number];yaw:number}){
 const data=useMemo(()=>({bowl:lathe([[0,0],[.032,0],[.040,.004],[.063,.023],[.083,.053],[.0945,.091],[.0925,.094],[.0905,.091],[.080,.055],[.060,.028],[.034,.013],[0,.013]]),saucer:lathe([[0,.007],[.043,.007],[.063,.008],[.122,.016],[.152,.023],[.153,.020],[.148,.014],[.12,.006],[.062,0],[0,0]]),handle:cupHandle(),glaze:porcelain()}),[]);
 return <group name={`tac-cup:${index}`} position={position} rotation={[0,yaw,0]}>
  <group position={[0,.0004,0]}><ContactPatch size={[.12,.12]}/></group>
  <mesh name={`tac-saucer:${index}`} geometry={data.saucer} material={data.glaze} castShadow receiveShadow/>
  <group position={[0,.007,0]}>
   <mesh name={`tac-cup-bowl:${index}`} geometry={data.bowl} material={data.glaze} castShadow receiveShadow/>
   <mesh name={`tac-cup-handle:${index}`} geometry={data.handle} material={data.glaze} castShadow receiveShadow/>
   <mesh name={`tac-tea:${index}`} position={[0,.074,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.084,48]}/><meshPhysicalMaterial color="#8b6339" metalness={0} roughness={.12} clearcoat={.8}/></mesh>
  </group>
 </group>;
}
export function TacTeaService(){return <><TacTeapot/><TacCup index={0} position={[-.57,CAFE.tableTop+.0006,.18]} yaw={Math.PI+.35}/><TacCup index={1} position={[.36,CAFE.tableTop+.0006,.39]} yaw={-.40}/></>;}
