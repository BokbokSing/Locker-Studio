import{PERSONAL}from'./personal-data';
import{TOOL_RACK_DOOR,TOOL_OBSTACLES}from'./door-tools-data';
import{DEFAULT_EASEL_WORK,validateEaselWork,type EaselWork}from'./easel-data';
import { lockers } from './data';
import { SHELL, INITIAL_BEADS, BEAD_BOARD } from './scene-layout';
export type Anchor = 'wall'|'roof'|'inner:pixel'|`door:${string}`|`inside:${string}`;
export type Placement = {id:string;name:string;anchor:Anchor;kind:'label'|'image'|'star'|'object'|'frame'|'poster';position:[number,number,number];rotation:number;scale:number;size:[number,number,number];url?:string;lines?:string[];bg?:string;fg?:string};
export type Layout = {version:1;items:Placement[];easel?:EaselWork[]};
const item=(id:string,name:string,anchor:Anchor,kind:Placement['kind'],position:Placement['position'],size:Placement['size'],extra:Partial<Placement>={}):Placement=>({id,name,anchor,kind,position,size,rotation:0,scale:1,...extra});
const stickerInfo:Record<string,{lines:string[];size:[number,number,number];bg:string;fg?:string}>={wave:{lines:['∿ ∿ ∿','listen closely'],size:[.63,.38,.005],bg:'#e2d9c1'},book:{lines:['READ','ME'],size:[.47,.50,.005],bg:'#4c6055',fg:'#f3ecd8'},fox:{lines:['PAPER','VERSE'],size:[.54,.48,.005],bg:'#ebd5aa',fg:'#8a513d'},bolt:{lines:['↯','what if?'],size:[.49,.52,.005],bg:'#d4d1a4'},cursor:{lines:['↖','try it'],size:[.47,.47,.005],bg:'#dfd8c7'},house:{lines:['⌂','a sense of place'],size:[.66,.42,.005],bg:'#c3c5af'}};
const doors:Placement[]=lockers.flatMap((l,i)=>{
 const a:Anchor=`door:${l.id}`;
 if(l.locked||l.id==='ai')return [];
 const info=stickerInfo[l.sticker];
 const main=info?item(`sticker-${l.id}`,`${l.title} · 封面贴纸`,a,'label',[1.04,.035,.019],info.size,{...info,rotation:i%2?.10:-.09}):item(`sticker-${l.id}`,`${l.title} · 封面贴纸`,a,l.sticker==='duck'?'image':'star',[1.02,.015,.019],[.46,.46,.005],{url:l.sticker==='duck'?'/assets/pixel-duck.png':undefined,rotation:-.12});
 const extras:Placement[]=[];
 if(l.id==='pixel')extras.push(item(`star-${l.id}`,'星形贴纸',a,'star',[.38,1.08,.020],[.23,.23,.008],{bg:'#cbb55f',rotation:.17}));
 const badges:Record<string,[string,string,number][]>={voice:[['polyu','香港理工大学',.96]],apps:[['hkust','香港科技大学',.96]],space:[['neu','东北大学',.80],['hit','哈尔滨工业大学',1.18]]};
 (badges[l.id]??[]).forEach(([school,name,x])=>extras.push(item(`badge-${school}`,name,a,'image',[x,-1.05,.022],[.28,.28,.008],{url:school==='hkust'?'/assets/schools/hkust-emblem.svg':school==='hit'?'/assets/schools/hit.png':`/assets/schools/${school}-emblem.png`,rotation:.04})));
 return [...(['voice','objects','apps','future1'].includes(l.id)?[]:[main]),...extras];
});
export const DEFAULT_LAYOUT:Layout={version:1,items:[...doors,
 item('pixel-account-logo','像素纤维球账号标识','door:pixel','image',[.9,-.75,.023],[1,.5625,.005],{url:PERSONAL.accountLogo.url}),
 ...INITIAL_BEADS.map((p,i)=>item(`bead-${i}`,`像素挂件 ${i+1}`,'inner:pixel','image',[p.x,BEAD_BOARD.y+p.y*BEAD_BOARD.beadYScale,BEAD_BOARD.z+BEAD_BOARD.beadZ],[.42,.46,.015],{url:`/assets/pixel-${['duck','butterfly','jellyfish','crown','ship','elephant'][i]}.png`})),
 item('intro-poster','个人介绍主海报','wall','poster',[-7.60,1.0,-1.845],[2.85,3.60,.07]),
 item('fox','纸艺狐狸','inside:ai','object',[0,-.195,-.12],[.38,.68,.78]),
 item('paperverse-hamster','仓鼠纸模','inside:ai','object',[-.49,-.30,.08],[.34,.47,.34]),
 item('paperverse-corgi','柯基纸模','inside:ai','object',[.49,-.30,.08],[.36,.47,.40]),
 item('paperverse-certificate','获奖证书木相框','inside:ai','object',[-.31,.912,-.81],[.86,.64,.33]),
 item('paperverse-pet','纸模小白','inside:ai','object',[.45,.865,-.25],[.55,.55,.55]),
 item('blueprint','纸模案例图纸集','inside:ai','object',[.46,-.51,-.88],[.45,.036,.37]),
 item('laptop','MacBook · 项目演示','inside:ai','object',[0,-1.285,-.17],[1.18,.799,1.121]),
 item('books-archive','归档书籍','inside:archive','object',[0,-1.1215,-.60],[1.32,1.15,.45]),
 item('portfolio-archive','精选作品集','inside:archive','object',[0,1.2435,-.90],[1.32,.88,.45],{rotation:.04}),
 item('books-space','建筑书籍','inside:space','object',[0,-1.1215,-.70],[1.32,1.15,.45]),
 item('portfolio-space','建筑作品集','inside:space','object',[0,1.2435,-.90],[1.32,.88,.45]),
 item('maquette-space','建筑模型','inside:space','object',[.32,-1.19,-.10],[.62,.48,.35],{scale:.85}),
 item('phone','毛毡板上的手机','inner:pixel','object',[0,-.94,.078],[.35,.7583,.035],{scale:1.48}),
 item('roof-model','萨伏伊别墅 · 卡纸模型','roof','object',[-2.85,3.72,-.50],[1.80,.72,1.05],{rotation:.18,scale:.75}),
 item('roof-bank','香港中银大厦 · 卡纸模型','roof','object',[-.90,3.9215,-.75],[.85,2.05,.85],{rotation:-.18,scale:.46}),
 item('roof-plans','摊开建筑图与纸卷','roof','object',[2.65,3.58,-.74],[2.80,.26,1.36],{rotation:.02}),
 item('roof-books','旧速写本','roof','object',[.20,3.49,-.50],[.98,.10,.68],{rotation:-.08})
]};
export const copyLayout=(l:Layout):Layout=>structuredClone(l);
type Rect={x:number;y:number;w:number;h:number;angle?:number};
function corners(r:Rect){const c=Math.cos(r.angle??0),s=Math.sin(r.angle??0);return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>({x:r.x+x*r.w/2*c-y*r.h/2*s,y:r.y+x*r.w/2*s+y*r.h/2*c}));}
export function overlaps(a:Rect,b:Rect){const ca=corners(a),cb=corners(b);for(const p of [ca,cb])for(let i=0;i<2;i++){const nx=-(p[i+1].y-p[i].y),ny=p[i+1].x-p[i].x;const pa=ca.map(q=>q.x*nx+q.y*ny),pb=cb.map(q=>q.x*nx+q.y*ny);if(Math.max(...pa)<=Math.min(...pb)||Math.max(...pb)<=Math.min(...pa))return false;}return true;}
export function validPlacement(p:Placement,all:Placement[]):string|null{
 if(!Number.isFinite(p.scale)||p.scale<.20||p.scale>2.5||!p.position.every(Number.isFinite)||!Number.isFinite(p.rotation))return '尺寸或位置无效';
 const [x,y,z]=p.position;let [w,h,d]=p.size.map(v=>v*p.scale);const r={x,y,w:w+.035,h:h+.035,angle:p.rotation};
 if(p.anchor.startsWith('door:')){
  if(!lockers.some(l=>p.anchor===`door:${l.id}`))return '不存在的柜门';
  if(corners(r).some(q=>q.x<.045||q.x>SHELL.width-.045||q.y< -SHELL.height/2+.045||q.y>SHELL.height/2-.045))return '贴纸超出柜门边缘';
  if(Math.abs(z-.020)>.01)return '贴纸需要贴合柜门表面';
  const obstacles:Rect[]=[{x:SHELL.width/2,y:.59,w:1.08,h:.43},{x:SHELL.width/2,y:1.28,w:.34,h:.25},{x:.18,y:-.28,w:.22,h:.24},{x:.18,y:-.86,w:.20,h:.86},{x:1.14,y:-1.44,w:.70,h:.22}];
  if(p.anchor===`door:${TOOL_RACK_DOOR}`)obstacles.push(...TOOL_OBSTACLES);
  if(obstacles.some(o=>overlaps(r,o)))return '请避开通风口、把手、年份牌和卡槽';
  if(all.some(q=>q.id!==p.id&&q.anchor===p.anchor&&overlaps(r,{x:q.position[0],y:q.position[1],w:q.size[0]*q.scale,h:q.size[1]*q.scale,angle:q.rotation})))return '贴纸或徽章之间需要留一点空隙';
 }else if(p.anchor==='inner:pixel'){
  if(p.rotation!==0||p.scale!==(p.id==='phone'?1.48:1))return '毛毡板物件保留固定尺寸与朝向，只调整摆放位置';
  if(corners(r).some(q=>Math.abs(q.x)>.65||Math.abs(q.y)>1.56)||z<.04||z>.14)return '物件需要留在柜门内侧毛毡板上';
  if(all.some(q=>q.id!==p.id&&q.anchor===p.anchor&&overlaps(r,{x:q.position[0],y:q.position[1],w:q.size[0]*q.scale,h:q.size[1]*q.scale,angle:q.rotation})))return '请避开其他拼豆与手机';
 }else if(p.anchor==='wall'){
  if(corners(r).some(q=>q.x< -10||q.x> -4.84||q.y< -2.6||q.y>3.5)||Math.abs(z+1.845)>.01)return '相框需要留在左侧照片墙上';
  if(all.some(q=>q.id!==p.id&&q.anchor==='wall'&&overlaps(r,{x:q.position[0],y:q.position[1],w:q.size[0]*q.scale+.10,h:q.size[1]*q.scale+.10,angle:q.rotation})))return '相框之间需要留出距离';
 }else {
  const yaw=p.rotation,c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw));let bw=w*c+d*s,bd=w*s+d*c;if(p.kind!=='object'){bw=w*c+h*s;h=h*c+w*s;bd=d;}
  if(p.anchor==='roof'){
   if(Math.abs(x)+bw/2>4.70||z-bd/2< -1.63||z+bd/2>.10||y-h/2<3.42||y-h/2>3.50)return '物件需要放在柜顶范围内';
  }else if(p.anchor.startsWith('inside:')){
   if(!lockers.some(l=>p.anchor===`inside:${l.id}`))return '不存在的柜子';
   if(Math.abs(x)+bw/2>.765||y-h/2< -1.70||y+h/2>1.69||z-bd/2< -1.285||z+bd/2>.41)return '物件超出柜体内部空间';
   const shelves=p.anchor==='inside:ai'?[-.56,.57]:p.anchor==='inside:pixel'?[]:[.78];
   if(shelves.some(s=>y-h/2<s+.012&&y+h/2>s-.012))return '物件不能穿过隔板';
  }else return '未知的放置表面';
  if(all.some(q=>{if(q.id===p.id||q.anchor!==p.anchor||!['object','image'].includes(q.kind))return false;const [qw,qh,qd]=q.size.map(v=>v*q.scale),qc=Math.abs(Math.cos(q.rotation)),qs=Math.abs(Math.sin(q.rotation));const fw=q.kind==='object'?qw*qc+qd*qs:qw*qc+qh*qs,fh=q.kind==='object'?qh:qh*qc+qw*qs,fd=q.kind==='object'?qw*qs+qd*qc:qd;return Math.abs(x-q.position[0])<(bw+fw)/2-.015&&Math.abs(y-q.position[1])<(h+fh)/2-.015&&Math.abs(z-q.position[2])<(bd+fd)/2-.015;}))return '物件与另一件物品相交';
 }
 return null;
}
export function validateLayout(raw:unknown):Layout{
 const l=structuredClone(raw) as Layout;if(l?.version!==1||!Array.isArray(l.items)||l.items.length>180)throw Error('布局文件格式不正确');
 // Upgrade only the known replaced props from earlier exported layouts.
 // Authored images, door positions and all unrelated placements survive intact.
 const legacySizes:Record<string,number[]>={'books-archive':[1.32,.29,.69],'books-space':[1.32,.29,.69],'portfolio-archive':[.70,.86,.06],'portfolio-space':[.70,.86,.06],'roof-plans':[.68,.35,1.18]};
 const legacy=l.items.some(p=>p&&legacySizes[p.id]&&JSON.stringify(p.size)===JSON.stringify(legacySizes[p.id]));
 l.items=l.items.filter(p=>!p||!['frame-paperverse','frame-research','sensor','plant','voice-device','sticker-voice','sticker-objects','sticker-apps','sticker-future1'].includes(p.id));
 if(legacy){
  for(const p of l.items){const size=p&&legacySizes[p.id],original=p&&DEFAULT_LAYOUT.items.find(q=>q.id===p.id);if(size&&original&&JSON.stringify(p.size)===JSON.stringify(size)){p.size=[...original.size];p.position=[...original.position];p.scale=original.scale;p.rotation=original.rotation;}}
  const logo=DEFAULT_LAYOUT.items.find(p=>p.id==='pixel-account-logo')!;
  if(!l.items.some(p=>p.id===logo.id)&&!validPlacement(logo,[...l.items,logo]))l.items.push(structuredClone(logo));
 }
 const oldEasel=new Set(['paperverse-sheet','fox-template','pixel-sheet']);
 if(Array.isArray(l.easel)&&l.easel.some(w=>oldEasel.has(w.id))){const works=[...structuredClone(DEFAULT_EASEL_WORK),...l.easel.filter(w=>!oldEasel.has(w.id))];if(works.length<=30)l.easel=works;}
 // Prior pixel-board placements become door-mounted while unrelated edits survive.
 for(const p of l.items){if((p.id==='phone'||p.id.startsWith('bead-'))&&p.anchor==='inside:pixel'){const next=DEFAULT_LAYOUT.items.find(q=>q.id===p.id);if(next)Object.assign(p,structuredClone(next));}}
 const replacedRoof=l.items.some(p=>p.id==='roof-model'&&JSON.stringify(p.size)===JSON.stringify([1.36,.56,.76])||p.id==='roof-plans'&&JSON.stringify(p.size)===JSON.stringify([1.95,.30,1.18]));
 if(replacedRoof){for(const id of ['roof-model','roof-plans','roof-books']){const p=l.items.find(p=>p.id===id),next=DEFAULT_LAYOUT.items.find(p=>p.id===id);if(p&&next)Object.assign(p,structuredClone(next));}if(!l.items.some(p=>p.id==='roof-bank'))l.items.push(structuredClone(DEFAULT_LAYOUT.items.find(p=>p.id==='roof-bank')!));}
 // Replace only the superseded Paperverse props; all unrelated authored layout survives.
 const oldAi=l.items.some(p=>p.id==='fox'&&JSON.stringify(p.size)===JSON.stringify([.39,.73,.83]));
 if(oldAi){l.items=l.items.filter(p=>!['sticker-ai','star-ai','made-ideas'].includes(p.id));for(const next of DEFAULT_LAYOUT.items.filter(p=>p.anchor==='inside:ai')){const p=l.items.find(p=>p.id===next.id);if(p)Object.assign(p,structuredClone(next));else l.items.push(structuredClone(next));}}
 const oldCertificate=l.items.find(p=>p.id==='paperverse-certificate');
 if(oldCertificate&&JSON.stringify(oldCertificate.size)===JSON.stringify([.71,.53,.28])){Object.assign(oldCertificate,structuredClone(DEFAULT_LAYOUT.items.find(p=>p.id==='paperverse-certificate')!));const pet=l.items.find(p=>p.id==='paperverse-pet');if(pet&&JSON.stringify(pet.position)===JSON.stringify([.35,.865,-.25]))pet.position=[.45,.865,-.25];}
 const ids=new Set<string>();for(const p of l.items){if(typeof p.name!=='string'||p.name.length>120||typeof p.id!=='string'||ids.has(p.id)||!['image','label','star','object','frame','poster'].includes(p.kind)||typeof p.anchor!=='string'||!Array.isArray(p.position)||p.position.length!==3||!Array.isArray(p.size)||p.size.length!==3||!p.size.every(v=>Number.isFinite(v)&&v>0&&v<12))throw Error('布局内容无效');ids.add(p.id);const original=DEFAULT_LAYOUT.items.find(q=>q.id===p.id);if(original&&p.kind!==original.kind)throw Error('物件类型不可更改');if(!original&&!(p.kind==='frame'&&p.anchor==='wall'||p.kind==='image'&&p.anchor.startsWith('door:')))throw Error('新增图片需要贴在墙面或柜门上');if(['frame','image'].includes(p.kind)&&typeof p.url!=='string')throw Error('图片地址缺失');if(p.kind==='label'&&(!Array.isArray(p.lines)||p.lines.some(v=>typeof v!=='string'||v.length>300)))throw Error('标签内容无效');if(p.url&&!/^(\/assets\/|\/layout-assets\/|data:image\/(png|jpeg|webp);base64,)/.test(p.url))throw Error('图片路径不受支持');const error=validPlacement(p,l.items);if(error)throw Error(`${p.name}: ${error}`);}
 for(const p of DEFAULT_LAYOUT.items.filter(p=>p.kind==='object'||p.kind==='poster'||p.id.startsWith('bead-'))){const q=l.items.find(q=>q.id===p.id);if(!q||q.anchor!==p.anchor||q.kind!==p.kind||JSON.stringify(q.size)!==JSON.stringify(p.size)||(p.id.startsWith('bead-')&&q.url!==p.url))throw Error('项目物件不能跨柜移动或被替换');}
 for(const p of l.items.filter(p=>p.kind==='object'||p.kind==='poster'))if(!DEFAULT_LAYOUT.items.some(q=>q.id===p.id&&q.kind===p.kind))throw Error('不支持未知的三维物件');
 return {...l,easel:validateEaselWork(l.easel)};
}
