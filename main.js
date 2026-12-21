import {initScenes} from './scenes.js'
import {play, openViewer, caseDemo} from './projects.js'
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const reduced=matchMedia('(prefers-reduced-motion:reduce)'),ease='cubic-bezier(.22,1,.36,1)'
const root=document.documentElement,header=$('#header'),menu=$('.menu')
let still=reduced.matches
try{if(localStorage.getItem('ashwin-static')==='true')still=true}catch{}
function reveal(el,y,duration,delay=0){
 if(!still)el.animate([{opacity:0,transform:'translateY('+y+'px)'},{opacity:1,transform:'translateY(0)'}],
   {duration,delay,easing:ease,fill:'backwards'})
}
function setMenu(show){
 header.classList.toggle('open',show);menu.setAttribute('aria-expanded',show)
 if(show)all('#nav a').forEach((el,i)=>reveal(el,12,400,i*55))
}
menu.onclick=()=>setMenu(!header.classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))setMenu(false)})
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){setMenu(false);menu.focus()}})
const tabs=all('#nav a:not(.resume)'),sections=tabs.map(t=>$(t.hash))
const progress=$('.progress')
let selected=-1
function updateNavigation(y,height,end,ranges){
 header.classList.toggle('solid',y>50)
 progress.style.transform='scaleX('+Math.min(1,Math.max(0,y)/Math.max(1,end))+')'
 const cursor=y+height*.43
 const next=ranges.findIndex(([top,bottom])=>top<=cursor&&bottom>cursor)
 if(selected!==next){
   selected=next
   tabs.forEach((a,i)=>a.classList.toggle('active',i===selected))
 }
}
all('h1 b').forEach((el,i)=>reveal(el,38,740,i*75))
all('.entry').forEach((el,i)=>reveal(el,18,700,80+i*90))
const cards=all('.project-card')
if(!still){
 const observer=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries)if(isIntersecting){
     observer.unobserve(target)
     reveal(target,24,820)
   }
 },{rootMargin:'0px 0px -3% 0px'})
 all('.reveal').forEach(el=>observer.observe(el))
}
// Native lazy loading can fetch the whole sticky stack on the first frame.
// Start previews together during the approach so hover changes stay instant.
const previews=new IntersectionObserver(entries=>{
 if(!entries.some(e=>e.isIntersecting))return
 previews.disconnect()
 for(const img of all('.poster img[data-src]'))img.src=img.dataset.src
},{rootMargin:'85% 0px'})
previews.observe($('#work'))
for (const card of cards){
 const poster=card.querySelector('.poster')
 const caption=card.querySelector('.caption')
 caption.title=caption.getAttribute('aria-label')
 poster.onpointermove=e=>{
  if(still||e.pointerType!=='mouse')return
  const box=card.querySelector('.project').getBoundingClientRect()
  const x=(e.clientX-box.left)/box.width-.5
  const y=(e.clientY-box.top)/box.height-.5
  poster.style.setProperty('--yaw',x*7+'deg')
  poster.style.setProperty('--pitch',-y*7+'deg')
 }
 poster.onpointerleave=()=>{
  poster.style.removeProperty('--yaw')
  poster.style.removeProperty('--pitch')
 }
}
all('details').forEach(item=>item.ontoggle=()=>{if(item.open)reveal(item.querySelector('.history'),-7,460)})
let audio,gain,sounding=false,waveMotion=[],suspendTimer
async function toggleSound(){
 try{
 if(!audio){
 audio=new AudioContext()
 gain=audio.createGain();gain.gain.value=0;gain.connect(audio.destination)
 for(const [j,hz] of [73.42,110,146.83,220.2,277.18,329.63,440.4].entries()){
  const o=audio.createOscillator(),amp=audio.createGain(),lfo=audio.createOscillator(),amount=audio.createGain()
  o.frequency.value=hz;amp.gain.value=.18/(j+1);o.connect(amp);amp.connect(gain);lfo.frequency.value=.039+j*.014;amount.gain.value=.11/(j+1);lfo.connect(amount);amount.connect(amp.gain);lfo.start();o.start()
 }
 }
 clearTimeout(suspendTimer)
 await audio.resume();sounding=!sounding
 if(!sounding)suspendTimer=setTimeout(()=>{if(!sounding)audio.suspend()},900)
 gain.gain.setTargetAtTime(sounding?.32:0,audio.currentTime,sounding?.6:.12)
 $('#mute').hidden=!sounding
 $('#sound-label').textContent=sounding?'Sound on':'Sound off'
 $('#sound').setAttribute('aria-pressed',sounding);updateWave()
 }catch{$('#sound-label').textContent='Audio unavailable'}
}
function updateWave(){
 waveMotion.forEach(a=>a.cancel())
 waveMotion=sounding&&!still?all('.wave i').map((el,i)=>el.animate(
   [.4,1,.46,1.2,.4].map(v=>({transform:'scaleY('+v+')'})),
   {duration:1500,delay:i*120,iterations:Infinity})):[]
}
$('#sound').onclick=toggleSound
$('#mute').onclick=toggleSound
function setStill(value){
 still=value;root.classList.toggle('still',value)
 const pause=$('#pause')
 pause.title=value?'Enable motion':'Pause motion'
 pause.setAttribute('aria-label',pause.title)
 pause.setAttribute('aria-pressed',value)
 updateWave();space.setStill(value)
}
$('#pause').onclick=()=>{setStill(!still);try{localStorage.setItem('ashwin-static',String(still))}catch{}}
reduced.onchange=()=>{
 let paused=false
 try{paused=localStorage.getItem('ashwin-static')==='true'}catch{}
 setStill(reduced.matches||paused)
}
const dialog=$('#case'),area=$('#case-body')
const caseNames=['Orbit','Kesarā','Z AXIS','Catalyst Creative']
const copy=[
['UI/UX concept · Personal finance','A balance on its own can hide a month of heavy spending. I wanted someone to be able to move from “How much do I have?” to “Where did it go?” without leaving the dashboard.',
'<h3>One overview, two levels of detail</h3><p>I paired income and spending in the same chart. The budget shows what’s left in rupees as well as a percentage. Category labels make the chart readable without relying on colour alone.</p><h3>From a category to a purchase</h3><p>The transactions view puts merchant search next to account and category filters. You can open an individual purchase or adjust the monthly budget and see how much is left.</p>'],
['Figma · Responsive e-commerce','How do you choose a fragrance without smelling it? I designed Kesarā, an Indian perfumery concept, around two ways to shop. You can go straight to a perfume or follow a scent finder built around familiar memories.',
'<h3>From a memory to a scent</h3><p>Start with a garden in bloom or the earth after rain. A second choice narrows the suggestion. A soft, dewy garden leads to Gulab, while a richer floral choice leads to Mogra. You can go back and change your first answer.</p><h3>From discovery to checkout</h3><p>Compare the four fragrances, save a favourite or try the discovery set. The prototype carries your selection through the bag, delivery details and order review. Use the sample details to try checkout. No order is placed.</p><h3>Desktop and mobile</h3><p>The wide layout pairs the fragrance story with a landscape photograph. On a phone, the portrait crop keeps the bottle and the shopping actions together.</p>'],
['Front-end development · Nov 2025 – Jan 2026','I built a responsive website for Z AXIS Pharmachine, connecting its product catalogue, company information and sales enquiries across more than ten pages.',
'<h3>One system across 10+ pages</h3><p>I built over 20 reusable components using Next.js, React, TypeScript and Tailwind CSS. I used GSAP and Framer Motion for page interactions and connected three enquiry forms to SMTP.</p><h3>Making product pages discoverable</h3><p>I implemented server-side rendering, page metadata, JSON-LD, Open Graph, a sitemap and robots.txt. Automated builds on Vercel handled deployment.</p>'] ,
['Front-end development · Agency website','I built the website for Catalyst Creative Agency. Founders can explore the agency’s approach to social media, compare services and book a strategy call.',
'<h3>Two ways into the site</h3><p>Someone ready to talk can book a call from the opening screen. For a founder still weighing their options, the navigation follows the page from the agency’s approach to its services, work and case studies.</p><h3>Drag to sharpen</h3><p>The interaction shows what a clear message does for a brand. Moving the divider trades a wall of competing words for one focused beam of light.</p><video controls muted loop playsinline preload="none" poster="catalyst/insight.webp" aria-label="Silent demonstration of the Drag to Sharpen interaction" src="catalyst/sharpen.webm"></video><h3>Making room on a phone</h3><p>On smaller screens the headline wraps and the introduction moves above the calls to action. The compact navigation stays within thumb reach at the bottom.</p>']
]
const order=[3,2,0,1]
const slugs=['orbit','kesara','z-axis','catalyst']
const originalTitle=document.title
const showcase=matchMedia('(min-width:901px) and (min-height:641px)')
const directory=all('[data-index]')
let active=0,visibleProjects=[0,1,2,3]
const filters=all('[data-filter]')
function filterWork(group){
 visibleProjects=group==='all'?[0,1,2,3]:group==='client'?[0,1]:[2,3]
 filters.forEach(el=>el.setAttribute('aria-pressed',el.dataset.filter===group))
 directory.forEach((el,k)=>{
   el.hidden=cards[k].hidden=!visibleProjects.includes(k)
 })
 preview(visibleProjects[0])
 lastIndex=-1
}
filters.forEach(button=>button.onclick=()=>filterWork(button.dataset.filter))
function preview(index){
 active=index
 directory.forEach((button,k)=>{
   button.setAttribute('aria-pressed',k===index)
   button.tabIndex=k===index?0:-1
   cards[k].classList.toggle('current',k===index)
   cards[k].inert=showcase.matches&&k!==index
 })
}
showcase.onchange=()=>preview(active)
preview(active)
directory.forEach((button,k)=>{
 button.onclick=button.onfocus=()=>preview(k)
 button.onpointermove=e=>{
   if(e.pointerType==='mouse'&&(e.movementX||e.movementY)&&active!==k)preview(k)
 }
 button.onkeydown=e=>{
   if(!['ArrowDown','ArrowUp'].includes(e.key))return
   e.preventDefault()
   const length=visibleProjects.length
   directory[visibleProjects[(visibleProjects.indexOf(k)+(e.key==='ArrowDown'?1:-1)+length)%length]].focus()
 }
})
let lastIndex=-1
function syncWork(fraction){
 if(!showcase.matches||document.querySelector('dialog[open]'))return
 const count=visibleProjects.length
 const k=visibleProjects[Math.min(count-1,Math.floor(fraction*count))]
 if(lastIndex===k)return
 lastIndex=k
 if(!cards[active].contains(document.activeElement)||!document.activeElement.matches(':focus-visible'))preview(k)
}
const space=initScenes(still,sections,updateNavigation,syncWork)
setStill(still)
function openCase(id){
 const [type,lead,description]=copy[id]
 const position=order.indexOf(id)
 const prev=order[(position+3)%4], next=order[(position+1)%4]
 dialog.classList.add('study')
 document.title=caseNames[id]+' — Ashwin Biju'
 area.innerHTML=`<div class="demoLabel">0${position+1} / ${type}</div>
 <h2 id="case-title">${caseNames[id]}<span>.</span></h2>
 <p class="lead">${lead}</p><div id="demo"></div><div class="copy">${description}</div>
 <nav class="next-project" aria-label="More projects">
 <button data-next="${prev}" aria-label="Previous project, ${caseNames[prev]}"><svg class="left"><use href="#arr"/></svg>${caseNames[prev]}</button>
 <button data-next="${next}" aria-label="Next project, ${caseNames[next]}">${caseNames[next]}<svg><use href="#arr"/></svg></button>
 </nav>`
 const mention=$('#recognition [data-mention="'+id+'"]')
 if(mention)area.querySelector('.copy').prepend(mention.cloneNode(true))
 caseDemo($('#demo'),id)
 all('[data-next]').forEach(b=>b.onclick=()=>navigateCase(+b.dataset.next,true))
 if(!dialog.open)dialog.showModal()
 $('.close').focus({preventScroll:true})
 dialog.scrollTop=0
 reveal(area,26,500)
}
function navigateCase(id,replace=false){
 const hash='#project/'+slugs[id]
 if(replace)history.replaceState(history.state,'',hash)
 else{
   history.replaceState({...history.state,workOffset:scrollY,preview:active},'')
   history.pushState({fromPortfolio:true},'',hash)
 }
 openCase(id)
}
function route(){
 if(location.hash==='#project/forma')history.replaceState(history.state,'','#project/kesara')
 const id=slugs.findIndex(s=>location.hash==='#project/'+s)
 for(const overlay of all('#player[open],#viewer[open]'))overlay.close()
 if(id!==-1){
   if(!history.state?.fromPortfolio){
     if(!visibleProjects.includes(order.indexOf(id)))filterWork('all')
     preview(order.indexOf(id))
     const target=showcase.matches?$('#work'):cards[active]
     target.scrollIntoView({behavior:'instant',block:showcase.matches?'start':'center'})
   }
   openCase(id)
 }else if(dialog.open){
   dialog.close()
   const state=history.state
   if(state?.workOffset!=null){
     preview(state.preview)
     requestAnimationFrame(()=>scrollTo({top:state.workOffset,behavior:'instant'}))
   }
 }
}
function dismiss(){
 if(!dialog.classList.contains('study'))return dialog.close()
 if(history.state?.fromPortfolio)history.back()
 else{
   history.replaceState(null,'','#work')
   dialog.close()
 }
}
dialog.oncancel=e=>{e.preventDefault();dismiss()}
dialog.onclose=()=>{
 document.title=originalTitle
 area.querySelector('video')?.pause()
 dialog.classList.remove('study')
}
window.addEventListener('popstate',route)
for(const link of all('a[href="#work"]')){
 link.addEventListener('click',()=>{if(showcase.matches)preview(visibleProjects[0])})
}
all('.project').forEach(button=>{
 const id=Number(button.dataset.id)
 button.dataset.pointer=id>=2?'View':'Play'
 button.onclick=()=>id>=2?openViewer(id):play(id)
})
all('[data-study]').forEach(button=>button.onclick=()=>navigateCase(+button.dataset.study))
$('.close').onclick=dismiss
dialog.onclick=e=>{if(e.target===dialog)dismiss()}
route()
const pointer=$('#pointer')
for(const el of all('[data-pointer]')){
 el.onpointerenter=e=>{
   if(still||e.pointerType!=='mouse')return
   pointer.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)'
   pointer.textContent=el.dataset.pointer
   pointer.classList.add('visible')
 }
 el.addEventListener('pointermove',e=>{
   pointer.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)'
 })
 el.addEventListener('pointerleave',()=>pointer.classList.remove('visible'))
}
for(const el of all('.scroll-note .circle,.talk')){
 el.onpointermove=e=>{
   if(still||e.pointerType!=='mouse')return
   const rect=el.getBoundingClientRect()
   el.style.transform='translate('+((e.clientX-rect.left-rect.width/2)*.13)+'px,'+((e.clientY-rect.top-rect.height/2)*.23)+'px)'
 }
 el.onpointerleave=()=>el.style.removeProperty('transform')
}
$('#copy').onclick=async()=>{
 const label=$('#copy span')
 const link=$('.mail a')
 try{
   await navigator.clipboard.writeText(link.href.slice(7))
   label.textContent='Email copied'
 }catch{
   const range=document.createRange()
   range.selectNodeContents(link)
   getSelection().removeAllRanges()
   getSelection().addRange(range)
   label.textContent='Email selected'
 }
 setTimeout(()=>label.textContent='',2100)
}

