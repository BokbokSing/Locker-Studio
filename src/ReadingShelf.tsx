import{ArrowLeft,ArrowRight,ExternalLink}from'lucide-react';
import{label,type Lang}from'./data';
import type{Book}from'./Panels';
import{inLibraryScope,ARCHIVE_PROJECT_IDS,type LibraryScope}from'./archive-content';

export function Library({books,lang,onRead,scope='all',onScopeChange,onArchitecture}:{books:Book[];lang:Lang;onRead:(id:string)=>void;scope?:LibraryScope;onScopeChange?:(scope:LibraryScope)=>void;onArchitecture?:()=>void}){
 const items=books.filter(book=>inLibraryScope(book.id,scope)).sort((a,b)=>scope==='projects'?ARCHIVE_PROJECT_IDS.findIndex(id=>id===a.id)-ARCHIVE_PROJECT_IDS.findIndex(id=>id===b.id):0),title=scope==='academics'?label(lang,'学业材料','Academic records'):scope==='research'?label(lang,'研究论文与手稿','Research papers & manuscripts'):scope==='projects'?label(lang,'项目图册与报告','Project folios & reports'):label(lang,'资料架','Reading');
 return <div className="library panel-pad" data-library-scope={scope}>
  {scope!=='all'&&onScopeChange&&<button className="library-scope-back float-pill" onClick={()=>onScopeChange('all')}><ArrowLeft size={15}/>{label(lang,'全部资料','All reading')}</button>}
  <h2>{title}</h2>
  <div className="book-shelf">{items.map((b,i)=><button className={`book-cover book-${i}`} key={b.id} onClick={()=>onRead(b.id)} data-testid={`book-${b.id}`}>
   {b.cover?<img className="publication-cover-image" src={b.cover} alt="" loading="lazy"/>:<span className="book-topline">WEIQING XU / {b.type.toUpperCase()}</span>}
   <strong>{label(lang,b.title,b.titleEn)}</strong><span className="book-line"/>
   <span className="book-summary">{label(lang,b.summary,b.summaryEn)}</span>
   <span className="book-bottom">{String(b.pageCount).padStart(2,'0')} {label(lang,'页','PAGES')} <ArrowRight size={17}/></span>
  </button>)}
  {scope==='all'&&onArchitecture&&<button className="book-cover book-architecture" data-testid="book-architecture" onClick={onArchitecture}>
   <img className="publication-cover-image" src="/assets/architecture-20261117/graduation-09-thumb.webp" alt="" loading="lazy"/>
   <strong>{label(lang,'建筑图纸','Architectural drawings')}</strong><span className="book-line"/>
   <span className="book-bottom">{label(lang,'五组建筑作品','Five architecture projects')}<ArrowRight size={17}/></span>
  </button>}
  </div>
  {(scope==='all'||scope==='research')&&<div className="publication-list"><h3>{label(lang,'已发表的合著研究','Published collaborative research')}</h3>
   <a href="https://doi.org/10.3390/atmos14081306" target="_blank" rel="noreferrer"><span>Differences in Outdoor Thermal Comfort between Local and Non-Local Tourists in Winter in Tourist Attractions in a City in a Severely Cold Region<small>Atmosphere · 2023</small></span><ExternalLink size={14}/></a>
   <a href="https://doi.org/10.3390/su15097043" target="_blank" rel="noreferrer"><span>Constantly Tracking and Investigating People’s Physical, Psychological, and Thermal Responses in Relation to Park Strolling in a Severe Cold Region of China—A Case Study of Stalin Waterfront Park<small>Sustainability · 2023</small></span><ExternalLink size={14}/></a>
  </div>}
 </div>;
}
