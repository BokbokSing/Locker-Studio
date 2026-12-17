// Small cabinet previews only. Full-size sheets are fetched by the reader.
const root='/assets/architecture-20261117';
export const ARCHITECTURE_PROJECTS=[
 {id:'graduation',title:'建筑毕业设计',titleEn:'Graduation project',short:'毕业设计',shortEn:'Graduation',aspect:2048/1448,cover:`${root}/graduation-thumb.webp`},
 {id:'green',title:'绿色建筑设计',titleEn:'Green building design',short:'绿色建筑',shortEn:'Green building',aspect:1280/720,cover:`${root}/green-thumb.webp`},
 {id:'hostel',title:'青年旅馆设计',titleEn:'Youth hostel design',short:'青年旅馆',shortEn:'Youth hostel',aspect:7016/3569,cover:`${root}/hostel-thumb.webp`},
 {id:'museum',title:'博物馆设计',titleEn:'Museum design',short:'博物馆',shortEn:'Museum',aspect:6126/3444,cover:`${root}/museum-thumb.webp`},
 {id:'urban',title:'城市设计',titleEn:'Urban design',short:'城市设计',shortEn:'Urban design',aspect:6468/5360,cover:`${root}/urban-thumb.webp`},
] as const;
export type ArchitectureProjectId=typeof ARCHITECTURE_PROJECTS[number]['id'];
export const ARCHITECTURE_MODEL_PHOTO=`${root}/graduation-model-thumb.webp`;
export type ArchitectureBoardSheet={index:number;url:string;aspect:number};
// Cabinet display selections; indices refer to each project's full sheet set.
// Two landscape sheets share the board; portrait drawings use the full height.
export const ARCHITECTURE_BOARD_SHEETS:Record<ArchitectureProjectId,readonly ArchitectureBoardSheet[]>={
 graduation:[{index:8,url:`${root}/graduation-09-thumb.webp`,aspect:2048/1448},{index:9,url:ARCHITECTURE_MODEL_PHOTO,aspect:2048/1448}],
 green:[{index:1,url:`${root}/green-02-thumb.webp`,aspect:1280/1812}],
 hostel:[{index:0,url:`${root}/hostel-thumb.webp`,aspect:7016/3569},{index:1,url:`${root}/hostel-02-thumb.webp`,aspect:7016/4370}],
 museum:[{index:0,url:`${root}/museum-thumb.webp`,aspect:6126/3444}],
 urban:[{index:0,url:`${root}/urban-thumb.webp`,aspect:6468/5360}],
};
export function architectureBoardLayout(sheets:readonly ArchitectureBoardSheet[]){
 const gap=.045,maxHeight=1.57,slotHeight=(maxHeight-gap*(sheets.length-1))/sheets.length;
 const fitted=sheets.map(sheet=>({...sheet,width:Math.min(1.035,slotHeight*sheet.aspect)}));
 const total=fitted.reduce((h,s)=>h+s.width/s.aspect,0)+gap*(sheets.length-1);let top=total/2;
 return fitted.map(sheet=>{const height=sheet.width/sheet.aspect,y=top-height/2;top-=height+gap;return{...sheet,height,y};});
}
export const ARCHITECTURE_STUDIO={shelfY:-.49,lampBase:[-.46,-.472,-.13] as [number,number,number],lampTarget:[.10,-.467,-.36] as [number,number,number],lampPower:.66,poseDuration:460};
export const LAMP_POSES=[[1.22,-1.20],[.88,-.92],[.54,-.62]] as const;
