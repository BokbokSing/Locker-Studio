// Interface-level save controls, not access control or DRM. Display assets
// remain retrievable by the browser. Preserve downloads for presentations,
// research documents and CVs; design portfolios and drawing sheets are view-only.
const downloadableTypes=new Set(['slides','cv','thesis','paper','manuscript','report']);
export const canDownloadDocument=(document:{type:string})=>downloadableTypes.has(document.type);

export function installMediaSaveControls(){
 const editable=(el:Element)=>!!el.closest('input,textarea,[contenteditable="true"]');
 const restricted=(target:EventTarget|null)=>{
  if(!(target instanceof Element)||editable(target))return false;
  const scope=target.closest('[data-media-save]');
  if(scope?.getAttribute('data-media-save')==='allowed')return false;
  return !!target.closest('img,canvas')||!!scope;
 };
 const context=(event:Event)=>{
  // Keep link and text context menus, including copy email / open prototype.
  if(event.target instanceof Element&&event.target.closest('a')&&!event.target.closest('img,canvas'))return;
  if(restricted(event.target))event.preventDefault();
 };
 const drag=(event:DragEvent)=>{if(restricted(event.target))event.preventDefault();};
 const save=(event:KeyboardEvent)=>{
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='s'&&event.target instanceof Element&&!editable(event.target)){
   const drawing=document.querySelector('[data-media-save="restricted"]');
   if(drawing)event.preventDefault();
  }
 };
 document.addEventListener('contextmenu',context,true);
 document.addEventListener('dragstart',drag,true);
 document.addEventListener('keydown',save,true);
 return()=>{document.removeEventListener('contextmenu',context,true);document.removeEventListener('dragstart',drag,true);document.removeEventListener('keydown',save,true);};
}
