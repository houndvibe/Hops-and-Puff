// One digit per measure, from the bottom up. Two spare bottles stay empty.
const samples=[
 [['0012','1102','1220']],
 [['0123','2031','1302','3210'],['1321','3201','3002','1023']],
 [['0123','4201','1043','2340','3124'],['4010','2034','3142','3201','1243']],
 [['0123','5430','3215','4541','2013','5240'],['5203','4153','4024','1025','1352','3041']]
]
const labStars=(moves,par)=>moves<=par?3:moves<=par+4?2:1
const sealed=s=>s.length===4&&s===s[0].repeat(4)
function pourSize(from,to){
 if(!from||sealed(from)||to.length===4||to&&from.at(-1)!==to.at(-1))return 0
 let n=1
 while(n<4-to.length&&from.at(-1-n)===from.at(-1))n++
 return n
}
function poured(bottles,i,j,n){
 const next=bottles.slice()
 next[j]+=next[i].slice(-n)
 next[i]=next[i].slice(0,-n)
 return next
}

// Breadth-first search. Swapping whole bottles gives the same puzzle.
function labHint(bottles){
 const keyOf=a=>a.slice().sort().join('|')
 const seen=new Set([keyOf(bottles)])
 const queue=[{board:bottles}]
 for(let head=0;head<queue.length;head++){
  const {board,first}=queue[head]
  const empty=board.indexOf('')
  for(let i=0;i<board.length;i++){
   const from=board[i]
   if(!from||sealed(from))continue
   for(let j=0;j<board.length;j++){
    if(i===j||!board[j]&&j!==empty)continue
    const n=pourSize(from,board[j])
    if(!n)continue
    const next=poured(board,i,j,n),key=keyOf(next)
    if(seen.has(key))continue
    const move=first||[i,j]
    if(next.every(s=>!s||sealed(s)))return move
    seen.add(key)
    queue.push({board:next,first:move})
   }
  }
 }
}

// Bottle art. Each colour has its own mark so the puzzle also works in greyscale.
const dyes=[
 ['красный','#ff6964','#c52848','M0 6C-16-4-4-10 0-5C4-10 16-4 0 6Z'],
 ['синий','#44caff','#1461d6','M0-7 7 0 0 7-7 0Z'],
 ['жёлтый','#ffe25a','#f69b16','M0-7A7 7 0 1 1 0 7A7 7 0 1 1 0-7M0-3A3 3 0 1 0 0 3A3 3 0 1 0 0-3'],
 ['зелёный','#6cf393','#089972','M0-7 8 6H-8Z'],
 ['фиолетовый','#c290ff','#8236cb','M-7-2H-2V-7H2V-2H7V2H2V7H-2V2H-7Z'],
 ['оранжевый','#ffad55','#e85314','M1-8-7 2H-1L-3 9 7-3H1L4-8Z']
]
function labGlass(){
 return `<svg class="labDefs" width="0" height="0" aria-hidden="true"><defs>
  <clipPath id="insideGlass"><path d="M26 17V32C26 40 11 38 11 52V128Q11 138 21 138H51Q61 138 61 128V52C61 38 46 40 46 32V17Z"/></clipPath>
  <linearGradient id="glass"><stop stop-color="#baf3ff" stop-opacity=".72"/><stop offset=".24" stop-color="#ebfcff" stop-opacity=".26"/><stop offset=".7" stop-color="#7cc3d7" stop-opacity=".17"/><stop offset="1" stop-color="#74cddd" stop-opacity=".86"/></linearGradient>
  ${dyes.map(([,light,dark],i)=>`<linearGradient id="dye${i}" gradientUnits="userSpaceOnUse" x1="11" x2="61"><stop stop-color="${dark}"/><stop offset=".33" stop-color="${light}"/><stop offset=".68" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient>`).join('')}
 </defs></svg>`
}
function bottleArt(s){
 const layers=Array.from(s,(c,k)=>`<g class="liquid" transform="translate(0 ${-23*k})">
  <rect x="-44" y="115" width="160" height="175" fill="url(#dye${c})"/>
  <path d="M-44 115H116" stroke="#431536" stroke-opacity=".22" stroke-width="2"/>
  <path d="M-44 117H116" stroke="#fff" stroke-opacity=".43" stroke-width="2.3"/>
  <path d="${dyes[c][3]}" transform="translate(36 127)" fill="#281937" fill-opacity=".47" fill-rule="evenodd"/>
  <circle cx="51" cy="127" r="2.1" fill="#fff" opacity=".56"/><circle cx="48" cy="132" r="1.2" fill="#fff" opacity=".6"/>
 </g>`)
 return `<svg class="flask" viewBox="0 0 72 148" aria-hidden="true">
  <path fill="url(#glass)" stroke="#102736" stroke-width="6" d="M22 20V31C22 36 6 36 6 51V130Q6 143 19 143H53Q66 143 66 130V51C66 36 50 36 50 31V20Z"/>
  <g clip-path="url(#insideGlass)">${layers.reverse().join('')}<g class="incoming"></g></g>
  <path fill="none" stroke="#c2f5ff" stroke-width="3.5" d="M22 20V31C22 36 6 36 6 51V130Q6 143 19 143H53Q66 143 66 130V51C66 36 50 36 50 31V20Z"/>
  <path d="M17 52Q17 46 24 43M17 60V91M17 98V103" stroke="white" stroke-width="4" opacity=".62"/>
  <path d="M57 55V126Q57 134 49 134H24" stroke="#182341" opacity=".2" stroke-width="4"/>
  <rect x="16" y="13" width="40" height="11" rx="5" fill="#88c8d8" stroke="#133043" stroke-width="3"/>
  <path d="M21 16H48M27 27V30" stroke="#ecffff" stroke-width="3.5"/>
  ${sealed(s)?`<g class="stopper"><path d="M23 13 21 3Q36 0 51 3L49 13Z" fill="#edb15b" stroke="#442636" stroke-width="2.5"/><path d="M28 7h3m10 2h2" stroke="#af6038"/>
   <circle cx="51" cy="34" r="12" fill="#14815f" stroke="#fff6c8" stroke-width="2.5"/><path d="m45 34 4 4 8-9" stroke="#fffdf0" stroke-width="4"/></g>`:''}
 </svg>`
}

