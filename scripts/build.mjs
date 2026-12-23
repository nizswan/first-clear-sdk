import {build} from 'vite'
import {readFileSync as read,writeFileSync as write,readdirSync,copyFileSync} from 'node:fs'
import {zipSync} from 'fflate'
import {validate} from '../validator.js'
const root=process.argv[2]||'example'
await build({root,base:'./',build:{outDir:process.cwd()+'/dist',emptyOutDir:true}})
copyFileSync(root+'/boss.json','dist/boss.json')
const zip=zipSync(Object.fromEntries(readdirSync('dist',{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>{const path=f.parentPath+'/'+f.name;return [path.slice(path.indexOf('dist/')+5),read(path)]})))
console.log(validate(zip).manifest.title)
write('boss.zip',zip)
