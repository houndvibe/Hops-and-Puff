const app=document.querySelector('#app'),home=document.querySelector('#home'),sound=document.querySelector('#sound')
const paths={
...interfacePaths,
home:'M3 11 12 3 21 11 M5 10V21H10V14H14V21H19V10',
audio:'M3 9H7L12 4V20L7 15H3Z M16 8Q20 12 16 16 M19 4Q26 12 19 20',
mute:'M3 9H7L12 4V20L7 15H3Z M16 9L22 15 M22 9L16 15',
go:'M4 12H20 M13 5L20 12 13 19',search:'M16 10A6 6 0 1 1 4 10A6 6 0 1 1 16 10 M15 15L21 21',
check:'M4 12L10 18 20 6',grip:'M6 9H18 M6 15H18'}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
let audio,enabled=true
const music=document.querySelector('#music'),volumeKey='puff-music-volume'
let musicLevel=35,musicGain,musicStarted=false
try{
 enabled=localStorage.getItem(volumeKey+'-mute')!=='1'
 const value=localStorage.getItem(volumeKey)
 if(value!==null&&Number.isInteger(+value)&&+value>=0&&+value<=100)musicLevel=+value
}catch{}
function syncMusic(){
 if(!enabled||document.hidden||breakCard||!musicLevel){music.pause();return}
 if(window.AudioContext){
  audio??=new AudioContext()
  if(audio.state==='suspended')audio.resume()
  if(!musicGain){
   musicGain=audio.createGain()
   musicGain.gain.value=0
   audio.createMediaElementSource(music).connect(musicGain).connect(audio.destination)
  }
  musicGain.gain.setTargetAtTime(musicLevel/100*duck,audio.currentTime,.035)
 }else music.volume=musicLevel/100
 if(music.paused)music.play().catch(()=>{})
}
function beginMusic(){
 musicStarted=true
 syncMusic()
 refreshAmbience()
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)pauseBoard()
 if(musicStarted)syncMusic()
 refreshAmbience()
})
document.addEventListener('click',e=>{
 if(e.isTrusted&&e.target.closest('button')!==sound&&music.paused)beginMusic()
})
function tone(n=490){
 if(!effectsReady())return
 const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime
 o.frequency.value=n;o.frequency.exponentialRampToValueAtTime(n*1.22,t+.09)
 v.gain.setValueAtTime(.07,t);v.gain.exponentialRampToValueAtTime(.0001,t+.22)
 o.connect(v).connect(effectsBus);o.start();o.stop(t+.23)
}
function showSound(){
 sound.innerHTML=icon(enabled?'audio':'mute')
 sound.setAttribute('aria-pressed',String(enabled))
}
function toggleSound(){
 enabled=!enabled;showSound()
 try{localStorage.setItem(volumeKey+'-mute',enabled?'0':'1')}catch{}
 beginMusic();tone()
}
showSound()
sound.onclick=toggleSound
const art={}
function sprite(name,img,x,y,w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h
 const g=c.getContext('2d');g.drawImage(img,-x,-y)
 // Only remove the connected white page around a drawing, keeping the white clothes.
 const p=g.getImageData(0,0,w,h),d=p.data,q=new Int32Array(w*h)
 let head=0,tail=0
 function add(i){
  const a=i*4
  if(d[a+3]&&Math.min(d[a],d[a+1],d[a+2])>233){d[a+3]=0;q[tail++]=i}
 }
 for(let i=0;i<w;i++){add(i);add(w*(h-1)+i)}
 for(let i=0;i<h;i++){add(i*w);add(i*w+w-1)}
 while(head<tail){const i=q[head++];if(i%w)add(i-1);if(i%w<w-1)add(i+1);add(i-w);add(i+w)}
 // A pose sheet can have parts of neighbouring poses inside a crop.
 // Retain only full-size connected silhouettes.
 const visited=new Uint8Array(w*h)
 function mark(i){
  if(!visited[i]&&d[i*4+3]){visited[i]=1;q[tail++]=i}
 }
 for(let i=0;i<w*h;i++){
  if(visited[i]||!d[4*i+3])continue
  head=tail=0;mark(i)
  while(head<tail){
   const j=q[head++]
   if(j%w)mark(j-1)
   if(j%w<w-1)mark(j+1)
   mark(j-w);mark(j+w)
  }
  if(tail<w*h*(name==="p2"||name==="strict" ? .12 : .025))for(let k=0;k<tail;k++)d[4*q[k]+3]=0
 }
 g.putImageData(p,0,0);art[name]=c
}
function show(html,cover=false){
 clearTour()
 home.innerHTML=cover?'':icon('home')
 const previous=app.firstElementChild?.className
 app.innerHTML=html
 if(app.querySelector('.game')){
  home.innerHTML=icon('pause');home.setAttribute('aria-label','Пауза')
 }else if(!cover)home.setAttribute('aria-label','Карта города')
 skinScreen(previous)
 refreshAmbience()
 for(const c of app.querySelectorAll('canvas')){
  if(playCast(c))continue
  const pic=art[c.dataset.pic];c.width=pic.width;c.height=pic.height;c.getContext('2d').drawImage(pic,0,0)
 }
 app.parentElement.scrollTop=0
}
const pic=(id,cls='')=>'<canvas class="'+cls+'" data-pic="'+id+'" aria-hidden="true"></canvas>'
const cta=(title,fn)=>'<button class="cta" data-action="'+fn+'">'+title+icon('go')+'</button>'
const link=(title,fn)=>'<button class="link" data-action="'+fn+'">'+title+'</button>'

