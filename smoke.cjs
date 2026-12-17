const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const html=fs.readFileSync('index.html','utf8')
const code=html.split('<script>')[1].split('</script>')[0]
new Function(code)
const rules=code.slice(code.indexOf('const places='),code.indexOf('const app='))+code.slice(code.indexOf('const key='),code.indexOf('const stars='))+code.slice(code.indexOf('function makeRoute'),code.indexOf('const actor'))
const {places,pages,scores,makeRoute,visibleSteps,lives,nextLevel}=vm.runInNewContext(rules+';({places,pages,scores,makeRoute,visibleSteps,lives,nextLevel})',{localStorage:{getItem:()=>JSON.stringify([3,2,3,1,2,1])}})
assert.equal(scores.length,16);assert.equal(nextLevel(),6);assert.equal(scores[1],2)
assert.equal(pages.map(p=>p.length).join(),'8,8')
const legacy={scores:Array(46).fill(3),office:{cash:123,proof:42}}
let persisted
const storage={getItem:()=>JSON.stringify(legacy),setItem:(_,value)=>{persisted=JSON.parse(value)}}
const restored=vm.runInNewContext(rules+';saveOffice();({scores,account,nextLevel,evidence,stops,bends})',{localStorage:storage})
assert.deepEqual(persisted.scores,legacy.scores)
assert.equal(restored.evidence.length,16)
assert.equal(new Set(restored.evidence.map(e=>e[0])).size,16)
pages.forEach((ids,ch)=>{
 assert.equal(restored.stops[ch].length,ids.length)
 assert.equal(restored.bends[ch].length,ids.length-1)
})
assert.equal(restored.scores.length,16)
assert.equal(restored.nextLevel(),15)
assert.equal(restored.account.cash,123)
assert.equal(restored.account.proof,42)
assert.ok(restored.account.allAccess)
assert.ok(restored.account.guideSeen)
assert.ok(restored.account.introSeen)
const props=vm.runInNewContext(rules+';({boardProps,propNames,rules})',{localStorage:{getItem:()=>null}})
for(let i=0;i<places.length;i++){
 if(i%4!==1&&i%4!==2)continue
 const board=props.boardProps[i],r=props.rules(Math.floor(i/4))
 assert.equal(new Set(board).size,i%4===1?r.colors:r.pairs)
 assert.ok(board.every(v=>v>=0&&v<48&&props.propNames[v]))
}
const legacyOffice=vm.runInNewContext(rules+';loadOffice({renovated:true,clean:true},scores)',{localStorage:storage})
assert.equal(legacyOffice.repairs,7)
assert.ok(legacyOffice.clean)
for(const order of [[0,1,2],[1,2,0],[2,0,1],[2,1,0],[0,2,1],[1,0,2]]){
 const state=vm.runInNewContext(rules+';let level=0;({office,scores,earn,repairFund,repairPrice,canRepair,price,job,ready:()=>receipt.repairReady,go:i=>level=i})',{localStorage:{getItem:()=>null,setItem(){}}})
 for(let i=0;i<16;i++){
  state.go(i);state.earn(1,0)
  const index=[3,9,15].indexOf(i)
  assert.equal(state.canRepair(),index>=0)
  assert.equal(state.ready(),index>=0)
  const fund=state.repairFund()
  state.earn(2,1);assert.equal(state.repairFund(),fund)
  assert.equal(state.ready(),false)
  if(index>=0){
   assert.equal(fund,state.repairPrice())
   state.office.repairs|=1<<order[index]
   assert.equal(state.repairFund(),0)
  }
 }
 assert.equal(state.price(2).cash,40)
 assert.equal(state.job(0).cash,55)
 const proof=state.office.proof
 state.earn(2,2);assert.equal(state.office.proof-proof,2)
}
console.log('Renovations: all six orders, bonuses, replays and old refurbishments OK')
assert.equal(pages.flat().join(),places.map((_,i)=>i).join())
for(let [id,[name,,,n,l,f,speed]] of places.entries()){
 if(id%4)continue
 assert.ok(l+f+1<=n*n,name)
 if(id){
  let prev=places[id-4]
  assert.ok(n>=prev[3]&&l>=prev[4]&&f>=prev[5]&&speed<prev[6]&&visibleSteps(id)<=visibleSteps(id-4)&&lives(id)<=lives(id-4))
 }
 for(let j=0;j<3000;j++){
  const r=makeRoute(n,l)
  if(r.length!==l+1||new Set(r).size!==r.length||r.some((v,i)=>v<0||v>=n*n||i&&Math.abs(v%n-r[i-1]%n)+Math.abs(Math.floor(v/n)-Math.floor(r[i-1]/n))!==1))throw Error('route')
 }
}
console.log('12000 routes, gradual difficulty, legacy progress OK')
const lab=vm.runInNewContext(rules+';({samples,sealed,pourSize,poured,labHint,labStars,rules})',{localStorage:{getItem:()=>null}})
assert.equal(lab.pourSize('0111',''),3)
assert.equal(lab.pourSize('0111','221'),1)
assert.equal(lab.pourSize('0111','2'),0)
assert.equal(lab.pourSize('0111','2221'),0)
assert.equal(lab.pourSize('1111',''),0)
assert.equal(lab.pourSize('',''),0)
assert.equal(lab.poured(['0111','221'],0,1,1).join('|'),'011|2211')
assert.equal(lab.labHint(['0124','1234','2305','3015','40','41','52','53']),undefined)
let previous=0
for(const [r,variants] of lab.samples.entries()){
 const par=lab.rules(r).par
 assert.equal(lab.labStars(par,par),3)
 assert.equal(lab.labStars(par+1,par),2)
 assert.equal(lab.labStars(par+5,par),1)
 let hardest=0
 for(const layout of variants){
  assert.equal(layout.length,r+3)
  const colors=layout.join('').split('').sort().join('')
  assert.equal(colors,layout.map((_,i)=>String(i).repeat(4)).join(''))
  let board=[...layout,'',''],moves=0
  while(!board.every(s=>!s||lab.sealed(s))){
   const [i,j]=lab.labHint(board)
   const n=lab.pourSize(board[i],board[j])
   assert.ok(i!==j&&n&&++moves<=par)
   board=lab.poured(board,i,j,n)
   assert.ok(board.every(s=>s.length<=4))
   assert.equal(board.join('').split('').sort().join(''),colors)
  }
  assert.ok(moves>previous)
  hardest=Math.max(hardest,moves)
 }
 previous=hardest
}
console.log('Expertise: all '+lab.samples.flat().length+' layouts solvable for three stars, pouring and scoring OK')
fs.mkdirSync('preview',{recursive:true})
// A playable first-run demo with independent saves, reset and volume controls.
fs.writeFileSync('preview/first-run.html',html
 .replace("const key='bunny-trails-v2'","const key='preview-first-run-story-v1'")
 .replace("volumeKey='puff-music-volume'","volumeKey='preview-first-run-volume'"))
