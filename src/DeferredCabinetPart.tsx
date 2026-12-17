import{Suspense,startTransition,useEffect,useState,type ReactNode}from'react';
import{useLoading}from'./loading';
import{useSceneRuntime}from'./scene-runtime';

// Independent, short preparation batches after the first room frame.
// An early visit accelerates the batches without suspending siblings.
export function DeferredCabinetPart({name,order,active,children}:{name:string;order:number;active:boolean;children:ReactNode}){
 const{stage}=useLoading(),runtime=useSceneRuntime(),[mounted,setMounted]=useState(false);
 useEffect(()=>{
  if(mounted||(!active&&stage!=='ready'))return;
  let timer:number,cancelled=false;
  const prepare=()=>{
   if(cancelled)return;
   if(!active&&(document.hidden||runtime.doorsMoving||performance.now()<runtime.motionUntil)){timer=window.setTimeout(prepare,200);return;}
   startTransition(()=>setMounted(true));
  };
  timer=window.setTimeout(prepare,active?order*65:100+order*180);
  return()=>{cancelled=true;window.clearTimeout(timer);};
 },[mounted,active,stage,order,runtime]);
 return mounted?<Suspense fallback={null}><group name={`internship-ready:${name}`}>{children}</group></Suspense>:null;
}
