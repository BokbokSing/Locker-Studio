import {useEffect,useState,type ImgHTMLAttributes} from 'react';
import {displayImage} from './display-images';
// Keep the display image visible while an explicitly requested detail image loads.
export function ResponsiveArtwork({src,detail=false,...props}:{src:string;detail?:boolean}&Omit<ImgHTMLAttributes<HTMLImageElement>,'src'>){
 const preview=displayImage(src),[full,setFull]=useState('');
 useEffect(()=>{if(!detail||preview===src||full===src)return;let alive=true;const image=new Image();image.onload=()=>{if(alive)setFull(src);};image.src=src;return()=>{alive=false;if(!image.complete)image.src='';};},[src,preview,detail,full]);
 return <img {...props} src={detail&&full===src?full:preview}/>;
}
