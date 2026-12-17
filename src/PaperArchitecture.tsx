import {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Original, assembled-card studies. Reference links and simplifications are in
// /assets/paper-architecture-20261116/sources.json. Neither study uses a glass skin.
// The black plinth defines the X/Z footprint; its underside is exactly Y = 0.
type V = [number, number, number];
type PaperSet = {geometry: THREE.BufferGeometry; material: THREE.MeshStandardMaterial; name: string}[];
const v=(p:V)=>new THREE.Vector3(...p);
const white='#d5d9d5', pale='#cbd0cb', cut='#b2bab2', score='#a2aba2';

class CardAssembly {
  parts: THREE.BufferGeometry[][] = [[],[],[],[],[]];
  // Thin polygonal plates have separate front/back faces and visible cut edges.
  plate(points:V[], thickness=.009, tone=0) {
    const a=v(points[0]), normal=v(points[1]).sub(a).cross(v(points[2]).sub(a)).normalize();
    const front=points.map(p=>v(p).addScaledVector(normal,thickness/2));
    const back=points.map(p=>v(p).addScaledVector(normal,-thickness/2));
    const face=(vertices:THREE.Vector3[],bank:number)=>{
      const position:number[]=[],uv:number[]=[];
      for(let i=1;i<vertices.length-1;i++)for(const p of [vertices[0],vertices[i],vertices[i+1]]){
        position.push(p.x,p.y,p.z);uv.push((p.x+p.z)*3,p.y*3);
      }
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();this.parts[bank].push(g);
    };
    face(front,tone);face([...back].reverse(),tone);
    for(let i=0;i<points.length;i++) {const j=(i+1)%points.length;face([front[i],back[i],back[j],front[j]],2);}
  }
  box(center:V,size:V,tone=0) {
    const g=new THREE.BoxGeometry(...size).toNonIndexed();g.translate(...center);this.parts[tone].push(g);
  }
  bar(start:V,end:V,width=.006,depth=width,tone=0) {
    const a=v(start),b=v(end),g=new THREE.BoxGeometry(width,a.distanceTo(b),depth).toNonIndexed();
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize()));
    g.translate(...a.add(b).multiplyScalar(.5).toArray() as V);this.parts[tone].push(g);
  }
  cylinder(center:V,radius:number,height:number) {
    const g=new THREE.CylinderGeometry(radius,radius,height,16).toNonIndexed();g.translate(...center);this.parts[0].push(g);
  }
  build(prefix:string):PaperSet {
    const mats=[white,pale,cut,score,'#171a18'].map((color,i)=>new THREE.MeshStandardMaterial({
      name:`${prefix} / ${['white card faces','recessed white card','exposed cut edges','scored card joints','black mounting card'][i]}`,
      color,roughness:i===4?.94:.99,metalness:0,envMapIntensity:.12,
    }));
    return this.parts.flatMap((parts,i)=>{
      if(!parts.length)return [];
      const geometry=mergeGeometries(parts,false)!;parts.forEach(g=>g.dispose());
      geometry.computeBoundingBox();return [{geometry,material:mats[i],name:`${prefix}:${i}`}];
    });
  }
}

function horizontal(c:CardAssembly,x0:number,x1:number,y:number,z0:number,z1:number,t=.01,tone=0){
  c.plate([[x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0]],t,tone);
}
function wallX(c:CardAssembly,x0:number,x1:number,y0:number,y1:number,z:number,t=.012,tone=0){
  c.plate([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],t,tone);
}
function wallZ(c:CardAssembly,z0:number,z1:number,y0:number,y1:number,x:number,t=.012,tone=0){
  c.plate([[x,y0,z1],[x,y0,z0],[x,y1,z0],[x,y1,z1]],t,tone);
}
function curvedWall(c:CardAssembly,cx:number,cz:number,r:number,start:number,end:number,y0:number,y1:number){
  // Faceted at a paper-model scale: each sheet meets with a minute assembly joint.
  const segments=24;
  for(let i=0;i<segments;i++){
    const a=start+(end-start)*(i+.015)/segments,b=start+(end-start)*(i+.985)/segments;
    c.plate([[cx+r*Math.cos(a),y0,cz+r*Math.sin(a)],[cx+r*Math.cos(b),y0,cz+r*Math.sin(b)],
      [cx+r*Math.cos(b),y1,cz+r*Math.sin(b)],[cx+r*Math.cos(a),y1,cz+r*Math.sin(a)]],.009);
  }
}

