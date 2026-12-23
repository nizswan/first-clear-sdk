// No worklet or remote assets. Activate the audio context on the first gesture.
let audio
function unlock(){
 if(!globalThis.AudioContext)return
 audio??=new AudioContext()
 if(audio.state==='suspended')audio.resume().catch(()=>{})
}
addEventListener('pointerdown',unlock)
addEventListener('keydown',unlock)
window.BellAudio={
 strike(hit,remaining){
  if(!audio||audio.state!=='running')return
  const root=hit?(remaining>9?330:440):73
  for(const ratio of [1,2.01,3.89,5.1]){
   const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime
   osc.type=hit?'sine':'triangle'
   osc.frequency.value=root*ratio
   gain.gain.setValueAtTime(0,now)
   gain.gain.linearRampToValueAtTime(0.15/ratio,now+0.006)
   gain.gain.exponentialRampToValueAtTime(0.0001,now+1.8/Math.sqrt(ratio))
   osc.connect(gain).connect(audio.destination)
   osc.start(now)
   osc.stop(now+2)
  }
 }
}
