import {validateTrophies} from './trophies.js'
import {unzipSync,strFromU8} from 'fflate'
export function validate(bytes){
 let total=0
 const seen=new Set(),fail=msg=>{throw Error(msg)}
 if(bytes.length>=50e6)fail('Archive must be under 50 MB')
 const files=unzipSync(bytes,{filter:e=>{
 if(e.name.endsWith('/')&&!e.originalSize&&/^[\w/-]+$/.test(e.name))return false
 if(!/^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-][.\w-]*\.(html|js|mjs|css|json|png|jpg|jpeg|webp|gif|wav|ogg|mp3|glb|wasm|pck|bin|woff2|ico)$/.test(e.name)||e.name.includes('..')||seen.has(e.name)||e.name.length>160)fail('Unsafe file path or extension')
 seen.add(e.name)
 if((total+=e.originalSize)>=50e6||seen.size>300||e.compression!==0&&e.compression!==8)fail('Archive limits exceeded')
 return true
 }})
 if(!files['boss.json']||files['boss.json'].length>8192)fail('Missing or oversized manifest')
 const m=JSON.parse(strFromU8(files['boss.json']))
 for(const key of ['id','title','hook','dimension','engine','entry','kitMode','ageRating','controls','credits','aiDisclosure'])if(typeof m[key]!=='string'||!m[key].trim()||/[\x00-\x1f<>]/.test(m[key])||m[key].length>300)fail('Invalid '+key)
 if(!/^[a-z][a-z0-9-]{2,45}$/.test(m.id)||m.title.length>48||m.hook.length>140||!files[m.entry]||!m.entry.endsWith('.html')||!['2d','3d','4d'].includes(m.dimension)||!['Locked','Vault','Open'].includes(m.kitMode)||!['E','10+','13+'].includes(m.ageRating)||typeof m.deterministic!=='boolean'||!Array.isArray(m.allowedItemTags)||m.allowedItemTags.some(x=>typeof x!=='string'||!/^[a-z-]{1,24}$/.test(x))||!Number.isInteger(m.expectedSeconds)||m.expectedSeconds<1||m.expectedSeconds>180||!Number.isInteger(m.powerCap)||m.powerCap<0||m.powerCap>100)fail('Invalid boss contract')
 validateTrophies(m)
 const code=Object.keys(files).filter(x=>/\.(m?js|html)$/.test(x)).map(x=>strFromU8(files[x])).join(' ')
 for(const name of ['ready','start','hit','damage','phase','inputLog','win','lose'])if(!code.includes(name))fail('Missing SDK method '+name)
 return {manifest:m,files}
}
