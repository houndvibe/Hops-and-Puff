// Each lesson lives inside its board. Leaving midway keeps it available next time.
const lessonLevels=[0,1,2,3,5,6,8,11,18]
function beginLesson(line,targets=[],hops=false){
 const index=lessonLevels.indexOf(level)
 if(index<0||scores[level]||office.lessons&(1<<index))return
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
function coachLine(line,targets=[],hops=false){
 const bubble=app.querySelector('.coach')
 if(!bubble)return
 app.querySelectorAll('.guided').forEach(b=>b.classList.remove('guided'))
 for(const target of targets)target?.classList.add('guided')
 const avatar=bubble.querySelector('canvas'),g=avatar.getContext('2d')
 g.clearRect(0,0,128,128)
 const crop=hops?[418,20,450,450]:[0,420,358,358]
 g.drawImage(art.duo,...crop,0,0,128,128)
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
 if(pos===0)coachLine(level===8?'Последний след стал первым! Вот он.':'От флажка шагни на подсвеченную клетку.',[cell(route[1])],level===8)
 else if(pos===1)coachLine(level===8?'Верно. Теперь к звезде по следам в обратном порядке.':'Есть след! Остальные я помню. Кажется…',[],level!==8)
 else endLesson()
}
function teachMatch(){
 if(!app.querySelector('.coach'))return
 const cells=el('gems').children
 const pair=possible(mini.board,mini.n)
 if(mini.sel<0){
  coachLine(level===5?'Поменяй эти две фишки. Ряд заденет стрелку.':'Коснись одной из двух подсвеченных фишек.',pair.map(i=>cells[i]))
 }else if(pair.includes(mini.sel)){
  coachLine('А теперь нажми на вторую. Я уже вижу тройку!',[cells[pair.find(i=>i!==mini.sel)]],true)
 }else coachLine('Выбери соседку для обмена или нажми ещё раз для отмены.')
}
function teachPortrait(){
 if(!app.querySelector('.coach'))return
 const target=traits(mini.answer)
 const i=target.findIndex((v,k)=>v!==mini.parts[k])
 if(i<0)coachLine('Похож! Нажми «Сверить портрет».',[el('submitFace')],true)
 else coachLine('Меняй выделенную деталь нажатием. Сверяйся с описанием.',[app.querySelector('[data-part="'+i+'"]')])
}

