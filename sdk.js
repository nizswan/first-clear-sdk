// Both the parent and an asynchronously-loaded engine must be ready before start.
let nonce='',begin,loaded=false,announced=false,started=false,over=false
function emit(type,data=null){
 if(!nonce||over)return
 parent.postMessage({fc:1,type,nonce,data},'*')
 if(type==='win'||type==='lose')over=true
}
function ready(){
 if(nonce&&loaded&&begin&&!announced){announced=true;emit('ready')}
}
window.addEventListener('message',({source,data})=>{
 if(source!==parent||data?.fc!==1||typeof data.nonce!=='string'||data.nonce.length!==36)return
 if(data.type==='init'&&!nonce){nonce=data.nonce;ready()}
 if(announced&&!started&&data.nonce===nonce&&data.type==='start'&&Number.isInteger(data.seed)&&Array.isArray(data.loadout)){
  started=true
  emit('start')
  begin({seed:data.seed,loadout:data.loadout,hard:data.hard===true,noTop:data.noTop===true,...(Array.isArray(data.replay)?{replay:data.replay}:{})})
 }
})
export const sdk={
 ready:()=>{loaded=true;ready()},
 start:fn=>{if(typeof fn==='function'){begin=fn;ready()}},
 hit:n=>emit('hit',n),damage:n=>emit('damage',n),phase:n=>emit('phase',n),
 win:()=>emit('win'),lose:()=>emit('lose'),inputLog:log=>emit('inputLog',log)
}
window.FirstClear=sdk
