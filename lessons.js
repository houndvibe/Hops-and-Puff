// Each lesson lives inside its board. Leaving midway keeps it available next time.
const lessonLevels=[0,1,2,3,5,6,8,11,10,4,7]
function beginLesson(line,targets=[],hops=false){
 const index=lessonLevels.indexOf(level)
 if(debug||office.guideOff||index<0||scores[level]||office.lessons&(1<<index))return
 const board=app.querySelector('.game')
 if(!board||board.querySelector('.coach'))return
 const bubble=document.createElement('aside')
 bubble.className='coach'
 bubble.dataset.bit=1<<index
 bubble.innerHTML='<canvas width="128" height="128" aria-hidden="true"></canvas><div><b></b><p></p></div><button type="button">Пропустить</button>'
 bubble.querySelector('button').onclick=()=>{tone();endLesson()}
 board.prepend(bubble)
 coachLine(line,targets,hops)
}
function drawGuide(avatar,hops){
 const g=avatar.getContext('2d')
 g.clearRect(0,0,avatar.width,avatar.height)
 const crop=hops?[418,20,450,450]:[0,420,358,358]
 g.drawImage(art.duo,...crop,0,0,avatar.width,avatar.height)
}
function coachLine(line,targets=[],hops=false){
 const bubble=app.querySelector('.coach')
 if(!bubble)return
 app.querySelectorAll('.guided').forEach(b=>b.classList.remove('guided'))
 for(const target of targets)target?.classList.add('guided')
 const avatar=bubble.querySelector('canvas')
 drawGuide(avatar,hops)
 bubble.classList.toggle('hops',hops)
 bubble.querySelector('b').textContent=(hops?'Хопс':'Пуфф')+' · Ур. '+(level+1)
 bubble.querySelector('p').textContent=line
 motion(avatar,[{scale:'.78',rotate:'-7deg'},{scale:'1.06'},{scale:'1'}],240)
}
function endLesson(){
 const bubble=app.querySelector('.coach')
 if(!bubble)return
 office.lessons|=+bubble.dataset.bit
 saveOffice()
 app.querySelectorAll('.guided').forEach(b=>b.classList.remove('guided'))
 bubble.remove()
}
function teachMove(){
 if(!app.querySelector('.coach'))return
 if(level===4){
  endLesson()
  if(!pos)el('tip').textContent='За ошибку теряешь сердечко. Закончатся все — попробуем ещё раз.'
  return
 }
 if(pos===0)coachLine(level===8?'Последний след стал первым! Вот он.':'Нажми на жёлтую клетку рядом с флажком.',[cell(route[1])],level===8)
 else if(pos===1)coachLine(level===8?'Верно. Теперь к звезде по следам в обратном порядке.':'Верно! Ещё шаг сюда, а дальше попробуй сам.',level===0?[cell(route[2])]:[],level!==8)
 else endLesson()
}
function teachMatch(){
 if(!app.querySelector('.coach'))return
 const cells=el('gems').children
 const pair=possible(mini.board,mini.n)
 if(mini.sel<0){
  coachLine(level===5?'Поменяй эти фишки местами. Стрелка уберёт целую линию!':'Коснись одной из двух подсвеченных фишек.',pair.map(i=>cells[i]))
 }else if(pair.includes(mini.sel)){
  coachLine('А теперь нажми на вторую. Я уже вижу тройку!',[cells[pair.find(i=>i!==mini.sel)]],true)
 }else coachLine('Нажми ещё раз на эту фишку, чтобы отменить выбор.')
}
function teachPour(){
 if(!app.querySelector('.coach'))return
 const {bottles,buttons,sel,history}=mini
 if(level!==3){if(history.length)endLesson();return}
 if(history.length>=2){endLesson();return}
 const [source,target]=labHint(bottles)||[]
 if(sel<0){
  const together=history.length&&bottles[target]
  coachLine(together?'А тут сверху такой же цвет! Нажми на эту бутылку.':'Нажми на бутылку в жёлтой рамке.',[buttons[source]],!!together)
  return
 }
 const j=sel===source?target:bottles.findIndex((s,i)=>i!==sel&&pourSize(bottles[sel],s))
 if(j==null||j<0)coachLine('Нажми ещё раз на свою бутылку, чтобы поставить её обратно.',[buttons[sel]])
 else coachLine(bottles[j]?'Цвета совпали! Теперь нажми сюда.':'Нажми на пустую бутылку. Перельётся только верхний цвет.',[buttons[j]],true)
}

