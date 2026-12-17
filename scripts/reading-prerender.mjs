import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {build} from 'esbuild';
const require=createRequire(import.meta.url);
export async function readingMarkup(root=fileURLToPath(new URL('..',import.meta.url))){
 const result=await build({entryPoints:[path.join(root,'src/reading-prerender.tsx')],bundle:true,platform:'node',format:'cjs',write:false,jsx:'automatic',external:['react','react/*','react-dom/*']});
 const module={exports:{}};new Function('require','module','exports',result.outputFiles[0].text)(require,module,module.exports);
 const books=JSON.parse(fs.readFileSync(path.join(root,'public/documents/catalog.json'),'utf8'));
 const json=JSON.stringify(books).replace(/</g,'\\u003c');
 return {html:module.exports.renderReading(books),catalog:json};
}