const key='bunny-trails-v2'
let scores=places.map(()=>0),retiredScores=[],loaded
try{
 loaded=JSON.parse(localStorage.getItem(key))
 const saved=Array.isArray(loaded)?loaded:loaded?.scores
 if(Array.isArray(saved)&&saved.length<=46&&saved.every(x=>[0,1,2,3].includes(x))){
  scores=scores.map((_,i)=>saved[i]??0)
  retiredScores=saved.slice(places.length)
 }
}catch{storageIssue=true}
const campaign=scores
let debug=false,account=loadOffice(loaded?.office,campaign),office=account
const nextLevel=()=>scores.indexOf(0)<0?places.length-1:scores.indexOf(0)
const unlocked=i=>i>=0&&i<places.length&&(debug||i<=nextLevel())
const total=()=>scores.reduce((a,b)=>a+b,0)
const stars=k=>range(3).map(i=>starIcon(i<k)).join('')
const paw='<svg viewBox="0 0 42 42" class="paw" aria-hidden="true"><ellipse cx="8" cy="17" rx="4" ry="6" transform="rotate(-24 8 17)"/><ellipse cx="16" cy="9" rx="4" ry="6"/><ellipse cx="26" cy="9" rx="4" ry="6"/><ellipse cx="34" cy="17" rx="4" ry="6" transform="rotate(24 34 17)"/><path d="M10 29Q21 8 32 29Q37 41 21 36Q5 41 10 29"/></svg>'
let level=nextLevel(),route=[],phase='map',pos=0,errors=0,timers=[],drag=null
// Preserve remaining delays, including the gaps between paw prints.
let breakCard=null
function schedule(task){
 task.due=performance.now()+task.ms
 task.id=setTimeout(()=>{
  timers.splice(timers.indexOf(task),1)
  task.fn()
 },task.ms)
}
function later(ms,fn){
 const task={ms,fn}
 timers.push(task)
 if(!breakCard)schedule(task)
}
function stop(){for(const task of timers)clearTimeout(task.id);timers=[];drag=null}
function pauseBoard(){
 if(breakCard||!app.querySelector('.game')||phase==='win'||phase==='retry')return
 drag=null
 const now=performance.now()
 for(const task of timers){clearTimeout(task.id);task.ms=Math.max(0,task.due-now)}
 const animations=app.getAnimations({subtree:true}).filter(a=>a.playState==='running')
 for(const a of animations)a.pause()
 const dialog=breakCard=document.createElement('dialog')
 dialog.className='paper breakCard'
 dialog.setAttribute('aria-labelledby','breakTitle')
 dialog.innerHTML=`<small>Ур. ${level+1} · ${places[level][0]}</small><h2 id="breakTitle">Пауза</h2>
 <p>${kind()?mission():retrace(level)?'Иди от флажка к звезде в обратном порядке.':'Иди по золотым следам от флажка. По одной клетке за шаг.'}</p>
 ${starBrief()}
 ${cta('Продолжить','resume')}${link('Выйти на карту','leave')}
 <small>При выходе начнёшь уровень заново.</small>`
 app.parentElement.append(dialog)
 function close(leave){
  dialog.close();dialog.remove();breakCard=null
  if(leave)map(chapterOf(level))
  else{
   for(const a of animations)a.play()
   for(const task of timers)schedule(task)
  }
  if(musicStarted)syncMusic()
  refreshAmbience()
 }
 dialog.oncancel=e=>{e.preventDefault();close(false)}
 dialog.onclick=e=>{
  const action=e.target.closest('button')?.dataset.action
  if(action)close(action==='leave')
 }
 dialog.showModal()
 syncMusic();refreshAmbience()
}
let page=chapterOf(level),misses=0
function menu(){
 stop();phase='menu';debug=false;scores=campaign;office=account
 document.querySelector('header').hidden=true
 show(`<section class="menu">
 <div class="menuSky" aria-hidden="true">
  <div class="sunburst"></div>
  ${[[5,71],[13,63],[4,55],[13,46],[87,61],[96,53],[89,45],[96,36]].map(([x,y],i)=>`<i style="left:${x}%;top:${y}%;--delay:${i*.38+(i>3?2:0)}s;--tilt:${i%2?18:-22}deg">${paw}</i>`).join('')}
 </div>
 <h1 class="logo">Пуфф <i>и</i> <span>Хопс</span></h1>
 <div class="subtitle">По горячим следам</div>
 <div class="partners">${pic('duo')}</div>
 ${cta(total()||office.introSeen?'Продолжить':'Начать игру','campaign')}
 <button class="menuReset" data-action="settings">${icon('settings')} Настройки</button>
 </section>`,true)
}
function settings(){
 phase='settings'
 show(`<section class="paper brief preferences"><h2>Настройки</h2>
 <button class="link" id="muteAll"></button>
 <label class="musicControl">${icon('music')} Музыка
 <input id="musicLevel" type="range" min="0" max="100" value="${musicLevel}" aria-label="Громкость музыки">
 <output for="musicLevel">${musicLevel}%</output></label>
 <button class="link" data-action="debug">${icon('key')} Дебаг</button>
 <p>Все уровни открыты. Прогресс временный.</p>
 <button class="menuReset" data-action="reset">${icon('reset')} Сбросить прогресс</button>
 ${cta('В меню','menu')}</section>`,true)
 const mute=el('muteAll')
 const label=()=>mute.innerHTML=icon(enabled?'audio':'mute')+(enabled?' Выключить звук':' Включить звук')
 mute.onclick=()=>{toggleSound();label()}
 label()
 const slider=el('musicLevel')
 slider.oninput=()=>{
  musicLevel=slider.valueAsNumber
  slider.nextElementSibling.textContent=musicLevel+'%'
  try{localStorage.setItem(volumeKey,String(musicLevel))}catch{}
  beginMusic()
 }
}
function startMode(isDebug){
 debug=isDebug
 scores=debug?places.map(()=>0):campaign
 office=debug?{...newOffice(scores),cash:3000,proof:300}:account
 level=nextLevel()
 if(!debug&&!total()&&!office.introSeen){tellStory(0);return}
 document.querySelector('header').hidden=false
 hub()
}
function map(target=chapterOf(debug?level:nextLevel())){
 page=target
 stop();phase='map'
 const markers=pages[page].map(i=>{
 const name=places[i][0],[x,y]=stops[page][i%chapterSize]
 const locked=!unlocked(i)
 return `<button aria-label="Уровень ${i+1}, ${name}, ${modes[i%4]}${scores[i]?", звёзды: "+scores[i]+" из 3":""}" class="place mode${i%4} ${locked?'locked':scores[i]?'done':debug?'open':'now'}" style="left:${x/4.3}%;top:${y/5.1}%" data-action="l${i}" ${locked?'disabled':''}><b><i>${i+1}</i></b><span>${name}</span>${scores[i]?'<em>'+stars(scores[i])+'</em>':''}</button>`
 }).join('')
 const n=nextLevel(),done=scores.every(Boolean)
 const [district,title]=chapters[page]
 const first=pages[page][0],locked=!unlocked(first)
 const chosen=pages[page].find(i=>!scores[i])??pages[page].find(i=>scores[i]<3)??first
 const solve=done&&page===1&&!office.verdict&&!debug
 const current=locked?n:chosen
 const button=solve?'Сверить улики':(scores[current]?'Ещё раз · ':'')+'Ур. '+(current+1)+' · '+symbols[current%4]+' '+modes[current%4]
 show(`<div class="atlas">
 <nav><button data-action="prev" aria-label="Предыдущий район" ${page?'':'disabled'}>${icon('left')}</button><div><small>Глава ${page+1} из ${pages.length}</small><strong>${district}</strong></div><button data-action="next" aria-label="Следующий район" ${page===pages.length-1?'disabled':''}>${icon('right')}</button></nav>
 ${town(page,chosen)}<section class="city" aria-label="Уровни района">${markers}</section>
 <div class="mapDock">
 <button class="caseToggle" aria-controls="mapDetails" aria-expanded="false"><b>${solve?'Что скажем Миле?':done?'Обе главы пройдены!':locked?'Пока закрыто':title}</b><span>${starIcon()} ${pages[page].reduce((sum,i)=>sum+scores[i],0)}/${pages[page].length*3}</span><i>${icon('left')}</i></button>
 <div id="mapDetails" hidden>${pic('duo')}<small>${debug?'Дебаг · Все уровни открыты':starIcon()+' '+total()+' / '+places.length*3+' · '+scores.filter(Boolean).length+' из '+places.length}</small>
 ${!debug&&total()?'<button class="reset" data-action="reset" aria-label="Начать заново">' + icon('reset') + '</button>':''}
 
 <div class="legend">${modes.map((label,i)=>'<span><b>'+symbols[i]+'</b> '+label+'</span>').join('')}</div>
 </div>${cta(button,solve?'solveCase':'l'+current)}</div></div>`,true)
 const toggle=app.querySelector('.caseToggle'),details=el('mapDetails')
 toggle.onclick=()=>{
  details.hidden=!details.hidden
  toggle.setAttribute('aria-expanded',String(!details.hidden))
  if(!details.hidden)playCast(details.querySelector('canvas'))
  foley('paper')
 }
 const travelPortrait=app.querySelector('.mapPortrait')
 if(travelPortrait){
  const frame=app.querySelector('.city')
  travelPortrait.setAttribute('transform','scale(1 '+frame.clientWidth*510/(430*frame.clientHeight)+')')
 }
 home.innerHTML=icon('home')
 home.setAttribute('aria-label','В офис')
 if(page===0&&!total())guide('map','.place.now','Я Хопс! Видишь цифру 1? Нажми на неё. Сначала поищем следы у бюро!',true)
}
home.onclick=()=>{
 if(app.querySelector('.game')){pauseBoard();return}
 tone()
 if(phase==='office')menu()
 else if(phase==='inquiry')caseAction('leaveInquiry')
 else if(phase==='verdict'||phase==='plans'||phase==='archive'||phase==='epilogue'||phase==='decor'||phase==='map'||Object.hasOwn(roomNames,phase))hub()
 else map(chapterOf(level))
}
let resetFromMenu=false
function confirmReset(){
  resetFromMenu=phase==='settings'
  phase='reset'
  show('<section class="paper brief"><h2>Начать заново?</h2><p>Звёзды, ресурсы, покупки и улучшения обнулятся. Останется первый уровень.</p><br>'+cta('Сбросить прогресс','erase')+link('Отмена','cancel')+'</section>',true)
}
function makeRoute(n,length){
 function extend(path){
  if(path.length===length+1)return path
  const last=path.at(-1)
  const choices=[last-1,last+1,last-n,last+n].filter(i=>i>=0&&i<n*n&&!path.includes(i)&&Math.abs(i%n-last%n)+Math.abs(Math.floor(i/n)-Math.floor(last/n))===1)
  while(choices.length){
   const r=extend([...path,...choices.splice(Math.floor(Math.random()*choices.length),1)])
   if(r)return r
  }
 }
 return extend([Math.floor(Math.random()*n*n)])
}
const actor=()=>[1,2,4].includes(level)?'cook':[5,6,7,12].includes(level)?'sail':'duo'
const retrace=i=>i%12===8
function enter(i){
 stop();level=i;home.setAttribute('aria-label','Карта города');phase='ready';errors=0
 const [name,,,n,len,fakes,,,text]=places[i]
 if(kind()){
  show(`<section class="brief paper"><small>Уровень ${i+1} · ${name}</small><h2>${modes[kind()]}</h2>${pic(actor())}<p><b>Хопс</b> «${text}»</p><div class="note">${mission()}</div>${starBrief()}${cta('Начать','startMini')}</section>`)
  return
 }
 route=makeRoute(n,len)
 show(`<section class="brief paper"><small>Уровень ${i+1} / ${places.length} · ${name}</small><h2>Погоня · ${steps(len)}</h2>${pic(actor())}<p><b>Хопс</b> «${text}»</p><div class="note">${retrace(i)?'Обратный след! Смотри путь от звезды до флажка. Затем иди от флажка к звезде в обратном порядке.':i<8?'Запомни, где появятся лапки. Когда они исчезнут, иди от флажка. Нажимай на клетки или веди пальцем.':'Следуй от флажка по золотым следам. '+(visibleSteps(i)===1?'Каждый след сразу исчезает.':'Видны только последние '+visibleSteps(i)+' следа.')}${fakes?' Крестики пропускай.':''}${lives(i)<Infinity?'<br><b>'+(lives(i)===1?'Пройди без ошибок.':'Сердечки — '+lives(i)+'.')+'</b>':''}</div>${starBrief()}${cta('Показать следы','watch')}</section>`)
}
function cell(i){return app.querySelector('[data-cell="'+i+'"]')}
function status(t,msg){app.querySelector('#state').textContent=t;app.querySelector('#tip').textContent=msg}
function watch(){
 stop();phase='watch';pos=0;misses=0
 const [name,,,n,len,fakes,baseSpeed,color]=places[level]
 const reverse=retrace(level),trail=reverse?route.slice().reverse():route
 const speed=baseSpeed+60*power(2)+(reverse?110:0)
 const tiles=Array.from({length:n*n},(_,i)=>`<button class="tile" data-cell="${i}" aria-label="Ряд ${Math.floor(i/n)+1}, столбец ${i%n+1}"></button>`).join('')
 show(`<section class="game paper"><small>${level+1} / ${places.length} · ${name} <span id="life">${lives(level)<Infinity?'♥'.repeat(lives(level)):''}</span></small><h2 id="state">Запоминай!</h2><p id="tip">${fakes?'Запомни лапки. Крестики пропускай.':'Смотри, куда ведут следы.'}</p><div class="grid" style="--n:${n};--color:${color}">${tiles}</div><div class="tools"><span id="count">0 / ${len}</span><button id="again" data-action="again" disabled>${icon('repeat')} Повторить показ${errors<2?' · −1 '+starIcon():''}</button></div></section>`)
 const start=cell(trail[0]);start.classList.add('start');start.innerHTML=reverse?starIcon():'⚑'
 if(reverse)status('Обратный след','Запомни золотой путь от звезды до флажка.')
 if(level===0)beginLesson('Смотри на лапки! Я скажу, когда можно идти.')
 if(level===4)beginLesson('Пропускай синие крестики. Запомни только лапки!',[],true)
 if(level===8)beginLesson('Начнём со звезды. А пойдём обратно от флажка!')
 const guided=!!app.querySelector('.coach')
 const pause=guided?1250:400
 const decoys=Array.from({length:n*n},(_,i)=>i).filter(i=>!route.includes(i))
 const mark=(i,type)=>{let c=cell(i);c.classList.add(type);c.innerHTML=type==='blue'?icon('close'):paw}
 for(let j=1;j<=len;j++){
  later(pause+(j-1)*speed,()=>{
   mark(trail[j],'gold');if(reverse&&j===len)cell(trail[j]).textContent='⚑';tone(340+j*40)
   app.querySelector('#count').textContent=j+' / '+len
   if(Math.ceil(j*fakes/len)>Math.ceil((j-1)*fakes/len))mark(decoys.splice(Math.floor(Math.random()*decoys.length),1)[0],'blue')
   if(j>visibleSteps(level)){const old=cell(trail[j-visibleSteps(level)]);old.innerHTML='';old.classList.remove('gold')}
  })
 }
 later(pause+420+len*speed,()=>{
  for(const c of app.querySelectorAll('.gold,.blue')){c.className='tile';c.innerHTML=''}
  phase='move';app.querySelector('.grid').classList.add('active')
  app.querySelector('#again').disabled=false
  app.querySelector('#count').textContent='0 / '+len
  if(reverse){
   cell(route[0]).classList.add('start');cell(route[0]).textContent='⚑'
   status('Теперь обратно!','От флажка к звезде по тем же следам.')
  }else status('Твой ход!','Начни с клетки рядом с флажком.')
  if(app.querySelector('.coach'))el('tip').textContent=reverse?'Вернись к звезде.':level===4?'Помни только жёлтые следы.':'Иди вверх, вниз, вправо или влево.'
  teachMove();tone(810)
 })
}
function move(i){
 if(breakCard||phase!=='move'||route.lastIndexOf(i,pos)!==-1)return
 const n=places[level][3],last=route[pos]
 if(Math.abs(last%n-i%n)+Math.abs(Math.floor(last/n)-Math.floor(i/n))!==1){
  status('По одной клетке','Иди вверх, вниз, влево или вправо.');return
 }
 const c=cell(i)
 if(i!==route[pos+1]){
  coachLine('Ой, не туда! Попробуй жёлтую клетку.',[cell(route[pos+1])],true)
  errors++;misses++;phase='miss';drag=null;tone(135);c.classList.add('wrong');missFeedback(c.parentElement)
  if(errors>=2)el('again').innerHTML=icon('repeat')+' Повторить показ'
  if(lives(level)<Infinity)app.querySelector('#life').textContent='♥'.repeat(lives(level)-misses)
  if(misses>=lives(level)){
   phase='retry';app.querySelector('#again').disabled=true
   status('След потерян!','Попробуй тот же путь ещё раз.')
   later(680,()=>show('<section class="paper brief"><small>Уровень '+(level+1)+'</small><h2>След потерян!</h2>'+pic('oops')+'<p>Хопс запомнил путь. Посмотри ещё раз и начни от флажка.</p><br>'+cta('Повторить маршрут','retry')+link('На карту','back')+'</section>'))
   return
  }
  const help=errors>1
  status('Сбились со следа!',help?'Хопс подскажет следующий шаг.':'Продолжай с последней верной клетки.')
  later(650,()=>{c.classList.remove('wrong');phase='move'
   if(help)cell(route[pos+1]).classList.add('hint')
   status('Твой ход!',pos?'Продолжай от Пуффа.':'Начни от флажка.')})
  return
 }
 if(pos)cell(last).innerHTML=paw
 cell(last).classList.add('passed')
 pos++;c.classList.remove('hint');c.classList.add('current');c.replaceChildren(art.puff);hop(cell(last),c);foley('step');tone(370+pos*53)
 app.querySelector('#count').textContent=pos+' / '+(route.length-1)
 status('Идём по следу!','Продолжай от Пуффа.')
 teachMove()
 if(pos===route.length-1){
  phase='win';drag=null;app.querySelector('#again').disabled=true
  const score=Math.max(1,3-errors)
  status('Есть след!','');el('tip').innerHTML=starIcon().repeat(score)
  award(score,errors?'Ошибок и повторов — '+errors+'.':'Без ошибок и повторов!')
 }
}
function finish(score,returning=false){
 phase='finish'
 const ch=chapterOf(level),final=pages[ch].at(-1)===level&&solvedCase(ch)
 const inquiry=pendingInquiry(level)
 const message=inquiry?inquiries[level][1]:evidenceNote(level)
 show(`${wallet(true)}<section class="paper brief result ${score===3?'perfect':''} ${final?'closed':''}"><small>Ур. ${level+1} · Лучший результат ${scores[level]} / 3</small><h2>${final?(ch?'Мёд найден!':'Первый клиент!'):score===3?'Блестящая работа!':'След найден!'}</h2><div class="rating" role="img" aria-label="Звёзды: ${score} из 3">${range(3).map(i=>i<score?'<i class="won">'+starIcon()+'</i>':'<i>'+starIcon(false)+'</i>').join('')}</div><div class="victoryCast">${pic(final?'hug':'cheer')}</div>
 <button class="clipping" data-action="${inquiry?'deduce':'clipping'}">${specimen(level)}<span>${message}<b>${inquiry?inquiryLabel():final?(ch?'Сверить улики':'Прочитать письмо'):'В архив'} ${icon('right')}</b></span></button>
 ${rewardPanel()}${missionProgress()}<div class="note">${report}</div>
 ${final?cta(ch?'Что случилось с мёдом?':'Письмо с пасеки','chapterEnd'):receipt.repairReady?cta('Выбрать комнату','plans'):level===places.length-1?cta('На карту','back'):cta(inquiry?'Дальше · Ур. '+(level+2):'Дальше · '+places[level+1][0],'l'+(level+1))}${link('В офис','hub')}${link('Ещё раз','replay')}${level===places.length-1?'':link('На карту','map')}</section>`)
 if(returning)finishPay();else{duckMusic(2350);celebrate(score)}
}
app.onclick=e=>{
 if(tourLayer?.target.contains(e.target))dismissTour()
 const tile=e.target.closest('[data-cell]')
 if(tile){if(e.detail===0)move(+tile.dataset.cell);return}
 const k=e.target.closest('[data-action]')?.dataset.action
 if(!k)return
 if(k==='chapterEnd')return caseAction('clipping')
 if(k==='skipPay'){skipPay();return}
 tone()
 if(storyAction(k)||caseAction(k)||officeAction(k))return
 if(k==='settings'){settings();return}
 if(k==='menu'){menu();return}
 if(k==='campaign'||k==='debug'){startMode(k==='debug');return}
 if(k==='reset'&&!debug){confirmReset();return}
 if(k==='prev'||k==='next'){map(page+(k==='next'?1:-1));return}
 if(k==='cancel'){if(resetFromMenu)menu();else map(page);return}
 if(k==='back'){map(chapterOf(level));return}
 if(k==='retry'){errors=0;watch();return}
 if(k==='erase'&&!debug&&phase==='reset'){
  scores.fill(0);retiredScores=[];level=0;office=account=newOffice(scores)
  try{localStorage.removeItem(key);storageIssue=false}catch{saveOffice()}
  if(resetFromMenu)menu();else tellStory(0)
  return
 }
 if(/^l\d+$/.test(k)){const i=Number(k.slice(1));if(unlocked(i))enter(i);return}
 if(k==='again'){if(phase==='move'){errors++;watch()}return}
 if(k==='replay'){enter(level);return}
 ;({map,watch,startMini})[k]?.()
}
app.onpointerdown=e=>{
 const t=e.target.closest('[data-cell]')
 if(!t||phase!=='move'||!e.isPrimary)return
 drag=e.pointerId;app.setPointerCapture(drag);move(+t.dataset.cell)
}
app.onpointermove=e=>{
 if(drag!==e.pointerId)return
 const t=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cell]')
 if(!t||phase!=='move')return
 // Fast swipes may cross several tiles between two pointer events.
 const dest=+t.dataset.cell,n=places[level][3],from=route[pos]
 if(dest===from)return
 const stride=Math.floor(dest/n)===Math.floor(from/n)?1:dest%n===from%n?n:0
 if(!stride){move(dest);return}
 const step=stride*Math.sign(dest-from)
 for(let i=from+step;phase==='move';i+=step){
  move(i)
  if(route[pos]!==i||i===dest)break
 }
}
app.onpointercancel=app.onlostpointercapture=app.onpointerup=e=>{if(drag===e.pointerId)drag=null}
document.onkeydown=e=>{
 if(breakCard)return
 if(e.key==='Escape'&&app.querySelector('.game')){e.preventDefault();pauseBoard();return}
 if(e.key==='Escape'&&tourLayer){dismissTour();return}
 if(phase!=='move')return
 const n=places[level][3],d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-n,ArrowDown:n}[e.key]
 if(d){e.preventDefault();const i=route[pos]+d;if(i>=0&&i<n*n&&adjacent(route[pos],i,n))move(i)}
}

async function init(){
 for(const id of ['files','decorate'])document.documentElement.style.setProperty('--'+id+'-photo','url("'+scenes[id]+'")')
 document.documentElement.style.setProperty('--exhibits','url("'+exhibitArt+'")')

 document.documentElement.style.setProperty('--decor','url("'+decorArt+'")')
 for(const src of Object.values(scenes)){
  const photo=new Image()
  photo.src=src
  photo.decode?.().catch(()=>{})
 }
 const [pair,sail,cook,puff,hops]=await Promise.all(images.map(src=>new Promise((ok,fail)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=fail;im.src=src})))


 sprite('puff',pair,172,573,318,340)
 sprite('duo',pair,166,161,996,966)
 sprite('sail',sail,165,161,966,964)
 sprite('cook',cook,165,125,970,1000)
 prepareCast(puff,hops)
 sprite('hug',puff,822,174,398,407)
 menu()
}
init().catch(()=>{app.textContent='Не удалось открыть карту. Перезагрузите игру.'})
