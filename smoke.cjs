const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const html=fs.readFileSync('index.html','utf8')
const code=html.split('<script>')[1].split('</script>')[0]
new Function(code)
const rules=code.slice(code.indexOf('const places='),code.indexOf('const app='))+code.slice(code.indexOf('const key='),code.indexOf('const stars='))+code.slice(code.indexOf('function makeRoute'),code.indexOf('const actor'))
const {places,pages,scores,makeRoute,visibleSteps,lives,nextLevel}=vm.runInNewContext(rules+';({places,pages,scores,makeRoute,visibleSteps,lives,nextLevel})',{localStorage:{getItem:()=>JSON.stringify([3,2,3,1,2,1])}})
assert.equal(scores.length,46);assert.equal(nextLevel(),6);assert.equal(scores[1],2)
assert.equal(pages.flat().join(),places.map((_,i)=>i).join())
for(let [id,[name,,,n,l,f,speed]] of places.entries()){
 if(id%4)continue
 assert.ok(l+f+1<=n*n,name)
 if(id){
  let prev=places[id-4]
  assert.ok(n>=prev[3]&&l>=prev[4]&&f>=prev[5]&&speed<prev[6]&&visibleSteps(id)<=visibleSteps(id-4)&&lives(id)<=lives(id-4))
 }
 for(let j=0;j<1000;j++){
  const r=makeRoute(n,l)
  if(r.length!==l+1||new Set(r).size!==r.length||r.some((v,i)=>v<0||v>=n*n||i&&Math.abs(v%n-r[i-1]%n)+Math.abs(Math.floor(v/n)-Math.floor(r[i-1]/n))!==1))throw Error('route')
 }
}
console.log('12000 routes, gradual difficulty, legacy progress OK')
fs.mkdirSync('preview',{recursive:true})
function test(which){
 try{
 enabled=false;scores.fill(0);office=account=newOffice(scores)
 let queue=[],now=0
 const cancelTimers=stop
 stop=()=>{queue=[];cancelTimers()}
 later=(ms,fn)=>{if(ms===150)return;const at=now+ms;queue.push(Object.assign(()=>{now=at;fn()},{at}));queue.sort((a,b)=>a.at-b.at)}
 function run(){while(queue.length)queue.shift()()}
 function check(x){if(!x)throw Error('failed '+level+' '+phase+' '+pos)}
 function click(k){
  if(phase==='office'&&roomOf(k)>=0&&roomIndex!==roomOf(k))click('room'+roomOf(k))
  const button=document.querySelector('[data-action="'+k+'"]')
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
 function fits(){if(phone.scrollHeight>phone.clientHeight+1||phone.scrollWidth>phone.clientWidth+1)throw Error('overflow '+level+' '+phase+' '+phone.scrollWidth+'x'+phone.clientWidth+' '+phone.scrollHeight+' '+phone.clientHeight)}
 check(phase==='menu'&&app.querySelectorAll('button').length===3);fits()
 const partners=app.querySelector('.partners canvas')
 duet(partners.getContext('2d'),3.22,2.07)
 check(phase==='menu')
 click('debug');check(phase==='office');fits()
 click('shop');fits();click('coffee');check(office.coffee===1)
 click('folder');click('renovate');check(office.clean);fits()
 click('team');fits();click('skill0');click('skill1');click('hub')
 click('lab');fits()
 for(let i=2;i<6;i++)click('skill'+i)
 check(office.skills.every(n=>n===1)&&rules(0).turns===14&&rules(0).extra===12&&rules(3).seconds===14)
 click('hub');click('exit')
 for(let p=0;p<8;p++){
  if(p)click('next')
  check(app.querySelectorAll('.place:enabled').length===pages[p].length)
 }
 scores.fill(3)
 for(let district=0;district<8;district++){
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
 scores.fill(0);map(7)
 click('l45');check(level===45);award(3,'test')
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
 click('exit')
 check(!debug&&total()===0&&app.querySelectorAll('.place:enabled').length===1)
 click('next');check(page===1);click('prev');check(page===0)
 enter(0);watch();check(!!app.querySelector('.coach'))
 app.querySelector('.coach button').click()
 check(!app.querySelector('.coach')&&!errors&&loadOffice(JSON.parse(localStorage.getItem(key)).office,scores).lessons===1)
 home.click();enter(0);watch();check(!app.querySelector('.coach'));home.click()
 for(let j=0;j<46;j++){
  if(j)check(+el('balance-cash')?.textContent===office.cash||phase==='map')
  fits();click('l'+j);check(phase==='ready');fits()
  if(j%4){
   click('startMini');fits()
   if(kind()===1){
    const testHit=[0,1,2]
    check(clearLanes({n:5,lanes:new Map([[1,'↔'],[4,'↕']])},testHit)===2&&testHit.length===9)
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
    if(rank()>=4){
     const other=mini.deck.findIndex(v=>v!==mini.deck[0]),value=mini.deck[other]
     deck[0].click();deck[other].click();run()
     check(mini.deck[0]===value&&deck[0].querySelector('.front').textContent===clues[value])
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
    while(phase==='faces'){
     check(new Set(mini.options.map(describe)).size===mini.faces)
     app.querySelector('.deck').children[mini.options.indexOf(mini.answer)].click();run()
    }
   }
   if(phase==='portrait'){
    fits()
    const target=traits(mini.answer)
    app.querySelectorAll('[data-part]').forEach((b,i)=>{
     for(let step=0;step<4&&mini.parts[i]!==target[i];step++)b.click()
    })
    el('submitFace').click();run()
   }
   check(phase==='finish'&&scores[j]>0);fits()
   click(j===45?'back':'map');continue
  }
  click('watch');run();check(phase==='move');fits()
  if(retrace(j))check(cell(route[0]).textContent==='⚑'&&cell(route.at(-1)).textContent==='★')
  if(j===0){click('again');run();check(errors===1)}
  if(j===44||j===12){
   const old=route.join(),n=places[j][3],k=route[0]
   const bad=[k-n,k+n,k-1,k+1].find(i=>i>=0&&i<n*n&&i!==route[1]&&(Math.abs(i-k)===n||Math.floor(i/n)===Math.floor(k/n)))
   for(let m=0;m<lives(j);m++){cell(bad).click();run()}
   check(phase==='retry');fits();click('retry');run();check(route.join()===old&&phase==='move')
  }
  for(const i of route.slice(1))cell(i).click()
  run();check(phase==='finish');check(scores[j]===(j===0?2:3));fits()
  click(j===45?'back':'map')
 }
 check(total()>=100);fits()
 home.click();click('jobs');fits()
 check(job(0).ready&&job(1).ready&&job(2).ready)
 const before=office.cash
 click('claim0');check(office.cash===before+45)
 click('hub');click('team');click('skill0');check(office.skills[0]===1)
 const saved=JSON.parse(localStorage.getItem(key));check(saved.office.skills[0]===1)
 click('hub');home.click();click('debug');home.click();click('campaign');check(total()>=100)
 click('exit')
 home.click();home.click();click('reset');click('cancel');check(phase==='menu'&&total()>=100)
 click('reset');click('erase');check(phase==='menu'&&total()===0)
 click('campaign');check(office.cash===35&&office.skills[0]===0);click('exit');check(app.querySelectorAll('.place:enabled').length===1)
 scores[0]=3;map()
 click('reset');click('erase');check(total()===0&&nextLevel()===0)
 home.click();home.click();click('campaign')
 if(which!==3){
  level=[0,45,10][which]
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
 scores.fill(3);check(owns(5)&&caseCount()===8)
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
 for(let ch=0;ch<8;ch++){
  dossier(ch)
  for(const id of pages[ch]){click('evidence'+id);fits()}
  click('epilogue');check(phase==='epilogue');fits();click('toFile')
 }
 level=5;earn(3,3);finish(3);const snapshot=JSON.stringify(office)
 click('clipping');check(phase==='epilogue');click('fileBack')
 check(phase==='finish'&&JSON.stringify(office)===snapshot);fits()
 if(which===0){scores.fill(0,4);dossier(0,2);check(caseTarget(0,2)===4&&app.querySelectorAll('.unknown').length===2)}
 if(which===1)dossier(5)
 if(which===2)epilogue(6)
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
 }catch(e){document.body.innerText=e.stack||String(e)}
}
let frames='<style>body{margin:0;display:flex;background:#444}iframe{border:0;flex:none}</style>'
for(let [i,[w,h]] of [[390,844],[320,568],[375,667],[720,800]].entries()){
 fs.writeFileSync('preview/trail'+i+'.html',html.replace('init().catch',()=> 'init().then(()=>('+test.toString()+')('+i+')).catch').replace("const key='bunny-trails-v2'","const key='preview-only-"+i+"'"))
 frames+='<iframe width="'+w+'" height="'+h+'" src="trail'+i+'.html"></iframe>'
}
fs.writeFileSync('preview/check.html',frames)
