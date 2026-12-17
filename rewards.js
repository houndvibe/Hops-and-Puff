// Original vector tokens. The same artwork is used in the office and during payout.
function currency(type){
 const bill=`<g transform="rotate(-10 48 40)" stroke="#153b39" stroke-width="4">
 <rect x="8" y="22" width="78" height="43" rx="6" fill="#317960"/>
 <path d="M9 54H85V60H9Z" fill="#bee788" stroke-width="2"/>
 <rect x="8" y="13" width="78" height="43" rx="6" fill="#55cb88"/>
 <path d="M15 27q7 0 7-7h50q0 7 7 7v15q-7 0-7 7H22q0-7-7-7Z" fill="#acf1a2" stroke="#267e58" stroke-width="2"/>
 <path d="M20 35h6m42 0h6" stroke="#308356"/>
 <circle cx="47" cy="35" r="19" fill="#ffba37" stroke-width="3"/>
 <path d="M33 33Q37 18 51 22" stroke="#fff6a2" stroke-width="3"/>
 <path d="M53 28C40 22 37 35 47 35S56 48 41 42M47 23V47" stroke="#79401c" fill="none" stroke-width="3.7"/>
 </g>`
 const folder=`<g stroke="#372d40" stroke-width="4">
 <path d="M10 58L5 19Q5 13 11 13H32L40 20H74Q80 20 80 26V61H15Z" fill="#ec8a32"/>
 <path d="M19 49L14 15 62 5 70 50Z" fill="#fff1d3" stroke-width="3"/>
 <path d="M28 46V14H77V50Z" fill="#fffcf0" stroke-width="3"/>
 <path d="M36 22H64M36 28H55" stroke="#bb8b64" stroke-width="3"/>
 <path d="M11 58L16 34Q17 31 21 31H83L76 62Q75 66 70 66H16Q9 66 11 58Z" fill="#ffc449"/>
 <path d="M22 37H72" stroke="#fff2a1" stroke-width="4"/>
 <path d="M69 51L85 68" stroke-width="13"/><path d="M69 51L85 68" stroke="#c46a3c" stroke-width="6"/>
 <circle cx="57" cy="40" r="21" fill="#77cce3"/><circle cx="57" cy="40" r="16" fill="#d9fbff" stroke="#fff" stroke-width="2"/>
 <g fill="#294563" stroke="none"><circle cx="50" cy="37" r="3"/><circle cx="56" cy="33" r="3"/><circle cx="63" cy="35" r="3"/><path d="M51 46Q56 32 65 44Q68 49 61 48Q58 47 55 49Q50 51 51 46Z"/></g></g>`
 return `<svg class="currency ${type}" aria-hidden="true" viewBox="0 0 96 78">${type==='cash'?bill:folder}</svg>`
}
function rewardPanel(){
 return `<button class="payout" data-action="skipPay" aria-label="Пропустить анимацию награды">
 ${['cash','proof'].map(type=>`<span class="prize ${type}">${currency(type)}<span><b>+${receipt[type]}</b><small>${type==='cash'?'Доллары':'Улики'}</small></span></span>`).join('')}
 </button><div id="payStatus">${receipt.rankUp?'Новый уровень бюро · '+tier():'Награда за уровень'}</div>`
}
// Layer short notes without external sound files. Each effect respects the sound toggle.
function rewardSound(type,i=0){
 if(!effectsReady())return
 if(type==='series'){
  const pitch=[523,659,784,880,1047,1319,1568][i]
  note(pitch,.052,.24,0,'triangle')
  note(pitch*1.5,.026,.28,.045)
  if(i>0)note(pitch*2,.018,.32,.095)
 }else if(type==='cash'){
  const hz=[784,880,988,1175,1319,1568,1760][i%7]
  note(hz,.046,.2);note(hz*2.04,.014,.11,.012)
 }else if(type==='proof'){
  note(290,.09,.115,0,'triangle',78);note(1260,.018,.047,.015,'triangle',460)
 }else if(type==='spend'){
  note(830-i*75,.028,.105,0,'triangle',320-i*20)
  note(1700,.009,.055,.01,'sine',740)
 }else if(type==='stamp'){
  note(245,.105,.14,0,'triangle',58)
  note(1240,.025,.045,0,'triangle',330)
  ;[740,988,1480].forEach((hz,j)=>note(hz,.038,.32,.045+j*.055))
 }else if(type==='star'){
  note([523,659,784][i],.064,.32);note([1046,1318,1568][i],.017,.27)
 }else{
  const chord=receipt.rankUp||receipt.score===3?[523,659,784,1047,1319]:[659,784,1047]
  chord.forEach((f,k)=>note(f,.038,.56,k*.065))
 }
}
function pulse(node){
 motion(node,[{transform:'scale(1)'},{transform:'scale(1.13)',offset:.35},{transform:'scale(1)'}],160)
}
function finishPay(){
 const block=el('payStatus')
 if(!block)return
 for(const type of ['cash','proof'])el('balance-'+type).textContent=office[type]
 app.querySelectorAll('.flying,.spark').forEach(node=>node.remove())
 const panel=app.querySelector('.payout')
 panel.disabled=true;panel.setAttribute('aria-label','Награда получена')
 block.innerHTML=storageIssue?'Сохранение недоступно':receipt.newCup?'Кубок сыщиков теперь в бюро!':receipt.rankUp?starIcon()+' Бюро достигло ур. '+tier()+'!':debug?'Начислено · Дебаг':'✓ Награда получена'
 if(receipt.deposit&&!storageIssue)block.innerHTML=(receipt.repairReady?'Хватит на ремонт! ':'На ремонт ')+amount('cash',grant,true)+(receipt.newCup?' · Кубок в бюро!':receipt.rankUp?' · Бюро ур. '+tier():'')
 guideResult()
}
function skipPay(){
 if(phase!=='finish')return
 restoreMusic();stop()
 app.getAnimations?.({subtree:true}).forEach(a=>a.cancel())
 finishPay()
}
function celebrate(score){
 if(reduced()){finishPay();rewardSound('end');return}
 const root=app.parentElement
 const animated=typeof app.animate==='function'
 if(!animated){finishPay();rewardSound('end');return}
 el('payStatus').textContent='Нажми на награду, чтобы пропустить'
 app.querySelectorAll('.rating i.won').forEach((s,i)=>{
  motion(s,[{opacity:0,transform:'translateY(14px) scale(.12) rotate(-34deg)'},{opacity:1,transform:'translateY(-4px) scale(1.28) rotate(8deg)',offset:.66},{transform:'none'}],320,90+i*145)
  later(100+i*145,()=>rewardSound('star',i))
 })
 victoryEffects(score)
 const prizes=app.querySelectorAll('.prize')
 prizes.forEach((node,k)=>{
  motion(node,[{opacity:0,transform:'translateY(10px) scale(.62)'},{opacity:1,transform:'translateY(-3px) scale(1.04)',offset:.7},{transform:'none'}],290,310+110*k)
 })
 // The balance was already saved by earn. Only the displayed numbers count up.
 function fly(type,k,i,count){
  const token=prizes[k].querySelector('svg'),counter=el('balance-'+type)
  const dest=counter.parentElement.querySelector('svg')
  const a=token.getBoundingClientRect(),b=dest.getBoundingClientRect()
  const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2
  const ghost=token.cloneNode(true)
  ghost.classList.add('flying')
  const origin=root.getBoundingClientRect()
  ghost.style.cssText='position:absolute;left:'+(a.left-origin.left)+'px;top:'+(a.top-origin.top+root.scrollTop)+'px;width:'+a.width+'px;height:'+a.height+'px'
  app.append(ghost)
  const arc=(k?1:-1)*(23+i%3*12)
  motion(ghost,[
   {transform:'scale(.72)',opacity:.5,easing:'ease-out'},
   {transform:'translate('+arc+'px,'+(dy*.22)+'px) rotate('+arc+'deg) scale(1.13)',opacity:1,offset:.4,easing:'ease-in'},
   {transform:'translate('+dx+'px,'+dy+'px) rotate(0) scale(.52)',opacity:1}
  ],415)
  later(415,()=>{
   ghost.remove()
   counter.textContent=office[type]-receipt[type]+Math.round(receipt[type]*(i+1)/count)
   pulse(counter.parentElement);rewardSound(type,i)
  })
 }
 const bills=Math.min(7,Math.ceil(receipt.cash/10)+1),files=Math.min(4,receipt.proof)
 for(let i=0;i<bills;i++)later(670+i*80,()=>fly('cash',0,i,bills))
 for(let i=0;i<files;i++)later(830+bills*80+i*115,()=>fly('proof',1,i,files))
 later(1280+bills*80+files*115,()=>{
  finishPay();rewardSound('end')
  pulse(el('payStatus'))
 })
 for(let i=0;i<(score===3?24:10);i++){
  const s=document.createElement('i')
  s.className='spark';s.textContent=i%3?'':'●';s.setAttribute('aria-hidden','true')
  s.style.color=['#ffca45','#fffbdb','#8ce8cb'][i%3]
  const side=i%2?1:-1
  s.style.left=side<0?'13%':'87%';s.style.top='33%'
  app.append(s)
  const x=side*(i%5*10-16),y=-45-(i%7)*16
  motion(s,[{opacity:0,transform:'scale(.3)',easing:'ease-out'},{opacity:1,transform:'translate('+x+'px,'+y+'px) rotate(90deg)',offset:.42,easing:'ease-in'},{opacity:0,transform:'translate('+x*1.8+'px,54px) rotate(230deg) scale(.45)'}],850,240+i*28)
 }
}