function villaCards():PaperSet {
  const c=new CardAssembly();
  c.box([0,.016,0],[1.80,.032,1.05],4);
  // 1.40 x .82 upper envelope, with the pilotis set back from its edges.
  horizontal(c,-.706,.706,.253,-.414,.414,.018);
  const xs=[-.59,-.198,.198,.59],zs=[-.322,.322];
  for(const x of xs)for(const z of zs)c.cylinder([x,.143,z],.0125,.218);
  for(const z of [-.12,.12])c.cylinder([.20,.143,z],.0115,.218);
  // Recessed ground-floor service core has a curved arrival wall and open entry.
  horizontal(c,-.34,.37,.042,-.235,.225,.009,1);
  wallX(c,-.33,.28,.047,.244,-.225,.010,1);
  wallZ(c,-.224,.20,.047,.244,-.33,.010,1);
  wallZ(c,-.224,-.01,.047,.244,.33,.010,1);
  curvedWall(c,.09,-.035,.243,.10,1.57,.048,.242);
  wallX(c,-.33,-.10,.048,.244,.208,.010,1);
  // The first-floor facade is cut into wall strips around real open window bands.
  for(const z of [-.408,.408]){
    wallX(c,-.70,.70,.264,.355,z);
    wallX(c,-.70,.70,.454,.503,z);
    for(const x of [-.683,.683])wallX(c,x-.017,x+.017,.355,.454,z);
    for(let i=-3;i<=3;i++)c.box([i*.169,.403,z],[.005,.097,.009],1);
    // Sill and lintel project just enough to show the cut face of the card.
    c.box([0,.354,z],[1.40,.008,.018]);
  }
  for(const x of [-.70,.70]){
    wallZ(c,-.402,.402,.264,.355,x);
    wallZ(c,-.402,.402,.454,.503,x);
    for(let i=-2;i<=2;i++)c.box([x,.403,i*.143],[.009,.097,.005],1);
  }
  // Interior partitions add depth through the openings instead of dark painted strips.
  wallX(c,-.66,.12,.266,.486,-.12,.009,1);
  wallZ(c,-.36,-.125,.266,.486,.10,.009,1);
  wallZ(c,-.12,.36,.266,.486,-.19,.009,1);
  horizontal(c,-.69,-.18,.493,-.40,.40,.012);
  horizontal(c,-.17,.69,.493,-.40,-.10,.012);
  horizontal(c,.40,.69,.493,-.09,.40,.012);
  // Open hanging terrace: floor, paving scores and thin parapet sheets.
  horizontal(c,-.17,.39,.273,-.09,.398,.012,1);
  for(let i=0;i<5;i++)c.box([.10,.280,-.055+i*.095],[.53,.0015,.0015],3);
  for(let i=0;i<5;i++)c.box([-.145+i*.126,.280,.15],[.0015,.0015,.47],3);
  // Diagonal promenade ramp and its two upright card balustrades.
  c.plate([[-.125,.287,-.06],[.075,.287,-.06],[.075,.526,.32],[-.125,.526,.32]],.010);
  for(const x of [-.13,.08])c.plate([[x,.287,-.06],[x,.526,.32],[x,.610,.32],[x,.370,-.06]],.009);
  horizontal(c,-.135,.31,.527,.318,.394,.012);
  // Solarium screen: its curved sweep and a framed, genuinely empty landscape opening.
  curvedWall(c,.355,.082,.250,-Math.PI*.52,Math.PI*.57,.506,.714);
  wallX(c,-.25,.34,.507,.553,-.19,.010);
  wallX(c,-.25,.34,.680,.714,-.19,.010);
  wallX(c,-.25,-.215,.553,.680,-.19,.010);
  wallX(c,.305,.34,.553,.680,-.19,.010);
  c.cylinder([.343,.608,-.173],.011,.224);
  // Deliberately blank miniature planters, built from four cut-card walls.
  for(const [x,z] of [[-.43,.18],[-.43,-.25],[.49,-.25]]){
    horizontal(c,x-.075,x+.075,.509,z-.041,z+.041,.008,1);
    wallX(c,x-.08,x+.08,.51,.54,z-.045,.006);
    wallX(c,x-.08,x+.08,.51,.54,z+.045,.006);
    wallZ(c,z-.045,z+.045,.51,.54,x-.08,.006);
    wallZ(c,z-.045,z+.045,.51,.54,x+.08,.006);
  }
  return c.build('villa-savoye-paper');
}

