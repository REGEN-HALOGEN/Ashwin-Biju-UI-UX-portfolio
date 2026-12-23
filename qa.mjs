import open from './browser.mjs'
import {checkSearch} from './qa-search.mjs'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await open(),p=await b.newPage({viewport:{width:1440,height:840},reducedMotion:'reduce'});
let errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,120))})
p.setDefaultTimeout(8500)
try {
await p.goto(process.argv[2] || pathToFileURL('public/index.html').href,{waitUntil:'domcontentloaded'})
await p.evaluate(()=>document.fonts.ready)
assert.equal(await p.locator('.poster img[src]').count(),0)
assert.equal(await p.locator('script[src="orbit.js"],link[href="orbit.css"],iframe').count(),0)
const $=s=>p.locator(s),click=s=>$(s).first().click()
for(let [w,h] of [[320,568],[375,667],[390,844],[430,932],[667,375],[740,375],[801,480],[768,1024],[820,1024],[1024,768],[1280,720],[1366,768],[1440,900],[1920,1080]]){
 await p.setViewportSize({width:w,height:h})
 const a=await p.evaluate(()=>{
 const r=s=>document.querySelector(s).getBoundingClientRect()
 return [document.documentElement.scrollWidth,r('.scroll-note').top-r('.intro').bottom,r('.intro').top-r('header').bottom,r('h1 b').left,r('h1 b:last-child').right,r('.plate').left-r('#sound').right,r('.header-right').left-r('#nav').right]
 })
 assert(a[0]<=w&&a[1]>0&&a[2]>=0&&a[3]>0&&a[4]<w&&a[5]>0&&a[6]>=12, w+' x '+h+' '+a.join(','))
}
const nameFonts=await $('h1 b').evaluateAll(names=>names.map(n=>{
 const font=getComputedStyle(n)
 return [font.fontFamily,font.fontStyle,font.fontSize]
}))
assert.deepEqual(nameFonts[0],nameFonts[1])
assert.equal(nameFonts[1][1],'normal')
console.log('Responsive layout and consistent name typography OK')
await p.setViewportSize({width:667,height:375})
await click('.menu')
assert(await $('#nav .resume').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight))
await p.keyboard.press('Escape')
await p.setViewportSize({width:1440,height:900})
await click('.resume')
assert.equal(await $('#case-title').textContent(),'Ashwin Biju.')
const pdf='Ashwin_Biju_UI_UX_Resume.pdf'
assert.equal(await $('#case .cv-links [download]').getAttribute('href'),pdf)
assert.equal(await $('#case .cv-links [target="_blank"]').getAttribute('href'),pdf)
if(p.url().startsWith('http')){
 const [resume]=await Promise.all([p.waitForEvent('download'),click('#case .cv-links [download]')])
 assert.equal(resume.suggestedFilename(),pdf)
 assert.deepEqual(fs.readFileSync(await resume.path()),fs.readFileSync('public/'+pdf))
 console.log('Downloaded CV matches supplied PDF')
}
await click('#more');await p.waitForTimeout(120);assert(p.url().endsWith('#experience'));await p.evaluate(()=>window.scrollTo(0,0))
await p.setViewportSize({width:390,height:844})
assert.equal(await $('[data-pick],#cycle-theme,#next,#prev').count(),0)
await click('.scroll-note')
await p.waitForFunction(()=>document.documentElement.dataset.scene==='horizon')
await click('.mark')
await click('#sound');assert.equal(await $('#sound-label').textContent(),'Sound on')
await click('.menu');await click('nav a')
await p.waitForTimeout(140)
assert(p.url().endsWith('#work'))
await click('#mute')
assert.equal(await $('#sound-label').textContent(),'Sound off')
const escape=()=>p.keyboard.press('Escape')
const visible=async s=>assert(await $(s).first().isVisible(),s)
const has=async (s,re)=>assert.match(await $(s).first().innerText(),re)
const shot=async file=>{
 const img=$('.shot-scroll img')
 await img.evaluate(n=>n.decode())
 assert.equal(await img.getAttribute('src'),'zaxis/'+file+'.webp')
 assert((await img.evaluate(n=>n.naturalWidth))>=780)
}
for(const width of [390,1440]){
 await p.setViewportSize({width,height:width===390?844:900})
 await p.evaluate(()=>document.querySelector('#work').scrollIntoView())
 const select=async i=>{if(width>900)await click('[data-index="'+i+'"]')}
 await click('[data-filter="design"]')
 assert.equal(await $('.project-card:not([hidden])').count(),2)
 await click('[data-filter="client"]')
 assert.equal(await $('.project-card:not([hidden])').count(),2)
 await click('[data-filter="all"]')
 await select(0)
 await p.waitForFunction(()=>[...document.querySelectorAll('.poster img')].every(img=>img.hasAttribute('src')))
 await p.evaluate(()=>Promise.all([...document.querySelectorAll('.poster img')].map(img=>img.decode())))
 await click('[data-id="3"]')
 for(const name of (width===390?['mobile','home','insight','services']:['home','insight','services','mobile'])){
   const img=$('.shot-scroll img')
   await img.evaluate(n=>n.decode())
   assert.equal(await img.getAttribute('src'),'catalyst/'+name+'.webp')
   await p.keyboard.press('ArrowRight')
 }
 assert.match(await $('.live-link').getAttribute('href'),/catalystcreativ/)
 await escape()
 await click('[data-study="3"]')
 await has('#case .mention',/Vedant Bhat/)
 assert.match(await $('#case .mention a').getAttribute('href'),/7497608405784629248/)
 assert(p.url().endsWith(p.url().startsWith('file:')?'#project/catalyst':'/catalyst-creative.html'))
 assert((await $('link[rel=canonical]').getAttribute('href')).endsWith('/catalyst-creative.html'))
 await $('#case video').evaluate(v=>v.play())
 await click('[data-next="2"]')
 await has('#case-title',/Z AXIS/)
 await has('#case .mention',/Vikram P Yeolekar/)
 assert.match(await $('#case .mention a').getAttribute('href'),/7425396261798821888/)
 await p.goBack()
 await $('#case').waitFor({state:'hidden'})
 await select(2)
 await click('[data-id="0"]')
 await $('.orbit-app').waitFor({state:'visible'})
 await click('#hints')
 await visible('#screen.highlight-controls')
 await click('[data-page="Accounts"]')
 await click('.or-account [data-account="0"]')
 await $('[data-field="query"]').fill('Swiggy')
 assert.equal(await $('.or-results .or-row').count(),1)
 await click('.or-row')
 await has('.or-sheet',/Swiggy/)
 await escape()
 await visible('#player[open]')
 await click('.or-tabs [data-page="Budgets"]')
 await click('[data-action="budget"]')
 await $('input[name="amount"]').fill('50000')
 await click('form button[type="submit"]')
 await has('.or-budget',/7,500 left/)
 await click('[data-action="add"]')
 await $('input[name="merchant"]').fill('Demo coffee')
 await $('input[name="amount"]').fill('100')
 await click('form button[type="submit"]')
 await has('.or-results',/Demo coffee/)
 if(width>680){
   await click('[data-mode="phone"]')
   assert.equal(await $('#screen').evaluate(n=>n.clientWidth),390)
   await has('.or-results',/Demo coffee/)
   await click('[data-mode="desktop"]')
 }
 await click('#reset')
 await has('.or-page-title',/Overview/)
 await has('.or-budget',/17,500 left/)
 await escape()
 await select(3)
 await click('[data-id="1"]')
 const store=p.frameLocator('#screen iframe')
 const go=dest=>store.locator('[data-go="'+dest+'"]').first().click()
 await go('finder')
 await go('bloom')
 await go('rec0')
 await go('p0')
 await go('bag0a')
 await go('bag0b')
 if(width>680){
   await click('[data-mode="phone"]')
   await p.waitForFunction(()=>document.getElementById('screen').clientWidth===390)
   assert.match(await store.locator('body').innerText(),/6,900/)
   await click('[data-mode="desktop"]')
   await p.waitForFunction(()=>document.getElementById('screen').clientWidth>980)
 }
 await go('address0b')
 await go('pay0b')
 await go('done0b')
 assert.match(await store.locator('body').innerText(),/Thank you, Asha/)
 await click('#reset')
 await store.locator('[data-go="finder"]').first().waitFor()
 await click('#exit-player')
 assert.match(await $('#figma-link').getAttribute('href'),/EpvL8kJK8U1DqxeKla365o/)
 await select(1)
 await click('[data-id="2"]')
 const files=width===390?['mobile','home','systems','about']:['home','systems','about','mobile']
 for(const file of files){
   await shot(file)
   await p.keyboard.press('ArrowRight')
 }
 await click('#zoom-shot')
 await visible('.shot-scroll.zoomed')
 await click('#zoom-shot')
 await escape()
 assert(await $('[data-id="2"]').evaluate(n=>document.activeElement===n))
 await click('[data-study="2"]')
 assert.match(await $('#demo a').getAttribute('href'),/zaxispharmachine/)
 await click('.switches button:nth-child(3)')
 await click('.shot-preview')
 await shot('about')
 await escape()
 await visible('#case[open]')
 await click('.close')
 for(const id of [0,1]){
  await select(id+2)
  await click('[data-study="'+id+'"]')
  await click('#demo button')
  await visible('#player[open]')
  await escape()
  await visible('#case[open]')
  await escape()
 }
 console.log('Both prototypes, case studies and all Catalyst and Z AXIS captures passed at',width)
}
await click('#nav [href="#services"]')
const services=[
 ['product','Product design','0'],['web','Responsive web design','3'],
 ['prototype','Interactive prototypes','0'],['shop','E-commerce design','1'],
 ['code','Front-end development','2'],['qa','Design QA','1']
]
const activePanel='.service-text:not([aria-hidden=true])'
for(const width of [390,1440]){
 await p.setViewportSize({width,height:width===390?844:900})
 await p.evaluate(()=>document.getElementById('services').scrollIntoView({behavior:'instant'}))
 const height=await $('.services-grid').evaluate(el=>el.offsetHeight)
 for(const [key,title,study] of services){
   await click('#tab-'+key)
   assert.equal(await $('.offers [aria-selected=true]').getAttribute('aria-controls'),'service-'+key)
   assert.equal(await $(activePanel+' h3').innerText(),title)
   assert.equal(await $(activePanel+' a').getAttribute('data-study'),study)
   const art=$(activePanel+' img')
   await art.evaluate(img=>img.decode())
   assert.equal(await art.getAttribute('src'),'services.svg#'+key)
   assert.equal(await $('.service-text:visible').count(),1)
   assert.equal(await $('.services-grid').evaluate(el=>el.offsetHeight),height)
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 await p.keyboard.press('Home')
 await p.keyboard.press('ArrowDown')
 assert.equal(await $('.offers [aria-selected=true]').getAttribute('id'),width===390?'tab-prototype':'tab-web')
 await p.keyboard.press('End')
 assert(await $('#tab-qa').evaluate(el=>el===document.activeElement))
}
console.log('All six service illustrations, project links, layout stability and arrow keys OK')
await click('.offers button:nth-child(4)')
await has(activePanel+' h3',/E-commerce/)
await click(activePanel+' a')
await has('#case-title',/Kesarā/)
assert(p.url().endsWith(p.url().startsWith('file:')?'#project/kesara':'/kesara-perfumery.html'))
await escape()
await $('#case').waitFor({state:'hidden'})
for(const el of await $('summary').all())await el.click()
await p.evaluate(()=>document.querySelector('#about').scrollIntoView())
const portrait=$('#about .portrait img')
await portrait.evaluate(img=>img.decode())
assert(await portrait.evaluate(img=>img.naturalWidth>=800&&img.clientWidth>0))
const travel=async (page,id,scene,phase=scene,fraction=0)=>{
 await page.evaluate(([id,fraction])=>{
   const stop=document.getElementById(id)
   scrollTo({top:stop.offsetTop+fraction*stop.offsetHeight,behavior:'instant'})
 },[id,fraction])
 await page.waitForFunction(([scene,phase])=>{
   const data=document.documentElement.dataset
   return data.scene===scene&&data.phase===phase
 },[scene,phase])
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
}
const journey=[
 ['home','galaxy'],['horizon','horizon'],['work','horizon'],
 ['nova','nova','star'],['nova','nova','nova',.35],
 ['about','nova'],['services','nova'],['recognition','nova'],['experience','nova'],['faq','nova'],
 ['transit','eclipse','giant'],['transit','eclipse','eclipse',.58],['contact','eclipse']
]
assert.equal(await $('#space.ready').count(),0)
for(const stop of journey)await travel(p,...stop)
assert.equal(await $('.totality').evaluate(el=>getComputedStyle(el).opacity),'1')
await travel(p,'home','galaxy')
const startMotion=Date.now()
await p.emulateMedia({reducedMotion:'no-preference'})
await p.waitForFunction(()=>!document.documentElement.classList.contains('still'))
await $('#space.ready canvas').waitFor({state:'visible',timeout:15000})
console.log('3D scene ready after enabling motion in',Date.now()-startMotion,'ms')
for(const stop of [...journey,...journey.slice(0,-1).reverse()]){
 await travel(p,...stop)
 await visible('#space.ready canvas')
 if(stop[0]==='contact')await p.waitForFunction(()=>getComputedStyle(document.querySelector('.totality')).opacity==='1')
}
await click('#nav a[href="#work"]')
await p.waitForFunction(()=>Math.abs(document.getElementById('work').getBoundingClientRect().top)<2)
assert.equal(await $('.current .project').getAttribute('data-id'),'3')
for(let i=1;i<=3;i++){
 await p.evaluate(i=>{
   const work=document.getElementById('work')
   scrollTo({top:work.offsetTop+(work.offsetHeight-innerHeight)*(i+.25)/4,behavior:'instant'})
 },i)
 await p.waitForFunction(i=>document.querySelector('[data-index="'+i+'"]').getAttribute('aria-pressed')==='true',i)
}
// Capture the position when the visitor actually opens the case after any browser scrolling.
await p.evaluate(()=>{
 document.querySelector('[data-study="1"]').addEventListener('click',()=>{
   window.caseOffset=scrollY
 },{capture:true,once:true})
})
await click('[data-study="1"]')
await escape()
await $('#case').waitFor({state:'hidden'})
await p.waitForFunction(()=>scrollY===window.caseOffset)
assert.equal(await $('.current .project').getAttribute('data-id'),'1')
await click('.talk')
await p.waitForFunction(()=>getComputedStyle(document.querySelector('.totality')).opacity==='1'&&document.documentElement.dataset.scene==='eclipse')
assert(await $('.mail a').evaluate(a=>a.href.startsWith('mailto:')&&a.getBoundingClientRect().bottom<=innerHeight))
await click('#privacy')
await has('#case-title',/Privacy/)
await escape()
await click('#pause')
assert.equal(await $('#pause').getAttribute('aria-pressed'),'true')
await p.reload()
await visible('html.still')
assert.equal(await $('#space.ready').count(),0)

// Feed consistent frame times to the desktop scene without slowing the test
// machine down. Observe the procedural pass separately from the star overlay.
await p.setViewportSize({width:1024,height:700})
await p.evaluate(()=>{
 const raf=requestAnimationFrame
 let timestamp=0,previous=-1
 window.frameStep=16
 window.requestAnimationFrame=callback=>raf(now=>{
   if(now!==previous){timestamp+=frameStep;previous=now}
   callback(timestamp)
 })
 const gl=WebGL2RenderingContext.prototype,viewport=gl.viewport,draw=gl.drawArrays
 let width
 window.surfaces=[]
 gl.viewport=function(x,y,w,h){width=w;return viewport.call(this,x,y,w,h)}
 gl.drawArrays=function(mode,...args){
   if(mode===this.TRIANGLES)surfaces.push(width)
   return draw.call(this,mode,...args)
 }
})
await click('#pause')
await p.waitForSelector('#space.ready')
const perf=await p.evaluate(async()=>{
 const canvas=document.getElementById('sky'),gl=canvas.getContext('webgl2')
 const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
 const full=canvas.width
 const steps=async(ms,count)=>{
   frameStep=ms
   for(let i=0;i<count;i++){
     scrollBy({top:10,behavior:'instant'})
     await frame()
   }
 }
 scrollTo({top:0,behavior:'instant'})
 await steps(16,6)
 await steps(100,1)
 await steps(16,6)
 const isolated=surfaces.every(w=>w===full)
 await steps(34,20)
 const reduced=surfaces.at(-1)<full&&canvas.width===full
 const stars=gl.getParameter(gl.VIEWPORT)[2]
 frameStep=16
 for(let i=0;i<36;i++)await frame()
 const sharp=surfaces.at(-1)===full
 await steps(120,15)
 const fallback=document.querySelector('#space').classList.contains('fallback')
 frameStep=16
 return {isolated,reduced,stars:stars===full,sharp,fallback,error:gl.getError()}
})
assert.deepEqual(perf,{isolated:true,reduced:true,stars:true,sharp:true,fallback:true,error:0})
await click('#pause')
await click('#pause')
await p.waitForSelector('#space.ready')
await travel(p,'contact','eclipse')
await p.close()
console.log('Desktop adaptive resolution, full-size stars, idle recovery and motion retry OK')
const fallback=await b.newPage({viewport:{width:390,height:844}})
await fallback.addInitScript(()=>{
 const get=HTMLCanvasElement.prototype.getContext
 HTMLCanvasElement.prototype.getContext=function(kind,...args){
   return kind==='webgl2'?null:get.call(this,kind,...args)
 }
})
await fallback.goto((process.argv[2] || pathToFileURL('public/index.html').href)+'#project/catalyst')
await fallback.waitForSelector('#case[open]')
assert.equal(await fallback.locator('#case-title').textContent(),'Catalyst Creative.')
await fallback.click('.close')
for(const stop of journey){
 await travel(fallback,...stop)
 assert.equal(await fallback.locator('#space.ready').count(),0)
 await fallback.evaluate(async()=>{
   const img=new Image()
   img.src=getComputedStyle(document.getElementById('space')).backgroundImage.slice(5,-2)
   await img.decode()
 })
}
await fallback.close()

// A late portrait must not move the scroll targets. Check a touch viewport
// with a cold image cache, then follow camera motion through an orientation change.
const phone=await b.newPage({viewport:{width:402,height:874},deviceScaleFactor:3,isMobile:true,hasTouch:true})
phone.on('pageerror',e=>errors.push(e.message))
let releasePortrait
const pendingPortrait=new Promise(resolve=>{releasePortrait=resolve})
await phone.route('**/ashwin-biju.webp',async route=>{await pendingPortrait;await route.continue()})
await phone.goto(process.argv[2]||pathToFileURL('public/index.html').href,{waitUntil:'domcontentloaded'})
await phone.waitForSelector('#space.ready',{timeout:15000})
await phone.evaluate(()=>document.fonts.ready)
const dimensions=()=>phone.evaluate(()=>{
 const canvas=document.getElementById('sky')
 return [document.getElementById('contact').offsetTop,canvas.width,canvas.height]
})
const initial=await dimensions()
releasePortrait()
await travel(phone,'about','nova')
await phone.evaluate(()=>document.querySelector('.portrait img').decode())
assert.deepEqual(await dimensions(),initial,'Loading the portrait moved the camera stops')
await travel(phone,'home','galaxy')
const writes=await phone.evaluate(async()=>{
 const sky=document.getElementById('sky')
 const end=document.getElementById('contact').offsetTop
 let count=0
 const observer=new MutationObserver(records=>count+=records.length)
 observer.observe(sky,{attributes:true,attributeFilter:['width','height']})
 for(let step=1;step<=48;step++){
   scrollTo({top:end*step/48,behavior:'instant'})
   await new Promise(resolve=>requestAnimationFrame(resolve))
 }
 observer.disconnect()
 return count
})
assert.equal(writes,0,'The canvas changed resolution during a swipe')
await phone.waitForFunction(()=>getComputedStyle(document.querySelector('.totality')).opacity==='1')
assert.deepEqual(await dimensions(),initial)
await phone.setViewportSize({width:874,height:402})
await phone.waitForFunction(()=>document.getElementById('sky').width>document.getElementById('sky').height)
assert.deepEqual((await dimensions()).slice(1),[initial[2],initial[1]])
await phone.close()
console.log('Mobile camera stops, stable rendering resolution and rotation OK')
assert.deepEqual(errors,[])
console.log('Forward and reverse scroll, still scenes, WebGL fallback, sound, keyboard, navigation, persistence and console OK')
await checkSearch(b,process.argv[2])
}finally{if(errors.length)console.log(errors);await b.close()}
