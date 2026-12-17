// All pose coordinates refer to the original character sheets.
const cast=[]
function prepareCast(puff,hops){
 sprite('strict',puff,201,196,288,390)
 sprite('happy',puff,828,185,312,406)
 sprite('tired',hops,832,155,348,373)
 sprite('jump',hops,395,110,432,410)
 // Separate the ears at their roots so the hats stay in place.
 for(const [x,w,ears] of [
  [166,330,[[292,769,'M170 558H306L305 695L326 764L262 785L170 699Z'],[370,704,'M305 555H424V743L389 733Q376 675 309 708Z']]],
  [496,666,[[756,319,'M693 175H868V303L834 347Q772 293 696 339Z'],[838,398,'M800 388L891 259L1052 218V389L843 422Z']]]
 ]){
  const body=document.createElement('canvas')
  body.width=w;body.height=966
  const g=body.getContext('2d')
  g.translate(-x,-161);g.drawImage(art.duo,166,161)
  const parts=ears.map(([u,v,path])=>{
   const ear=document.createElement('canvas')
   ear.width=375;ear.height=260
   const e=ear.getContext('2d'),left=u-160,top=v-223
   e.translate(-left,-top);e.clip(new Path2D(path));e.drawImage(art.duo,166,161)
   g.save();g.clip(new Path2D(path));g.clearRect(x,161,w,966);g.restore()
   return {u,v,ear}
  })
  cast.push({body,x,parts})
 }
}
const ramp=(t,a,b)=>{const v=Math.min(1,Math.max(0,(t-a)/(b-a)));return v*v*(3-2*v)}
function oval(g,x,y,w,h,color,line){
 g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2)
 g.fillStyle=color;g.fill()
 if(line){g.strokeStyle=line;g.stroke()}
}
function ink(g,path,color,stroke='#51363a'){
 const p=new Path2D(path)
 if(color){g.fillStyle=color;g.fill(p)}
 if(stroke){g.strokeStyle=stroke;g.stroke(p)}
}
function expression(g,big,blink,look){
 const fur=big?'#b29c90':'#c5b5b1'
 g.lineWidth=4
 if(!blink&&!look)return
 for(const [x,y,r] of big?[[702,405,11],[767,407,15]]:[[373,815,13],[411,813,10]]){
  oval(g,x,y,r+3,big?18:10,fur)
  if(blink)ink(g,'M'+(x-r)+' '+y+'q'+r+' 9 '+r*2+' 0',null,'#35262a')
  else{
   oval(g,x,y,r,big?15:9,'#fffdf7')
   oval(g,x+(big?-5:5),y+4,5.6,6,'#33272a')
   ink(g,'M'+(x-r)+' '+(y-5)+'q'+r+' '+(big?-20:0)+' '+2*r+' '+(big?0:x<390?6:-6),null)
  }
 }
}
function drawPocketWatch(g,a,t){
 g.save();g.translate(432+19*a,974-48*a);g.rotate(.14-a*.31)
 g.lineWidth=4
 ink(g,'M-7 28Q8 59 -54 53',null,'#905025')
 oval(g,0,0,33,34,'#d3913a','#563636')
 oval(g,0,-2,27,28,'#fff1c2','#744129')
 ink(g,'M0 -22V-2L14 6',null)
 g.rotate(t*4);g.lineWidth=2;ink(g,'M0 3V-24',null,'#bb402e')
 g.restore()
}
function snack(g,a,t){
 const chew=Math.sin(t*21)
 g.lineWidth=4
 if(a>.53){
  oval(g,714,505,39,29,'#f0e2d9')
  oval(g,712,501,23,8+5*chew,'#583439')
  oval(g,708,497,9,5,'#fffdf0')
 }
 g.save()
 g.translate(751-19*a,654-110*a+chew*4)
 g.rotate(.21-.39*a)
 // Paw and forearm bend towards the muzzle.
 ink(g,'M-19 7Q-41 33 '+(-10+22*a)+' '+(52+94*a)+'L'+(72+10*a)+' '+(37+84*a)+'Q52 -8 18 -19Z','#b19a8b')
 g.save()
 g.beginPath();g.rect(-80,-80,160,160)
 if(t>1.04){g.moveTo(1,-51);g.arc(-24,-51,25,0,Math.PI*2)}
 g.clip('evenodd')
 oval(g,0,0,61,57,'#cc7635','#5a3330')
 oval(g,-1,-6,57,48,'#f69a9a','#8b4850')
 oval(g,0,-5,18,15,'#934632','#6b3437')
 oval(g,0,0,13,9,'#66373a')
 g.lineWidth=6
 for(let i=0;i<12;i++){
  g.rotate(Math.PI/6)
  ink(g,'M31 0l8 '+(i%2?6:-6),null,['#fff8c0','#7ad1bc','#973e4b'][i%3])
 }
 g.restore()
 ink(g,'M-9 54Q-21 21 2 22Q4 8 20 15Q39 6 47 25Q60 51 32 63M2 22L5 36M20 15L24 32','#b9a193')
 g.restore()
 if(t>1&&t<2.8){
  for(let j=0;j<4;j++){
   const p=(t*2+j*.26)%1
   oval(g,688-p*(22+j*6),513+p*p*132,6-p*4,6-p*4,'#eeaa52','#914a32')
  }
 }
}


