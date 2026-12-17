// The first case opens one new place per win. Keep these IDs stable in saves.
const bureauOrder=['exit','files','jobs','lab','shop','team','decorate']
const tourSteps=[
 'welcome','map','pay','find','board','labInvite','shopInvite','teamInvite','decorateInvite','stars','solved',
 'files','jobs','lab','shop','team','decorate',
 'filesDoor','jobsDoor','labDoor','shopDoor','teamDoor','decorateDoor',
 'return'
]
const tourBit=id=>1<<tourSteps.indexOf(id)
const tourPending=id=>!debug&&!office.guideOff&&!(office.guideSeen&tourBit(id))
const openPoint=id=>debug||office.allAccess||nextLevel()>=bureauOrder.indexOf(id)
const openRoom=i=>bureauRooms[i].points.some(([id])=>openPoint(id))
const nextVisit=()=>bureauOrder[nextLevel()]
const newPoint=id=>id!=='exit'&&openPoint(id)&&!solvedCase(0)&&tourPending(id)
let tourLayer=null

function clearTour(){
 if(!tourLayer)return
 const {layer,observer,target}=tourLayer
 observer.disconnect()
 target.removeAttribute('aria-describedby')
 layer.remove()
 tourLayer=null
}
function dismissTour(){
 if(!tourLayer)return
 office.guideSeen|=tourBit(tourLayer.id)
 clearTour()
 saveOffice()
}
function setTips(enabled){
 clearTour()
 office.guideOff=!enabled
 // Turning hints back on must never take rooms away.
 if(!enabled)office.allAccess=true
 saveOffice()
 if(phase==='office')hub()
 if(phase==='finish')finish(receipt.score,true)
}

// The hole is over the real control. The rest of the screen just dismisses the tip.
// No duplicate game buttons, simulated purchases, or timers for reading.
function guide(id,selector,line,hops=false,info=false,after=null){
 if(!tourPending(id)||tourLayer)return
 const target=app.querySelector(selector)
 if(!target)return
 const phone=app.parentElement,layer=document.createElement('aside')
 layer.className='tour'+(hops?' hops':'')+(info?' info':'')
 layer.dataset.step=id
 layer.innerHTML=`<div class="tourShade"></div><div class="tourRing"></div>
 <div class="tourCard">
  <canvas width="160" height="160" aria-hidden="true"></canvas>
  <div id="tourSpeech" role="status"><b>${hops?'Хопс':'Пуфф'}</b><p>${line}</p></div>
  <div class="tourActions"><button type="button" class="tourSkip">Пропустить обучение</button>
  ${info?'<button type="button" class="tourNext">'+(after?'Дальше':'Понятно')+'</button>':
   '<button type="button" class="tourNext" aria-label="Закрыть подсказку">'+icon('close')+'</button>'}</div>
 </div>`
 const card=layer.querySelector('.tourCard')
 drawGuide(card.querySelector('canvas'),hops)
 target.setAttribute('aria-describedby','tourSpeech')
 phone.append(layer)
 function position(){
  const view=layer.getBoundingClientRect(),box=target.getBoundingClientRect()
  const pad=target.matches('.link')?12:5
  const x=Math.max(4,box.left-view.left-5),y=Math.max(4,box.top-view.top-pad)
  const right=Math.min(view.width-4,box.right-view.left+5),bottom=Math.min(view.height-4,box.bottom-view.top+pad)
  const center=(x+right)/2
  const left=Math.max(10,Math.min(center-card.offsetWidth/2,view.width-card.offsetWidth-10))
  const above=y>view.height-bottom
  const top=above?y-card.offsetHeight-18:bottom+18
  card.classList.toggle('above',above)
  card.style.left=left+'px'
  card.style.top=Math.max(8,Math.min(top,view.height-card.offsetHeight-8))+'px'
  card.style.setProperty('--tail',Math.max(26,Math.min(center-left,card.offsetWidth-26))+'px')
  layer.querySelector('.tourRing').style.cssText=`left:${x}px;top:${y}px;width:${right-x}px;height:${bottom-y}px`
  if(!info)layer.querySelector('.tourShade').style.clipPath=`polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,${x}px ${y}px,${right}px ${y}px,${right}px ${bottom}px,${x}px ${bottom}px,${x}px ${y}px)`
 }
 const observer=new ResizeObserver(position)
 tourLayer={id,layer,observer,target}
 observer.observe(phone);observer.observe(card);observer.observe(target)
 position()
 layer.querySelector('.tourSkip').onclick=()=>setTips(false)
 layer.querySelector('.tourNext').onclick=()=>{dismissTour();after?.()}
 layer.querySelector('.tourShade').onclick=dismissTour
 motion(card,[{opacity:0,translate:'0 5px'},{opacity:1,translate:'0 0'}],180)
}

