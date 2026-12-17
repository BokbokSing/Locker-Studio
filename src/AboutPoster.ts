import{ACCENT}from'./theme';
import * as THREE from'three';import{PROFILE_EMAILS,PROFILE_INTRO,PROFILE_TAGS}from'./profile-data';import{type Lang}from'./data';
export function wrapPrint(ctx:CanvasRenderingContext2D,text:string,x:number,y:number,width:number,lineHeight:number,words=false){let line='';const tokens=words?text.split(' ').map((t,i)=>i?' '+t:t):[...text];for(const token of tokens){if(line&&ctx.measureText(line+token).width>width){ctx.fillText(line,x,y);y+=lineHeight;line=token.trimStart();}else line+=token;}if(line){ctx.fillText(line,x,y);y+=lineHeight;}return y;}
export function makeAboutPoster(lang:Lang,image:CanvasImageSource){const c=document.createElement('canvas');c.width=1600;c.height=2020;const x=c.getContext('2d')!;x.fillStyle='#faf9f5';x.fillRect(0,0,c.width,c.height);
 x.fillStyle='#273c34';x.font='144px Georgia';x.fillText('Weiqing',100,340);x.fillText('Xu.',100,500);x.fillStyle=ACCENT;x.fillRect(105,565,130,5);
 x.fillStyle='#e7e5dc';x.fillRect(958,173,489,652);x.drawImage(image,965,180,475,633.333);
 x.fillStyle='#3b4843';x.font=lang==='zh'?'43px "Noto Sans CJK SC",sans-serif':'42px Georgia';wrapPrint(x,lang==='zh'?PROFILE_INTRO.zh:PROFILE_INTRO.en,105,980,1390,68,lang==='en');
 x.strokeStyle='#d6d9cf';x.lineWidth=2;x.beginPath();x.moveTo(105,1280);x.lineTo(1495,1280);x.stroke();x.fillStyle='#34584b';x.font='34px sans-serif';PROFILE_TAGS.forEach((tag,i)=>{x.fillText(tag,105+(i%2)*710,1370+Math.floor(i/2)*80);});
 x.fillStyle='#4c5550';PROFILE_EMAILS.forEach((email,i)=>{x.font=lang==='zh'?'29px sans-serif':'29px Georgia';x.fillText(lang==='zh'?email.zh:email.en,105,1650+i*140);x.font='35px sans-serif';x.fillText(email.address,105,1700+i*140);});
 const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=8;texture.name='Photographic personal introduction';return texture;}