// Open the first lab directly. The real campaign and its lesson bits stay intact.
fs.writeFileSync('preview/expertise.html',html
 .replace("const key='bunny-trails-v2'","const key='preview-expertise-v1'")
 .replace("volumeKey='puff-music-volume'","volumeKey='preview-expertise-volume'")
 .replace('init().catch',`init().then(()=>{
  campaign.fill(0);office=account=newOffice(campaign)
  for(level=0;level<3;level++)earn(3,0)
  startMode(false);enter(3);startMini()
 }).catch`))
// Run with production timers. The campaign test below fast-forwards its own queue.
async function interruptions(){
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 const check=(ok,label)=>{if(!ok)throw Error(label)}
 const resume=()=>breakCard.querySelector('[data-action="resume"]').click()
 try{
  enabled=false;startMode(true);enter(0)
  route=[0,1,2,5,8];watch()
  await wait(500)
  home.click()
  check(breakCard?.open&&phase==='watch','pause')
  const count=el('count').textContent
  await wait(750)
  check(el('count').textContent===count,'trail changed on pause')
  resume()
  await wait(3000)
  check(phase==='move','resume')
  drag=2
  const box=cell(2).getBoundingClientRect()
  app.onpointermove({pointerId:2,clientX:box.left+box.width/2,clientY:box.top+box.height/2})
  check(pos===2&&!errors,'fast swipe')
  cell(1).click()
  check(pos===2&&!errors,'backtrack')
  enter(3);startMini()
  const original=mini.bottles.join()
  mini.buttons[0].click();mini.buttons[3].click();home.click()
  await wait(800)
  check(phase==='pouring'&&!mini.history.length,'pour on pause')
  resume();await wait(900)
  check(phase==='sorting'&&mini.history.length===1,'pour did not finish exactly once')
  el('undoPour').click()
  check(mini.bottles.join()===original,'undo after pause')
  enter(2);startMini()
  mini.cards[0].click();mini.cards[mini.deck.lastIndexOf(mini.deck[0])].click()
  home.click();await wait(450)
  check(!mini.found,'pair on pause')
  resume();await wait(500)
  check(mini.found===1,'pair resume')
  document.body.innerHTML='<p data-result="passed">Pause, swipe and resume OK</p>'
 }catch(e){
  document.body.textContent=e.message
  document.body.dataset.result='failed '+e.message
 }
}
fs.writeFileSync('preview/interruptions.html',html
 .replace("const key='bunny-trails-v2'","const key='preview-interruptions'")
 .replace("volumeKey='puff-music-volume'","volumeKey='preview-interruptions-volume'")
 .replace('init().catch',()=> 'init().then('+interruptions.toString()+').catch'))
