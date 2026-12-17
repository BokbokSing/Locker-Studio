export type InstrumentId='sax'|'flute'|'accordion'|'trumpet'|'violin'|'guitar'|'drum';
export type MapPoint={x:number;y:number};
export const MAP_SIZE={width:4,height:2.25,previewWidth:1.40} as const;
export const ROAD_WIDTH=.070;
export const INSTRUMENTS=[
 {id:'sax',zh:'萨克斯',en:'Saxophone',color:'#9b80cb',x:-.32,y:.665,park:'河畔花园',parkEn:'Riverside garden',piece:'A walk in colour',credit:'Seven-part arrangement'},
 {id:'flute',zh:'竹笛',en:'Bamboo flute',color:'#5cb5a4',x:.35,y:.625,park:'树荫公园',parkEn:'Grove park',piece:'A walk in colour',credit:'Seven-part arrangement'},
 {id:'accordion',zh:'手风琴',en:'Accordion',color:'#e68b78',x:-.34,y:-.27,park:'街角花园',parkEn:'Corner garden',piece:'A walk in colour',credit:'Seven-part arrangement'},
 {id:'trumpet',zh:'小号',en:'Trumpet',color:'#dfb853',x:.34,y:-.765,park:'阳光草坪',parkEn:'Sunny lawn',piece:'A walk in colour',credit:'Seven-part arrangement'},
 {id:'violin',zh:'小提琴',en:'Violin',color:'#db85a9',x:-1.525,y:.19,park:'弦音花园',parkEn:'String garden',piece:'A walk in colour',credit:'Seven-part arrangement'},
 {id:'guitar',zh:'木吉他',en:'Acoustic guitar',color:'#e9aa54',x:1.52,y:-.29,park:'木声花园',parkEn:'Acoustic garden',piece:'A walk in colour',credit:'Seven-part arrangement'},
 {id:'drum',zh:'手鼓',en:'Hand drum',color:'#4dbdbd',x:1.51,y:-.755,park:'节拍草坪',parkEn:'Rhythm lawn',piece:'A walk in colour',credit:'Seven-part arrangement'},
] as const;
export const SOURCE_BY_ID=Object.fromEntries(INSTRUMENTS.map(i=>[i.id,i])) as Record<InstrumentId,typeof INSTRUMENTS[number]>;
export type ParkData={id:InstrumentId;x:number;y:number;width:number;height:number;radius:number;trees:MapPoint[];benches:MapPoint[];entrance:MapPoint;gate:MapPoint;listening:MapPoint};
export const PARKS:ParkData[]=[
 {id:'sax',x:-.365,y:.665,width:.52,height:.37,radius:.045,trees:[{x:-.183,y:.108},{x:.165,y:.115},{x:-.195,y:-.088}],benches:[{x:.156,y:-.112}],entrance:{x:-.435,y:.43},gate:{x:-.435,y:.515},listening:{x:-.43,y:.575}},
 {id:'flute',x:.34,y:.625,width:.47,height:.31,radius:.075,trees:[{x:-.162,y:.073},{x:.158,y:.081},{x:.151,y:-.091}],benches:[{x:-.147,y:-.095}],entrance:{x:.295,y:.43},gate:{x:.295,y:.50},listening:{x:.285,y:.54}},
 {id:'accordion',x:-.345,y:-.275,width:.51,height:.35,radius:.040,trees:[{x:-.179,y:.104},{x:.166,y:.095},{x:.17,y:-.111}],benches:[{x:-.160,y:-.111}],entrance:{x:-.405,y:-.07},gate:{x:-.405,y:-.15},listening:{x:-.43,y:-.15}},
 {id:'trumpet',x:.34,y:-.755,width:.49,height:.32,radius:.060,trees:[{x:-.17,y:.092},{x:.159,y:.097},{x:-.167,y:-.09}],benches:[{x:.151,y:-.101}],entrance:{x:.285,y:-.55},gate:{x:.285,y:-.63},listening:{x:.23,y:-.635}},
];
PARKS.push(
 {id:'violin',x:-1.525,y:.19,width:.47,height:.35,radius:.065,trees:[{x:-.16,y:.10},{x:.15,y:.10},{x:.16,y:-.10}],benches:[{x:-.15,y:-.10}],entrance:{x:-1.45,y:.43},gate:{x:-1.45,y:.33},listening:{x:-1.625,y:.11}},
 {id:'guitar',x:1.52,y:-.29,width:.46,height:.33,radius:.045,trees:[{x:-.16,y:.10},{x:.16,y:.09},{x:-.16,y:-.10}],benches:[{x:.15,y:-.10}],entrance:{x:1.43,y:-.07},gate:{x:1.43,y:-.15},listening:{x:1.41,y:-.36}},
 {id:'drum',x:1.51,y:-.755,width:.46,height:.30,radius:.060,trees:[{x:-.16,y:.08},{x:.15,y:.08},{x:.15,y:-.09}],benches:[{x:-.15,y:-.09}],entrance:{x:1.43,y:-.55},gate:{x:1.43,y:-.62},listening:{x:1.405,y:-.81}},
);
// Align all seven lawns to their city-block centers. Their varied sizes and
// silhouettes remain, while trees, benches and instruments travel together.
const BLOCK_CENTERS:Record<InstrumentId,MapPoint>={sax:{x:-.35,y:.67},flute:{x:.315,y:.67},accordion:{x:-.35,y:-.31},trumpet:{x:.315,y:-.765},violin:{x:-1.53,y:.18},guitar:{x:1.525,y:-.31},drum:{x:1.525,y:-.765}};
for(const park of PARKS){
 const center=BLOCK_CENTERS[park.id],dx=center.x-park.x,dy=center.y-park.y;
 park.x=center.x;park.y=center.y;
 for(const p of [park.gate,park.listening]){p.x+=dx;p.y+=dy;}
 park.entrance.x+=dx; // Entrance stays on its street rather than moving off-road.
 const instrument=SOURCE_BY_ID[park.id];Object.assign(instrument,{x:instrument.x+dx,y:instrument.y+dy});
}
export const START_POINT:MapPoint={x:-.02,y:.62};
export const COMPACT_TOUR:InstrumentId[]=['sax','accordion','trumpet','flute'];
export const FULL_TOUR:InstrumentId[]=['sax','violin','accordion','trumpet','drum','guitar','flute'];
export const TOUR_DWELL=3.5;
export const inCompactWindow=(p:MapPoint)=>Math.abs(p.x)<.60&&Math.abs(p.y)<1.01;
export const WALK_SPEED=.18;
export const HEARING_RADIUS=.86;
export const STREET_X=[-1.83,-1.23,-.68,-.02,.65,1.22,1.83];
export const STREET_Y=[-.98,-.55,-.07,.43,.91];
export const MAP_NODES:MapPoint[]=STREET_Y.flatMap(y=>STREET_X.map(x=>({x,y})));
export const MAP_EDGES:[number,number][]=[];
for(let row=0;row<STREET_Y.length;row++)for(let col=0;col<STREET_X.length;col++){
 const n=row*STREET_X.length+col;
 if(col<STREET_X.length-1)MAP_EDGES.push([n,n+1]);
 if(row<STREET_Y.length-1)MAP_EDGES.push([n,n+STREET_X.length]);
}
export const distance=(a:MapPoint,b:MapPoint)=>Math.hypot(a.x-b.x,a.y-b.y);
export const parkFor=(id:InstrumentId)=>PARKS.find(p=>p.id===id)!;
export const instrumentDestination=(id:InstrumentId):MapPoint=>({...parkFor(id).listening});
export function parkAt(p:MapPoint){return PARKS.find(park=>{
 const x=Math.abs(p.x-park.x),y=Math.abs(p.y-park.y),r=park.radius+.008,w=park.width/2-.012,h=park.height/2-.012;
 return x<=w&&y<=h&&(x<=w-r||y<=h-r||Math.hypot(x-(w-r),y-(h-r))<=r);
 });}