all('.resume').forEach(a=>a.onclick=e=>{
 e.preventDefault()
 area.innerHTML='<div class="demoLabel">Résumé / Highlights</div><h2 id="case-title">Ashwin Biju<span>.</span></h2><div class="copy"><h3>UI/UX designer &amp; front-end developer</h3><p>I work across wireframes, interactive prototypes and responsive front ends. My tools include Figma, Next.js, React, TypeScript and Tailwind CSS.</p><h3>eClerx · IT Analyst</h3><p>August 2024 – January 2025<br>Diagnosed application and infrastructure issues for international clients.</p><h3>Project highlights</h3><p>I built Catalyst Creative’s agency site. For Z AXIS I built 20+ reusable components and three enquiry forms. I designed Orbit for everyday budgeting and Kesarā for fragrance discovery and checkout.</p><h3>Education</h3><p>Master of Computer Applications, SIES College of Management Studies · In progress<br>B.Sc. Information Technology, Pillai College of Arts, Commerce and Science · 2024</p><a href="#experience" id="more" class="cta">Full background <svg class="down"><use href="#arr"/></svg></a></div>'
 area.querySelector('h2').insertAdjacentHTML('afterend','<div class="cv-links"><a class="cta" href="Ashwin_Biju_UI_UX_Resume.pdf" download>Download CV <svg><use href="#download"/></svg></a><a href="Ashwin_Biju_UI_UX_Resume.pdf" target="_blank" rel="noopener">View PDF <svg><use href="#ne"/></svg></a></div>')
 $('#more').onclick=()=>dialog.close()
 dialog.showModal();dialog.scrollTop=0
 reveal(dialog,25,400)
})

