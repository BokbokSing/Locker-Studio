import{useEffect,useLayoutEffect,useRef,useState}from'react';
import{ExternalLink}from'lucide-react';
import{label,type Lang}from'./data';import{PERSONAL}from'./personal-data';
export type PixelWork={id:string;title:string;width:number;height:number;thumbUrl:string;url:string};
let galleryScroll=0;
let manifestPromise:Promise<PixelWork[]>|null=null;
function load(){return manifestPromise??=fetch('/assets/pixel-portfolio-20261116/manifest.json').then(r=>{if(!r.ok)throw Error('Pixel portfolio');return r.json();}).then(m=>{if(!Array.isArray(m.items)||!m.items.length)throw Error('Empty portfolio');return m.items as PixelWork[];}).catch(e=>{manifestPromise=null;throw e;});}
export function usePixelPortfolio(){
 const[items,setItems]=useState<PixelWork[]>([]),[error,setError]=useState(false);
 useEffect(()=>{let live=true;load().then(v=>{if(live)setItems(v);}).catch(()=>{if(live)setError(true);});return()=>{live=false;};},[]);
 return{items,error};
}
export function PixelPortfolio({lang,onOpen}:{lang:Lang;onOpen:(index:number)=>void}){
 const{items,error}=usePixelPortfolio(),root=useRef<HTMLDivElement>(null);
 useLayoutEffect(()=>{
  if(!items.length)return;const shell=root.current?.closest('.modal-shell');if(!shell)return;
  const saved=galleryScroll;let live=true,frame=0;shell.scrollTop=saved;
  // Multi-column fragmentation and cached image decoding can finish after the
  // first commit. Restore once after those sizes settle, before user scrolling.
  const images=[...root.current!.querySelectorAll('img')];
  Promise.allSettled(images.map(image=>image.decode())).then(()=>{if(live)frame=requestAnimationFrame(()=>{if(live)shell.scrollTop=saved;});});
  return()=>{live=false;cancelAnimationFrame(frame);};
 },[items.length]);
 const open=(index:number)=>{galleryScroll=root.current?.closest('.modal-shell')?.scrollTop??0;onOpen(index);};
 return <div ref={root} className="projects-panel panel-pad pixel-portfolio-panel"><h2>{label(lang,'像素艺术作品','Pixel art')}</h2>
 {!items.length&&<p role="status">{error?label(lang,'作品暂未载入，请重新打开。','The artwork could not load. Please reopen it.'):label(lang,'正在载入作品…','Loading artwork…')}</p>}
 <div className="finished-art-grid pixel-portfolio-grid">{items.map((work,index)=><button key={work.id} className="pixel-portfolio-piece" onClick={()=>open(index)} aria-label={label(lang,`查看像素作品 ${index+1}`,`View pixel artwork ${index+1}`)}><img src={work.thumbUrl} width={work.width} height={work.height} loading="eager" decoding="async" alt={label(lang,`像素作品 ${index+1}`,`Pixel artwork ${index+1}`)}/></button>)}</div>
 <a className="text-button" href={PERSONAL.xhsUrl} target="_blank" rel="noreferrer">{label(lang,'像素纤维球 · 小红书','Pixel Fiber Ball · Xiaohongshu')}<ExternalLink size={15}/></a>
 </div>;
}
