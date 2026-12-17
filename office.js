// Economy and progress share a single save so a purchase or victory is atomic.
function newOffice(points){
 const wins=points.filter(Boolean).length,stars=points.reduce((s,v)=>s+v,0)
 return {cash:35+50*wins+10*stars,proof:1+3*wins+stars,skills:[0,0,0,0,0,0],
  deductions:0,verdict:false,introSeen:wins>0,repairs:0,guideSeen:wins?0x7fffffff:0,guideOff:false,allAccess:wins>0,
  furniture:[0,0,0,0,0,0],lessons:0,coffee:0,renovated:false,clean:false,jobs:[0,0,0],paid:[0,0,0],mask:0}
}
function loadOffice(saved,points){
 const base=newOffice(points)
 if(!saved)return base
 for(const k of Object.keys(base)){
  const v=saved[k]
  if(v===undefined)continue
  if(Array.isArray(base[k])){
   if(Array.isArray(v)&&v.length===base[k].length&&v.every(n=>Number.isSafeInteger(n)&&n>=0&&(k!=='skills'||n<=3)&&(k!=='furniture'||n<=2)))base[k]=v
  }else if(typeof base[k]==='boolean'){base[k]=v===true}
  else if(Number.isSafeInteger(v)&&v>=0)base[k]=v
 }
 // Preserve the finished bureau bought with the old one-off renovation.
 if(saved.repairs===undefined&&saved.renovated===true)base.repairs=7
 if(base.repairs>7)base.repairs=0
 return base
}
let storageIssue=false,receipt=''
function saveOffice(){
 if(debug)return
 try{localStorage.setItem(key,JSON.stringify({scores:campaign.concat(retiredScores),office:account}));storageIssue=false}
 catch{storageIssue=true}
}
const tierStep=5,maxStars=places.length*3,maxTier=Math.ceil(maxStars/tierStep)
const tier=()=>Math.min(maxTier,1+Math.floor(total()/tierStep))
const power=i=>office.skills[i]+(office.coffee>0?1:0)
const labels=['Пуфф','Хопс',...modes]
const benefits=['За 3 звезды '+amount('proof',1,true),'За победу '+amount('cash',5,true),'Следы исчезают чуть медленнее','На 1 ход больше','На 1 попытку больше','Ещё 1 ход для трёх звёзд']
const taskData=[
 ['На дежурстве','Побеждай на любых уровнях',2,45,2],
 ['Безупречно','Проходи уровни на три звезды',1,35,3],
 ['Мастера на все лапы','Победи в каждом виде мини-игры',4,90,6]
]
function job(i){
 const [name,desc,base,d,c]=taskData[i],round=office.paid[i]
 const goal=base+(i===2?0:Math.min(round,2))
 return {name,desc,goal,cash:d+Math.min(3,round)*10+(owns(4)?10:0)+(restoredRoom(0)?10:0),proof:c+Math.min(3,round),ready:office.jobs[i]>=goal}
}
function earn(score,previous){
 const gain=Math.max(0,score-previous)
 const cash=12+(owns(0)?2:0)+(previous?0:38)+10*gain+5*office.skills[1]+2*(tier()-1)
 const proof=(previous?1:3)+(restoredRoom(2)?1:0)+gain+(score===3?office.skills[0]+(owns(1)?1:0):0)
 const before=tier(),jobsBefore=office.jobs.slice(),hadCup=owns(5)
 scores[level]=Math.max(previous,score)
 office.cash+=cash;office.proof+=proof
 if(office.coffee)office.coffee--
 office.mask|=1<<kind()
 office.jobs[0]++;if(score===3)office.jobs[1]++
 office.jobs[2]=modes.filter((_,i)=>office.mask&(1<<i)).length
 const deposit=!debug&&!previous&&repairCount()<3
 receipt={cash,proof,deposit,repairReady:deposit&&repairFund()===repairPrice(),rankUp:tier()>before,jobsBefore,score,newCup:!hadCup&&owns(5)}
 saveOffice()
}
function amount(type,n,bonus=false){
 const label=type==='cash'?'Доллары':'Улики'
 const value=(bonus?'+':'')+n
 return `<span class="amount" role="img" aria-label="${label} ${value}" title="${label}">${currency(type)}${value}</span>`
}
function payout(t){
 return `<span class="jobReward">${amount('cash',t.cash,true)}${amount('proof',t.proof,true)}</span>`
}
function wallet(before=false){
 return `<div class="wallet">${['cash','proof'].map(type=>`<span title="${type==='cash'?'Доллары':'Улики'}">${currency(type)}<b id="balance-${type}">${office[type]-(before?receipt[type]:0)}</b></span>`).join('')}</div>`
}
function heading(){
 home.innerHTML=phase==='office'?icon('menu'):icon('home')
 home.setAttribute('aria-label',phase==='office'?'Главное меню':'В офис')
}
const bureauRooms=[
 {art:'reception',title:'Приёмная',points:[['jobs','Поручения',25,32],['exit','За работу',77,43],['shop','Магазин',41,49]]},
 {art:'workshop',title:'Мастерская',points:[['lab','Тренировки',26,32],['decorate','Интерьер',72,51]]},
 {art:'study',title:'Кабинет',points:[['files','Архив',75,37],['team','Напарники',32,45]]}
]
let roomIndex=0
const roomOf=id=>bureauRooms.findIndex(r=>r.points.some(([key])=>id===key))
function roomView(index,preview=-1){
 return `<div class="roomView ${office.clean?'refit':''}"><img class="roomArt" draggable="false" src="${scenes[roomSceneId(index)]}" alt="">${furnishings(index,preview)}</div>`
}
function hub(destination){
 const source=({map:'exit',archive:'files',epilogue:'files',decor:'decorate'})[phase]||phase
 const previous=roomIndex
 roomIndex=destination??(phase==='office'?roomIndex:Math.max(0,roomOf(source)))
 const current=bureauRooms[roomIndex]
 stop();phase='office'
 const ready=openPoint('jobs')&&taskData.filter((_,i)=>job(i).ready).length
 const pins=current.points.filter(([id])=>openPoint(id)).map(([id,name,x,y])=>`<button class="spot ${id}${newPoint(id)?' fresh':''}" style="left:${office.clean?100-x:x}%;top:${y}%" data-action="${id}">${spotArt(id)}${name}${id==='jobs'&&ready?'<em>'+ready+'</em>':''}</button>`).join('')
 const links=bureauRooms.map(({title},i)=>{
  if(i===roomIndex||!openRoom(i))return ''
  const arrow=i===2?'up':roomIndex===2?'down':i?'go':'back'
  return `<button class="${bureauRooms[i].points.some(([key])=>newPoint(key))?'fresh':''}" data-action="room${i}"><span aria-hidden="true">${icon(arrow)}</span>${title}</button>`
 }).join('')
 const note=storageIssue?'Сохранение недоступно. Прогресс действует до перезагрузки.':ready?'Есть награда! Загляни в «Поручения».':office.coffee?'Кофе готов! Все тренировки +1 до победы.':tier()>1||owns(0)?'Бонус за победу '+amount('cash',(tier()-1)*2+(owns(0)?2:0),true)+(tier()<maxTier?' За каждый новый уровень бюро ещё '+amount('cash',2,true):''):'Нажми «За работу», чтобы открыть карту. Набери 5 звёзд и получай '+amount('cash',2,true)+' за победу.'
 show(`<section class="hub bureau">${wallet()}
 <div class="building roomScene">${roomView(roomIndex)}${pins}</div>
 <div class="floorLabel ${roomIndex?'':repairCount()===3?'brassSign':'chalkSign'}" aria-live="polite">${roomIndex?'':'<b>Пуфф и Хопс</b>'}${debug?'Дебаг · ':''}${roomIndex===2?2:1} этаж · ${current.title}</div>
 <div class="roomDock">${repairLink()}
 <details ${storageIssue?'open':''}><summary>Бюро · ур. ${tier()}　${starIcon()} ${total()} / ${Math.min(maxStars,tier()*tierStep)}${icon('expand')}</summary>
 <div><progress value="${total()-(tier()-1)*tierStep}" max="${Math.min(tierStep,maxStars-(tier()-1)*tierStep)}"></progress><p>${debug?'Покупки временные. ':''}${note}</p>
 ${debug?'':'<button class="tipsToggle" data-action="intro">Пролог</button> <button class="tipsToggle" data-action="tips">'+(office.guideOff?'Включить подсказки':'Играть без подсказок')+'</button>'}</div></details>
 <div class="roomLinks">${links}</div></div></section>`)
 heading()
 guideHub()
 if(roomOf(source)>=0)travel(source,true)
 if(destination!==undefined&&!reduced()){
  const axis=previous===2||roomIndex===2?'Y':'X'
  motion(app.querySelector('.roomView'),[{transform:'translate'+axis+'('+((roomIndex>previous)!==(axis==='Y')?8:-8)+'%) scale(1.18)',opacity:.5},{transform:'none',opacity:1}],310)
 }
}
// Pan from the selected object in the current office layout, then dissolve into its painted close-up.
function travel(id,reverse=false){
 const phone=app.parentElement
 phone.querySelector('.flight')?.remove()
 const pin=app.querySelector('.spot.'+id)
 if(!pin||reduced()||!phone.animate)return
 const view=phone.getBoundingClientRect(),screen=app.querySelector('.roomScene')
 const frame=screen.getBoundingClientRect()
 const [u,v]=[parseFloat(pin.style.left),parseFloat(pin.style.top)]
 const x=frame.left-view.left+frame.width*u/100
 const y=frame.top-view.top+frame.height*v/100
 const overlay=document.createElement('div')
 overlay.className='flight';overlay.setAttribute('aria-hidden','true')
 const model=screen.querySelector('.roomView').cloneNode(true)
 model.style.cssText='position:absolute;left:'+(frame.left-view.left)+'px;top:'+(frame.top-view.top)+'px;width:'+frame.width+'px;height:'+frame.height+'px'
 const photo=new Image()
 photo.src=scenes[restoredRoom(roomIndex)?id:roomSceneId(roomIndex)]
 overlay.append(model,photo);phone.append(overlay)
 const duration=id==='exit'?1060:['files','decorate'].includes(id)?920:710
 const opts={duration,direction:reverse?'reverse':'normal',fill:'both'}
 const tx=view.width/2-x,ty=view.height/2-y
 model.style.transformOrigin=u+'% '+v+'%'
 model.animate([{transform:'none',easing:'cubic-bezier(.45,0,.38,1)'},{transform:'translate('+tx+'px,'+ty+'px) scale(4.6)',offset:.73},{transform:'translate('+tx+'px,'+ty+'px) scale(5)'}],opts)
 photo.animate([{opacity:0,transform:'scale(1)'},{opacity:0,offset:.32},{opacity:1,offset:.64,transform:'scale(1.02)'},{opacity:1,transform:id==='exit'?'scale(1.3)':'scale(1)'}],opts)
 const fade=overlay.animate(reverse
  ?[{opacity:0},{opacity:1,offset:.23},{opacity:1}]
  :[{opacity:1},{opacity:1,offset:id==='exit' ? .79 : .72},{opacity:0}],opts)
 fade.onfinish=()=>overlay.remove()
}
const roomNames={shop:'Магазин',lab:'Тренировки',team:'Напарники',jobs:'Поручения'}
function row(title,desc,button,id,available=true){
 return `<div class="offer"><div><b>${title}</b><p>${desc}</p></div><button data-action="${id}" ${available?'':'disabled'}>${button}</button></div>`
}
function price(i){
 const r=office.skills[i]
 return {cash:(i<2?75:50)*(r+1)-(i>=2&&restoredRoom(1)?10:0),proof:[3,7,13][r],need:[1,2,4][r]}
}
function skillRow(i){
 const r=office.skills[i],{cash,proof,need}=price(i)
 const title=labels[i]+' · '+r+'/3'
 return row(title,benefits[i]+' за ступень.',r===3?'Максимум':tier()<need?'Бюро ур. '+need:'<span class="cost">'+amount('cash',cash)+amount('proof',proof)+'</span>','skill'+i,r<3&&tier()>=need&&office.cash>=cash&&office.proof>=proof)
}
function room(id,message=''){
 phase=id
 let body='',hint=''
 if(id==='jobs'){
  hint='Забери награду, чтобы получить следующее поручение.'
  body=taskData.map((_,i)=>{
   const t=job(i)
   const todo=i===2&&!t.ready?modes.filter((_,k)=>!(office.mask&(1<<k))).join(', '):t.desc
   return row(t.name,todo+'<br>'+payout(t),t.ready?'Забрать':office.jobs[i]+' / '+t.goal,'claim'+i,t.ready)
  }).join('')
 }else if(id==='shop'){
  hint='Кофе действует до победы, даже если проиграешь.'
  body=row('Кофе для двоих','Все навыки игр станут на шаг сильнее до следующей победы.',office.coffee?'Активен':amount('cash',coffeePrice()),'coffee',!office.coffee&&office.cash>=coffeePrice())
   +row('Папка с уликами','Сразу получи '+amount('proof',5,true),amount('cash',80),'folder',office.cash>=80)
   +row('Планировка','Зеркальный вид после ремонта всех комнат.',office.renovated||repairCount()===3?(office.clean?'Обычная':'Зеркальная'):'Ремонт '+repairCount()+'/3','renovate',office.renovated||repairCount()===3)
 }else{
  hint='Новые ступени за 5 и 15 звёзд.'
  body=(id==='team'?[0,1]:[2,3,4,5]).map(skillRow).join('')
 }
 show(`<section class="officeRoom closeup ${id}">${wallet()}<div class="roomTitle"><small>Бюро · ур. ${tier()}</small><h2>${roomNames[id]}</h2></div><div class="items">${body}</div><footer><p class="roomNote">${storageIssue?'Не удалось сохранить изменения.':message||hint}</p>${cta('В офис','hub')}</footer></section>`)
 app.querySelector('.closeup').style.backgroundImage='url("'+scenes[restoredRoom(roomOf(id))?id:roomSceneId(roomOf(id))]+'")'
 heading()
 if(!message)guideRoom(id)
}
function officeAction(k){
 if(phase==='office'&&k==='tips'&&!debug){setTips(office.guideOff);return true}
 if(bureauOrder.includes(k)&&!openPoint(k))return true
 if(phase==='office'&&/^room[012]$/.test(k)){
  if(!openRoom(+k.at(-1)))return true
  app.parentElement.querySelector('.flight')?.remove()
  foley('door');hub(+k.at(-1));return true
 }
 if(phase==='office'&&k==='decorate'){travel('decorate');foley('paper');interior();return true}
 if(phase==='decor'&&k!=='hub')return decorateAction(k)
 if(k==='hub'){hub();return true}
 if(k==='exit'){foley('door');travel(k);map();return true}
 if(Object.hasOwn(roomNames,k)){if(phase==='finish')stop();foley(k==='shop'?'door':'paper');travel(k);room(k);return true}
 if(app.querySelector('.items')?.inert)return true
 const before={cash:office.cash,proof:office.proof}
 let message=''
 if(phase==='jobs'&&/^claim[0-2]$/.test(k)){
  const i=+k.at(-1),t=job(i)
  if(!t.ready)return true
  office.cash+=t.cash;office.proof+=t.proof;office.paid[i]++;office.jobs[i]=0
  if(i===2)office.mask=0
  message='Награда получена! '+payout(t)
 }else if(phase==='shop'&&k==='coffee'&&!office.coffee&&office.cash>=coffeePrice()){
  office.cash-=coffeePrice();office.coffee=1;message='Кофе готов. Бонус действует до победы!'
 }else if(phase==='shop'&&k==='folder'&&office.cash>=80){
  office.cash-=80;office.proof+=5;message='В папке нашлось '+amount('proof',5,true)
 }else if(phase==='shop'&&k==='renovate'&&(office.renovated||repairCount()===3)){
  office.clean=!office.clean
  saveOffice();hub();return true
 }else if(/^skill[0-5]$/.test(k)&&['team','lab'].includes(phase)){
  const i=+k.at(-1),p=price(i)
  if(office.skills[i]>=3||tier()<p.need||office.cash<p.cash||office.proof<p.proof)return true
  office.cash-=p.cash;office.proof-=p.proof;office.skills[i]++
  message=labels[i]+' · Теперь уровень '+office.skills[i]+' из 3.'
 }else return false
 saveOffice()
 if(before.cash>office.cash){
  duckMusic(1150)
  animatePurchase(k,before,()=>{
   room(phase,message)
   const offer=app.querySelector('[data-action="'+k+'"]').closest('.offer')
   motion(offer,[{scale:'.97'},{scale:'1.03',offset:.45},{scale:'1'}],240)
   if(k==='folder')pulse(el('balance-proof').parentElement)
  })
  return true
 }
 room(phase,message)
 for(const type of ['cash','proof'])pulse(el('balance-'+type).parentElement)
 rewardSound(k.startsWith('claim')?'end':k==='folder'?'proof':'cash')
 return true
}
