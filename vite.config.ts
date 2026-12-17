// @ts-expect-error Build-time JavaScript helper.
import {readingMarkup} from './scripts/reading-prerender.mjs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
// Next's static exports retain nested directory indexes. Vite's SPA fallback
// otherwise serves this gallery at a demo route during local development.
function demoIndexes():Plugin{
 const install=(server:any)=>server.middlewares.use((req:any,_res:any,next:()=>void)=>{
  const url=new URL(req.url||'/', 'http://localhost');
  if(/^\/demos\/(shoes|jerseys)(\/[a-zA-Z0-9_-]+)*\/?$/.test(url.pathname)){
   const path=url.pathname.replace(/\/$/,'')+'/index.html';
   req.url=path+url.search;
  }
  next();
 });
 return{name:'local-demo-indexes',configureServer(server){install(server);},configurePreviewServer(server){install(server);}};
}
export default defineConfig({
 plugins: [react(),demoIndexes(),{name:'static-research-reading',async transformIndexHtml(html,ctx){if(!ctx.filename.replaceAll('\\','/').endsWith('/reading/index.html'))return html;const rendered=await readingMarkup();return html.replace('<!-- READING_CONTENT -->',rendered.html).replace('<!-- READING_CATALOG -->',rendered.catalog);}}],
 server: { port: 4317 },
 build: {
  rollupOptions: { input:{main:'index.html',reading:'reading/index.html'},output: { onlyExplicitManualChunks:true, manualChunks(id) {
   if(id.includes('/node_modules/three/')) return 'three';
   if(id.includes('/node_modules/react/')||id.includes('/node_modules/react-dom/')||id.includes('/node_modules/scheduler/')) return 'react';
   if(id.includes('/node_modules/@react-three/')||id.includes('/node_modules/three-stdlib/')) return 'scene-tools';
  } } },
  chunkSizeWarningLimit: 800
 }
});
