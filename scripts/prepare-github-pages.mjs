import fs from'node:fs';
import path from'node:path';

// Vite handles its generated chunk URLs. Public content and the embedded
// static demos also contain explicit root URLs, which need the same prefix.
const directory=path.resolve(process.argv[2]??'dist-pages');
const base=process.argv[3]??'/XuWeiqing.github.io/';
if(!/^\/[A-Za-z0-9._/-]+\/$/.test(base)||base.includes('..'))throw Error('Invalid Pages base path');
if(!fs.existsSync(path.join(directory,'index.html')))throw Error('Build the Pages output first');
const extensions=new Set(['.html','.js','.mjs','.css','.json','.svg','.txt','.webmanifest']);
const resource=/(?<=["'`(=\s])\/(assets|documents|apps|demos|media)(?=\/|["'`?#\s)<>]|$)/g;
const rootFile=/(?<=["'`(=\s])\/(layout\.json|favicon\.svg)(?=["'`?#\s)<>]|$)/g;
let changed=0,references=0;
function walk(folder){for(const item of fs.readdirSync(folder,{withFileTypes:true})){
 const file=path.join(folder,item.name);
 if(item.isDirectory()){walk(file);continue;}
 if(!extensions.has(path.extname(file).toLowerCase()))continue;
 const before=fs.readFileSync(file,'utf8');
 const replace=(_match,name)=>{references++;return base+name;};
 const after=before.replace(resource,replace).replace(rootFile,replace);
 if(after!==before){fs.writeFileSync(file,after);changed++;}
}}
walk(directory);
fs.writeFileSync(path.join(directory,'.nojekyll'),'');
console.log(JSON.stringify({directory,base,changedFiles:changed,prefixedReferences:references}));
