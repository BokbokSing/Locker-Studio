import type{CrayonStroke}from'./VisitorState';import{SHELL}from'./scene-layout';
// Paper/wax coverage is deterministic for each saved stroke, so repainting or
// reloading does not make the grain flicker. Distinct strokes can fill its gaps.
export function paintCrayon(canvas:HTMLCanvasElement,strokes:CrayonStroke[],scratch?:HTMLCanvasElement){
 const ctx=canvas.getContext('2d')!,layer=scratch??document.createElement('canvas');if(layer.width!==canvas.width)layer.width=canvas.width;if(layer.height!==canvas.height)layer.height=canvas.height;
 const ink=layer.getContext('2d')!,sx=canvas.width/SHELL.width,sy=canvas.height/SHELL.height;
 ctx.clearRect(0,0,canvas.width,canvas.height);
 for(const stroke of strokes){
  let seed=2166136261;for(const c of stroke.id)seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const grain=document.createElement('canvas');grain.width=grain.height=64;const g=grain.getContext('2d')!,image=g.createImageData(64,64);
  for(let i=0;i<image.data.length;i+=4){image.data[i]=image.data[i+1]=image.data[i+2]=255;const r=random();image.data[i+3]=r<.12?20:r<.35?95:150+Math.round(random()*105);}
  g.putImageData(image,0,0);
  ink.clearRect(0,0,canvas.width,canvas.height);ink.globalCompositeOperation='source-over';ink.globalAlpha=.88;ink.strokeStyle=ink.fillStyle=stroke.color;ink.lineCap='round';ink.lineJoin='round';ink.lineWidth=stroke.width*sx;
  ink.beginPath();let start=true;
  for(const p of stroke.points){if(!p){start=true;continue;}const x=p.x*sx,y=(SHELL.height/2-p.y)*sy;if(start){ink.moveTo(x,y);ink.lineTo(x+.025,y+.025);start=false;}else ink.lineTo(x,y);}
  ink.stroke();ink.globalAlpha=1;ink.globalCompositeOperation='destination-in';ink.fillStyle=ink.createPattern(grain,'repeat')!;ink.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(layer,0,0);
 }
}