function guideHub(){
 const id=nextVisit()
 if(id==='exit'){
  guide('welcome','.spot.exit','Я Пуфф. Видишь, как тут пусто? Поможешь нам обжиться? Нажми «За работу».')
  return
 }
 if(!id||!newPoint(id)){
  if(roomIndex&&nextLevel()<chapterSize)guide('return','[data-action="room0"]','Вернёмся в город? Нажми «Приёмная», а там — «За работу».',true)
  return
 }
 const dest=roomOf(id)
 // After an invitation, lead with a glow instead of repeating the directions.
 const selector=dest===roomIndex?'.spot.'+id:'[data-action="room'+dest+'"]'
 if(dest!==roomIndex||tourSteps.includes(id+'Invite')&&!tourPending(id+'Invite')){
  app.querySelector(selector)?.classList.add('waypoint')
  return
 }
 const lines={
  files:'Я спрятал первую улику в архиве. Заглянем? Обещаю, крошек там нет!',
  jobs:'Мы уже выполнили поручение! Нажми на доску и забери награду.',
  lab:'Здесь можно потренироваться. Загляни, и я покажу, как дольше видеть следы.',
  shop:'Открылся магазин! Я там кое-что присмотрел. Пойдём покажу!',
  team:'Теперь мы можем помогать тебе ещё лучше. Нажми «Напарники».',
  decorate:'Давай примерим мебель! Нажми «Интерьер». За примерку платить не надо.'
 }
 guide(id+'Door',selector,lines[id],['files','shop','decorate'].includes(id))
}
function guideResult(){
 if(phase!=='finish'||level>=chapterSize||nextLevel()!==level+1)return
 if(level>=1&&level<=5&&!newPoint(bureauOrder[level+1]))return
 switch(level){
  case 0:{
   const find=()=>newPoint('files')&&guide('find','.clipping','На колесе мука! Я бы лизнул… А лучше нажми на находку. Посмотрим, куда ведёт след.',true)
   if(!tourPending('pay')){find();break}
   guide('pay','.payout','Это твоя награда! Часть денег мы получили отдельно на ремонт. После четырёх побед выберем комнату.',false,true,find)
   break
  }
  case 1:guide('board','.missionTrack','Две победы! Мы выполнили поручение. Нажми «К доске», там ждёт награда.',true);break
  case 2:guide('labInvite','[data-action="hub"]','Теперь можно тренироваться! Нажми «В офис», а потом «Мастерская».');break
  case 3:guide('shopInvite',receipt.repairReady?'[data-action="plans"]':'[data-action="hub"]',receipt.repairReady?'Хватит на первую комнату! Выбери её сейчас или нажми «В офис». Там ещё и магазин открылся!':'В бюро открылся магазин! Нажми «В офис», и я покажу, где он.',true);break
  case 4:guide('teamInvite','[data-action="hub"]','Мы с Хопсом тоже можем учиться! Нажми «В офис», а потом «Кабинет».');break
  case 5:guide('decorateInvite','[data-action="hub"]','А давай украсим бюро? Нажми «В офис» и зайди в мастерскую!',true);break
  case 6:guide('stars','.rating','Наберёшь пять звёзд — бюро станет на уровень выше! Награды вырастут. Играй ещё раз, я запомню лучший счёт.',false,true);break
  case 7:guide('solved','.clipping','Слышишь звонок? Нам письмо с пасеки! Нажми на конверт и прочитаем его вместе.',true);break
 }
}
function guideRoom(id){
 if(solvedCase(0)||!tourPending(id))return
 if(id==='jobs'){
  const ready=taskData.findIndex((_,i)=>job(i).ready)
  if(ready>=0)guide(id,'[data-action="claim'+ready+'"]','Нажми «Забрать». Награда твоя! А на доске сразу появится новое поручение.')
  else guide(id,'.offer','Играй, а я посчитаю победы. Когда появится кнопка «Забрать», нажми на неё!',false,true)
 }else if(id==='lab'){
  guide(id,'.offer','Здесь можно научиться дольше видеть следы. Цена справа. Выбери тренировку или вернись позже.',false,true)
 }else if(id==='shop'){
  guide(id,'.offer','Кофе поможет во всех играх до следующей победы. А на ремонт мы копим отдельно.',true,true)
 }else if(id==='team'){
  guide(id,'.items','Улучшишь мой навык — принесу больше денег за победу. А Пуфф найдёт больше папок за три звезды!',true,true)
 }else if(id==='decorate'){
  guide(id,'.samples','Нажми на вещь, чтобы примерить её. Понравится — нажми «Купить». Вещи можно убрать и поставить снова!',true)
 }else if(id==='files'){
  guide(id,'.evidenceGrid','Это наш дневник. Нажми на картинку и прочитай, что мы узнали!')
 }
}