function startLab(){
 const variants=samples[rank()]
 const filled=variants[random(variants.length)]
 const palette=shuffled(range(filled.length))
 const bottles=(rank()?shuffled(filled):filled).map(s=>s.replace(/\d/g,c=>palette[c])).concat('','')
 const split=Math.ceil(bottles.length/2)
 const shelf=row=>'<div class="shelf">'+row.map(()=>'<button class="bottle" type="button"></button>').join('')+'</div>'
 mini={bottles,history:[],sel:-1,par:rules(rank()).par}
 phase='sorting'
 panel('',labGlass()+`<div class="rack">${shelf(bottles.slice(0,split))}${shelf(bottles.slice(split))}</div>
  <div class="labMeter"><b id="sorted"></b><span id="labMoves"></span><span id="labScore"></span></div>`,
  `<button id="undoPour">${icon('undo')}Отменить</button>
   <button id="labHint">${icon('search')}Подсказка</button>
   <button id="resetLab">${icon('repeat')}Заново</button>`)
 mini.buttons=Array.from(app.querySelectorAll('.bottle'))
 mini.buttons.forEach((b,i)=>b.onclick=()=>chooseBottle(i))
 el('undoPour').onclick=()=>rewindLab(false)
 el('resetLab').onclick=()=>rewindLab(true)
 el('labHint').onclick=()=>{
  if(phase!=='sorting')return
  mini.sel=-1
  mini.hint=labHint(mini.bottles)
  markBottles(mini.hint?'Нажми на бутылку в жёлтой рамке.':'Тупик! Отмени ход или начни заново.')
  teachPour()
 }
 drawLab()
 if(level===3){
  beginLesson('Соберём каждый цвет отдельно!')
  teachPour()
 }
 if(level===7)beginLesson('Я бы оставил одну бутылку пустой про запас. Запутаешься — нажми «Отменить».',[],true)
 if(level===11)beginLesson('Если места мало, перельётся только то, что поместится.')
}