// Use real project examples to show what each service delivers.
const offerings=[
 ['Product design','I map the decisions behind a dashboard or app, then turn those flows into wireframes, screen layouts and reusable Figma components.',0],
 ['Responsive web design','I organise the content around a visitor’s next step, then design layouts for phone and desktop. For Catalyst, that step was booking a strategy call.',3],
 ['Interactive prototypes','I connect Figma screens and build working interactions when a task depends on real input. In Orbit you can edit a budget and see what remains.',0],
 ['E-commerce design','I design the journey from discovery to checkout. Kesarā uses two sensory questions to help a shopper choose a fragrance online.',1],
 ['Front-end development','I build responsive React and Next.js interfaces, from reusable components to working enquiry forms and deployment.',2],
 ['Design QA','I compare the build with the design, check keyboard and touch controls, and test what happens when people go back or change a selection.',1]
]
const choices=all('.offers button'),sample=$('.service-text button')
function chooseService(index){
 const [title,summary,id]=offerings[index]
 choices.forEach((el,i)=>el.setAttribute('aria-pressed',i===index))
 $('.service-text h3').textContent=title
 $('.service-text p').textContent=summary
 sample.innerHTML='See '+caseNames[id]+' case study <svg><use href="#ne"/></svg>'
 sample.onclick=()=>navigateCase(id)
 const paths=$('#orbits')
 paths.innerHTML=Array.from({length:21},(_,k)=>{
   const angle=(k-10)*[4,1.9,8,5.4,2.6,7][index]-19
   const radius=23+index*3+Math.abs(10-k)*2.9
   return '<ellipse cx="160" cy="110" rx="'+(104+16*Math.cos(k*.28+index))+'" ry="'+radius+'" transform="rotate('+angle+' 160 110)" />'
 }).join('')
 if(!still)paths.animate([{opacity:0,transform:'scale(.78)'},{opacity:1,transform:'scale(1)'}],{duration:550,easing:ease})
}
choices.forEach((b,i)=>b.onclick=()=>chooseService(i))
chooseService(0)
for(const link of all('#faq a[href^="#project/"]'))link.onclick=e=>{
 e.preventDefault()
 navigateCase(slugs.indexOf(link.hash.slice(9)))
}
const localTime=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})
$('#privacy').onclick=()=>{
 area.innerHTML='<div class="demoLabel">Site information</div><h2 id="case-title">Privacy<span>.</span></h2><div class="copy"><h3>Motion preference</h3><p>This site stores your choice to pause motion in this browser.</p><h3>Interactive demos</h3><p>Orbit and Kesarā run in your browser. Use the sample details when trying checkout. The prototype does not submit orders or process payments.</p><h3>External links</h3><p>Project and social links take you to other sites. The contact link opens your email app, where you can review your message before sending.</p></div>'
 dialog.showModal()
 dialog.scrollTop=0
}
function showTime(){ $('#ist').textContent=localTime.format(new Date()) }
showTime()
setInterval(showTime,30000)