// The transaction is already saved. Leaving the room can safely cancel the visuals.
function animatePurchase(action,before,complete){
 if(reduced()||!app.animate){complete();rewardSound('stamp');return}
 const button=app.querySelector('[data-action="'+action+'"]')
 button.closest('.items').inert=true
 const layer=document.createElement('div')
 layer.className='spendFX'
 layer.setAttribute('aria-hidden','true')
 app.append(layer)
 const bounds=layer.getBoundingClientRect()
 function center(node){
  const r=node.getBoundingClientRect()
  return [r.left+r.width/2-bounds.left,r.top+r.height/2-bounds.top]
 }
 const [x,y]=center(button)
 function send(type,from,to,i){
  const token=document.createElement('div')
  token.className='flying'
  token.style.cssText='left:'+(from[0]-18)+'px;top:'+(from[1]-15)+'px'
  token.innerHTML=currency(type)
  layer.append(token)
  const dx=to[0]-from[0],dy=to[1]-from[1]
  const curve=(type==='cash'?-1:1)*(22+i%3*10)
  motion(token,[
   {opacity:.6,transform:'scale(.6)',easing:'ease-out'},
   {opacity:1,transform:'translate('+(dx*.32+curve)+'px,'+dy*.36+'px) rotate('+curve+'deg) scale(1.26)',offset:.44,easing:'ease-in'},
   {opacity:1,transform:'translate('+dx+'px,'+dy+'px) rotate(0) scale(.58)'}
  ],400)
  later(400,()=>token.remove())
 }
 let last=0
 for(const type of ['cash','proof']){
  const cost=before[type]-office[type]
  if(cost<=0)continue
  const counter=el('balance-'+type)
  const start=center(counter.parentElement.querySelector('svg'))
  const count=type==='cash'?Math.min(5,2+Math.ceil(cost/50)):Math.min(4,cost)
  pulse(counter.parentElement)
  for(let i=0;i<count;i++){
   const delay=35+i*68+(type==='proof'?102:0)
   last=Math.max(last,delay+400)
   later(delay,()=>{
    counter.textContent=before[type]-Math.round(cost*(i+1)/count)
    send(type,start,[x,y],i)
    rewardSound(type==='cash'?'spend':'proof',i)
   })
  }
 }
 motion(button,[{scale:'1'},{scale:'.94',offset:.55},{scale:'1.06'}],last)
 later(last,()=>{
  rewardSound('stamp')
  const rect=button.getBoundingClientRect()
  button.style.width=rect.width+'px'
  button.style.height=rect.height+'px'
  if(phase==='shop')foley('register')
  purchaseCameo(layer,action,x,y)
  button.classList.add('purchased')
  button.innerHTML=icon('check')
  motion(button,[{scale:'1.2'},{scale:'.91',offset:.36},{scale:'1.06',offset:.7},{scale:'1'}],310)
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5,r=34+(i%2)*16
   const star=document.createElement('i')
   star.className='spark';star.setAttribute('aria-hidden','true')
   star.style.cssText='left:'+(x-8)+'px;top:'+(y-12)+'px;color:'+(i%2?'#ffcf43':'#fff9cc')
   layer.append(star)
   motion(star,[{opacity:1,transform:'scale(.45)',easing:'ease-out'},
    {opacity:1,transform:'translate('+Math.cos(a)*r+'px,'+Math.sin(a)*r+'px) scale(1)',offset:.55},
    {opacity:0,transform:'translate('+Math.cos(a)*r*1.3+'px,'+Math.sin(a)*r*1.3+'px) scale(.2)'}],350)
  }
  if(action==='folder'){
   const target=el('balance-proof')
   send('proof',[x,y],center(target.parentElement.querySelector('svg')),0)
   later(400,()=>rewardSound('proof'))
  }
 })
 later(last+560,complete)
}


