const interfacePaths={
 key:'M14 12a5.5 5.5 0 1 0-2-2L3 19v3h4v-3h3v-3z M17 7h.1',
 music:'M9 17V5l11-2v12M9 17a3 3 0 1 1-3-3h3M20 15a3 3 0 1 1-3-3h3M9 9l11-2',
 reset:'M4 10a8.5 8.5 0 1 1 2 8M4 4v6h6',
 left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
 menu:'M4 6h16M4 12h16M4 18h16'
}
const badges={
 files:'<path fill="#bc7e3e" d="M2 6V3h8l2 3h10v15H2Z"/><path fill="#fff4cc" d="M5 7h14v9H5z"/><path fill="#fbb443" d="M1 10h22l-2 11H3Z"/><path fill="#fff" d="M9 13h6v3H9z"/>',
 decorate:'<path fill="#ec9b51" d="M5 13V7a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v6Z"/><path fill="#dc6545" d="M3 18v-4a3 3 0 1 1 4-2v2h10v-2a3 3 0 1 1 4 2v4q0 2-2 2H5q-2 0-2-2Z"/><path d="M6 20v2m12-2v2M12 6v2"/>',
 jobs:'<rect x="4" y="4" width="16" height="18" rx="2" fill="#ffdf8d"/><rect x="8" y="2" width="8" height="5" rx="1" fill="#b77a4a"/><path d="m8 13 3 3 5-6" stroke="#166445" stroke-width="2.6"/>',
 shop:'<path fill="#8ac6b1" d="M3 9h18l1 12H2Z"/><path d="M8 11V7a4 4 0 1 1 8 0v4"/><path d="M8 15q4 6 8 0" stroke="#206a55"/>',
 team:'<path fill="#e2b49e" d="M5 12Q0 3 4 2q3-1 5 8h2q0-9 4-9 4 1 0 10 6 1 7 6 0 6-10 5Q1 23 2 17q0-3 3-5Z"/><path d="M8 15v1m8-1v1m-5 2h2"/>',
 lab:'<circle cx="10" cy="10" r="8" fill="#80ced7"/><path d="M6 10q0-4 4-4" stroke="white"/><path d="M16 16l6 6" stroke-width="4"/>',
 exit:'<path fill="#fff2c6" d="M12 3H3v18h9"/><path d="M9 12h13m-6-6 6 6-6 6" stroke-width="2.8"/>'
}
function spotArt(id){
 return '<svg class="spotArt" aria-hidden="true" viewBox="0 0 24 24">'+badges[id]+'</svg>'
}
function skinScreen(previous){
 const pageNode=app.querySelector(':scope > :not(.wallet)')||app.firstElementChild
 for(const group of app.querySelectorAll('nav,.fileNav')){
  const arrows=group.querySelectorAll('button')
  arrows.forEach((b,i)=>{b.innerHTML=icon(i?'right':'left')})
 }
 if(!pageNode||!previous||previous===pageNode.className||pageNode.matches('.game,.hub,.officeRoom,.fileBook,.atlas'))return
 motion(pageNode,[{opacity:.25},{opacity:1}],185)
}