export const CITY_BUILDINGS=(()=>{const list:{x:number;y:number;w:number;h:number;z:number;rot:number}[]=[];for(let r=0;r<STREET_Y.length-1;r++)for(let c=0;c<STREET_X.length-1;c++){
  const left=STREET_X[c]+.065,right=STREET_X[c+1]-.065,bottom=STREET_Y[r]+.061,top=STREET_Y[r+1]-.061,cx=(left+right)/2,cy=(bottom+top)/2,w=right-left,h=top-bottom;if(PARKS.some(p=>p.x>left&&p.x<right&&p.y>bottom&&p.y<top))continue;
  const seed=(r*7+c*11)%5;
  if(seed===0){list.push({x:left+w*.22,y:cy,w:w*.30,h:h*.77,z:.11,rot:0},{x:left+w*.65,y:bottom+h*.23,w:w*.53,h:h*.25,z:.075,rot:0},{x:left+w*.65,y:top-h*.15,w:w*.53,h:h*.18,z:.13,rot:0});}
  else if(seed===1){list.push({x:cx,y:cy,w:w*.79,h:h*.65,z:.083,rot:.025},{x:left+w*.20,y:top-h*.15,w:w*.25,h:h*.16,z:.15,rot:0});}
  else{for(let n=0;n<3;n++)list.push({x:left+w*(.17+n*.33),y:cy+(n%2?.014:-.018),w:w*.23,h:h*(n%2?.80:.64),z:.064+((r+c+n)%4)*.026,rot:n%2?.018:-.018});}
 }return list;})();

