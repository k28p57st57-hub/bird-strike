import {cpSync, mkdirSync, readdirSync, rmSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const dist=fileURLToPath(new URL('../dist/',import.meta.url)), asset=resolve(dist,'_restore43chase');
rmSync(asset,{recursive:true,force:true});
mkdirSync(asset);
for(const e of readdirSync(dist,{withFileTypes:true})){
 if(e.isFile()&&/\.(?:m?js|css|svg|png|webp|jpe?g)$/i.test(e.name))cpSync(resolve(dist,e.name),resolve(asset,e.name));
 if(e.isDirectory()&&e.name==='vendor')cpSync(resolve(dist,e.name),resolve(asset,e.name),{recursive:true});
}
console.log('Prepared immutable 4.3 restore assets at '+asset);
