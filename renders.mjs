import open from './browser.mjs'
import fs from 'node:fs'
const b=await open()
try{
const p=await b.newPage({viewport:{width:1440,height:900}})
p.on('console',e=>console.log(e.text().slice(0,400)))
await p.goto('about:blank')
await p.addScriptTag({path:'public/cosmos.js'})
for(const i of [0,1,2]){
const data=await p.evaluate(i=>{
if(!window.draw){window.c=document.createElement('canvas');window.draw=Cosmos.createSpace(c,c.getContext('webgl2',{alpha:false,antialias:false}))}
draw(i,2400,1000,1200,507,214,0,0,1.4)
return c.toDataURL('image/webp',.79).split(',')[1]},i)
fs.writeFileSync('public/'+i+'.webp',Buffer.from(data,'base64'))
}
}finally{await b.close()}
