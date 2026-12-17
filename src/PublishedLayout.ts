import{useEffect,useMemo,useState}from'react';
import type{EditorState}from'./Editor';
import{copyLayout,DEFAULT_LAYOUT,validateLayout,type Layout}from'./layout';

const noop=()=>{};
const asyncNoop=async()=>{};
// Existing scene components read the same context, but the public site has
// no authoring mode, draft storage, uploads or layout mutations.
const readOnly:Omit<EditorState,'layout'>={
 enabled:false,setEnabled:noop,selected:null,setSelected:noop,
 history:[],dirty:false,error:'',busy:false,
 update:()=>false,begin:noop,finish:noop,undo:noop,
 save:asyncNoop,load:asyncNoop,exportLayout:asyncNoop,importLayout:asyncNoop,
 upload:async()=>undefined,uploadEasel:async()=>undefined,
 renameEasel:noop,moveEasel:()=>undefined,removeEasel:noop,
 reset:noop,resetOne:noop,remove:noop,
};
export function usePublishedLayout(notify:(message:string)=>void):EditorState{
 const[layout,setLayout]=useState<Layout>(()=>copyLayout(DEFAULT_LAYOUT));
 useEffect(()=>{
  const controller=new AbortController();
  fetch('/layout.json',{signal:controller.signal}).then(r=>r.ok?r.json():null).then(value=>{
   if(!controller.signal.aborted&&value?.items)setLayout(validateLayout(value));
  }).catch(()=>{if(!controller.signal.aborted)notify('网站布局未能载入，已使用默认布置。');});
  return()=>controller.abort();
 },[notify]);
 return useMemo(()=>({...readOnly,layout}),[layout]);
}