function shrinkTriangle(points:V[],amount:number):V[]{
  const centre=points.reduce((a,p)=>a.add(v(p)),new THREE.Vector3()).multiplyScalar(1/points.length);
  return points.map(p=>v(p).lerp(centre,amount).toArray() as V);
}
function bankCards():PaperSet {
  const c=new CardAssembly();
  c.box([0,.0175,0],[.85,.035,.85],4);
  // Low, stepped podium reads as a separately folded sheet rather than a solid foot.
  horizontal(c,-.285,.285,.045,-.285,.285,.014);
  horizontal(c,-.239,.239,.063,-.239,.239,.014);
  const s=.197,y0=.084;
  type Foot = [number,number];
  const centre:Foot=[0,0],nw:Foot=[-s,-s],ne:Foot=[s,-s],se:Foot=[s,s],sw:Foot=[-s,s];
  const shafts:{foot:Foot[];tops:number[]}[]=[
    {foot:[nw,ne,centre],tops:[1.755,1.565,1.755]},
    {foot:[ne,se,centre],tops:[1.470,1.268,1.470]},
    {foot:[se,sw,centre],tops:[1.168,.982,1.168]},
    {foot:[sw,nw,centre],tops:[1.335,1.555,1.555]},
  ];
  for(let shaft=0;shaft<shafts.length;shaft++){
    const {foot,tops}=shafts[shaft];
    const roof=foot.map(([x,z],i)=>[x,tops[i],z] as V);
    // Four separate triangular card tubes meet along the diagonal plan seams.
    c.plate(shrinkTriangle(roof,.008),.009,shaft%2);
    for(let face=0;face<3;face++){
      const next=(face+1)%3, a=foot[face],b=foot[next],ta=tops[face],tb=tops[next];
      const A:V=[a[0],y0,a[1]],B:V=[b[0],y0,b[1]],T:V=[a[0],ta,a[1]],U:V=[b[0],tb,b[1]];
      const n=v(T).sub(v(A)).cross(v(B).sub(v(A))).normalize();
      // Offset into each tube leaves fine physical butt joints at shaft corners.
      const offset=(p:V,d:number):V=>v(p).addScaledVector(n,d).toArray() as V;
      const tiers=face===0?5:4;
      for(let row=0;row<tiers;row++){
        const t0=row/tiers,t1=(row+1)/tiers;
        const p0=v(A).lerp(v(T),t0).toArray() as V,p1=v(B).lerp(v(U),t0).toArray() as V;
        const p2=v(B).lerp(v(U),t1).toArray() as V,p3=v(A).lerp(v(T),t1).toArray() as V;
        const tris=row%2?[[p0,p1,p3],[p1,p2,p3]]:[[p0,p1,p2],[p0,p2,p3]];
        for(const tri of tris)c.plate(shrinkTriangle(tri,.014).map(p=>offset(p,-.003)),.007,(row+shaft)%3===0?1:0);
        if(face===0){
          // Raised, white cut-paper space-frame, with no reflective glass beneath.
          const q0=offset(p0,.004),q1=offset(p1,.004),q2=offset(p2,.004),q3=offset(p3,.004);
          c.bar(row%2?q1:q0,row%2?q3:q2,.009,.008);
          c.bar(q3,q2,.0055,.007);
          // Hairline scores describe paper folds at a restrained, legible density.
          for(let k=1;k<6;k++){
            const left=v(p0).lerp(v(p1),k/6).toArray() as V,right=v(p3).lerp(v(p2),k/6).toArray() as V;
            c.bar(offset(left,.0013),offset(right,.0013),.00075,.0013,2);
          }
        }
      }
      c.bar(offset(A,.004),offset(T,.004),.009,.008);
      c.bar(offset(T,.004),offset(U,.004),.009,.008);
    }
  }
  // Two square-section paper masts have a small folded collar and square-cut tips.
  // Each mast starts on the actual inclined crown plane, not its highest corner.
  // The square-cut tips fix the overall height at exactly 2.05.
  for(const [x,z] of [[-.108,-.140],[-.035,-.065]]){
    const roof=1.755-.190*(x-z)/(2*s);
    c.box([x,roof+.005,z],[.025,.018,.025]);
    c.box([x,(roof+2.05)/2,z],[.0065,2.05-roof,.0065]);
  }
  // Exposed entrance slots preserve a little daylight between podium and shafts.
  for(const x of [-.15,-.05,.05,.15])c.box([x,.075,.184],[.009,.023,.012],1);
  return c.build('bank-of-china-paper');
}

function PaperMeshes({data}:{data:PaperSet}){
  return <>{data.map(({geometry,material,name})=><mesh key={name} name={name} geometry={geometry} material={material} castShadow receiveShadow/>)}</>;
}

/** Including its blank black mounting card: width 1.80, height .72, depth 1.05. */
export function VillaSavoyeModel(){
  const data=useMemo(villaCards,[]);
  return <group name="villa-savoye-card-model"><PaperMeshes data={data}/></group>;
}

/** Including its blank black mounting card: width .85, height 2.05, depth .85. */
export function BankOfChinaModel(){
  const data=useMemo(bankCards,[]);
  return <group name="bank-of-china-card-model"><PaperMeshes data={data}/></group>;
}
