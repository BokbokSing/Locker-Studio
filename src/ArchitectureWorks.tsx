import{lazy,Suspense,useEffect,useState}from'react';
import{MediaViewer}from'./MediaSheet';
import{label,type Lang}from'./data';
import{useArchitecture}from'./ArchitectureState';
import type{ArchitectureProjectId}from'./architecture-projects';
import'./architecture-works.css';
const RulerInspector=lazy(()=>import('./ArchitectureRulerInspector'));

type ArchitectureProject={id:string;title:string;titleEn:string;team:boolean;cover:string;pages:{url:string;width:number;height:number}[]};
export function ArchitectureWorks({lang,onClose}:{lang:Lang;onClose:()=>void}){
 const studio=useArchitecture(),[projects,setProjects]=useState<ArchitectureProject[]>([]),[error,setError]=useState(false),[retry,setRetry]=useState(0);
 useEffect(()=>{let live=true;setError(false);fetch('/assets/architecture-20261117/manifest.json').then(r=>{if(!r.ok)throw Error('architecture manifest');return r.json();}).then((data:{projects:ArchitectureProject[]})=>{if(!data.projects?.length||data.projects.some(p=>!p.pages?.length))throw Error('architecture pages');if(live)setProjects(data.projects);}).catch(()=>{if(live)setError(true);});return()=>{live=false;};},[retry]);
 const project=studio.view==='sheets'?projects.find(p=>p.id===studio.projectId):undefined;
 if(studio.view==='ruler')return <Suspense fallback={<div className="architecture-loading" role="status">{label(lang,'正在拿起 T 型尺…','Picking up the T-square…')}</div>}><RulerInspector lang={lang} onReturn={onClose}/></Suspense>;
 if(project)return <MediaViewer key={`${project.id}:${studio.initialPage}`} selection={{kind:'architecture',index:Math.min(studio.initialPage,project.pages.length-1)}} items={project.pages} lang={lang} title={label(lang,project.title,project.titleEn)} onReturn={studio.showIndex}/>;
 if(!projects.length)return <div className="architecture-loading" role="status">{error?<><p>{label(lang,'建筑图纸暂时未能载入。','The architectural drawings could not load.')}</p><button className="float-pill" onClick={()=>setRetry(n=>n+1)}>{label(lang,'重新载入','Try again')}</button></>:label(lang,'正在整理建筑图纸…','Opening the architectural drawings…')}</div>;
 return <div className="architecture-index" data-media-save="restricted"><section className="architecture-index-sheet" data-close-subject>
  <h2>{label(lang,'建筑作品','Architecture')}</h2>
  <div className="architecture-project-grid">{projects.map((p,i)=><button className="architecture-project" data-architecture-project={p.id} key={p.id} onClick={()=>studio.showProject(p.id as ArchitectureProjectId)} style={{rotate:`${[-.7,.6,-.45,.5,-.6][i%5]}deg`}}>
   <img src={p.cover} alt={label(lang,p.title,p.titleEn)} draggable={false}/>
   <span className="architecture-project-title">{label(lang,p.title,p.titleEn)}</span>
   <span className="architecture-project-meta">{p.pages.length} {label(lang,'张图纸','sheets')}{p.team&&<span>{label(lang,'团队作品','Team project')}</span>}</span>
  </button>)}</div>
 </section></div>;
}
