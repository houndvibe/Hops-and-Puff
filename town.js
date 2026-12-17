const places=[]
const chapters=[
 ['Старый город','Два имени на двери','Бюро Пекарня Рынок Сквер Кафе Пристань Пирс Маяк','Капли оказались мёдом. А дома уже ждёт письмо с пасеки!'],
 ['Медовая долина','Куда исчез мёд?','Пасека Клевер Луга Мельница Брод Роща Поляна Дупло','В дупле все шесть банок. Печати целы. На донышках речной ил!']
]
const chapterSize=8
const chapterOf=i=>Math.floor(i/chapterSize)
// Map markers and quadratic control points in the same 430 × 510 space.
const stops=[
 [[75,413],[214,382],[352,412],[298,243],[122,262],[75,86],[211,109],[353,81]],
 [[69,376],[201,416],[352,385],[329,222],[151,255],[69,81],[207,102],[353,75]]
]
const bends=[
 [[132,446],[293,448],[401,305],[215,303],[31,181],[145,39],[278,43]],
 [[111,451],[291,458],[395,288],[233,176],[40,204],[135,49],[286,40]]
]
// Board size, steps, decoys, milliseconds per step, visible steps, lives.
const chases=[
 [3,4,0,590,Infinity,Infinity],
 [4,6,1,505,Infinity,4],
 [5,8,2,425,3,3],
 [6,11,4,365,2,2]
]
const visibleSteps=i=>chases[Math.floor(i/4)][4]
const lives=i=>chases[Math.floor(i/4)][5]
const banter=[
 'Грузчик уехал с моей сумкой! Смотри, белые следы от колёс!',
 'В пекарне всё в муке. Даже я. Поможем пекарю разобрать посылки?',
 'В лавке всё продают парами. Найдём два одинаковых звонка для двери?',
 'Под краской на звонке что-то блестит. Давай смоем краску у фонтана!',
 'Хочешь найти клиентов? Я оставил наши визитки в кафе. Ой, а куда их унёс ветер?',
 'Визитки попали прямо в почту! Разберём письма, пока паром не ушёл.',
 'Капитан просит сверить груз по накладным. А эту корзинку я узнаю по запаху!',
 'Смотритель открыл корзину, а на ручке золотые капли. Сироп? Проверим!',
 'Мила оставила у реки шесть банок мёда для ярмарки. Утром — ни одной! Пройдём по следам назад.',
 'В траве блестят капли! Погоди, шеф. Я их уже не ем. Я их считаю.',
 'Мила винит полёвок. Но эти лапки меньше моей пуговицы! Сверим отпечатки?',
 'По канавке у мельницы плывёт скорлупка. Внутри что-то блестит. Мёд или вода?',
 'Ого, ночью река поднялась до самой лавки! По камням переберёмся на тот берег.',
 'В кустах застрял целый ворох вещей. Разберём их по кучкам?',
 'На поляне был пикник! Давай разберём угощения по парам. Найдём ли мёд?',
 'У старого дуба полёвка сушит мокрую шаль. А что за тёмные полоски на банках в дупле?'
]
const pages=chapters.map((chapter,ch)=>chapter[2].split(' ').map((name,slot)=>{
 const id=places.length
 const [n,len,fakes,speed]=chases[Math.floor(id/4)]
 places.push([name,...stops[ch][slot],n,len,fakes,speed,ch?'#f3c464':'#e6ac71',banter[id]])
 return id
}))
const steps=n=>n+' '+(n>=11&&n<=14?'шагов':n%10===1?'шаг':n%10>=2&&n%10<=4?'шага':'шагов')
// A small cached portrait travels along the same path as the connecting dots.
let mapDuo
function travelBadge(path){
 if(!mapDuo){
  const c=document.createElement('canvas');c.width=c.height=128
  c.getContext('2d').drawImage(art.duo,0,0,128,128)
  mapDuo=c.toDataURL()
 }
 return `<g opacity="0"><animateMotion path="${path}" dur="1.45s" begin=".22s" fill="freeze"/>
 <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.14;.83;1" dur="1.45s" begin=".22s" fill="freeze"/>
 <g><animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur=".27s" repeatCount="7"/>
 <g class="mapPortrait"><circle r="29" cy="-14" fill="#fff2d3" stroke="#172c40" stroke-width="3"/>
 <image href="${mapDuo}" x="-25" y="-40" width="48" height="48"/></g></g></g>`
}
function town(p,chosen){
 const points=stops[p],live=!reduced()
 const index=chosen-pages[p][0],locked=!unlocked(chosen)
 const paths=bends[p].map(([cx,cy],i)=>'M'+points[i].join(' ')+' Q'+cx+' '+cy+' '+points[i+1].join(' '))
 const road=paths.map((d,i)=>{
  const passed=scores[pages[p][i]],focus=!locked&&index===i+1
  return `<path d="${d}" stroke="#3b1e1b" opacity=".7" stroke-width="10"/>
  <path d="${d}" stroke="${passed?'#ffcb50':'#fff3d1'}" stroke-width="6" stroke-dasharray="2 12" class="${focus?'trailLive':''}"/>`
 }).join('')
 const arrival=index?paths[index-1]:'M'+points[0][0]+' 553 Q'+(points[0][0]-70)+' 465 '+points[0].join(' ')
 return `<div class="paintedMap" style="--focus:${[94,78][p]}%"><img alt="" src="${maps[p]}">
 <svg class="town" preserveAspectRatio="none" viewBox="0 0 430 510" aria-hidden="true">
 <defs><radialGradient id="lamplight"><stop stop-color="#fffdd2"/><stop offset=".35" stop-color="#ffcb50" stop-opacity=".7"/><stop offset="1" stop-color="#ffab26" stop-opacity="0"/></radialGradient></defs>
 ${live?weather(p):''}</svg></div>
 <svg class="mapTrail" preserveAspectRatio="none" viewBox="0 0 430 510" aria-hidden="true">
 <g fill="none" stroke-linecap="round">${road}</g>
 </svg>${live&&!locked&&!scores[chosen]?'<svg class="mapTrail travelling" preserveAspectRatio="none" viewBox="0 0 430 510" aria-hidden="true">'+travelBadge(arrival)+'</svg>':''}`
}


