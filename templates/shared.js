import {sdk} from '../sdk.js'
export function fight(){
 let hp=20,time=0,last=0,log=[]
 sdk.start(()=>{time=performance.now();log=[];hp=20})
 const attack=()=>{
 const now=performance.now()
 if(!time||now-last<250)return
 last=now;log.push([Math.round(now-time),1]);sdk.hit(5)
 if(--hp===10)sdk.phase(2)
 if(!hp){sdk.inputLog(log);sdk.win();time=0}
 }
 window.addEventListener('pointerdown',attack)
 window.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat)attack()})
 sdk.ready()
 return ()=>{if(time&&performance.now()-time>=20000){time=0;sdk.damage(100);sdk.inputLog(log);sdk.lose()}return hp}
}