function duet(g,t,scene){
 g.save();g.translate(-166,-161)
 g.lineCap='round'
 const bite=ramp(scene,0,.68)-ramp(scene,2.55,3.05)
 const check=ramp(scene,1.35,1.7)-ramp(scene,3.25,3.64)
 for(let i=0;i<2;i++){
  const {body,x,parts}=cast[i],pivot=i?790:340
  const breath=Math.sin(t*(i?2.6:3.7)+i)
  const twitch=Math.sin(21*t)*Math.pow(Math.max(0,Math.cos(1.7*t+i)),12)
  const irritated=check*Math.sin(26*t)
  g.save();g.translate(pivot,1100)
  g.rotate(i?-.016*bite:.025*check+.006*irritated)
  g.scale(1-breath*.003,1+breath*.009+(i?bite*Math.sin(21*scene)*.005:irritated*.009))
  g.translate(-pivot,-1100)
  for(const [n,{u,v,ear}] of parts.entries()){
   g.save();g.translate(u,v)
   g.rotate((n?1:-1)*(.022*breath+.097*twitch+(i?.04*bite:.055*check)))
   g.drawImage(ear,-160,-223);g.restore()
  }
  g.drawImage(body,x,161)
  const blink=(t+(i?1.4:.55))%(i?3.23:2.59)<.14
  expression(g,i,blink||(i&&bite>.9&&scene<1.44),i?bite>.4:check>.35)
  const a=i?bite:check
  if(a>0){
   g.save();g.globalAlpha=Math.min(1,a*4)
   if(i)snack(g,a,scene)
   else{
    drawPocketWatch(g,a,t)
    if(check>.9){
     g.lineWidth=9
     ink(g,'M452 725l23 -45M472 744l45 -16M432 712l-3 -31',null,'#ffdc72')
    }
   }
   g.restore()
  }
  g.restore()
 }
 g.restore()
}
function reaction(g,win,t){
 const bounce=(delay)=>Math.sin(Math.PI*ramp(t,delay,delay+.62))
 const jump=bounce(.05)+.45*bounce(.67)
 const bob=Math.sin(t*3)
 if(win){
  g.drawImage(art.jump,332,198-177*jump+5*bob,647,614)
  g.drawImage(art.happy,4,357-102*bounce(.31)-4*bob,355,461)
 }else{
  const shake=Math.sin(t*32)*(1-ramp(t,.18,.86))
  g.drawImage(art.tired,372,172-18*bounce(.38)+5*bob,603,646)
  g.drawImage(art.strict,22+shake*16,342-52*bounce(.12)-3*bob,349,473)
 }
}
let castFrame
function playCast(c){
 const id=c.dataset.pic
 if(!['duo','cheer','oops'].includes(id)){
  if(['sail','cook','hug'].includes(id))motion(c,[{scale:'.89',rotate:'-4deg'},{scale:'1.035',rotate:'2deg',offset:.62},{scale:'1',rotate:'0deg'}],380)
  return false
 }
 cancelAnimationFrame(castFrame)
 const scale=c.closest('.partners') ? .72 : .48
 c.width=Math.round(996*scale);c.height=Math.round(966*scale)
 const g=c.getContext('2d')
 g.scale(c.width/996,c.height/966)
 let start=performance.now(),last=-100,trigger=1.15
 function paint(t){
  g.clearRect(0,0,996,966)
  if(id==='duo')duet(g,t,(t-trigger)%10)
  else reaction(g,id==='cheer',t)
 }
 paint(0)
 if(reduced())return true
 function frame(now){
  if(!c.isConnected||c.parentElement.hidden)return
  if(now-last>=42){last=now;paint((now-start)/1000)}
  castFrame=requestAnimationFrame(frame)
 }
 castFrame=requestAnimationFrame(frame)
 if(c.closest('.partners')){
  c.style.cursor='pointer'
  c.onclick=e=>{
   const now=(performance.now()-start)/1000
   trigger=now-(e.offsetX<c.clientWidth*.34?1.28:0)
   tone(e.offsetX<c.clientWidth*.34?710:390)
  }
 }
 return true
}
function purchaseCameo(layer,action,x,y){
 const c=document.createElement('canvas')
 const hero=art[action==='skill0'||action==='folder'?'happy':'jump']
 c.width=hero.width;c.height=hero.height
 c.getContext('2d').drawImage(hero,0,0)
 const size=Math.min(94,layer.clientWidth*.23)
 c.style.cssText='position:absolute;width:'+size+'px;left:'+(x-size-42)+'px;top:'+(y-size*.85)+'px;filter:drop-shadow(0 3px 2px #31142866)'
 layer.append(c)
 motion(c,[{opacity:0,transform:'translateY(20px) scale(.3)',easing:'ease-out'},{opacity:1,transform:'translateY(-10px) scale(1.12) rotate(-7deg)',offset:.33},{opacity:1,transform:'scale(1)',offset:.76},{opacity:0,transform:'translateY(10px) scale(.7)'}],540)
}

