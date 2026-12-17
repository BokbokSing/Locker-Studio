import{label,type Lang}from'./data';
import type{Book}from'./Panels';
export type DocumentLink={page:number;rect:[number,number,number,number];href:string;label:string;labelEn:string;bookId?:string;action?:'architecture'};
export type DocumentNavigation={onOpenDocument?:(id:string)=>void;onArchitecture?:()=>void;onAcademics?:()=>void};
export function DocumentLinks({book,index,lang,disabled=false,onOpenDocument,onArchitecture}:{book:Book;index:number;lang:Lang;disabled?:boolean}&DocumentNavigation){
 if(disabled||!book.links?.length)return null;
 return <div className="document-link-layer">{book.links.filter(link=>link.page===index).map((link,i)=><a key={i} className="document-page-link" data-document-link={link.bookId??link.action??'external'} href={link.href} title={label(lang,link.label,link.labelEn)} aria-label={label(lang,link.label,link.labelEn)} target={link.bookId||link.action||!/https?:/.test(link.href)?undefined:'_blank'} rel="noopener noreferrer" style={{left:`${link.rect[0]*100}%`,top:`${link.rect[1]*100}%`,width:`${link.rect[2]*100}%`,height:`${link.rect[3]*100}%`}} onPointerDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;if(link.bookId&&onOpenDocument){e.preventDefault();onOpenDocument(link.bookId);}else if(link.action==='architecture'&&onArchitecture){e.preventDefault();onArchitecture();}}}/>)}</div>;
}
