const modes=['Погоня','Расследование','Очная ставка','Фоторобот']
const symbols=['●','◆','■','⬟']
const kind=()=>level%4
const rank=()=>Math.floor(level/4)
const random=n=>Math.floor(Math.random()*n)
function shuffled(a){
 const b=[...a]
 for(let i=b.length-1;i>0;i--){const j=random(i+1);[b[i],b[j]]=[b[j],b[i]]}
 return b
}
const range=n=>Array.from({length:n},(_,i)=>i)
const rules=r=>({
 size:r<3?5:r<8?6:7,colors:r<3?4:r<8?5:6,goal:12+4*r,turns:12+Math.floor(r/3)+power(3),
 pairs:[3,4,5,6,6,8,8,10,10,12,12][r],extra:[10,10,10,10,8,10,8,10,8,10,8][r]+power(4)+(owns(3)?1:0),
 faces:[3,4,6,6,8,9,9,12,12,15,16][r],rounds:r===2?2:1+Math.floor(r/3),seconds:Math.max(6,15-r)+power(5)
})
function mission(){
 const r=rank(),q=rules(r)
 return [
 '',
 'Меняй соседние фишки. Собери три или больше в ряд по горизонтали или вертикали. Убери '+q.goal+' за '+q.turns+' ходов.'+(r?' Ряд на стрелке очистит всю линию.':''),
 'Открывай по две карточки. Найди все пары ('+q.pairs+'). Попыток — '+(q.pairs+q.extra)+'.'+(r?' Две пары подряд дают попытку.':'')+(r>=4?' Два промаха подряд меняют карты местами.':''),
 'Выбери портрет по всем приметам. Раундов — '+q.rounds+'. '+(r<3?'Время не ограничено.':'На раунд — '+q.seconds+' сек., на сборку ещё 5 сек.')+(r>=2?' В финале меняй детали портрета нажатием.':'')
 ][kind()]
}
function startMini(){
 stop();errors=0
 ;[watch,startMatch,startPairs,startFaces][kind()]()
}
let report=''
function award(score,detail){
 endLesson();phase='win';drag=null;report=detail
 earn(score,scores[level])
 later(200,()=>tone(880));later(650,()=>finish(score))
}
function lost(reason){
 stop();phase='lost';tone(155)
 show(`<section class="paper brief"><small>Уровень ${level+1} · ${modes[kind()]}</small><h2>Попробуем ещё?</h2>${pic('oops')}<p>${reason}</p><br>${cta('Ещё попытка','startMini')}${link('На карту','back')}</section>`)
}
function panel(note,body,tools){
 show(`<section class="game paper mini"><small>Уровень ${level+1} · ${places[level][0]}</small><h2>${modes[kind()]}</h2><div id="task">${note}</div>${body}<div class="tools">${tools}</div></section>`)
}
const el=id=>app.querySelector('#'+id)
const clues=['🥕','🔍','🧩','🔑','💎','🍩','👒','🐾','🧭','📸','✉️','🕰️']
const clueNames=['Морковь','Лупа','Пазл','Ключ','Алмаз','Пончик','Шляпа','Следы','Компас','Камера','Письмо','Часы']
let mini={}
function startPairs(){
 const {pairs,extra}=rules(rank()),deck=shuffled([...range(pairs),...range(pairs)])
 mini={pairs,deck,left:pairs+extra,first:null,found:0,chain:0,missRun:0}
 phase='pairs'
 const cols=({3:3,4:4,5:5,6:4,8:4,10:5,12:5})[pairs]
 const cards=deck.map((v,i)=>`<button class="pairCard" aria-label="Карточка ${i+1}"><span class="turn" aria-hidden="true"><span class="reverse">?</span><span class="front">${clues[v]}</span></span></button>`)
 panel('Открой две одинаковые улики.',`<div class="deck memory" style="--cols:${cols}">${cards.join('')}</div>`,'<span id="pairs">Пары 0 / '+pairs+'</span><span id="left">Попытки '+mini.left+'</span>')
 mini.cards=app.querySelectorAll('.memory button')
 if(level===2)beginLesson('Открой любую карточку. Только по одной, Хопс!')
 if(level===6)beginLesson('Найди две пары подряд — вернёшь попытку.')
 if(level===18)beginLesson('Два промаха подряд — и последние две карты поменяются местами.')
 mini.cards.forEach((b,i)=>{
  b.onclick=()=>flip(i,b)
  motion(b,[
   {opacity:0,transform:'translateY(-28%) rotate(-7deg) scale(.85)'},
   {opacity:1,transform:'translateY(3%) scale(1.03)',offset:.73},
   {opacity:1,transform:'none'}
  ],240,(Math.floor(i/cols)+i%cols)*32)
 })
}
function flip(i,b){
 const m=mini
 if(phase!=='pairs'||b.disabled||i===m.first)return
 b.getAnimations?.().forEach(a=>a.cancel())
 b.classList.add('open')
 b.setAttribute('aria-label',clueNames[m.deck[i]])
 foley('flip');tone(m.first===null?420:520)
 if(m.first===null){
  m.first=i
  if(level===2&&!m.found){
   const partner=m.deck.findIndex((v,k)=>k!==i&&v===m.deck[i])
   coachLine('Вторую я запомнил! Открой подсвеченную карту.',[m.cards[partner]],true)
  }
  return
 }
 const j=m.first
 m.first=null
 phase='checking'
 m.left--
 el('left').textContent='Попытки '+m.left
 beat(300,()=>checkPair(j,i))
}
function checkPair(j,i){
 const m=mini,buttons=[m.cards[j],m.cards[i]]
 if(m.deck[i]===m.deck[j]){
  if(level===2){
   if(m.found===0)coachLine('Пара есть! Теперь найди остальные по памяти.')
   else endLesson()
  }
  if(level===6&&m.chain===0)coachLine('Ещё одна пара без ошибки — и попытка вернётся!',[],true)
  else if(level===6||level===18)endLesson()
  m.missRun=0;m.found++;successNote(++m.chain)
  if(m.chain>1)el('task').textContent='Серия ×'+m.chain+' · Так держать!'
  if(rank()&&m.chain%2===0){
   m.left++;el('left').textContent='Попытки '+m.left
   el('task').textContent='Серия ×'+m.chain+' · +1 попытка!'
   pulse(el('left'))
  }
  for(const card of buttons){
   flourish(card,true)
   card.disabled=true;card.classList.add('solved')
   motion(card,[{transform:'scale(1)'},{transform:'scale(1.09)'},{transform:'scale(.96)'},{transform:'scale(1)'}],355)
  }
  el('pairs').textContent='Пары '+m.found+' / '+m.pairs
  motion(el('pairs'),[{transform:'scale(1)'},{transform:'scale(1.13)',color:'#147956'},{transform:'scale(1)'}],290)
  if(m.found===m.pairs){award(m.left>=4?3:m.left>=2?2:1,'Осталось попыток — '+m.left+'. Для трёх звёзд сохрани хотя бы четыре.');return}
  phase='pairs'
  return
 }
 phase='closing'
 if(level===2)coachLine('Разные! Запомни их места и попробуй снова.')
 if(level===6)coachLine('Серия прервалась. Начнём новую?')
 if(level===18)coachLine(m.missRun?'Следи за этими двумя!':'Ещё один промах — и карты сдвинутся.',buttons,true)
 m.missRun++;m.chain=0;tapFeedback(18);tone(205)
 el('task').textContent='Открой две одинаковые улики.'
 for(const card of buttons){
  card.classList.add('miss')
  motion(card,[0,-4,3,-2,0].map(x=>({transform:'translateX('+x+'%)'})),250)
 }
 // Keep the clues readable even when motion is disabled.
 later(620-rank()*24,()=>{
  for(const k of [j,i]){
   m.cards[k].classList.remove('open','miss')
   m.cards[k].setAttribute('aria-label','Карточка '+(k+1))
  }
  beat(300,()=>{
   if(m.left===0){lost('Попытки закончились. Найдено пар — '+m.found+' из '+m.pairs+'.');return}
   if(rank()>=4&&m.missRun===2){m.missRun=0;swapWitnesses(m,j,i)}
   else phase='pairs'
  })
 })
}
function triples(board,n){
 const set=new Set()
 for(let i=0;i<board.length;i++){
  for(const d of [1,n]){
   if((d===1&&i%n>n-3)||i+2*d>=board.length)continue
   if(board[i]===board[i+d]&&board[i]===board[i+2*d]){set.add(i);set.add(i+d);set.add(i+2*d)}
  }
 }
 return [...set]
}
function exchange(a,i,j){[a[i],a[j]]=[a[j],a[i]]}
function possible(a,n){
 for(let i=0;i<a.length;i++)for(const j of [i+1,i+n]){
  if(j>=a.length||(j===i+1&&j%n===0)||a[i]===a[j])continue
  exchange(a,i,j);const ok=triples(a,n).length;exchange(a,i,j)
  if(ok)return [i,j]
 }
}
function fresh(n,k){
 for(;;){
  const a=[]
  for(let i=0;i<n*n;i++){
   let x
   do{x=random(k)}while((i%n>1&&a[i-1]===x&&a[i-2]===x)||(a[i-n]===x&&a[i-2*n]===x))
   a.push(x)
  }
  if(possible(a,n))return a
 }
}
function startMatch(){
 const {size:n,colors,goal,turns}=rules(rank())
 mini={n,colors,goal,left:turns,board:fresh(n,colors),taken:0,sel:-1,hints:0}
 mini.lanes=makeLanes(n,rank(),mini.board)
 phase='match'
 panel(rank()?'Собери ряд на стрелке, чтобы очистить линию.':'Три одинаковые фишки в ряд исчезают.',`<div id="gems" class="deck" style="--cols:${n}"></div>`,'<span id="taken"></span><span id="left"></span><button id="hint">Подсказка</button>')
 drawMatch()
 el('hint').onclick=()=>{
  if(phase!=='match')return
  if(app.querySelector('.coach')){mini.sel=-1;drawMatch();teachMatch();return}
  mini.hints++;mini.sel=-1;drawMatch()
  for(const i of possible(mini.board,n))el('gems').children[i].classList.add('picked')
  el('task').textContent='Поменяй выделенные улики. Подсказка стоит звезду.'
 }
 const grid=el('gems')
 dealGems(grid,n)
 if(level===1||level===5){beginLesson('Найдём тройку!');teachMatch()}
 let touch=null
 grid.onpointerdown=e=>{
  const b=e.target.closest('button')
  if(!b||phase!=='match'||!e.isPrimary)return
  touch=[+b.dataset.id,e.clientX,e.clientY];grid.setPointerCapture(e.pointerId)
 }
 grid.onpointercancel=()=>{touch=null}
 grid.onpointerup=e=>{
  if(!touch||phase!=='match')return
  const [i,x,y]=touch;touch=null
  const dx=e.clientX-x,dy=e.clientY-y
  if(Math.max(Math.abs(dx),Math.abs(dy))<14){pick(i);return}
  const j=i+(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*n)
  if(j>=0&&j<n*n&&adjacent(i,j,n)){mini.sel=i;pick(j)}
 }
 grid.onclick=e=>{if(e.detail===0&&e.target.dataset.id!==undefined)pick(+e.target.dataset.id)}
}
const adjacent=(i,j,n)=>Math.abs(i%n-j%n)+Math.abs(Math.floor(i/n)-Math.floor(j/n))===1
const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches
function motion(node,frames,duration,delay=0){
 if(reduced()||!node.animate)return
 return node.animate(frames,{duration,delay,fill:'backwards',easing:'linear'})
}
function beat(ms,fn){later(reduced()?20:ms,fn)}
function dealGems(grid,n){
 Array.from(grid.children).forEach((b,i)=>motion(b,[
  {opacity:0,transform:'translateY(-45%) scale(.65)'},
  {opacity:1,transform:'translateY(3%) scale(1.04)',offset:.72},
  {opacity:1,transform:'none'}
 ],225,(Math.floor(i/n)+i%n)*17))
}
function drawMatch(){
 const m=mini
 const grid=el('gems')
 if(!grid.children.length)grid.innerHTML=m.board.map((_,i)=>`<button data-id="${i}"><span></span></button>`).join('')
 m.board.forEach((v,i)=>{
  const b=grid.children[i]
  b.dataset.lane=m.lanes.get(i)||''
  b.className='gem g'+v+(m.sel===i?' picked':'')
  b.setAttribute('aria-label',clueNames[v]+(b.dataset.lane?' · '+b.dataset.lane:''))
  if(b.firstChild.textContent!==clues[v]){
   b.firstChild.textContent=clues[v]
  }
 })
 el('taken').textContent='Фишки '+m.taken+'/'+m.goal
 el('left').textContent='Ходы '+m.left
}
function pick(i){
 if(phase!=='match')return
 el('gems').getAnimations?.({subtree:true}).forEach(anim=>anim.cancel())
 const m=mini,{sel:j,n,board:a}=m
 m.sel=-1
 if(j<0||!adjacent(i,j,n)){
  m.sel=i===j?-1:i;drawMatch();teachMatch();tone(400);return
 }
 phase='swap';el('hint').disabled=true
 const grid=el('gems')
 grid.querySelectorAll('.picked').forEach(b=>b.classList.remove('picked'))
 exchange(a,i,j)
 const valid=triples(a,n).length>0
 if(valid)endLesson();else teachMatch()
 if(!valid)exchange(a,i,j)
 const ms=valid?175:315
 for(const [from,to] of [[i,j],[j,i]]){
  const b=grid.children[from],dest=grid.children[to]
  const dx=dest.offsetLeft-b.offsetLeft,dy=dest.offsetTop-b.offsetTop
  const end={transform:'translate('+dx+'px,'+dy+'px)',zIndex:3}
  const rest={transform:'translate(0,0)',zIndex:3,easing:'cubic-bezier(.33,0,.25,1)'}
  const mid={transform:'translate('+(dx*.55-dy*.12)+'px,'+(dy*.55+dx*.12)+'px) scale(1.07)',zIndex:4}
  motion(b,valid?[rest,mid,end]:[rest,mid,{...end,easing:'ease-in-out'},rest],ms)
 }
 if(valid)foley('swap');else tone(190)
 if(!valid)missFeedback(grid)
 beat(ms,()=>{
  grid.getAnimations?.({subtree:true}).forEach(anim=>anim.cancel())
  if(!valid){
   el('task').textContent='Нужен ряд из трёх. Ход сохранили.'
   phase='match';el('hint').disabled=false;return
  }
  m.left--;phase='fall';drawMatch();resolveMatch(1)
 })
}
// Each falling piece starts at its previous row, including new pieces above the board.
function collapse(a,n,hit,colors){
 const drops=[]
 for(let x=0;x<n;x++){
  let dest=n-1
  for(let y=n-1;y>=0;y--){
   const i=y*n+x
   if(hit.includes(i))continue
   if(dest!==y){a[dest*n+x]=a[i];drops.push([dest*n+x,dest-y])}
   dest--
  }
  const count=dest+1
  for(;dest>=0;dest--){
   const i=dest*n+x
   a[i]=random(colors);drops.push([i,count])
  }
 }
 return drops
}
function animateFall(drops,n){
 const grid=el('gems')
 const step=grid.children[n].offsetTop-grid.children[0].offsetTop
 let duration=0
 for(const [i,distance] of drops){
  const delay=(i%n)*9,ms=170+Math.sqrt(distance)*70
  duration=Math.max(duration,delay+ms)
  motion(grid.children[i],[
   {transform:'translateY(-'+distance*step+'px)',easing:'cubic-bezier(.4,0,.85,.54)'},
   {transform:'translateY(2%) scale(1.04,.94)',offset:.75,easing:'ease-out'},
   {transform:'translateY(-5%) scale(.99,1.02)',offset:.89},
   {transform:'none'}
  ],ms,delay)
 }
 return duration
}
function resolveMatch(combo){
 const m=mini,{board:a,n}=m,hit=triples(a,n)
 el('gems').getAnimations?.({subtree:true}).forEach(anim=>anim.cancel())
 if(hit.length){
  const blasts=clearLanes(m,hit)
  if(blasts)foley('camera')
  if(combo>1)duckMusic(680)
  successNote(combo)
  const grid=el('gems')
  for(const i of hit.slice(0,9))flourish(grid.children[i],combo>1)
  for(const i of hit)grid.children[i].classList.add('pop')
  el('task').textContent=(combo>1?'Каскад ×'+combo+' · ':'')+(blasts?'Линия ×'+blasts+' · ':'')+'Собрано +'+hit.length
  el('task').classList.toggle('combo',combo>1)
  motion(el('task'),[{transform:'scale(.83)',opacity:.4},{transform:'scale(1.06)',opacity:1},{transform:'none'}],230)
  beat(270,()=>{
   m.taken+=hit.length
   const drops=collapse(a,n,hit,m.colors)
   drawMatch()
   motion(el('taken'),[{transform:'scale(1)'},{transform:'scale(1.15)',color:'#c65217'},{transform:'scale(1)'}],245)
   beat(animateFall(drops,n),()=>resolveMatch(combo+1))
  })
  return
 }
 if(m.taken>=m.goal){
  award(Math.max(1,3-m.hints-(m.left<2?1:0)),'Осталось ходов — '+m.left+'. Для трёх звёзд сохрани два хода и обойдись без подсказок.');return
 }
 if(!m.left){lost('Ходы закончились. Собрано улик — '+m.taken+' из '+m.goal+'.');return}
 if(!possible(a,n)){m.board=fresh(n,m.colors);el('task').textContent='Ходов нет. Хопс перемешал улики!';drawMatch();dealGems(el('gems'),n)}
 phase='match';el('hint').disabled=false
}
const fur=['#efe5cb','#ae7d62','#9eaabe','#ec9b55']
const hats=['#d24c45','#227bb2','#38975b']
function traits(i){return [i%4,Math.floor(i/4)%3,Math.floor(i/12)%2,Math.floor(i/24)]}
function describe(i){
 const [f,h,g,b]=traits(i)
 return [['Светлая','Коричневая','Серая','Рыжая'][f]+' шерсть',['красная','синяя','зелёная'][h]+' кепка',g?'в очках':'без очков',b?'с бабочкой':'без бабочки'].join(', ')
}
function face(i){
 const [f,h,g,b]=traits(i)
 return `<svg viewBox="0 0 90 100" aria-hidden="true" class="portrait"><g stroke="#343043" stroke-width="2.4" fill="${fur[f]}">
 <path d="M24 45Q-4 5 16 4Q33 3 39 39M53 39Q61 1 78 5Q96 11 66 46"/>
 <path d="M28 36L17 14M63 35L76 15" stroke="#e78987" stroke-width="5"/>
 <path d="M19 58Q14 26 45 26T72 57Q91 90 45 90T19 58Z"/>
 <path fill="${hats[h]}" d="M16 43Q18 22 45 22T74 43L83 49L14 47Z"/>
 <ellipse fill="#fff8dd" stroke="none" cx="45" cy="74" rx="18" ry="11"/>
 <path d="M39 69L51 69 45 74Z" fill="#e57d7e"/><path d="M45 75q-4 6-8 2M45 75q4 6 8 2" fill="none"/>
 <g fill="#292536"><ellipse cx="32" cy="59" rx="2" ry="4"/><ellipse cx="58" cy="59" rx="2" ry="4"/></g>
 ${g?'<g fill="none" stroke-width="3"><circle cx="31" cy="60" r="11"/><circle cx="59" cy="60" r="11"/><path d="M42 60H48"/></g>':''}
 ${b?'<path d="M30 83L60 97V83L30 97Z" fill="#ea484b"/>':''}</g></svg>`
}
function startFaces(){
 mini={...rules(rank()),round:0,mistakes:0}
 newFace()
}
function newFace(){
 const m=mini
 m.round++;phase='faces'
 const answer=random(48),target=traits(answer)
 if(rank()>=2&&m.round===m.rounds){buildPortrait(m,answer);return}
 const options=shuffled(range(48).filter(i=>i!==answer))
 const distance=i=>traits(i).filter((v,k)=>v!==target[k]).length
 if(rank()>=3)options.sort((a,b)=>distance(a)-distance(b))
 m.answer=answer;m.options=shuffled([answer,...options.slice(0,m.faces-1)])
 const cols=m.faces===4?2:m.faces<=9&&m.faces!==8?3:m.faces===15?5:4
 panel(describe(answer),`<div class="deck portraits" style="--cols:${cols}">${m.options.map((v,j)=>'<button aria-label="Портрет '+(j+1)+'">'+face(v)+'</button>').join('')}</div>`,'<span>Раунд '+m.round+' / '+m.rounds+'</span><b id="clock"></b>')
 if(level===3){
  const hats=Array.from(app.querySelectorAll('.portraits button')).filter((_,i)=>traits(m.options[i])[1]===target[1])
  beginLesson('Я отметил нужные кепки. Проверь шерсть, очки и бабочку.',hats)
 }
 app.querySelectorAll('.portraits button').forEach((b,i)=>b.onclick=()=>{
  if(phase!=='faces'||b.disabled)return
  if(m.options[i]===answer){
   stop();foley('camera');successNote(m.round);flourish(b,true);pulse(b);b.className='matched';phase='picked'
   if(m.round===m.rounds)award(Math.max(1,3-m.mistakes),'Ошибок — '+m.mistakes+'. Для трёх звёзд выбирай с первого раза.')
   else later(480,newFace)
  }else{
   if(level===3)coachLine('Уши у всех длинные. Посмотри на другие приметы!',[],true)
   m.mistakes++;b.disabled=true;b.className='rejected';tone(175);missFeedback(b.parentElement)
   if(m.mistakes>=(rank()<5?3:2))lost('Слишком много ошибок. Сверь кепку, шерсть и аксессуары.')
  }
 })
 faceTimer(m.seconds)
}
function faceTimer(seconds){
 if(rank()>=3){
  const end=Date.now()+seconds*1000
  function tick(){
   const left=Math.ceil((end-Date.now())/1000)
   if(left<=0){lost('Время вышло. Хопс готов ещё раз опросить свидетелей.');return}
   el('clock').textContent=left+' сек.'
   later(150,tick)
  }
  tick()
 }else el('clock').textContent='Без таймера'
}

