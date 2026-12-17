// Music and effects are independent. All foley shares one context and noise buffer.
let effectsBus,noiseBuffer,ambience,sceneTimer,duckTimer,duck=1
function effectsReady(){
 if(!enabled||document.hidden||!window.AudioContext)return false
 audio??=new AudioContext()
 if(audio.state==='suspended')audio.resume()
 if(!effectsBus){
  effectsBus=audio.createGain()
  effectsBus.connect(audio.destination)
 }
 return true
}
function duckMusic(ms){
 if(!enabled||document.hidden||!musicGain)return
 clearTimeout(duckTimer)
 duck=.42
 musicGain.gain.setTargetAtTime(musicLevel/100*duck,audio.currentTime,.055)
 duckTimer=setTimeout(restoreMusic,ms)
}
function restoreMusic(){
 clearTimeout(duckTimer)
 duck=1
 if(musicGain)musicGain.gain.setTargetAtTime(musicLevel/100,audio.currentTime,.24)
}
function note(hz,vol,len,delay=0,wave='sine',to=hz,bus=effectsBus){
 const osc=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime+delay
 osc.type=wave;osc.frequency.setValueAtTime(hz,start)
 osc.frequency.exponentialRampToValueAtTime(to,start+len)
 gain.gain.setValueAtTime(.0001,start)
 gain.gain.exponentialRampToValueAtTime(vol,start+.006)
 gain.gain.exponentialRampToValueAtTime(.0001,start+len)
 osc.connect(gain).connect(bus);osc.start(start);osc.stop(start+len+.01)
}
function rustle(freq,end,vol,len,delay=0,attack=.1,bus=effectsBus){
 if(!noiseBuffer){
  noiseBuffer=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate)
  const data=noiseBuffer.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 }
 const src=audio.createBufferSource(),gain=audio.createGain(),filter=audio.createBiquadFilter()
 src.buffer=noiseBuffer;src.loop=true
 const t=audio.currentTime+delay
 filter.type='bandpass';filter.Q.value=.85
 filter.frequency.setValueAtTime(freq,t);filter.frequency.exponentialRampToValueAtTime(end,t+len)
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(vol,t+len*attack)
 gain.gain.linearRampToValueAtTime(0,t+len)
 src.connect(filter).connect(gain).connect(bus)
 src.start(t,Math.random());src.stop(t+len+.01)
}
function foley(event){
 if(!effectsReady())return
 switch(event){
  case 'step':
   rustle(630,190,.19,.085);note(170,.05,.095,0,'triangle',59);break
  case 'flip':
   rustle(900,4400,.095,.1);rustle(3400,830,.085,.09,.075);break
  case 'swap':
   rustle(480,2300,.08,.14);note(290,.04,.11,.08,'sine',480);break
  case 'pour':
   rustle(760,1520,.055,.23)
   note(340,.041,.11,0,'sine',620);note(465,.037,.12,.1,'sine',890);break
  case 'camera':
   for(const delay of [0,.083]){
    rustle(3900,820,.15,.056,delay);note(550,.046,.06,delay,'triangle',150)
   }
   break
  case 'register':
   rustle(2200,430,.12,.18);note(1410,.045,.52,.07);note(2120,.016,.36,.09);break
  case 'paper':
   rustle(3800,790,.08,.29);rustle(980,3100,.06,.16,.16);break
  case 'door':
   note(920,.035,.55);note(1226,.026,.72,.135);rustle(560,250,.1,.28);break
 }
}
function refreshAmbience(){
 const scene=phase==='map'?page:phase==='office'||phase==='decor'||Object.hasOwn(roomNames,phase)?phase:null
 const audible=enabled&&!document.hidden&&!breakCard
 if(effectsBus)effectsBus.gain.setTargetAtTime(audible?1:0,audio.currentTime,.009)
 if(!audible||phase!=='finish'&&!app.querySelector('.game'))restoreMusic()
 if(ambience&&audible&&ambience.scene===scene)return
 clearTimeout(sceneTimer)
 if(ambience){
  const old=ambience.bus
  old.gain.setTargetAtTime(0,audio.currentTime,.065)
  setTimeout(()=>old.disconnect(),380)
  ambience=null
 }
 if(scene===null||!audible||!audio||!effectsReady())return
 const bus=audio.createGain()
 bus.connect(effectsBus)
 ambience={scene,bus}
 let tick=0
 function play(){
  if(ambience?.bus!==bus||document.hidden||!enabled)return
  const air=(freq,end,vol,len,delay=0,attack=.4)=>rustle(freq,end,vol,len,delay,attack,bus)
  const ring=(freq,vol,len,delay=0,to=freq)=>note(freq,vol,len,delay,'sine',to,bus)
  let gap=3000+Math.random()*1000
  if(typeof scene==='string'){
   gap=1000
   air(tick%2?1650:1150,640,.095,.043,0,.05)
   ring(tick%2?850:670,.016,.047,0,370)
   if(tick%11===5)air(3100,920,.035,.48,.19)
  }else{
   // Surf, a brook, the canal, a lake and the colder northern wind.
   const [lo,hi,volume]=[[510,1150,.085],[920,1950,.042],[620,1570,.08],[420,690,.065],
    [710,1200,.06],[360,920,.082],[330,680,.065],[220,480,.091]][scene]
   air(lo,hi,volume,4.8,0,.43);air(hi,lo,.046,3.3,1.7)
   if([0,1,2,4,5].includes(scene)&&tick%3===0){
    const root=scene===1?2400:1660
    ring(root,.014,.29,.48,root*1.56);ring(root*1.28,.013,.23,.67,root*.92)
    ring(root,.009,.18,.93,root*1.3)
   }
   if(scene===3&&tick%4===0){
    for(const n of [392,791,1176])ring(n,.016,2.35,.28)
   }
   if(scene===4&&tick%4===0){
    ring(560,.012,1.4,.82,590);ring(740,.01,1.25,.85,780)
    for(let i=0;i<9;i++)air(820,220,.085,.22,1+i*.26,.12)
   }
   if(scene===6)for(let i=0;i<5;i++)ring(3790,.006,.095,.4+i*.135,4090)
   if(scene===7&&tick%4===0){ring(147,.04,2.65,.67);ring(220,.018,2.5,.68)}
  }
  tick++;sceneTimer=setTimeout(play,gap)
 }
 sceneTimer=setTimeout(play,230)
}

