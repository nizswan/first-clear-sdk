let nonce='',begin
const emit=(type,data=null)=>{if(nonce)parent.postMessage({fc:1,type,nonce,data},'*')}
window.addEventListener('message',({source,data})=>{
 if(source!==parent||data?.fc!==1||typeof data.nonce!=='string'||data.nonce.length!==36)return
 if(data.type==='init'){nonce=data.nonce;emit('ready')}
 if(data.nonce===nonce&&data.type==='start'&&Number.isInteger(data.seed)&&Array.isArray(data.loadout)){
 emit('start');begin?.({seed:data.seed,loadout:data.loadout})
 }
})
export const sdk={ready:()=>emit('ready'),start:fn=>{begin=fn},hit:n=>emit('hit',n),damage:n=>emit('damage',n),phase:n=>emit('phase',n),win:()=>emit('win'),lose:()=>emit('lose'),inputLog:log=>emit('inputLog',log)}
window.FirstClear=sdk
