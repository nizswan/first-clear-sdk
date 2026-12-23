import {sdk} from '../sdk.js'
const canvas=document.querySelector('canvas'),c=canvas.getContext('2d')
let hp=20,t=0,last=0,active=false,angle=0,log=[],x=320,y=190
sdk.start(({seed})=>{hp=20;t=last=performance.now();active=true;angle=seed%360;log=[]})
function strike(){
 const now=performance.now()
 if(!active||now-last<230)return
 log.push([Math.round(now-t),1]);last=now
 hp--;sdk.hit(5)
 if(hp===10)sdk.phase(2)
 if(!hp){active=false;sdk.inputLog(log);sdk.win()}
}
canvas.onpointerdown=e=>{if(Math.hypot(e.offsetX*640/canvas.clientWidth-x,e.offsetY*400/canvas.clientHeight-y)<65)strike()}
onkeydown=e=>{if(e.code==='Space'&&!e.repeat)strike()}
function paint(now){
 const dt=active?(now-t)/1000:0
 c.fillStyle='#12101c';c.fillRect(0,0,640,400)
 for(let i=0;i<80;i++){c.fillStyle='#845448';c.fillRect(i*101%640,i*53%400,2,2)}
 c.strokeStyle='#983f2b';c.lineWidth=3;c.beginPath();c.ellipse(320,200,194,86,0,0,7);c.stroke()
 const a=dt*(hp>10?1.5:2.2)+angle
 x=320+194*Math.cos(a);y=200+86*Math.sin(a)
 for(let i=6;i>0;i--){c.beginPath();c.arc(x,y,i*10,0,7);c.fillStyle=now-last<110?'white':['','#ffed90','#ffc558','#ffab33','#ff852e','#fe5222','#cc3928'][i];c.fill()}
 c.fillStyle='#fff';c.font='bold 21px monospace';c.fillText('RED ORBIT',30,40);c.fillText(hp*5+'%',550,40)
 c.fillText(active?'TAP THE SUN    '+Math.ceil(20-dt)+'s':hp?'RED ORBIT':'CLEARED',188,365)
 if(dt>20){active=false;sdk.damage(100);sdk.inputLog(log);sdk.lose()}
 requestAnimationFrame(paint)
}
requestAnimationFrame(paint);sdk.ready()
