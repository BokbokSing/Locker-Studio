import{createContext,useCallback,useContext,useEffect,useState}from'react';
export const PLANT_NAMES=['小叶','团团','青芽'];
export type CareMode='idle'|'holding'|'pouring';
type Care={mode:CareMode;plant:number|null;wateredAt:number[];message:string;pick:()=>void;putDown:()=>void;choose:(index:number)=>void;wet:(index:number)=>void;finish:()=>void};
export const GardenCareContext=createContext<Care|null>(null);
export function useGardenCare(){return useContext(GardenCareContext)!;}
export function useGardenStudio(){
 const[mode,setMode]=useState<CareMode>('idle'),[plant,setPlant]=useState<number|null>(null),[message,setMessage]=useState('');
 const[wateredAt,setWateredAt]=useState<number[]>(()=>{try{const data=JSON.parse(localStorage.getItem('locker-plant-care-v1')||'[]');return[0,1,2].map(i=>Number.isFinite(data[i])?data[i]:0);}catch{return[0,0,0];}});
 useEffect(()=>{try{localStorage.setItem('locker-plant-care-v1',JSON.stringify(wateredAt));}catch{}},[wateredAt]);
 const pick=useCallback(()=>{setMode('holding');setPlant(null);setMessage('选一盆植物，给它浇一点水。');},[]);
 const putDown=useCallback(()=>{setMode('idle');setPlant(null);setMessage('');},[]);
 const choose=useCallback((index:number)=>{if(mode==='holding'){setPlant(index);setMode('pouring');setMessage(`正在给${PLANT_NAMES[index]}浇水…`);}else if(mode==='idle')setMessage('先拿起窗台上的浇水器。');},[mode]);
 const wet=useCallback((index:number)=>setWateredAt(previous=>previous.map((v,i)=>i===index?Date.now():v)),[]);
 const finish=useCallback(()=>{setMode('idle');setPlant(null);setMessage('浇好了，让它慢慢喝水。');},[]);
 return{mode,plant,wateredAt,message,pick,putDown,choose,wet,finish};
}
export function GardenTools({lang}:{lang:'zh'|'en'}){
 const care=useGardenCare(),zh=lang==='zh';
 return <aside className="garden-care-tools" aria-label={zh?'窗台植物':'Windowsill plants'}>
  <span role="status">{zh?care.message||'给窗台留一点绿。':care.mode==='pouring'?'A little water…':care.mode==='holding'?'Choose a plant.':'A little green by the window.'}</span>
  {care.mode==='idle'?<button onClick={care.pick}>{zh?'拿起浇水器':'Pick up the watering can'}</button>:care.mode==='holding'?<><div className="garden-plant-buttons">{PLANT_NAMES.map((name,i)=><button key={name} onClick={()=>care.choose(i)} aria-label={zh?`给${name}浇水`:`Water plant ${i+1}`}>{zh?name:`Plant ${i+1}`}</button>)}</div><button onClick={care.putDown}>{zh?'放回':'Put it down'}</button></>:<button onClick={care.putDown}>{zh?'停止浇水':'Stop watering'}</button>}
 </aside>;
}
