const interfacePaths={
 pause:'M8 5v14M16 5v14',settings:'M3 7h4m6 0h8M3 17h10m6 0h2M13 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0M19 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 close:'M6 6l12 12M6 18L18 6',
 up:'M12 21V3M5 10l7-7 7 7',down:'M12 3v18m-7-7 7 7 7-7',
 back:'M21 12H3m7-7-7 7 7 7',expand:'M5 15l7-7 7 7',
 repeat:'M20 10a8.5 8.5 0 1 0-2 8M20 4v6h-6',
 undo:'M9 4 3 10l6 6M3 10h11a7 7 0 0 1 7 7v2',
 row:'M2 12h20M8 6l-6 6 6 6m8-12 6 6-6 6',
 column:'M12 2v20M6 8l6-6 6 6M6 16l6 6 6-6',
 key:'M14 12a5.5 5.5 0 1 0-2-2L3 19v3h4v-3h3v-3z M17 7h.1',
 music:'M9 17V5l11-2v12M9 17a3 3 0 1 1-3-3h3M20 15a3 3 0 1 1-3-3h3M9 9l11-2',
 reset:'M4 10a8.5 8.5 0 1 1 2 8M4 4v6h6',
 left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
 menu:'M4 6h16M4 12h16M4 18h16'
}
function starIcon(filled=true){
 const shape='M12 2 15.3 8.4 22.5 9.5 17.3 14.6 18.5 22 12 18.6 5.5 22 6.7 14.6 1.5 9.5 8.7 8.4Z'
 return '<svg class="scoreStar'+(filled?'':' empty')+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+shape+'"/>'+(filled?'<path d="M4 10.6 9.4 9.8 12 4.7 12 12Z" fill="#fff4a6" stroke="none"/><path d="M12 12 17 19.6 12 17 7 19.6Z" fill="#f3981f" stroke="none"/>':'')+'</svg>'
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
 if(!pageNode||!previous||previous===pageNode.className||pageNode.matches('.game,.hub,.officeRoom,.fileBook,.atlas'))return
 motion(pageNode,[{opacity:.25},{opacity:1}],185)
}

