// Repeatable baseline without upgrades. Bots are probes, not estimates of player retention.
const fs=require('node:fs')
const math=Object.create(Math)
let seed
math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
const game=new Function('Math','const power=()=>0,owns=()=>false;'+fs.readFileSync('mini.js','utf8')+
 ';return {rules,range,shuffled,fresh,possible,makeLanes,exchange,triples,collapse,clearLanes}')(math)
const {rules,range,shuffled,fresh,possible,makeLanes,exchange,triples,collapse,clearLanes}=game
function match(r){
 const {size:n,colors,goal,turns}=rules(r)
 let a=fresh(n,colors),taken=0
 const m={n,lanes:makeLanes(n,r,a)}
 for(let t=turns-1;t>=0;t--){
  if(!possible(a,n))a=fresh(n,colors)
  exchange(a,...possible(a,n))
  for(let hit=triples(a,n);hit.length;hit=triples(a,n)){
   clearLanes(m,hit)
   taken+=hit.length
   collapse(a,n,hit,colors)
  }
  if(taken>=goal)return t
 }
 return -1
}
// The player remembers previously seen cards, tracking visible swaps.
// Occasionally forget a card to test the cost of imperfect recall.
function pairs(r){
 const {pairs:n,extra}=rules(r)
 const deck=shuffled([...range(n),...range(n)])
 let left=n+extra,chain=0,miss=0
 const active=new Set(range(2*n)),known=new Set()
 while(left>0){
  const ids=[...active]
  const partner=i=>ids.find(j=>j!==i&&known.has(j)&&deck[i]===deck[j])
  const unknown=i=>ids.find(j=>j!==i&&!known.has(j))??ids.find(j=>j!==i)
  const i=ids.find(k=>known.has(k)&&partner(k)!=null)??unknown()
  const j=partner(i)??unknown(i)
  left--
  if(deck[i]===deck[j]){
   active.delete(i);active.delete(j)
   if(r&&++chain%2===0)left++
   if(!active.size)return left
   miss=0
  }else{
   known.add(i);known.add(j)
   chain=0
   if(r>=2&&++miss===2){miss=0;exchange(deck,i,j)}
   for(const k of active)if(math.random()<.08)known.delete(k)
  }
 }
 return -1
}
for(const [test,threshold] of [[match,2],[pairs,4]]){
 for(let r=0;r<4;r++){
  seed=1234+r
  const runs=range(1000).map(()=>test(r))
  console.log(test.name,r+1,'wins',runs.filter(t=>t>=0).length,'3 stars',runs.filter(t=>t>=threshold).length,'of',runs.length)
 }
}
