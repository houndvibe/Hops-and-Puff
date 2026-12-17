const fs=require('fs')
fs.mkdirSync('puff-hops-web/dist',{recursive:true})
const files=new Map()
let html=fs.readFileSync('index.html','utf8').replace(/data:(audio\/mpeg|image\/(?:jpeg|png|svg\+xml));base64,([\w+/=]+)/g,(data,type,base)=>{
 if(files.has(data))return files.get(data)
 const ext={'audio/mpeg':'mp3','image/jpeg':'jpg','image/png':'png','image/svg+xml':'svg'}[type]
 const bytes=Buffer.from(base,'base64')
 const file=require('crypto').createHash('sha256').update(bytes).digest('hex').slice(0,16)+'.'+ext
 fs.writeFileSync('puff-hops-web/dist/'+file,bytes)
 files.set(data,file)
 return file
})
html=html.replace('</title>','</title><meta name="robots" content="noindex,nofollow"><meta name="description" content="Пуфф и Хопс. Раскрой восемь дел вместе с кроликами-детективами!">')
new Function(html.split('<script>')[1].split('</script>')[0])
fs.writeFileSync('puff-hops-web/dist/index.html',html)
console.log(files.size,html.length,html.includes('C:/'))