function weather(p){
 const lamps=[
  [[379,32],[273,236],[169,250]],[[141,129]],[[287,295]],
  [[90,63],[240,202],[294,195],[325,393],[270,376],[246,250]],
  [[222,302],[152,387],[242,323]],[[219,158],[123,304],[210,331]],
  [[70,51],[158,58],[366,270],[316,123],[220,287],[141,157],[193,198],[324,413],[238,389]],
  [[230,191],[257,189],[376,210],[146,226],[163,302],[285,268],[263,375]]
 ][p]
 const water=[
  [215,12,108,98],null,[188,17,178,57],[293,9,54,42],
  [204,169,202,70],[374,18,52,85],[220,46,210,78],[235,103,189,65]
 ][p]
 let scene=lamps.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i?14:22}" fill="url(#lamplight)" class="lantern" style="animation-delay:-${i*.7}s"/>`).join('')
 if(water){
  const [x,y,w,h]=water
  scene+=range(13).map(i=>`<path d="M${x+i*41%w} ${y+i*23%h}h${4+i%6}" stroke="#fff9cb" stroke-width="2" class="glimmer" style="animation-delay:-${i*.37}s"/>`).join('')
 }
 if(p===0)scene+='<path class="beacon" fill="#fff9b7" d="M380 32L38 -24L23 94Z"/>'
 if(p===4)scene+=train()
 if(p===4||p===5||p===7){
  const [x,y]=p===4?[336,145]:p===5?[186,321]:[321,48]
  scene+=range(6).map(i=>`<circle class="vapour" cx="${x}" cy="${y}" r="6" fill="#fff7e7" style="animation-delay:-${i*.68}s"/>`).join('')
 }
 if(p===1||p===3||p===5||p===6||p===7){
  const snow=p===7,leaf=p===3||p===5
  scene+=range(snow?44:18).map(i=>{
   const x=(i*163+23)%430,y=i*71%510
   return `<ellipse class="${snow?'flakes':leaf?'leaves':'firefly'}" fill="${snow?'white':leaf?p===3?'#ffd5f3':'#ffb438':'#fffa90'}" cx="${x}" cy="${snow||leaf?-8:y}" rx="${leaf?5:1.4+i%3*.55}" ry="${leaf?2.5:1.4+i%3*.55}" style="animation-delay:-${i*1.27}s;animation-duration:${snow?6+i%6:leaf?8+i%5:3+i%4}s"/>`
  }).join('')
 }
 if(p===0||p===2||p===4)scene+=`<g stroke="#243a4a" fill="none" stroke-width="2.6"><animateMotion path="M-65 150Q220 -12 510 66" dur="16s" repeatCount="indefinite"/>${range(3).map(i=>`<path d="M${-27*i} ${i===1?17:0}q6 -5 10 1q4 -6 11 -4" class="gull" style="animation-delay:-${i*.23}s"/>`).join('')}</g>`
 return scene
}
function train(){
 return `<g transform="translate(0 392) rotate(26)"><g stroke="#39262b" stroke-width="2"><animateTransform attributeName="transform" type="translate" values="550 0;-130 0;-130 0" keyTimes="0;.65;1" dur="14s" repeatCount="indefinite"/>
 ${range(3).map(i=>`<g transform="translate(${i*49} 0)"><rect x="-24" y="-23" width="46" height="23" rx="5" fill="${i?'#326759':'#b84528'}"/><path d="M-19 -13h35" stroke="#ffe092" stroke-width="7" stroke-dasharray="4 6"/><rect x="-25" y="-27" width="48" height="7" rx="3" fill="#553b38"/><circle cx="-14" r="4" fill="#222"/><circle cx="14" r="4" fill="#222"/></g>`).join('')}
 <circle cx="-25" cy="-8" r="4" fill="#fff4ac"/></g></g>`
}

