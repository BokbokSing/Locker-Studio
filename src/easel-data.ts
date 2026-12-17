import{PERSONAL}from'./personal-data';
export type EaselWork={id:string;title:string;titleEn?:string;url:string};
export const DEFAULT_EASEL_WORK:EaselWork[]=PERSONAL.easel.map((work,i)=>({id:work.id,title:`画作 ${String(i+1).padStart(2,'0')}`,titleEn:`Drawing ${String(i+1).padStart(2,'0')}`,url:work.url}));
export function validateEaselWork(raw:unknown):EaselWork[]{
 if(raw===undefined)return structuredClone(DEFAULT_EASEL_WORK);
 if(!Array.isArray(raw)||raw.length<1||raw.length>30)throw Error('画架需要保留1–30张作品');
 const ids=new Set<string>();return raw.map((v:EaselWork)=>{if(!v||typeof v.id!=='string'||ids.has(v.id)||typeof v.title!=='string'||v.title.length>120||v.titleEn!==undefined&&(typeof v.titleEn!=='string'||v.titleEn.length>180)||typeof v.url!=='string'||! /^(\/assets\/|\/documents\/|\/layout-assets\/|data:image\/(png|jpeg|webp);base64,)/.test(v.url))throw Error('画架作品格式不正确');ids.add(v.id);return{id:v.id,title:v.title,titleEn:v.titleEn,url:v.url};});
}
