import open from './browser.mjs'
import fs from 'node:fs'
const b=await open()
try{
 const p=await b.newPage()
 await p.goto('about:blank')
 await p.addScriptTag({path:'public/cosmos.js'})
 await p.evaluate(()=>{
   window.c=document.createElement('canvas')
   window.draw=Cosmos.createSpace(c,c.getContext('webgl2',{alpha:false,antialias:false}))
 })
 for(const [stage,name] of [[0,'2'],[1,'0'],[4,'star'],[4.355,'3'],[7.32,'giant'],[9,'1']]){
   for(const portrait of [false,true]){
     const data=await p.evaluate(([stage,portrait])=>{
       const [w,h]=portrait?[900,1700]:[1920,1152]
       draw(stage,w,h,0,0,1.4,0,portrait?1.45:1.1)
       return c.toDataURL('image/webp',.83).split(',')[1]
     },[stage,portrait])
     fs.writeFileSync('public/'+name+(portrait?'-portrait':'')+'.webp',Buffer.from(data,'base64'))
   }
 }
}finally{await b.close()}
