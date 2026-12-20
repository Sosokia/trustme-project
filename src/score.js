// Original chamber miniatures for the four reading rooms and the closing desk.
// The board keeps its long-form soundtrack. No recorded voices are synthesized.
let scoreRoom=-1,scoreBus,scoreTimer,scoreStep=0
const voicings=[
 [[50,57,65,69],[46,53,62,69],[48,55,64,67],[45,52,60,67]],
 [[40,47,55,62],[43,50,59,64],[38,45,57,64],[40,47,55,59]],
 [[48,55,63,70],[44,51,60,67],[41,48,56,63],[43,50,58,65]],
 [[38,45,53,60],[41,48,57,64],[36,43,52,60],[38,45,52,57]],
 [[50,57,64,65],[46,53,57,62],[41,48,57,64],[48,55,62,65]]
]
function scorePhrase(){
 if(!scoreBus||!audioCtx||scoreRoom<0)return
 const c=audioCtx,room=scoreRoom,bus=scoreBus,step=scoreStep++,chord=voicings[room][step%4]
 const bpm=[9,7,10,9,8][room],tone=[.98,.63,.54,.42,.9][room]
 function strike(midi,dt,decay,gain,pan){
 const t=c.currentTime+.03+dt
 const out=c.createStereoPanner();out.pan.value=pan;out.connect(bus)
 const parts=[[1,1],[2.002,.145*tone],[3.007,.06*tone],[4.011,.023*tone]]
 let pending=parts.length
 for(let [multiple,weight] of parts){
 let o=c.createOscillator(),v=c.createGain(),length=decay/Math.sqrt(multiple)
 o.frequency.value=440*2**((midi-69)/12)*multiple
 v.gain.setValueAtTime(.00001,t);v.gain.exponentialRampToValueAtTime(gain*weight,t+(room===3?.24:.042))
 v.gain.exponentialRampToValueAtTime(.00001,t+length)
 o.connect(v).connect(out);o.start(t);o.stop(t+length+.02)
 o.onended=()=>{o.disconnect();v.disconnect();if(!--pending)out.disconnect()}
 }
 }
 strike(chord[0],0,bpm*1.6,.105,-.2)
 strike(chord[1],.22,bpm*1.15,.053,.17)
 strike(chord[2],bpm*.27,bpm*.88,.06,-.34)
 if(step%3!==2)strike(chord[3],bpm*.42,bpm,.046,.33)
 if(room===1||room===4)strike(chord[step%2+1]+12,bpm*.69,3.8,.027,-.17)
 scoreTimer=setTimeout(scorePhrase,bpm*1000)
}
function mixRoom(){
 let target=state.page==='chapter'?state.index:['draft','question','proof','mail','cases','memo','cover'].includes(state.page)?4:-1
 if(prefs.mute||!playing||!prefs.master||!prefs.music)target=-1
 if(!window.AudioContext)return
 try{
 if(target!==scoreRoom){
 clearTimeout(scoreTimer)
 if(scoreBus){let prev=scoreBus;prev.gain.setTargetAtTime(0,audioCtx.currentTime,prefs.mute?.008:.18);setTimeout(()=>prev.disconnect(),1000)}
 scoreRoom=target;scoreStep=0;scoreBus=null
 if(target>=0){
 const c=audioCtx??=new AudioContext()
 if(c.state==='suspended')c.resume().catch(()=>{})
 scoreBus=c.createGain();scoreBus.gain.value=0;scoreBus.connect(c.destination);scorePhrase()
 }
 }
 if(scoreBus)scoreBus.gain.setTargetAtTime(prefs.music*prefs.master*(activeMedia&&!activeMedia.paused?.045:1),audioCtx.currentTime,.11)
 }catch{}
}
function rustle(){
 if(!audioCtx||prefs.mute||!prefs.master||!prefs.fx)return
 const c=audioCtx,t=c.currentTime,n=Math.floor(c.sampleRate*.36),buf=c.createBuffer(1,n,c.sampleRate),data=buf.getChannelData(0)
 for(let i=0;i<n;i++){let x=i/n;data[i]=(Math.random()*2-1)*Math.pow(Math.sin(Math.PI*x),2)*(.6+.2*Math.sin(x*22)+.12*Math.cos(x*54))}
 const f=c.createBiquadFilter(),v=c.createGain(),o=c.createBufferSource()
 o.buffer=buf;f.type='bandpass';f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(3600,t+.21);f.frequency.exponentialRampToValueAtTime(1400,t+.35)
 v.gain.value=prefs.master*prefs.fx*.27;o.connect(f).connect(v).connect(c.destination);o.start()
}
document.addEventListener('toggle',e=>{if(e.target.matches?.('details.fold')&&e.target.open)rustle()},true)