function drawLab(note){
 const {bottles,buttons,history,par}=mini
 const score=labStars(history.length,par)
 el('sorted').textContent='Готово '+bottles.filter(sealed).length+'/'+(bottles.length-2)
 el('labMoves').textContent='Ходы '+history.length
 el('labScore').innerHTML=stars(score)+(score>1?' до '+(score===3?par:par+4):'')
 el('labScore').setAttribute('aria-label','Звёзд сейчас — '+score+'. На три звезды даётся ходов — '+par+'.')
 bottles.forEach((s,i)=>{
  const b=buttons[i]
  b.classList.remove('pouring')
  b.innerHTML=bottleArt(s)
  b.setAttribute('aria-label','Бутылка '+(i+1)+(s?', сверху вниз — '+Array.from(s,c=>dyes[c][0]).reverse().join(', '):', пустая')+(sealed(s)?', готово':''))
  b.disabled=sealed(s)
 })
 const recover=!!mini.beforeReset&&!history.length
 el('undoPour').innerHTML=icon('undo')+(recover?'Вернуть':'Отменить')
 el('undoPour').disabled=!history.length&&!recover
 el('resetLab').disabled=!history.length
 el('labHint').disabled=false
 markBottles(note)
}
function markBottles(note){
 const {buttons,bottles,sel,hint}=mini
 buttons.forEach((b,i)=>{
  b.classList.toggle('held',i===sel)
  b.classList.toggle('suggested',i===hint?.[sel<0?0:1])
  b.classList.toggle('canFill',sel>=0&&i!==sel&&!!pourSize(bottles[sel],bottles[i]))
  b.setAttribute('aria-pressed',String(sel===i))
 })
 el('task').textContent=note||(sel<0?'Собери каждый цвет в свою бутылку.':'Лей в пустую или на такой же цвет.')
}
function rewindLab(all){
 if(phase!=='sorting')return
 const recover=!all&&!mini.history.length&&mini.beforeReset
 if(!recover&&!mini.history.length)return
 if(recover){
  mini.bottles=recover.bottles
  mini.history=recover.history
  mini.beforeReset=null
 }else if(all){
  // poured() creates new arrays, so the previous attempt can be kept by reference.
  mini.beforeReset={bottles:mini.bottles,history:mini.history}
  mini.bottles=mini.history[0]
  mini.history=[]
 }else mini.bottles=mini.history.pop()
 mini.sel=-1;mini.hint=null
 drawLab(recover?'Вернули все ходы!':all?'Начали заново. Передумал? Нажми «Вернуть».':'Ход отменён.')
 teachPour();foley('flip')
}
function chooseBottle(j){
 const m=mini,{bottles,buttons,sel:i}=m
 if(phase!=='sorting'||sealed(bottles[j]))return
 if(i<0||i===j){
  if(!bottles[j]){el('task').textContent='Здесь пусто. Выбери бутылку с жидкостью.';return}
  m.sel=i===j?-1:j
  if(m.hint?.[0]!==j)m.hint=null
  const target=m.sel>=0&&m.hint
  const blocked=m.sel>=0&&!bottles.some((s,k)=>k!==j&&pourSize(bottles[j],s))
  markBottles(target?'Теперь нажми на вторую бутылку в рамке.':blocked?'Лить некуда. Нажми ещё раз, чтобы убрать выбор.':'')
  teachPour()
  tone(m.sel<0?360:540)
  return
 }
 const n=pourSize(bottles[i],bottles[j])
 if(!n){
  missFeedback(buttons[j]);tone(180)
  el('task').textContent=bottles[j].length===4?'Здесь уже полно! Выбери другую бутылку.':'Цвета разные! Лей на такой же цвет или в пустую.'
  return
 }
 phase='pouring'
 m.sel=-1;m.hint=null
 for(const b of buttons)b.classList.remove('guided','held','suggested','canFill')
 el('undoPour').disabled=el('resetLab').disabled=el('labHint').disabled=true
 const duration=animatePour(m,i,j,n)
 beat(duration,()=>{
  m.beforeReset=null
  m.history.push(bottles)
  m.bottles=poured(bottles,i,j,n)
  const done=sealed(m.bottles[j])
  const won=m.bottles.every(s=>!s||sealed(s))
  const stuck=!won&&!m.bottles.some((s,k)=>m.bottles.some((t,l)=>k!==l&&pourSize(s,t)))
  drawLab(won?'Все цвета собраны!':stuck?'Тупик! Отмени ход или начни заново.':done?'Готово! Закроем эту бутылку.':'')
  if(done){
   flourish(buttons[j],true);successNote(m.bottles.filter(sealed).length)
   motion(buttons[j].querySelector('.stopper'),[{transform:'translateY(-12px)'},{transform:'none'}],180)
  }
  if(won){
   const moves=m.history.length
   award(labStars(moves,m.par),'Переливаний — '+moves+'. На три звезды — не больше '+m.par+'.')
   return
  }
  phase='sorting';teachPour()
 })
}

