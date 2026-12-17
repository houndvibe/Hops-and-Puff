const modes=['Погоня','Три в ряд','Найди пары','Экспертиза']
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
 size:[5,5,6,6][r],colors:[4,4,5,5][r],goal:[18,38,48,57][r],turns:[12,11,12,12][r]+power(3),
 pairs:[4,6,8,10][r],extra:[10,9,9,8][r]+power(4)+(owns(3)?1:0),
 par:[10,15,19,22][r]+power(5)
})
function starRule(){
 const q=rules(rank())
 return ['Пройди без ошибок и повторов.','Оставь два хода и обойдись без подсказок.','Сохрани хотя бы четыре попытки.','Переливаний — не больше '+q.par+'.'][kind()]
}
function starBrief(){
 return '<div class="starRule">'+stars(3)+'<b>'+starRule()+'</b></div>'
}
function mission(){
 const r=rank(),q=rules(r)
 return [
 '',
 'Собери '+q.goal+' фишек за '+q.turns+' ходов. Меняй соседние местами, чтобы выстроить три в ряд или столбик.'+(r?' Тройка на стрелке уберёт всю линию.':''),
 'Открывай по две карты. Найди все пары ('+q.pairs+'). Попыток — '+(q.pairs+q.extra)+'.'+(r?' Две пары подряд вернут попытку.':'')+(r>=2?' Два промаха подряд — последние карты меняются местами.':''),
 'Собери каждый цвет в свою бутылку. Лей в пустую или на такой же цвет. Если запутаешься, отмени ход.'
 ][kind()]
}
function startMini(){
 stop();errors=0
 ;[watch,startMatch,startPairs,startLab][kind()]()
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
// The objects in each puzzle belong to the place the detectives are visiting.
const boardProps={
 1:[1,29,17,8],2:[19,23,22,44],
 5:[18,42,1,15],6:[26,28,3,21,27,34],
 9:[10,7,14,38,15],10:[7,8,11,14,9,15,6,26],
 13:[26,21,14,15,22],14:[14,17,26,33,45,30,31,8,16,32]
}
const propNames={
 1:'Посылка',3:'Ракушка',6:'Крышка',7:'Следы',8:'Мука',9:'Лодочка',10:'Капля',11:'Полёвка',
 14:'Вишни',15:'Перо',16:'Крошки',17:'Пирог',18:'Письмо',19:'Звонок',21:'Поплавок',22:'Нитки',
 23:'Будильник',26:'Корзина',27:'Фуражка',28:'Паром',29:'Сумка',30:'Книга рецептов',31:'Банка горчицы',
 32:'Обёртка',33:'Бутерброд',34:'Ящик',38:'Светлячок',42:'Печать',44:'Фонарь',45:'Кусок торта'
}
const clueArt=v=>exhibit(boardProps[level][v])
const clueLabel=v=>propNames[boardProps[level][v]]
let mini={}
function startPairs(){
 const {pairs,extra}=rules(rank()),deck=shuffled([...range(pairs),...range(pairs)])
 mini={pairs,deck,left:pairs+extra,first:null,found:0,chain:0,missRun:0}
 phase='pairs'
 const cols=({3:3,4:4,5:5,6:4,8:4,10:5,12:5})[pairs]
 const cards=deck.map((v,i)=>`<button class="pairCard" aria-label="Карточка ${i+1}"><span class="turn" aria-hidden="true"><span class="reverse">?</span><span class="front">${clueArt(v)}</span></span></button>`)
 panel('Открой две одинаковые улики.',`<div class="deck memory" style="--cols:${cols}">${cards.join('')}</div>`,'<span id="pairs">Пары 0 / '+pairs+'</span><span id="left">Попытки '+mini.left+'</span>')
 mini.cards=app.querySelectorAll('.memory button')
 if(level===2)beginLesson('Нажми на любую карту и запомни картинку.')
 if(level===6)beginLesson('Найди две пары подряд — вернёшь попытку.')
 if(level===10)beginLesson('Два промаха подряд — и последние две карты поменяются местами.')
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
 if(m.first===null)for(const card of m.cards)card.classList.remove('traded')
 b.classList.add('open')
 b.setAttribute('aria-label',clueLabel(m.deck[i]))
 foley('flip');tone(m.first===null?420:520)
 if(m.first===null){
  m.first=i
  if(level===2&&!m.found){
   const partner=m.deck.findIndex((v,k)=>k!==i&&v===m.deck[i])
   coachLine('Я нашёл такую же! Открой карту в жёлтой рамке.',[m.cards[partner]],true)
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
function outOfTries(){
 if(mini.left>0)return false
 lost('Попытки закончились. Найдено пар — '+mini.found+' из '+mini.pairs+'.'+(rank()?' Две пары подряд вернут попытку!':' Запоминай, где лежат разные картинки.'))
 return true
}
function checkPair(j,i){
 const m=mini,buttons=[m.cards[j],m.cards[i]]
 if(m.deck[i]===m.deck[j]){
  if(level===2){
   if(m.found===0)coachLine('Пара есть! Открывай по две карты. Найди остальные пары.')
   else endLesson()
  }
  if(level===6&&m.chain===0)coachLine('Ещё одна пара без ошибки — и попытка вернётся!',[],true)
  else if(level===6||level===10)endLesson()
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
  if(outOfTries())return
  phase='pairs'
  return
 }
 phase='closing'
 if(level===2)coachLine('Разные! Запомни их места и попробуй снова.')
 if(level===6)coachLine('Серия прервалась. Начнём новую?')
 if(level===10)coachLine(m.missRun?'Следи за этими двумя!':'Ещё один промах — и карты сдвинутся.',buttons,true)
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
   if(outOfTries())return
   if(rank()>=2&&m.missRun===2){m.missRun=0;swapWitnesses(m,j,i)}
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
 panel(rank()?'Собери ряд на стрелке, чтобы очистить линию.':'Три одинаковые фишки в ряд исчезают.',`<div id="gems" class="deck" style="--cols:${n}"></div>`,'<span id="taken"></span><span id="left"></span><button id="hint">Подсказка<span class="hintCost"> −1 '+starIcon()+'</span></button>')
 drawMatch()
 el('hint').onclick=()=>{
  if(phase!=='match')return
  if(app.querySelector('.coach')){mini.sel=-1;drawMatch();teachMatch();return}
  if(!mini.suggested)mini.hints++
  mini.suggested=true;mini.sel=-1;drawMatch()
  for(const i of possible(mini.board,n))el('gems').children[i].classList.add('picked')
  el('task').textContent='Поменяй две выделенные фишки местами.'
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
  if(!e.isPrimary||!touch||phase!=='match')return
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
  const lane=m.lanes.get(i)||''
  if(b.dataset.lane!==lane){
   b.dataset.lane=lane
   b.querySelector('svg')?.remove()
   if(lane)b.insertAdjacentHTML('beforeend',icon(lane))
  }
  b.className='gem g'+v+(m.sel===i?' picked':'')
  b.setAttribute('aria-label',clueLabel(v)+(lane==='row'?' · очистить ряд':lane?' · очистить столбец':''))
  if(b.dataset.prop!==String(v)){
   b.dataset.prop=v;b.firstChild.innerHTML=clueArt(v)
  }
 })
 el('hint').querySelector('.hintCost').innerHTML=m.suggested||m.hints>=2||(m.hints===1&&m.left<=2)?'':' −1 '+starIcon()
 el('taken').textContent='Фишки '+Math.min(m.taken,m.goal)+'/'+m.goal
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
 if(valid)endLesson()
 else{exchange(a,i,j);teachMatch()}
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
  m.left--;m.suggested=false;phase='fall';drawMatch();resolveMatch(1)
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
// The two witnesses that just failed to match exchange seats in full view.
function swapWitnesses(m,i,j){
 const a=m.cards[i],b=m.cards[j]
 const dx=b.offsetLeft-a.offsetLeft,dy=b.offsetTop-a.offsetTop
 el('task').textContent='Эти две карты поменялись местами.'
 for(const card of [a,b])card.classList.add('traded')
 foley('flip')
 for(const [button,sign] of [[a,1],[b,-1]]){
  motion(button,[{transform:'none'},{transform:'translate('+(dx*.5-dy*.12)*sign+'px,'+(dy*.5+dx*.12)*sign+'px) scale(1.08)',zIndex:3},{transform:'translate('+sign*dx+'px,'+sign*dy+'px)'}],480)
 }
 beat(480,()=>{
  endLesson();exchange(m.deck,i,j)
  for(const k of [i,j])m.cards[k].querySelector('.front').innerHTML=clueArt(m.deck[k])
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
 lanes.set(first,hits.includes(first+n)?'row':'column')
 for(const k of shuffled(range(n*n))){
  if(lanes.size>=r)break
  if(k!==first)lanes.set(k,random(2)?'row':'column')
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
  for(let j=0;j<n;j++)cells.add(lane==='row'?k-k%n+j:k%n+j*n)
 }
 if(blasts)hit.splice(0,hit.length,...cells)
 return blasts
}