// Props and lawns are traversable; only rendered architecture has collision.
export function isObstacle(p:MapPoint){

 return CITY_BUILDINGS.some(b=>{const dx=p.x-b.x,dy=p.y-b.y,c=Math.cos(b.rot),s=Math.sin(b.rot);return Math.abs(dx*c+dy*s)<b.w/2+.012&&Math.abs(-dx*s+dy*c)<b.h/2+.012;});
}
export function isWalkable(p:MapPoint){return Math.abs(p.x)<=MAP_SIZE.width/2-.07&&Math.abs(p.y)<=MAP_SIZE.height/2-.075&&!isObstacle(p);}
export function clearSegment(a:MapPoint,b:MapPoint){
 if(!isWalkable(a)||!isWalkable(b))return false;
 // Exact segment / oriented-building intersection. Fixed-distance samples
 // could miss a thin corner when a park move changed a smoothed route.
 for(const box of CITY_BUILDINGS){
  const c=Math.cos(box.rot),s=Math.sin(box.rot),ax=(a.x-box.x)*c+(a.y-box.y)*s,ay=-(a.x-box.x)*s+(a.y-box.y)*c;
  const bx=(b.x-box.x)*c+(b.y-box.y)*s,by=-(b.x-box.x)*s+(b.y-box.y)*c;
  let lo=0,hi=1;
  for(const[p,d,r]of [[ax,bx-ax,box.w/2+.012],[ay,by-ay,box.h/2+.012]]){
   if(Math.abs(d)<1e-12){if(Math.abs(p)>r){lo=2;break;}}
   else{const t1=(-r-p)/d,t2=(r-p)/d;lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));}
  }
  if(lo<=hi)return false;
 }
 return true;
}
// A compact navigation grid covers the whole city, with shared building footprints.
const STEP=.04,NX=Math.round(MAP_SIZE.width/STEP)+1,NY=Math.round(MAP_SIZE.height/STEP)+1;
const nav:MapPoint[]=[],cells=new Map<number,number>(),neighbors:{node:number;cost:number}[][]=[];
for(let r=0;r<NY;r++)for(let c=0;c<NX;c++){
 const p={x:-MAP_SIZE.width/2+c*STEP,y:-MAP_SIZE.height/2+r*STEP};if(isWalkable(p)){cells.set(r*NX+c,nav.length);nav.push(p);}
}
for(const[key,id]of cells){neighbors[id]=[];const row=Math.floor(key/NX),col=key%NX;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){
 if(!dr&&!dc||col+dc<0||col+dc>=NX||row+dr<0||row+dr>=NY)continue;const next=cells.get((row+dr)*NX+col+dc);if(next!==undefined&&clearSegment(nav[id],nav[next]))neighbors[id].push({node:next,cost:STEP*Math.hypot(dr,dc)});
}}
export function snapToPath(p:MapPoint){
 if(isWalkable(p))return{...p,distance:0,edge:-1,t:0};
 let nearest:MapPoint=START_POINT,best=Infinity;
 for(const q of nav){const d=(p.x-q.x)**2+(p.y-q.y)**2;if(d<best){nearest=q;best=d;}}
 return{...nearest,distance:Math.sqrt(best),edge:-1,t:0};
}
function nearestNode(p:MapPoint,compact=false){let closest=-1,best=Infinity;for(let i=0;i<nav.length;i++){const d=(nav[i].x-p.x)**2+(nav[i].y-p.y)**2;if(d<best&&(!compact||inCompactWindow(nav[i]))&&clearSegment(p,nav[i])){closest=i;best=d;}}return closest;}
export function findRoute(start:MapPoint,target:MapPoint,compact=false):MapPoint[]{
 const a=snapToPath(start),b=snapToPath(target);if(compact&&(!inCompactWindow(a)||!inCompactWindow(b)))return[];if(distance(a,b)<.004)return[];if(clearSegment(a,b))return[{x:b.x,y:b.y}];
 const from=nearestNode(a,compact),to=nearestNode(b,compact);if(from<0||to<0)return[];
 const costs=new Float64Array(nav.length).fill(Infinity),prior=new Int32Array(nav.length).fill(-1),closed=new Uint8Array(nav.length),heap:{id:number;priority:number}[]=[];
 const push=(id:number,priority:number)=>{let i=heap.length;heap.push({id,priority});while(i>0){const parent=(i-1)>>1;if(heap[parent].priority<=priority)break;heap[i]=heap[parent];i=parent;}heap[i]={id,priority};};
 const pop=()=>{const first=heap[0],last=heap.pop()!;if(heap.length){let i=0;while(i*2+1<heap.length){let child=i*2+1;if(child+1<heap.length&&heap[child+1].priority<heap[child].priority)child++;if(heap[child].priority>=last.priority)break;heap[i]=heap[child];i=child;}heap[i]=last;}return first.id;};
 costs[from]=0;push(from,distance(nav[from],nav[to]));
 while(heap.length){const u=pop();if(closed[u])continue;closed[u]=1;if(u===to)break;for(const edge of neighbors[u]){if(compact&&!inCompactWindow(nav[edge.node]))continue;const g=costs[u]+edge.cost;if(g<costs[edge.node]){costs[edge.node]=g;prior[edge.node]=u;push(edge.node,g+distance(nav[edge.node],nav[to]));}}}
 if(!Number.isFinite(costs[to]))return[];const points:MapPoint[]=[{x:b.x,y:b.y}];for(let n=to;n!==from;n=prior[n]){if(n<0)return[];points.unshift(nav[n]);}points.unshift(nav[from]);
 const smooth:MapPoint[]=[];let anchor:MapPoint=a;for(let i=0;i<points.length;){let next=i;while(next+1<points.length&&clearSegment(anchor,points[next+1]))next++;smooth.push({...points[next]});anchor=points[next];i=next+1;}return smooth;
}
export function closestInstrument(p:MapPoint,current:InstrumentId|null=null){
 const ranked=INSTRUMENTS.map(i=>({id:i.id,d:distance(p,i)})).sort((a,b)=>a.d-b.d),first=ranked[0];if(first.d>HEARING_RADIUS)return null;
 if(current){const old=ranked.find(i=>i.id===current)!;if(old.d<HEARING_RADIUS&&old.d-first.d<.04)return current;}return first.id;
}
export const navigationStats={nodes:nav.length,step:STEP};

export function audibleInstruments(p:MapPoint){return INSTRUMENTS.map(i=>({id:i.id,d:distance(p,i)})).filter(i=>i.d<HEARING_RADIUS).sort((a,b)=>a.d-b.d).slice(0,2).map(i=>i.id);}