// The two witnesses that just failed to match exchange seats in full view.
function swapWitnesses(m,i,j){
 const a=m.cards[i],b=m.cards[j]
 const dx=b.offsetLeft-a.offsetLeft,dy=b.offsetTop-a.offsetTop
 el('task').textContent='Два промаха! Эти карты поменялись местами.'
 foley('flip')
 for(const [button,sign] of [[a,1],[b,-1]]){
  motion(button,[{transform:'none'},{transform:'translate('+(dx*.5-dy*.12)*sign+'px,'+(dy*.5+dx*.12)*sign+'px) scale(1.08)',zIndex:3},{transform:'translate('+sign*dx+'px,'+sign*dy+'px)'}],480)
 }
 beat(480,()=>{
  endLesson();exchange(m.deck,i,j)
  for(const k of [i,j])m.cards[k].querySelector('.front').textContent=clues[m.deck[k]]
  phase='pairs'
 })
}
function makeLanes(n,r,board){
 const lanes=new Map()
 if(!r)return lanes
 // Guarantee a reachable first trigger, without leaving the board swapped.
 const [i,j]=possible(board,n)
 exchange(board,i,j)
 const hits=triples(board,n)
 exchange(board,i,j)
 const first=hits[0]
 lanes.set(first,hits.includes(first+n)?'↔':'↕')
 for(const k of shuffled(range(n*n))){
  if(lanes.size>=Math.min(3,1+Math.floor(r/4)))break
  if(k!==first)lanes.set(k,random(2)?'↔':'↕')
 }
 return lanes
}
function clearLanes(m,hit){
 const cells=new Set(hit),n=m.n
 let blasts=0
 // Iterating a Set visits newly hit arrows too, with no double scoring.
 for(const k of cells){
  const lane=m.lanes.get(k)
  if(!lane)continue
  m.lanes.delete(k);blasts++
  for(let j=0;j<n;j++)cells.add(lane==='↔'?k-k%n+j:k%n+j*n)
 }
 if(blasts)hit.splice(0,hit.length,...cells)
 return blasts
}
function buildPortrait(m,answer){
 phase='portrait'
 m.answer=answer
 const target=traits(answer)
 // Vary the starting portrait. Later cases require more corrections.
 const changes=shuffled(range(4)).slice(0,rank()<4?2:rank()<8?3:random(2)+3)
 m.parts=target.map((v,i)=>{
  const size=[4,3,2,2][i]
  return changes.includes(i)?(v+1+random(size-1))%size:v
 })
 const names=[['Светлая','Коричневая','Серая','Рыжая'],['Красная','Синяя','Зелёная'],['Без очков','В очках'],['Без бабочки','С бабочкой']]
 const labels=['Шерсть','Кепка','Очки','Бабочка']
 const switches=labels.map((label,i)=>`<button data-part="${i}"><small>${label}</small><b></b></button>`).join('')
 panel(describe(answer),`<div class="composer"><div id="sketch"></div><div class="traits">${switches}</div></div><button class="cta" id="submitFace">Сверить портрет</button>`,
  '<span>Раунд '+m.round+' / '+m.rounds+'</span><b id="clock"></b>')
 const buttons=app.querySelectorAll('[data-part]')
 function draw(){
  const [f,h,g,b]=m.parts
  el('sketch').innerHTML=face(f+4*h+12*g+24*b)
  buttons.forEach((btn,i)=>btn.querySelector('b').textContent=names[i][m.parts[i]]+' ↻')
 }
 buttons.forEach((btn,i)=>btn.onclick=()=>{
  if(phase!=='portrait')return
  m.parts[i]=(m.parts[i]+1)%names[i].length
  btn.classList.remove('incorrect');tone(390+i*60);draw()
  teachPortrait()
  motion(el('sketch'),[{scale:'.97'},{scale:'1.04'},{scale:'1'}],155)
 })
 draw()
 if(level===11){beginLesson('Соберём портрет!');teachPortrait()}
 el('submitFace').onclick=()=>{
  if(phase!=='portrait')return
  const wrong=range(4).filter(i=>m.parts[i]!==target[i])
  if(wrong.length){
   m.mistakes++;missFeedback(el('sketch'));tone(160)
   wrong.forEach(i=>buttons[i].classList.add('incorrect'))
   if(m.mistakes>=(rank()<5?3:2))lost('Портрет не совпал. Сверь цвет шерсти и кепки, очки и бабочку.')
   return
  }
  stop();foley('camera');successNote(m.round);flourish(el('sketch'),true)
  award(Math.max(1,3-m.mistakes),'Фоторобот совпал! Ошибок — '+m.mistakes+'.')
 }
 faceTimer(m.seconds+5)
}

