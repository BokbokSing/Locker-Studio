import type { WebGLRenderer } from 'three';
const cache=new WeakMap<WebGLRenderer,boolean>();
export function softwareRenderer(renderer:WebGLRenderer){
 const known=cache.get(renderer);if(known!==undefined)return known;
 const context=renderer.getContext(),extension=context.getExtension('WEBGL_debug_renderer_info');
 const name=String(context.getParameter(extension?extension.UNMASKED_RENDERER_WEBGL:context.RENDERER));
 const software=/swiftshader|llvmpipe|softpipe|software|microsoft basic render/i.test(name);cache.set(renderer,software);return software;
}