// Height of a horizontal surface in a tipped rectangular body (50 × 102).
// At the corners the filled part is a triangle, then a trapezoid.
function surfaceHeight(units,angle){
 const a=angle*Math.PI/180,x=50*Math.sin(a),y=102*Math.abs(Math.cos(a))
 const f=units*23/102,area=Math.min(f,1-f)*x*y
 const d=Math.min(x,y),h=Math.max(x,y)
 const depth=area<d*d/2?Math.sqrt(2*area):Math.min(f,1-f)*h+d/2
 return Math.sign(.5-f)*((x+y)/2-depth)
}
function animatePour({buttons,bottles},i,j,n){
 if(reduced()){foley('pour');return 0}
 const source=buttons[i].querySelector('.flask'),dest=buttons[j].querySelector('.flask')
 const a=source.getBoundingClientRect(),b=dest.getBoundingClientRect()
 const shelf=buttons[j].parentElement.getBoundingClientRect()
 const dir=b.left+b.width/2<shelf.left+shelf.width/2?-1:1
 const size=b.height/148,dx=b.left-a.left,dy=b.top-a.top-39*size
 const count=bottles[i].length,base=138-23*bottles[j].length
 const color=bottles[i].at(-1),ms=500+65*n
 buttons[i].classList.add('pouring')
 // Pivot at the mouth. Counter-rotate the layers to keep each surface level.
 const frames=range(17).map(k=>{
  const travel=Math.min(1,k/5,(16-k)/5)
  const t=travel*travel*(3-2*travel)
  const volume=count-n*Math.max(0,Math.min(1,(k-5)/6))
  const angle=t*(volume<1?112-17*volume:104-9.5*volume)
  return {t,volume,angle}
 })
 motion(source,frames.map(({t,angle})=>({
  transform:`translate(${dx*t}px,${dy*t-size*(1-t)*(7+70*t)}px) rotate(${dir*angle}deg)`
 })),ms)
 source.querySelectorAll('.liquid').forEach((layer,index)=>{
  const k=count-index
  motion(layer,frames.map(({angle,volume})=>({
   transform:`translate(36px,87px) rotate(${-dir*angle}deg) translate(-36px,${surfaceHeight(Math.min(k,volume),angle)-115}px)`,
   opacity:Math.min(1,Math.max(0,volume-k+1)*5)
  })),ms)
 })
 const incoming=dest.querySelector('.incoming')
 incoming.innerHTML=`<rect x="11" y="${base-23*n}" width="50" height="${23*n}" fill="url(#dye${color})"/>`
 incoming.style.transformOrigin='36px '+base+'px'
 motion(incoming,[{transform:'scaleY(0)'},{transform:'scaleY(0)',offset:.34},{transform:'scaleY(1)',offset:.70},{transform:'scaleY(1)'}],ms)
 dest.insertAdjacentHTML('beforeend',`<path d="M36 -14V${base}" stroke="${dyes[color][1]}" stroke-width="6"/>`)
 const stream=dest.lastElementChild
 stream.style.transformOrigin='36px -14px'
 motion(stream,[{transform:'scaleY(0)'},{transform:'scaleY(0)',offset:.30,opacity:1},{transform:'scaleY(1)',offset:.39,opacity:1},
  {transform:'scaleY(1)',offset:.65,opacity:1},{transform:'scaleY(1)',offset:.71,opacity:0},{opacity:0}],ms)
 later(ms*.33,()=>foley('pour'))
 return ms
}
