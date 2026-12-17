// A saved introduction is independent of the hint settings and the debug session.
const prologue=[
 ['Последняя смена','В половине шестого Пуфф положил на стол значок и заявление. Он уволился из полиции. Вместо причины — прочерк.',
 'Хопс','Ты купил два билета. А мне когда собирался сказать?','На вокзал'],
 ['Билет в Янтарск','Старые друзья когда-то искали во дворе пропавшие игрушки. Пуфф находил следы. Хопс знал, в какую дверь постучать.',
 'Пуфф','В Янтарске я стану частным сыщиком. Мне нужен помощник. Поедешь со мной?','Едем вместе'],
 ['Улица Фонарей, 7','Утром друзья сняли бывшую лавку часовщика. Внизу две комнаты, наверху течёт крыша. На двери — место для двух имён.',
 'Хопс','Я уже написал «Пуфф и Хопс». Мелом. На краску мы ещё заработаем!','Открыть бюро']
]
let storyPage=0
function tellStory(i){
 stop();phase='story';storyPage=i
 const [title,copy,name,line,next]=prologue[i]
 document.querySelector('header').hidden=true
 show(`<section class="story scenePage page${i}">
  <div class="sceneTop"><span>Пролог · ${i+1} / 3</span>${i<2?'<button data-action="endStory">Пропустить '+icon('right')+'</button>':''}</div>
  <div class="storyCopy">${i?pic(i===1?'duo':'jump'):''}
   <article class="paper"><h2>${title}</h2><p>${copy}</p>
   <div class="speech"><b>${name}</b>${line}</div>
   <div class="storyNav">${i?' <button data-action="prevStory" aria-label="Назад">'+icon('back')+'</button>':''}${cta(next,i===2?'endStory':'nextStory')}</div>
   </article></div></section>`,true)
 app.firstElementChild.style.backgroundImage='url("'+[scenes.departure,maps[0],scenes.bareReception][i]+'")'
 motion(app.querySelector('article'),[{opacity:0,translate:'0 10px'},{opacity:1,translate:'none'}],225)
}
const repairs=[
 ['bareReception','Здесь мы повесим доску поручений и поставим стойку. А на ней — вазу с печеньем.',()=>amount('cash',10,true)+' за каждое поручение.'],
 ['bareWorkshop','Верстак у окна, доска на стене. Больше не придётся брать инструменты напрокат.',()=>'Все тренировки дешевле на '+amount('cash',10)+'.'],
 ['bareStudy','Починим крышу. Можно будет разложить бумаги по ящикам и убрать ведро!',()=>amount('proof',1,true)+' за каждую победу.']
]
const restoredRoom=i=>!!(office.repairs&(1<<i))
const roomSceneId=i=>restoredRoom(i)?bureauRooms[i].art:repairs[i][0]
const repairCount=()=>repairs.filter((_,i)=>restoredRoom(i)).length
// First clears pay into an earmarked envelope. Replays cannot duplicate grants.
const grant=25
const spentOnRepairs=[0,100,250,400]
const repairFund=()=>Math.max(0,(debug?places.length:scores.filter(Boolean).length)*grant-spentOnRepairs[repairCount()])
const repairPrice=()=>spentOnRepairs[repairCount()+1]-spentOnRepairs[repairCount()]
const canRepair=()=>repairCount()<3&&repairFund()>=repairPrice()
function repairLink(){
 if(!debug&&!total())return ''
 return `<button class="repairLink ${canRepair()?'funded':''}" data-action="plans">${spotArt('decorate')} ${canRepair()?'Ремонт доступен':repairCount()===3?'Бюро готово · 3/3':'Ремонт · '+repairCount()+'/3'} ${repairCount()<3?amount('cash',repairFund())+' / '+amount('cash',repairPrice()):''}${icon('right')}</button>`
}
let planRoom=0,planAfter=false
function plans(i,after=false,built=false){
 stop();phase='plans';planRoom=i
 const repaired=restoredRoom(i),finished=repairCount()===3
 const [bare,copy,perk]=repairs[i]
 planAfter=after||repaired
 const tabs=bureauRooms.map(({title},k)=>`<button aria-pressed="${k===i}" data-action="plan${k}">${restoredRoom(k)?icon('check'):''}${title}</button>`).join('')
 const cost=finished?'Все три комнаты готовы!':`${repaired?'На следующую':'На ремонт'} ${amount('cash',repairFund())} из ${amount('cash',repairPrice())}`
 const action=repaired?cta('В комнату','visitRoom'):`<button class="cta" data-action="buildRoom" ${canRepair()?'':'disabled'}>${canRepair()?'Отремонтировать '+amount('cash',repairPrice()):'Осталось уровней — '+(repairPrice()-repairFund())/grant}</button>`
 show(`<section class="scenePage plans">
  <div class="planTabs">${tabs}</div>
  <div class="planCard"><button data-action="compare" class="compare">${icon('repeat')} ${planAfter?'До ремонта':'После ремонта'}</button>
  <article class="paper"><small>${repaired?'Готово · ':''}${bureauRooms[i].title} · ${repairCount()}/3</small>
  <h2>${cost}</h2><p>${repaired?(finished?'Хопс вывел на новой вывеске «Пуфф и Хопс». На этот раз — краской!': 'Ещё одна комната готова!'):copy}</p>
  <div class="perk">${perk()}</div>
  ${!finished?'<p class="fundNote">За каждый новый уровень '+amount('cash',grant,true)+' в конверт. Деньги в кошельке остаются у тебя.</p>':''}
  ${action}${repaired&&canRepair()?link('Следующая комната','plans'):link('На карту','map')}
  </article></div></section>`)
 const scene=app.querySelector('.plans')
 scene.style.backgroundImage='url("'+scenes[planAfter?bureauRooms[i].art:bare]+'")'
 if(built){
  const old=document.createElement('div')
  old.className='oldRoom';old.style.backgroundImage='url("'+scenes[bare]+'")'
  scene.prepend(old)
  motion(old,[{opacity:1},{opacity:0}],820)
  rewardSound('stamp')
 }
 heading()
}
function storyAction(k){
 if(k==='intro'&&phase==='office'){tellStory(0);return true}
 if(phase==='story'){
  if(k==='endStory'){
   office.introSeen=true;saveOffice()
   document.querySelector('header').hidden=false
   foley('door');hub(0)
  }else if(k==='nextStory'||k==='prevStory'){
   foley('paper');tellStory(storyPage+(k==='nextStory'?1:-1))
  }
  return true
 }
 if(k==='plans'){
  plans(Math.max(0,repairs.findIndex((_,i)=>!restoredRoom(i))))
  return true
 }
 if(phase!=='plans')return false
 if(k==='map')return false
 if(/^plan[0-2]$/.test(k))plans(+k.at(-1))
 if(k==='visitRoom')hub(planRoom)
 if(k==='compare'){
  // Viewing the old photograph never changes which rooms are owned.
  planAfter=!planAfter
  const old=repairs[planRoom][0],fresh=bureauRooms[planRoom].art
  app.querySelector('.plans').style.backgroundImage='url("'+scenes[planAfter?fresh:old]+'")'
  app.querySelector('.compare').innerHTML=icon('repeat')+(planAfter?' До ремонта':' После ремонта')
 }
 if(k==='buildRoom'&&!restoredRoom(planRoom)&&canRepair()){
  office.repairs|=1<<planRoom
  saveOffice();plans(planRoom,true,true)
 }
 return true
}
