// Transient effects never own game state or advance a turn.
function tapFeedback(pattern){
 if(enabled&&!reduced()&&navigator.vibrate&&navigator.userActivation?.hasBeenActive){
  try{navigator.vibrate(pattern)}catch{}
 }
}
function missFeedback(board){
 tapFeedback([18,35,22])
 motion(board,[0,-4,3,-2,1,0].map(x=>({translate:x+'px 0'})),205)
}
function flourish(node,strong=false){
 if(reduced()||!node.animate)return
 const board=node.closest('.game')
 const r=node.getBoundingClientRect(),origin=board.getBoundingClientRect()
 const fx=document.createElement('span')
 fx.className='clueFlash'
 fx.setAttribute('aria-hidden','true')
 fx.style.left=(r.left-origin.left+r.width/2-board.clientLeft)+'px'
 fx.style.top=(r.top-origin.top+r.height/2-board.clientTop)+'px'
 fx.style.width=node.offsetWidth+'px'
 let layer=board.querySelector('.boardEffects')
 if(!layer){
  layer=document.createElement('div')
  layer.className='boardEffects'
  board.append(layer)
 }
 layer.append(fx)
 const count=strong?8:5
 for(let i=0;i<count;i++){
  const dot=document.createElement('i')
  dot.style.rotate=(i*360/count+17)+'deg'
  dot.style.background=['#fff6cc','#ffbd39','#7dffdb'][i%3]
  fx.append(dot)
 }
 const anim=motion(fx,[{opacity:0,scale:'.3'},{opacity:1,scale:'.85',offset:.29},{opacity:.94,scale:'1.16',offset:.64},{opacity:0,scale:strong?'1.75':'1.4'}],strong?415:265)
 anim.onfinish=anim.oncancel=()=>fx.remove()
}
function successNote(chain){
 tapFeedback(chain>1?12:7)
 rewardSound('series',Math.min(chain-1,6))
}
function hop(from,to){
 if(reduced())return
 const dx=from.offsetLeft-to.offsetLeft,dy=from.offsetTop-to.offsetTop
 art.puff.getAnimations?.().forEach(anim=>anim.cancel())
 motion(art.puff,[
  {transform:'translate('+dx+'px,'+dy+'px) scale(.88)',easing:'ease-out'},
  {transform:'translate('+dx*.5+'px,'+(dy*.5-to.offsetHeight*.22)+'px) scale(1.08) rotate('+(dx>0?-7:7)+'deg)',offset:.46,easing:'ease-in'},
  {transform:'scale(1.08,.9)',offset:.82},{transform:'none'}
 ],165)
 flourish(from)
 tapFeedback(6)
}