function test(which){
 try{
 enabled=false;scores.fill(0);office=account=newOffice(scores)
 let queue=[],now=0
 const cancelTimers=stop
 stop=()=>{queue=[];cancelTimers()}
 later=(ms,fn)=>{const at=now+ms;queue.push(Object.assign(()=>{now=at;fn()},{at}));queue.sort((a,b)=>a.at-b.at)}
 function run(){while(queue.length)queue.shift()()}
 function check(x){if(!x)throw Error('failed '+level+' '+phase+' '+pos+' '+tourLayer?.id+' '+new Error().stack.split('\n')[2])}
 function click(k){
  if(phase==='menu'&&(k==='debug'||k==='reset'))click('settings')
  if(phase==='office'&&roomOf(k)>=0&&roomIndex!==roomOf(k))click('room'+roomOf(k))
  const button=document.querySelector('[data-action="'+k+'"]')
  if(!button)throw Error('missing '+k+' in '+phase+' at '+level)
  button.click()
  if(app.querySelector('.spendFX')){
   const paid=JSON.stringify(office)
   button.click()
   check(JSON.stringify(office)===paid)
   run()
   check(!app.querySelector('.spendFX')&&+el('balance-cash').textContent===office.cash&&+el('balance-proof').textContent===office.proof)
  }
 }
 const phone=document.querySelector('.phone')
 function tip(id){
  check(tourLayer?.id===id)
  const {target,layer}=tourLayer
  phone.querySelector('.flight')?.remove()
  const r=target.getBoundingClientRect(),card=layer.querySelector('.tourCard').getBoundingClientRect(),view=phone.getBoundingClientRect()
  if(!layer.classList.contains('info')){
   const hit=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2)
   if(!target.contains(hit))throw Error('Blocked tip '+id+' by '+hit?.className)
  }
  if(card.top<view.top||card.bottom>view.bottom||card.left<view.left||card.right>view.right||card.top<r.bottom&&card.bottom>r.top)throw Error('Tip overlap '+id)
  fits()
 }
 function dismiss(){tourLayer.layer.querySelector('.tourNext').click()}
 function renovateRoom(index){
  const before=office.cash
  click('plans');fits()
  check(phase==='plans'&&canRepair())
  click('plan'+index);click('compare')
  check(planAfter);click('compare');check(!planAfter)
  click('buildRoom');fits()
  check(restoredRoom(index)&&repairFund()===0&&before===office.cash)
  check(loadOffice(JSON.parse(localStorage.getItem(key)).office,campaign).repairs===office.repairs)
  click('visitRoom');check(roomIndex===index&&phase==='office'&&roomSceneId(index)===bureauRooms[index].art)
 }
 function leaveBoard(){
  home.click();check(breakCard?.open)
  click('leave');check(!breakCard&&phase==='map')
 }
 function visit(j){
  if(pendingInquiry(j)){
   const before=office.proof,correct=inquiries[j][3]
   click('deduce');fits()
   check(phase==='inquiry')
   if(j===8){
    click('leaveInquiry');check(phase==='finish'&&pendingInquiry(j)&&office.proof===before)
    returnToWin=true;dossier(1,j);fits()
    click('deduce');click('leaveInquiry');check(phase==='archive'&&pendingInquiry(j))
    click('fileBack');click('deduce')
   }
   click('answer'+(1-correct));fits()
   check(office.proof===before&&pendingInquiry(j))
   click('answer'+correct);fits()
   answerInquiry(correct)
   check(!pendingInquiry(j)&&office.proof===before+2)
   check(loadOffice(JSON.parse(localStorage.getItem(key)).office,scores).deductions===office.deductions)
   click('leaveInquiry');check(phase==='finish'&&+el('balance-proof').textContent===office.proof)
  }
  if(j===9){renovateRoom(1);click('exit');return}
  if(j===15){
   const earned=office.cash
   click('chapterEnd');check(phase==='verdict');fits()
   click('guessFeast');fits();check(phase==='verdict'&&!office.verdict)
   click('guessFlood');fits();check(phase==='epilogue'&&office.verdict&&office.cash===earned)
   renovateRoom(2);check(repairCount()===3)
   click('exit');return
  }
  if(j>=chapterSize)return
  check(bureauOrder.every((id,i)=>openPoint(id)===(i<=j+1)))
  if(j===0){
   tip('pay');dismiss();tip('find');click('clipping')
   tip('files');click('evidence0');check(!tourLayer);click('fileBack')
   check(!tourLayer&&phase==='finish')
  }else if(j===1){
   tip('board');click('jobs');tip('jobs')
   click('claim0');check(!tourLayer&&office.paid[0]===1)
   click('hub');home.click()
   account=loadOffice(JSON.parse(localStorage.getItem(key)).office,campaign)
   click('campaign')
   check(!tourLayer&&!office.allAccess&&!openPoint('lab')&&openPoint('jobs')&&office.paid[0]===1)
   click('exit')
  }else if(j<6){
   const id=bureauOrder[j+1],dest=roomOf(id),cash=office.cash
   tip(id+'Invite');if(j===3)renovateRoom(0);else click('hub')
   if(dest!==roomIndex){
    check(app.querySelector('.waypoint').dataset.action==='room'+dest)
    click('room'+dest)
   }
   check(app.querySelector('.waypoint').dataset.action===id)
   click(id);tip(id)
   if(id==='decorate')click('preview1')
   else dismiss()
   check(!tourLayer&&office.cash===cash)
   click('hub')
   if(j===2)tip('return')
   click('exit')
  }else if(j===6){tip('stars');dismiss()}
  else{
   tip('solved');click('clipping');check(phase==='epilogue');fits()
   click('fileBack');check(!tourLayer)
  }
  check(phase==='map'||phase==='finish')
  check(!tourLayer)
 }
 function fits(){if(phone.scrollHeight>phone.clientHeight+1||phone.scrollWidth>phone.clientWidth+1)throw Error('overflow '+level+' '+phase+' '+phone.scrollWidth+'x'+phone.clientWidth+' '+phone.scrollHeight+' '+phone.clientHeight)}
 check(phase==='menu'&&app.querySelectorAll('button').length===2);fits()
 const partners=app.querySelector('.partners canvas')
 duet(partners.getContext('2d'),3.22,2.07)
 check(phase==='menu')
 click('settings');fits();click('menu')
 click('debug');check(phase==='office'&&!tourLayer&&bureauOrder.every(openPoint));fits()
 click('shop');fits();click('coffee');check(office.coffee===1)
 click('folder');click('renovate');check(!office.clean)
 click('hub');click('plans')
 for(let n=0;n<3;n++){click('plan'+n);click('buildRoom');fits()}
 click('visitRoom');click('shop');click('renovate');check(office.clean);fits()
 click('team');fits();click('skill0');click('skill1');click('hub')
 click('lab');fits()
 for(let i=2;i<6;i++)click('skill'+i)
 check(office.skills.every(n=>n===1)&&rules(0).turns===14&&rules(0).extra===12&&rules(3).par===24)
 click('hub');click('exit')
 click('l3');click('startMini')
 check(!app.querySelector('.coach')&&mini.par===12)
 mini.buttons[0].click();mini.buttons[3].click()
 leaveBoard();run()
 check(phase==='map'&&office.coffee===1&&!scores[3])
 for(let p=0;p<pages.length;p++){
  if(p)click('next')
  check(app.querySelectorAll('.place:enabled').length===pages[p].length)
 }
 scores.fill(3)
 for(let district=0;district<pages.length;district++){
  map(district);fits()
  const top=app.querySelector('nav').getBoundingClientRect().bottom
  const bottom=app.querySelector('.mapDock').getBoundingClientRect().top
  for(const node of app.querySelectorAll('.place,.place span,.place em')){
   const r=node.getBoundingClientRect(),view=phone.getBoundingClientRect()
   if(r.top<top||r.bottom>bottom||r.left<view.left||r.right>view.right)throw Error('Marker clipped '+district+' '+node.textContent)
  }
  const toggle=app.querySelector('.caseToggle')
  toggle.click();check(!el('mapDetails').hidden);fits()
  toggle.click();check(el('mapDetails').hidden)
  const boxes=Array.from(app.querySelectorAll('.place span,.place em'),node=>node.getBoundingClientRect())
  for(const [n,r] of boxes.entries())for(const b of boxes.slice(n+1)){
   if(r.left<b.right&&b.left<r.right&&r.top<b.bottom&&b.top<r.bottom)throw Error('Label overlap '+district+' '+n)
  }
 }
 scores.fill(0);map(1)
 click('l15');check(level===15);award(3,'test')
 const balance=office.cash,proof=office.proof
 while(phase!=='finish')queue.shift()()
 click('skipPay');queue=[]
 check(office.cash===balance&&office.proof===proof&&+el('balance-cash').textContent===balance&&+el('balance-proof').textContent===proof)
 check(office.coffee===0&&office.jobs[1]===1)
 finish(3);check(app.querySelectorAll('.objective').length===3)
 click('jobs');queue=[];check(phase==='jobs');fits()
 const bonus=job(1)
 click('claim1');click('claim1')
 check(office.paid[1]===1&&office.cash===balance+bonus.cash&&office.proof===proof+bonus.proof)
 click('hub');home.click();click('campaign');check(office.cash===35&&office.proof===1)
 check(phase==='story'&&!office.introSeen);fits()
 click('nextStory');fits();click('prevStory');check(storyPage===0)
 click('nextStory');click('nextStory');fits();click('endStory')
 check(office.introSeen&&!office.repairs&&roomSceneId(0)==='bareReception')
 tip('welcome')
 check(app.querySelectorAll('.spot').length===1&&!app.querySelector('.roomLinks button'))
 click('exit');tip('map')
 check(loadOffice(JSON.parse(localStorage.getItem(key)).office,scores).guideSeen===tourBit('welcome'))
 check(!debug&&total()===0&&app.querySelectorAll('.place:enabled').length===1)
 click('next');check(page===1);click('prev');check(page===0)
 click('l0');click('watch');run()
 check(cell(route[1]).classList.contains('guided'))
 cell(route[1]).click();check(cell(route[2]).classList.contains('guided'))
 home.click();check(breakCard?.open);click('resume');check(!breakCard&&pos===1&&phase==='move')
 leaveBoard();click('l0');click('watch');check(!!app.querySelector('.coach'))
 app.querySelector('.coach button').click()
 check(!app.querySelector('.coach')&&!errors&&loadOffice(JSON.parse(localStorage.getItem(key)).office,scores).lessons===1)
 leaveBoard();enter(0);watch();check(!app.querySelector('.coach'));leaveBoard()
 for(let j=0;j<places.length;j++){
  if(j)check(+el('balance-cash')?.textContent===office.cash||phase==='map')
  fits();click('l'+j);check(phase==='ready');fits()
  if(j%4){
   click('startMini');fits()
   for(const b of app.querySelectorAll('.tools button,.bottle,.gem,.pairCard')){
    if(b.offsetWidth<44||b.offsetHeight<44)throw Error('Tap target '+b.className+' '+b.offsetWidth+'×'+b.offsetHeight)
   }
   home.click();check(breakCard?.open);click('resume')
   if(kind()===1){
    if(j===9){
     el('hint').click();el('hint').click()
     check(mini.hints===1)
     startMini()
    }
    check(app.querySelectorAll('#gems .gem>svg').length===rank())
    const testHit=[0,1,2]
    check(clearLanes({n:5,lanes:new Map([[1,'row'],[4,'column']])},testHit)===2&&testHit.length===9)
    if(j===1||j===5){
     check(app.querySelectorAll('.guided').length===2)
     el('hint').click();check(!mini.hints)
    }
    const original=mini.board.slice(),turns=mini.left
    const bad=original.findIndex((_,i)=>{
     if(i%mini.n===mini.n-1)return false
     const a=original.slice();exchange(a,i,i+1);return triples(a,mini.n).length===0
    })
    if(bad>=0){
     pick(bad);pick(bad+1);check(phase==='swap');pick(0);run()
     check(mini.left===turns&&mini.board.join()===original.join()&&phase==='match')
    }
    let tries=0
    while(phase==='match'&&tries++<120){
     const [i,k]=possible(mini.board,mini.n)
     el('gems').children[i].click();el('gems').children[k].click();run()
     if(phase==='lost')click('startMini')
    }
   }
   if(kind()===2){
    if(j===14){
     mini.left=1
     mini.cards[0].click();mini.cards[mini.deck.lastIndexOf(mini.deck[0])].click();run()
     check(phase==='lost'&&mini.left===0);click('startMini')
    }
    const deck=app.querySelector('.deck').children
    const tries=mini.left
    deck[0].click();deck[0].click();check(mini.left===tries)
    deck[mini.deck.findIndex(v=>v!==mini.deck[0])].click()
    check(phase==='checking')
    const extra=app.querySelector('.pairCard:not(.open)')
    extra.click();check(!extra.classList.contains('open'))
    queue.shift()();check(phase==='closing')
    queue.shift()();extra.click();check(!extra.classList.contains('open'))
    run();check(phase==='pairs'&&mini.left===tries-1)
    if(rank()>=2){
     const other=mini.deck.findIndex(v=>v!==mini.deck[0]),value=mini.deck[other]
     deck[0].click();deck[other].click();run()
     check(mini.deck[0]===value&&deck[0].querySelector('.front .specimen').style.backgroundPosition===deck[mini.deck.lastIndexOf(value)].querySelector('.front .specimen').style.backgroundPosition)
    }
    const attempts=mini.left
    for(let v=0;v<mini.pairs;v++){
     deck[mini.deck.indexOf(v)].click()
     if(j===2&&v===1)check(!app.querySelector('.guided'))
     deck[mini.deck.lastIndexOf(v)].click();run()
     if(v===1&&rank())check(mini.left===attempts-1)
    }
    run()
   }
   if(kind()===3){
    const {buttons,bottles,par}=mini
    const empty=bottles.indexOf('')
    check(phase==='sorting'&&empty===3+rank()&&buttons.length===empty+2)
    check(buttons.every(b=>b.offsetWidth>=44&&b.offsetHeight>=44))
    if(j===3)check(buttons[0].classList.contains('guided'))
    buttons[empty].click();check(mini.sel===-1)
    buttons[0].click();buttons[1].click()
    check(!mini.history.length&&mini.sel===0)
    buttons[0].click();check(mini.sel===-1)
    buttons[0].click();buttons[empty].click()
    check(phase==='pouring'&&el('undoPour').disabled)
    buttons[1].click();run();fits()
    check(mini.history.length===1&&mini.sel===-1&&mini.bottles[empty].length>0)
    if(j===3){
     check(buttons[1].classList.contains('guided'))
     buttons[2].click();buttons[empty].click()
     check(phase==='sorting'&&mini.history.length===1&&mini.sel===2)
    }
    el('undoPour').click();check(!mini.history.length&&mini.bottles.join()===bottles.join())
    buttons[0].click();buttons[empty].click();run()
    const last=mini.bottles.join()
    el('resetLab').click();check(!mini.history.length&&mini.bottles.join()===bottles.join())
    check(!el('undoPour').disabled&&el('resetLab').disabled);fits()
    el('undoPour').click();check(mini.history.length===1&&mini.bottles.join()===last)
    el('resetLab').click()
    for(let turns=0;turns<par&&phase==='sorting';turns++){
     el('labHint').click()
     const first=app.querySelector('.suggested')
     first.click()
     const target=app.querySelector('.suggested')
     check(target!==first&&target.classList.contains('canFill'))
     target.click();run();fits()
     check(!mini.beforeReset)
     if(turns===1)check(!app.querySelector('.coach'))
    }
    check(scores[j]===3&&office.mask===15)
   }
   check(phase==='finish'&&scores[j]>0);fits()
   visit(j)
   if(phase==='finish')click(j===15?'back':'map')
   continue
  }
  click('watch');run();check(phase==='move');fits()
  check(cell(0).offsetWidth>=44&&cell(0).offsetHeight>=44)
  if(retrace(j))check(cell(route[0]).textContent==='⚑'&&cell(route.at(-1)).querySelector('.scoreStar'))
  if(j===0){click('again');run();check(errors===1)}
  if(j===4)check(!app.querySelector('.coach')&&el('life').textContent.length===lives(j))
  if(j===8||j===12){
   const old=route.join(),n=places[j][3],k=route[0]
   const bad=[k-n,k+n,k-1,k+1].find(i=>i>=0&&i<n*n&&i!==route[1]&&(Math.abs(i-k)===n||Math.floor(i/n)===Math.floor(k/n)))
   for(let m=0;m<lives(j);m++){cell(bad).click();run()}
   check(phase==='retry');fits();click('retry');run();check(route.join()===old&&phase==='move')
  }
  for(const i of route.slice(1))cell(i).click()
  run();check(phase==='finish');check(scores[j]===(j===0?2:3));fits()
  visit(j)
  if(phase==='finish')click(j===15?'back':'map')
 }
 check(total()>=36&&total()<=48&&scores.every(Boolean));fits()
 check(conclusionsFound()===4)
 office.verdict=false;map(1);click('solveCase');check(phase==='verdict')
 click('guessFlood');check(office.verdict)
 home.click();click('jobs');fits()
 check(job(0).ready&&job(1).ready&&job(2).ready)
 const before=office.cash,prize=job(0).cash
 click('claim0');check(office.cash===before+prize)
 click('hub');click('team');click('skill0');check(office.skills[0]===1)
 const saved=JSON.parse(localStorage.getItem(key));check(saved.office.skills[0]===1)
 click('hub');home.click();click('debug');home.click();click('campaign');check(total()>=36&&total()<=48&&scores.every(Boolean))
 click('exit')
 home.click();home.click();click('reset');click('cancel');check(phase==='menu'&&total()>=36&&total()<=48&&scores.every(Boolean))
 click('reset');click('erase');check(phase==='menu'&&total()===0)
 click('campaign');click('endStory');check(office.cash===35&&office.skills[0]===0&&!office.repairs&&!office.verdict);click('exit');check(app.querySelectorAll('.place:enabled').length===1)
 scores[0]=3;map()
 click('reset');click('erase');check(total()===0&&nextLevel()===0&&phase==='story')
 click('endStory')
 tip('welcome');tourLayer.layer.querySelector('.tourSkip').click()
 check(!tourLayer&&office.guideOff&&bureauOrder.every(openPoint))
 home.click();account=loadOffice(JSON.parse(localStorage.getItem(key)).office,campaign)
 click('campaign');check(office.guideOff&&!tourLayer&&bureauOrder.every(openPoint))
 click('tips');tip('welcome');check(bureauOrder.every(openPoint))
 dismiss();check(!tourLayer&&!office.guideOff)
 click('tips');check(office.guideOff)
 click('exit');click('l0');click('watch');check(!app.querySelector('.coach'))
 leaveBoard();home.click();check(!tourLayer)
 if(which!==3){
  level=[0,15,10][which]
  const starsWon=which===2?2:3
  earn(starsWon,0);report='Пройдена проверка награды.'
  finish(starsWon)
  if(which===0){
   const start=now
   while(queue.length&&queue[0].at-start<1260)queue.shift()()
   for(const anim of document.getAnimations()){
    anim.pause()
    const token=anim.effect.target
    anim.currentTime=token.classList.contains('flying')?1260-670-Array.from(app.querySelectorAll('.flying')).indexOf(token)*65-235:1800
   }
  }else{
   run();app.getAnimations({subtree:true}).forEach(a=>a.cancel())
   check(+el('balance-cash').textContent===office.cash&&+el('balance-proof').textContent===office.proof)
  }
 }
 fits()
 hub()
 for(const id of ['team','lab','jobs','shop','exit']){
  click(id)
  check(!!phone.querySelector('.flight')||reduced())
  if(id!=='exit'){
   const rows=app.querySelectorAll('.offer')
   const end=rows[rows.length-1].getBoundingClientRect()
   const start=rows[0].getBoundingClientRect()
   check(start.top>app.querySelector('.roomTitle').getBoundingClientRect().bottom)
   check(end.bottom<app.querySelector('footer').getBoundingClientRect().top)
  }
  home.click();check(phase==='office')
 }
 office.jobs[0]=2
 click(['jobs','lab','shop','team'][which])
 phone.querySelector('.flight')?.remove()
 menu();click('debug');click('decorate');fits()
 const old=loadOffice({cash:81,renovated:true,clean:true},scores)
 check(old.cash===81&&old.clean&&old.renovated&&old.furniture.every(n=>n===0))
 check(!owns(5)&&!office.furniture.some(Boolean))
 const starting=office.cash
 for(let j=0;j<5;j++){
  click('preview'+j);fits();click('install');fits()
  check(owns(j))
 }
 check(office.cash===starting-850&&office.proof===271)
 check(loadOffice(JSON.parse(JSON.stringify(office)),scores).furniture.join()===office.furniture.join())
 check(coffeePrice()===15&&job(0).cash===55&&rules(0).extra===11)
 click('install');check(office.furniture[4]===2&&job(0).cash===55)
 click('install');check(office.furniture[4]===1&&office.cash===starting-850)
 click('preview5');click('install');check(!owns(5))
 scores.fill(3);check(owns(5)&&caseCount()===2&&tier()===10&&total()===48)
 office.clean=which%2===1;interior(1);fits()
 if(which===0){office.furniture[4]=0;interior(4);fits()}
 check(app.querySelectorAll('.piece').length===2)
 for(const mirror of [false,true]){
  office.clean=mirror
  for(let item=0;item<6;item++){
   interior(item);fits()
   app.getAnimations({subtree:true}).forEach(a=>a.cancel())
   const box=app.querySelector('.roomPreview').getBoundingClientRect()
   const piece=app.querySelector('.highlight').getBoundingClientRect()
   if(piece.left<box.left||piece.right>box.right||piece.top<box.top||piece.bottom>box.bottom)throw Error('Preview clipped '+item)
  }
 }
 if(which>=2){click('hub');fits()}
 hub();click('files');check(phase==='archive');fits()
 for(let ch=0;ch<pages.length;ch++){
  dossier(ch)
  for(const id of pages[ch]){click('evidence'+id);fits()}
  click('epilogue');if(ch===1)click('guessFlood');check(phase==='epilogue');fits();click('toFile')
 }
 level=7;earn(3,3);finish(3);const snapshot=JSON.stringify(office)
 click('clipping');check(phase==='epilogue');click('fileBack')
 check(phase==='finish'&&JSON.stringify(office)===snapshot);fits()
 if(which===0){scores.fill(0,4);dossier(0,2);check(caseTarget(0,2)===4&&app.querySelectorAll('.unknown').length===4)}
 if(which===1)dossier(1)
 if(which===2)epilogue(1)
 for(const clean of [true,false]){
  office.clean=clean;office.jobs[0]=10;hub();fits()
  const visited=new Set()
  for(const dest of [0,1,2,1,0,2,0]){
  if(roomIndex!==dest)click('room'+dest)
  fits();check(roomIndex===dest)
  app.getAnimations({subtree:true}).forEach(a=>a.cancel())
  const bounds=phone.getBoundingClientRect(),artBox=app.querySelector('.roomArt').getBoundingClientRect()
  check(Math.abs(bounds.height-artBox.height)<2&&Math.abs(bounds.width-artBox.width)<2)
  app.querySelectorAll('.spot').forEach(b=>visited.add(b.dataset.action))
  const pins=Array.from(app.querySelectorAll('.spot'),b=>b.getBoundingClientRect())
  check(pins.length===(dest?2:3))
  for(const [i,a] of pins.entries()){
   const frame=phone.getBoundingClientRect()
   if(a.left<frame.left||a.right>frame.right)throw Error('outside '+clean+' '+i)
   for(const b of pins.slice(i+1))if(a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom)throw Error('collision '+clean+' '+i)
  }
  }
  check(visited.size===7)
  for(const id of ['decorate','files']){
   click(id);fits();check(phase===(id==='files'?'archive':'decor'))
   check(!!phone.querySelector('.flight')||reduced())
   home.click();check(phase==='office')
  }
 }
 office.clean=which===3;hub(which%3);app.getAnimations({subtree:true}).forEach(a=>a.cancel())
 phone.querySelector('.flight')?.remove()
 console.log('passed',which)
 if(parent!==window)parent.postMessage('passed','*')
 }catch(e){document.body.innerText=e.stack||String(e);if(parent!==window)parent.postMessage('failed '+e.message,'*')}
}
let frames=`<script>
addEventListener('message',event=>{
 const frame=Array.from(document.querySelectorAll('iframe')).find(f=>f.contentWindow===event.source)
 if(frame)frame.dataset.result=event.data
})
</script><style>body{margin:0;display:flex;background:#444}iframe{border:0;flex:none}</style>`
const sizes=[[390,844],[320,568],[375,667],[720,800]]
const extraSizes=[[360,640],[412,915],[393,852],[375,812]]
for(let [i,[w,h]] of sizes.entries()){
 fs.writeFileSync('preview/trail'+i+'.html',html.replace('init().catch',()=> 'init().then(()=>('+test.toString()+')('+i+')).catch').replace("const key='bunny-trails-v2'","const key='preview-only-"+i+"'"))
 frames+='<iframe width="'+w+'" height="'+h+'" src="trail'+i+'.html"></iframe>'
}
fs.writeFileSync('preview/check.html',frames)
fs.writeFileSync('preview/extra.html',sizes.reduce((html,[w,h],i)=>html.replace(
 'width="'+w+'" height="'+h+'"','width="'+extraSizes[i][0]+'" height="'+extraSizes[i][1]+'"'),frames))