function missionProgress(){
 if(!openPoint('jobs'))return ''
 const titles=['Победы','На 3 '+starIcon(),'Виды игр']
 const ready=taskData.filter((_,i)=>job(i).ready).length
 return `<button class="missionTrack" data-action="jobs">
 <span class="trackHead">Поручения <b>${ready?'Готово · '+ready+'  К доске':'К доске'} ${icon('right')}</b></span>
 ${titles.map((label,i)=>{
  const {name,goal,ready}=job(i),value=Math.min(goal,office.jobs[i])
  return `<span class="objective ${ready?'done':''}" title="${name}">
  ${label} <b>${ready?'✓':value+'/'+goal}</b>
  <span class="track"><i style="width:${100*value/goal}%"></i></span></span>`
 }).join('')}</button>`
}
function victoryEffects(score){
 const title=app.querySelector('.result h2')
 if(title.closest('.closed')){
  motion(title,[{opacity:0,scale:'1.55',rotate:'-12deg'},{opacity:1,scale:'.93',offset:.7},{scale:'1'}],310,365)
  later(570,()=>{rewardSound('proof');tapFeedback(23)})
 }else if(score===3){
  motion(title,[{opacity:0,scale:'.78'},{opacity:1,scale:'1.08',offset:.74},{scale:'1'}],390,245)
 }
 if(score===3){
  const starGroup=app.querySelector('.rating')
  motion(starGroup,[{filter:'brightness(1)'},{filter:'brightness(1.35) drop-shadow(0 0 8px #ffae23)'},{filter:'brightness(1)'}],530,580)
  later(610,()=>tapFeedback([10,48,18]))
 }
 app.querySelectorAll('.objective').forEach((row,i)=>{
  const start=receipt.jobsBefore[i],goal=job(i).goal
  if(start>=goal||start===office.jobs[i])return
  const delay=725+i*115
  motion(row.querySelector('i'),[{scale:start/office.jobs[i]+' 1'},{scale:'1 1'}],420,delay)
  if(office.jobs[i]>=goal)motion(row.querySelector('b'),[{scale:'0'},{scale:'1.45',offset:.66},{scale:'1'}],285,delay+325)
 })
}

