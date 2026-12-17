// Original artwork uses a six-column, eight-row sprite sheet.
const evidence=[
 [0,'Белый след','На колесе мука. Значит, грузчик поехал к пекарне!'],
 [29,'Сумка Хопса','Сумка нашлась! В ней визитки бюро. Одну уже взял пекарь.'],
 [19,'Колокольчик','Два звонка по цене одного! Под краской что-то есть. Проверим в сквере.'],
 [12,'Окно кафе','Два медных звонка! Один — нам, второй — в кафе. Познакомимся с соседями!'],
 [32,'Обёртка','Визитки улетели вместе с обёртками. Ветер дует на пристань!'],
 [42,'Печать порта','Письма у капитана. За помощь он раздаст визитки на пирсе.'],
 [28,'Паром','Нашлась корзина для маяка! Отнесём её смотрителю.'],
 [24,'Письмо с пасеки'],
 [6,'Крышка с сотами','У воды запасная крышка с клеймом Милы. За ней примят клевер.'],
 [7,'Следы в росе','На листьях роса. А под ними дорожка крошечных следов!'],
 [8,'Мука на лапках','На лапках мука. Полёвки прибежали к реке от мельницы. Зачем?'],
 [9,'Скорлупка','Внутри речной ил. Вода добралась даже до мельницы на холме!'],
 [10,'Капля мёда','Капля на высокой ветке. Кто-то поднимал банки над водой.'],
 [26,'Корзины','Корзины связаны попарно. Полёвки могли нести их вместе!'],
 [14,'Вишни','В тарелках только вишнёвый сок. Мокрые следы ведут к дубу.'],
 [11,'Полёвка у дупла']
]
const evidenceNames=evidence.map(item=>item[1])
const epilogues=[
 ['«Сыщики! Пропали шесть банок мёда. Пекарь сказал, вы поможете. Мила».','Одна визитка в пекарне — и у нас первый заказ. Собирай сумку!'],
 ['Полёвки спасли мёд! Мила извинилась и позвала их на ярмарку. А мне дала ложку!','В отчёте две подписи, Хопс. Моя и твоя. Ты теперь мой напарник.']
]
const solvedCase=ch=>pages[ch].every(i=>scores[i])
function evidenceNote(id){
 const ch=chapterOf(id)
 if(id===pages[ch].at(-1))return solvedCase(ch)?chapters[ch][3]:'Последняя находка в архиве. Собери остальные, чтобы закончить главу.'
 return evidence[id][2]
}
const specimen=levelId=>exhibit(evidence[levelId][0])
function exhibit(id){
 return `<i class="specimen" aria-hidden="true" style="background-position:${id%6*20}% ${Math.floor(id/6)*100/7}%"></i>`
}
let archiveChapter=0,archiveItem=0,returnToWin=false
function caseTarget(ch,id){
 if(!scores[id]&&unlocked(id))return id
 return pages[ch].find(i=>!scores[i]&&unlocked(i))??nextLevel()
}
// Optional questions pair an observation with a deduction. The bit is the level ID.
const inquiries={
 8:['На крышке нарисованы соты, как на банках Милы. А рядом примят клевер.','Где искать следующий след?',['В клевере','На крыше улья'],0,'На крышке только рисунок. А траву кто-то примял лапками!','В клевере есть дорожка. Проверим, куда она ведёт.'],
 10:['На лапках полёвок белый порошок. От него пахнет свежим хлебом.','Откуда прибежали полёвки?',['С соляного склада','С мельницы'],1,'Помнишь белые следы у пекарни? Из чего пекут хлеб?','Это мука! Полёвки пробежали через мельницу.'],
 12:['Внизу на ветках только ил. Высоко над рекой блестит капля мёда.','Как мёд попал так высоко?',['Кто-то поднял банку','Капля упала в реку'],0,'Капля падает вниз. А мы нашли её над водой!','Кто-то нёс банки над головой. Может, боялся их намочить?'],
 14:['На тарелках красные пятна и косточки. К дубу тянутся мокрые следы.','Что проверим сначала?',['Кто съел мёд за столом','Куда ведут следы'],1,'Какие косточки бывают в мёде? На тарелках были вишни.','За столом ели вишни. А тот, кто вышел из воды, пошёл к дубу!']
}
const pendingInquiry=id=>!!scores[id]&&Object.hasOwn(inquiries,id)&&!(office.deductions&(1<<id))
const conclusionsFound=()=>Object.keys(inquiries).filter(id=>office.deductions&(1<<id)).length
const inquiryLabel=()=> 'Ответить '+amount('proof',2,true)
let inquiryId,fromArchive
function investigate(id){
 if(!pendingInquiry(id))return
 fromArchive=phase==='archive'
 if(!fromArchive)skipPay()
 stop();phase='inquiry';inquiryId=id
 const [clue,question,answers]=inquiries[id]
 show(`<section class="paper fileBook inquiry">
 <small>Вопрос Хопса · ${places[id][0]}</small>
 <div class="cluePair">${pic('happy')}${specimen(id)}</div>
 <p>${clue}</p><h2>${question}</h2>
 <div class="choices">${answers.map((a,i)=>cta(a,'answer'+i)).join('')}</div>
 <div id="reason" role="status">За верный ответ ${amount('proof',2,true)}</div>
 ${link('Позже','leaveInquiry')}</section>`)
 home.innerHTML=icon('back');home.setAttribute('aria-label',fromArchive?'В архив':'К результату')
}
function answerInquiry(i){
 const id=inquiryId
 if(!pendingInquiry(id))return
 const [,,,correct,hint,explanation]=inquiries[id]
 if(i!==correct){
  el('reason').textContent=hint
  app.querySelector('[data-action="answer'+i+'"]').disabled=true
  return
 }
 office.deductions|=1<<id
 office.proof+=2
 saveOffice();rewardSound('stamp')
 app.querySelector('h2').textContent='Верно!'
 app.querySelector('.choices').remove()
 app.querySelector('p').textContent=explanation
 const n=conclusionsFound()
 el('reason').innerHTML=amount('proof',2,true)+' · '+(n===Object.keys(inquiries).length?'Все выводы в архиве!':'Выводы в архиве · '+n+' из '+Object.keys(inquiries).length)
 const back=app.querySelector('[data-action="leaveInquiry"]')
 back.className='cta'
 back.textContent=fromArchive?'В архив':'К результату'
}
function dossier(ch,id){
 stop();phase='archive';archiveChapter=ch
 const ids=pages[ch],found=ids.filter(j=>scores[j])
 archiveItem=id??found.at(-1)??ids[0]
 const active=archiveItem,known=!!scores[active],closed=solvedCase(ch)
 const [district,title]=chapters[ch]
 const cards=ids.map(j=>`<button data-action="evidence${j}" aria-pressed="${j===active}" aria-label="Уровень ${j+1}. ${scores[j]?evidenceNames[j]:'Не найдено'}${pendingInquiry(j)?'. Есть вопрос Хопса':''}">
 ${scores[j]?specimen(j):'<i class="unknown">?</i>'}<small>№ ${j+1}${pendingInquiry(j)?' ?':inquiries[j]&&(office.deductions&(1<<j))?icon('check'):''}</small></button>`).join('')
 const note=known?evidenceNote(active):unlocked(active)?'Пройди уровень, чтобы добавить находку в архив.':'Сначала пройди уровень '+(active)+'.'
 const action=closed?cta(ch?'Сверить улики':'Письмо с пасеки','epilogue'):cta('Продолжить · Ур. '+(caseTarget(ch,active)+1),'casePlay')
 show(`<section class="paper fileBook">
 <div class="fileNav"><button data-action="filePrev" aria-label="Предыдущая глава" ${ch===0?'disabled':''}>${icon('left')}</button>
 <div><small>Архив · ${scores.filter(Boolean).length} из ${places.length}</small><h2>Глава ${ch+1}</h2></div>
 <button data-action="fileNext" aria-label="Следующая глава" ${ch===pages.length-1?'disabled':''}>${icon('right')}</button></div>
 <div class="caseBanner"><b>${district}</b><strong>${title}</strong></div>
 <div class="fileCount">Находки · ${found.length}/${ids.length}<b>${ch&&found.length?'Выводы · '+conclusionsFound()+'/'+Object.keys(inquiries).length:closed?'✓ Готово':found.length?'В работе':unlocked(ids[0])?'Начало':'Не открыто'}</b></div>
 <div class="evidenceGrid">${cards}</div>
 ${pendingInquiry(active)?`<button class="clipping inquiryLink" data-action="deduce">${specimen(active)}<span>${evidenceNames[active]} · ${places[active][0]}<br><b>${inquiryLabel()} ${icon('right')}</b></span></button>`:`<div class="fileNote"><b>${known?evidenceNames[active]:'Уровень '+(active+1)} · ${places[active][0]}</b><p>${note}</p></div>`}
 ${action}${link(returnToWin?'К результату':'В бюро','fileBack')}</section>`)
 app.querySelector('.caseBanner').style.backgroundImage='linear-gradient(#17162c22,#15172ad9),url("'+maps[ch]+'")'
 app.parentElement.style.setProperty('--files-photo','url("'+scenes[restoredRoom(2)?'files':'bareStudy']+'")')
 heading()
 if(!ch)guideRoom('files')
}
function conclusion(ch){
 if(!solvedCase(ch))return
 if(!ch||office.verdict){epilogue(ch);return}
 phase='verdict'
 show(`<section class="paper fileBook verdict">
 <small>Первое дело · Медовая долина</small><h2>Что скажем Миле?</h2>
 ${[[11,'Вода дошла до мельницы.'],[13,'Корзины связаны попарно.'],[15,'Все банки на месте. Печати целы.']].map(([i,line])=>'<div>'+specimen(i)+line+'</div>').join('')}
 <p id="reason">Пуфф просит тебя сверить три улики.</p>
 ${cta('Мёд съели на поляне','guessFeast')}${cta('Банки спасали от воды','guessFlood')}
 ${link('К уликам','toFile')}</section>`)
 heading()
}
function epilogue(ch){
 if(!solvedCase(ch))return
 phase='epilogue';archiveChapter=ch
 if(!ch)foley('door')
 const [hops,puff]=epilogues[ch]
 show(`<section class="paper fileBook comic">
 <small>Глава ${ch+1} · Эпилог</small><h2>${chapters[ch][0]}</h2>
 <div class="strip"><span>${pic(ch?'jump':'tired')}</span><p><b>Хопс</b>${hops}</p></div>
 <div class="strip"><span>${pic(ch===pages.length-1?'happy':'strict')}</span><p><b>Пуфф</b>${puff}</p></div>
 <div class="caseStamp">${ch?'Дело раскрыто!':'Первый заказ!'}</div>
 ${ch?cta(canRepair()?'Завершить ремонт':'В бюро',canRepair()?'plans':'hub'):cta('В Медовую долину','l8')}${link('К записям','toFile')}${ch&&!canRepair()&&!returnToWin?'':link(returnToWin?'К результату':'В бюро','fileBack')}</section>`)
 app.querySelectorAll('.strip').forEach((panel,i)=>{
  panel.style.backgroundImage='linear-gradient(#43203122,#24162377),url("'+maps[ch]+'")'
  motion(panel,[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],300,i*420)
 })
 motion(app.querySelector('.caseStamp'),[{opacity:0,scale:'1.35'},{opacity:1,scale:'1'}],230,850)
 heading()
}
function caseAction(k){
 if(k==='deduce'&&(phase==='finish'||phase==='archive')){investigate(phase==='archive'?archiveItem:level);return true}
 if(phase==='inquiry'){
  if(k==='leaveInquiry'){
   if(fromArchive)dossier(archiveChapter,inquiryId)
   else finish(receipt.score,true)
  }else if(/^answer[01]$/.test(k))answerInquiry(+k.at(-1))
  return true
 }
 if(k==='solveCase'&&phase==='map'){
  returnToWin=false;archiveChapter=1;archiveItem=pages[1].at(-1);conclusion(1);return true
 }
 if((k==='files'||k==='clipping')&&!openPoint('files'))return true
 if(k==='files'||k==='clipping'){
  if(k==='files'&&phase==='office')travel('files')
  returnToWin=phase==='finish'
  if(returnToWin)skipPay()
  foley('paper')
  const ch=chapterOf(returnToWin?level:nextLevel())
  dossier(ch,returnToWin?level:undefined)
  if(returnToWin&&solvedCase(ch)&&pages[ch].at(-1)===level)conclusion(ch)
  return true
 }
 if(phase==='verdict'){
  if(k==='guessFeast'){el('reason').textContent='Хопс пересчитал банки. Все полные! Зачем их подняли повыше?';tone(215);return true}
  if(k==='guessFlood'){office.verdict=true;saveOffice();rewardSound('stamp');epilogue(1);return true}
 }
 if(!['archive','epilogue','verdict'].includes(phase))return false
 foley('paper')
 if(k==='fileBack'){if(returnToWin)finish(receipt.score,true);else hub()}
 else if(k==='filePrev'||k==='fileNext')dossier(archiveChapter+(k==='fileNext'?1:-1))
 else if(k.startsWith('evidence'))dossier(archiveChapter,+k.slice(8))
 else if(k==='epilogue')conclusion(archiveChapter)
 else if(k==='toFile')dossier(archiveChapter,archiveItem)
 else if(k==='casePlay')enter(caseTarget(archiveChapter,archiveItem))
 else return false
 return true
}

