import{createContext,useCallback,useContext,useEffect,useState}from'react';import{DEFAULT_EASEL_WORK,type EaselWork}from'./easel-data';
export function useEaselStudio(works?:EaselWork[]){
 const items=works?.length?works:DEFAULT_EASEL_WORK,[index,setIndex]=useState(0),[inspecting,setInspecting]=useState(false);
 useEffect(()=>{if(index>=items.length)setIndex(Math.max(0,items.length-1));},[index,items.length]);
 const step=useCallback((delta:number)=>setIndex(i=>(i+delta+items.length)%items.length),[items.length]);
 return{items,index:Math.min(index,items.length-1),setIndex,inspecting,setInspecting,step};
}
export const EaselContext=createContext<ReturnType<typeof useEaselStudio>|null>(null);export function useEasel(){return useContext(EaselContext)!;}
