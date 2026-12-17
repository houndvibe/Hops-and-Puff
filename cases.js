const evidenceNames=[
 'Колесо в муке','Посылка','След колеса','Ракушка','Чайка','Тележка',
 'Крышка','Следы лап','Мешок муки','Скорлупка','Капля мёда','Полёвка',
 'Окно кафе','Крыло','Вишни','Перо','Крошки','Пирог',
 'Конверт','Звонок','Колокольня','Поплавок','Леска','Будильник',
 'Мокрое письмо','Чешуя','Корзинки','Фуражка','Паром','Сумка',
 'Книга повара','Горчица','Обёртка','Бутерброд','Ланч-бокс','Рецепт',
 'Фонарь','Занавес','Светлячок','Гирлянда','Кабель','Выключатель',
 'Печать','Декларация','Сигнал','Морковный торт'
]
const epilogues=[
 ['Шеф, тележку нашли. А булочки куда доставлять?','Хопс. У тебя на форме весь адрес в крошках.'],
 ['Я пообещал полёвкам, что помогу с угощением!','Ты записался сразу в три жюри. На одном пикнике.'],
 ['Чайка оставила мне кусок. С вишней!','Оставь хоть одну крошку для протокола.'],
 ['Теперь бобёр проснётся к рыбалке. А мы когда спим?','Как только ты выключишь второй будильник.'],
 ['Я развесил письма сушиться. Одно пахнет селёдкой.','Это твоё. Приглашение на ужин от рыбака.'],
 ['Я сохранил рецепт! Даже горчица на месте.','Отлично. Теперь отдай мне вторую половину страницы.'],
 ['Светлячки требуют гонорар. Две банки мёда.','Звони полёвкам. У нас там связи.'],
 ['Шеф, восемь дел! Делим торт поровну?','Поровну, Хопс. Уши на торте тоже считаются.']
]
const cityNotes=['Мука на колесе. Живо в пекарню!','Хопс, отложи булку! На пакете адрес рынка.','Вижу след от колеса. К скверу!','Песок и ракушки. Бегом на пристань!','Хопс, хватит кормить чаек. Вон она, у маяка!']
const solvedCase=ch=>pages[ch].every(i=>scores[i])
function evidenceNote(id){
 const ch=chapterOf(id)
 if(id===pages[ch].at(-1))return solvedCase(ch)?chapters[ch][3]:'Последняя находка в архиве. Собери остальные, чтобы раскрыть дело.'
 return ch?discoveries[ch-1][id%6]:cityNotes[id]
}
function specimen(id){
 return `<i class="specimen" aria-hidden="true" style="background-position:${id%6*20}% ${chapterOf(id)*100/7}%"></i>`
}
let archiveChapter=0,archiveItem=0,returnToWin=false
function caseTarget(ch,id){
 if(!scores[id]&&unlocked(id))return id
 return pages[ch].find(i=>!scores[i]&&unlocked(i))??nextLevel()
}
function dossier(ch,id){
 stop();phase='archive';archiveChapter=ch
 const ids=pages[ch],found=ids.filter(j=>scores[j])
 archiveItem=id??found.at(-1)??ids[0]
 const active=archiveItem,known=!!scores[active],closed=solvedCase(ch)
 const [district,title]=chapters[ch]
 const cards=ids.map(j=>`<button data-action="evidence${j}" aria-pressed="${j===active}" aria-label="Уровень ${j+1}. ${scores[j]?evidenceNames[j]:'Не найдено'}">
 ${scores[j]?specimen(j):'<i class="unknown">?</i>'}<small>№ ${j+1}</small></button>`).join('')
 const note=known?evidenceNote(active):unlocked(active)?'Пройди уровень, чтобы добавить находку в дело.':'Сначала пройди уровень '+(active)+'.'
 const action=closed?cta('Читать эпилог','epilogue'):cta('Продолжить · Ур. '+(caseTarget(ch,active)+1),'casePlay')
 show(`<section class="paper fileBook">
 <div class="fileNav"><button data-action="filePrev" aria-label="Предыдущее дело" ${ch===0?'disabled':''}>‹</button>
 <div><small>Архив · ${scores.filter(Boolean).length} из 46</small><h2>Дело № ${ch+1}</h2></div>
 <button data-action="fileNext" aria-label="Следующее дело" ${ch===7?'disabled':''}>›</button></div>
 <div class="caseBanner"><b>${district}</b><strong>${title}</strong></div>
 <div class="fileCount">Находки · ${found.length}/${ids.length}<b>${closed?'✓ Раскрыто':found.length?'В работе':unlocked(ids[0])?'Новое дело':'Не открыто'}</b></div>
 <div class="evidenceGrid">${cards}</div>
 <div class="fileNote"><b>${known?evidenceNames[active]:'Уровень '+(active+1)} · ${places[active][0]}</b><p>${note}</p></div>
 ${action}${link(returnToWin?'К результату':'В бюро','fileBack')}</section>`)
 app.querySelector('.caseBanner').style.backgroundImage='linear-gradient(#17162c22,#15172ad9),url("'+maps[ch]+'")'
 heading()
}
function epilogue(ch){
 if(!solvedCase(ch))return
 phase='epilogue'
 const [hops,puff]=epilogues[ch]
 show(`<section class="paper fileBook comic">
 <small>Дело № ${ch+1} · Эпилог</small><h2>${chapters[ch][0]}</h2>
 <div class="strip"><span>${pic(ch%2?'tired':'jump')}</span><p><b>Хопс</b>${hops}</p></div>
 <div class="strip"><span>${pic(ch===7?'happy':'strict')}</span><p><b>Пуфф</b>${puff}</p></div>
 <div class="caseStamp">Дело раскрыто!</div>
 ${cta('К материалам дела','toFile')}${link(returnToWin?'К результату':'В бюро','fileBack')}</section>`)
 app.querySelectorAll('.strip').forEach((panel,i)=>{
  panel.style.backgroundImage='linear-gradient(#43203122,#24162377),url("'+maps[ch]+'")'
  motion(panel,[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],300,i*420)
 })
 motion(app.querySelector('.caseStamp'),[{opacity:0,scale:'1.35'},{opacity:1,scale:'1'}],230,850)
 heading()
}
function caseAction(k){
 if(k==='files'||k==='clipping'){
  if(k==='files'&&phase==='office')travel('files')
  returnToWin=phase==='finish'
  if(returnToWin)skipPay()
  foley('paper')
  const ch=chapterOf(returnToWin?level:nextLevel())
  dossier(ch,returnToWin?level:undefined)
  if(returnToWin&&solvedCase(ch)&&pages[ch].at(-1)===level)epilogue(ch)
  return true
 }
 if(phase!=='archive'&&phase!=='epilogue')return false
 foley('paper')
 if(k==='fileBack'){if(returnToWin)finish(receipt.score,true);else hub()}
 else if(k==='filePrev'||k==='fileNext')dossier(archiveChapter+(k==='fileNext'?1:-1))
 else if(k.startsWith('evidence'))dossier(archiveChapter,+k.slice(8))
 else if(k==='epilogue')epilogue(archiveChapter)
 else if(k==='toFile')dossier(archiveChapter,archiveItem)
 else if(k==='casePlay')enter(caseTarget(archiveChapter,archiveItem))
 else return false
 return true
}

