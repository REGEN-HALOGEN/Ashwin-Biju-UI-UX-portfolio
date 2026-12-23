import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {studies} from './studies.mjs'

export async function checkSearch(browser,base=pathToFileURL('public/index.html').href){
 const publicSite='https://ashwin-biju-portfolio.vercel.app/'
 const local=base.startsWith('file:')
 const page=await browser.newPage({javaScriptEnabled:false,reducedMotion:'reduce'})
 const get=async file=>{
  const url=new URL(file,base)
  if(local)return readFileSync(url,'utf8')
  const response=await page.request.get(url.href)
  assert.equal(response.status(),200,url.href)
  return response.text()
 }
 try{
  const robots=await get('robots.txt')
  assert(robots.includes('Sitemap: '+publicSite+'sitemap.xml'))
  assert(!/Disallow:\s*\//i.test(robots))
  if(!local){
   const icon=await page.request.get(new URL('favicon.png',base).href,{maxRedirects:0})
   assert.equal(icon.status(),200)
   assert.match(icon.headers()['content-type'],/^image\/png\b/i)
   assert((await icon.body()).equals(readFileSync('public/favicon.png')),'Unexpected favicon contents')
  }
  const urls=await page.evaluate(xml=>{
   const doc=new DOMParser().parseFromString(xml,'application/xml')
   if(doc.querySelector('parsererror'))throw Error('Invalid sitemap XML')
   return [...doc.querySelectorAll('urlset > url > loc')].map(loc=>loc.textContent)
  },await get('sitemap.xml'))
  assert.deepEqual(urls.sort(),[publicSite,...studies.map(s=>publicSite+s.file)].sort())
  const titles=new Set(),summaries=new Set()
  for(const url of urls){
   const file=url.slice(publicSite.length)
   const response=await page.goto(file?new URL(file,base).href:base)
   assert.equal(response.status(),200,url)
   assert(!/noindex/i.test(response.headers()['x-robots-tag']??''))
   const info=await page.evaluate(async()=>{
    await document.fonts.ready
    const meta=key=>document.querySelector('meta[name="'+key+'"],meta[property="'+key+'"]')?.content
    const graph=JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)['@graph']
    const data=graph.find(item=>item.mainEntity)
    const favicon=document.querySelector('link[rel=icon]')
    const icon=new Image()
    icon.src=favicon.href
    await icon.decode()
    return {
     title:document.title,summary:meta('description'),robots:meta('robots'),data,
     canonical:[...document.querySelectorAll('link[rel=canonical]')].map(el=>el.href),
     share:{url:meta('og:url'),title:meta('og:title'),image:meta('og:image'),twitter:meta('twitter:image')},
     heading:[...document.querySelectorAll('h1')].map(el=>el.innerText),
     icon:[favicon.getAttribute('href'),favicon.type,favicon.sizes.value,icon.naturalWidth,icon.naturalHeight],
     links:[...document.querySelectorAll('a[data-study]')].map(a=>[a.dataset.study,a.getAttribute('href')])
    }
   })
   assert.deepEqual(info.canonical,[url])
   assert(!/noindex/i.test(info.robots))
   assert.equal(info.heading.length,1)
   assert.match(info.title,/Ashwin Biju/)
   assert(info.summary&&info.title)
   titles.add(info.title)
   summaries.add(info.summary)
   assert.equal(info.data.url,url)
   assert.equal(info.share.url,url)
   assert.equal(info.share.title,info.title)
   assert.equal(info.share.image,info.share.twitter)
   assert(info.share.image.startsWith(publicSite))
   assert.deepEqual(info.icon,['favicon.png','image/png','96x96',96,96])
   if(!file){
    assert.equal(info.data.mainEntity.name,'Ashwin Biju')
    assert.equal(info.data.mainEntity['@type'],'Person')
    assert.equal(await page.locator('.project-links a[data-study]:visible').count(),4)
    for(const [id,href] of info.links)assert.equal(href,studies[id].file)
   }else{
    const study=studies.find(s=>s.file===file)
    assert(info.heading[0].includes(study.name))
    assert.equal(info.data.mainEntity.author.name,'Ashwin Biju')
    assert.equal(info.share.image,publicSite+study.image)
    assert.equal(await page.locator('.narrative h2').count(),study.sections.length)
    const dimensions=await page.locator('.capture img').evaluate(async img=>{
     await img.decode()
     return [img.naturalWidth,img.naturalHeight]
    })
    assert.deepEqual(dimensions,[study.width,study.height])
   }
   for(const width of [320,390,820,1440]){
    await page.setViewportSize({width,height:860})
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),url+' at '+width)
   }
  }
  assert.equal(titles.size,urls.length)
  assert.equal(summaries.size,urls.length)
  console.log('Sitemap, robots.txt, PNG favicon, metadata, structured data and five pages without JavaScript OK')
 }finally{await page.close()}

 const interactive=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
 try{
  for(const [id,s] of studies.entries()){
   await interactive.goto(new URL(s.file,base).href)
   await interactive.click('[data-demo]',{timeout:5000})
   if(id>=2)await interactive.locator('#viewer[open] .shot-scroll img').evaluate(img=>img.decode())
   else await interactive.locator(id===0?'.orbit-app':'#player iframe').waitFor({state:'visible'})
   await interactive.click(id>=2?'#exit-viewer':'#exit-player')
   await interactive.locator('dialog[open]').waitFor({state:'hidden'})
  }
  await interactive.click('.bar nav a[href$="#work"]')
  await interactive.waitForSelector('#work')
  assert(interactive.url().endsWith('#work'))
  console.log('Direct case study visits, galleries, prototypes and return to portfolio OK')
 }finally{await interactive.close()}
}
