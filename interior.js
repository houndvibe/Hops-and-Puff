// Furniture states: 0 unowned, 1 displayed, 2 stored. Trophies follow campaign progress.
const caseCount=()=>pages.filter(ids=>ids.every(i=>scores[i])).length
const owns=i=>i===5?caseCount()>0:office.furniture[i]>0
const ownedCount=()=>range(6).filter(owns).length
const coffeePrice=()=>owns(2)?15:25
const catalogue=[
 ['Фикус',55,0,()=>amount('cash',2,true)+' за победу.'],
 ['Лампа Пуффа',115,3,()=>amount('proof',1,true)+' за три звезды.'],
 ['Кофеварка Хопса',160,5,()=>'Кофе в магазине за '+amount('cash',15)+'.'],
 ['Кресло для допросов',220,9,()=>'+1 попытка в «Очной ставке».'],
 ['Архив бюро',300,12,()=>amount('cash',10,true)+' за каждое поручение.'],
 ['Кубок сыщиков',0,0,()=>caseCount()?'Завершено глав — '+caseCount()+' из '+pages.length+'.':'Пройди все уровни одного района.']
]
// Room, horizontal and vertical anchor, width (percent of the room).
const furnitureLayout=[
 [0,76,76,33],[2,51,60,15],[0,26,62,17],
 [1,32,76,34],[2,83,73,30],[1,26,49,14]
]
// In the rented rooms the lamp and coffee pot sit on packing boxes.
const bareLayout=[[0,79,72,29],[2,78,57,14],[0,26,61,17],[1,29,70,33],[2,81,74,29],[1,52,62,14]]
const layoutOf=i=>restoredRoom(furnitureLayout[i][0])?furnitureLayout[i]:bareLayout[i]
function furnishingIcon(i){
 return `<i class="furnishing" aria-hidden="true" style="background-position:${i%3*50}% ${i<3?0:100}%"></i>`
}
function furnishings(index,preview=-1){
 return furnitureLayout.map((_,i)=>{
  const [room,x,y,size]=layoutOf(i)
  if(room!==index||preview!==i&&(!owns(i)||office.furniture[i]===2))return ''
  return `<span data-item="${i}" class="piece ${i===preview?'highlight':''}" style="left:${x}%;top:${y}%;width:${size}%">${furnishingIcon(i)}</span>`
 }).join('')
}
let selectedPiece=0
function interior(i=0,placed=false){
 stop();phase='decor';selectedPiece=i
 const [room,x,y]=layoutOf(i)
 // Keep the selected item near the centre without revealing the edges of the painting.
 const left=Math.max(-50,Math.min(0,50-1.5*(office.clean?100-x:x)))
 const top=Math.max(-204,50-3.04*(y-7))
 const [name,cash,proof,description]=catalogue[i]
 const bought=owns(i),stored=office.furniture[i]===2
 const available=bought||i!==5&&office.cash>=cash&&office.proof>=proof
 const cost=amount('cash',cash)+(proof?' '+amount('proof',proof):'')
 const label=bought?(stored?'Поставить':'Убрать'):i===5?'За главу':'Купить '+cost
 const tiles=catalogue.map(([title],j)=>`<button class="sample" data-action="preview${j}" aria-label="${title}" aria-pressed="${j===i}">${furnishingIcon(j)}${owns(j)?'<b>✓</b>':''}</button>`).join('')
 const state=storageIssue?'Сохранение недоступно':placed?'В бюро':stored?'На хранении':bought?'В бюро':available?'Примерка':i===5?'Награда':'Не хватает ресурсов'
 show(`<section class="hub studio">${wallet()}
 <div class="hubTitle"><h2>Интерьер · ${ownedCount()}/6</h2><button class="decorate" data-action="hub">Готово</button></div>
 <div class="building roomPreview" style="--crop-x:${left}%;--crop-y:${top}%">${roomView(room,stored?-1:i)}<b>${bureauRooms[room].title}</b></div>
 <div class="paper items showroom"><div class="samples">${tiles}</div>
 <div class="product"><b>${name}</b><small>${state}</small></div>
 <p>${description()} ${bought&&i!==5?'Бонус постоянный.':''}</p>
 <button class="cta" data-action="install" ${available?'':'disabled'}>${label}</button></div></section>`)
 app.parentElement.style.setProperty('--decorate-photo','url("'+scenes[restoredRoom(1)?'decorate':'bareWorkshop']+'")')
 heading()
 if(!placed)guideRoom('decorate')
 const item=app.querySelector('.highlight')
 if(item)motion(item,[{scale:'.72',opacity:.35},{scale:'1.12',offset:.6},{scale:'1'}],placed?440:245)
}
function decorateAction(k){
 if(app.querySelector('.showroom')?.inert)return true
 if(/^preview[0-5]$/.test(k)){interior(+k.at(-1));return true}
 if(k!=='install')return false
 const i=selectedPiece,[,cash,proof]=catalogue[i]
 if(owns(i)){
  office.furniture[i]=office.furniture[i]===2?1:2
  saveOffice();foley('paper');interior(i);return true
 }
 if(i===5||office.cash<cash||office.proof<proof)return true
 const before={cash:office.cash,proof:office.proof}
 office.cash-=cash;office.proof-=proof;office.furniture[i]=1
 saveOffice()
 duckMusic(1150)
 animatePurchase(k,before,()=>interior(i,true))
 return true
}

