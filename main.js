import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {initScenes} from './scenes.js'
import {play, openViewer, caseDemo} from './projects.js'
import {animate,stagger,inView} from 'motion'
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const reduced=matchMedia('(prefers-reduced-motion:reduce)'),ease=[.22,1,.36,1]
const root=document.documentElement,header=$('#header'),menu=$('.menu')
let still=reduced.matches
try{if(localStorage.getItem('ashwin-static')==='true')still=true}catch{}
function setMenu(show){
 header.classList.toggle('open',show);menu.setAttribute('aria-expanded',show)
 if(show&&!still) animate('#nav a',{opacity:[0,1],y:[12,0]},{delay:stagger(.055),duration:.4,ease})
}
menu.onclick=()=>setMenu(!header.classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))setMenu(false)})
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){setMenu(false);menu.focus()}})
const tabs=all('#nav a'),sections=tabs.map(t=>$(t.hash))
function sync(){
 header.classList.toggle('solid',scrollY>50)
 $('#cycle-theme').hidden=scrollY<innerHeight*.65
 header.style.setProperty('--progress', Math.max(0,scrollY)/Math.max(1,root.scrollHeight-innerHeight))
 const active=sections.findIndex(s=>s.getBoundingClientRect().top<=innerHeight*.43&&s.getBoundingClientRect().bottom>innerHeight*.43)
 tabs.forEach((a,i)=>a.classList.toggle('active',i===active))
}
window.addEventListener('scroll',sync,{passive:true});sync()
if(!still){
 animate('h1 b',{opacity:[0,1],y:[52,0],filter:['blur(9px)','blur(0px)']},{delay:stagger(.085),duration:.92,ease})
 animate('.entry',{opacity:[0,1],y:[18,0]},{delay:stagger(.1,{startDelay:.09}),duration:.88,ease})
 animate('.controls',{opacity:[0,1]},{duration:1.2})
 animate('#space',{scale:[1.055,1]},{duration:2.2,ease})
}
const cards=all('.project-card')
inView('.reveal',element=>{
 if(still)return
 const index=cards.indexOf(element)
 const delay=innerWidth>850&&index>=0?index*.085:0
 animate(element,{opacity:[0,1],y:[index>=0?42:24,0]},{delay,duration:.82,ease})
},{margin:'0px 0px -3% 0px'})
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
all('details').forEach(item=>item.ontoggle=()=>{if(item.open&&!still)animate(item.querySelector('.history'),{opacity:[0,1],y:[-7,0]},{duration:.46,ease})})
let audio,gain,sounding=false,waveMotion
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
 await audio.resume();sounding=!sounding
 gain.gain.setTargetAtTime(sounding?.32:0,audio.currentTime,sounding?.6:.12)
 $('#sound-label').textContent=sounding?'Sound on':'Sound off'
 $('#sound').setAttribute('aria-pressed',sounding);updateWave()
 }catch{$('#sound-label').textContent='Audio unavailable'}
}
function updateWave(){
 waveMotion?.cancel()
 if(sounding&&!still)waveMotion=animate('.wave i',{scaleY:[.4,1,.46,1.2,.4]},{duration:1.5,delay:stagger(.12),repeat:Infinity})
}
$('#sound').onclick=toggleSound
const space=initScenes(still)
function setStill(value){
 still=value;root.classList.toggle('still',value)
 $('#pause').textContent=value?'Enable motion':'Pause motion';$('#pause').setAttribute('aria-pressed',value)
 updateWave();space.setStill(value)
}
$('#pause').onclick=()=>{setStill(!still);try{localStorage.setItem('ashwin-static',String(still))}catch{}}
reduced.onchange=()=>{
 let paused=false
 try{paused=localStorage.getItem('ashwin-static')==='true'}catch{}
 setStill(reduced.matches||paused)
}
setStill(still)
const dialog=$('#case'),area=$('#case-body')
const caseNames=['Orbit','Forma','Z AXIS','Catalyst Creative']
const copy=[
['UI/UX concept · Personal finance','A balance on its own can hide a month of heavy spending. I wanted someone to be able to move from “How much do I have?” to “Where did it go?” without leaving the dashboard.',
'<h3>One overview, two levels of detail</h3><p>I paired income and spending in the same chart. The budget shows what’s left in rupees as well as a percentage. Category labels make the chart readable without relying on colour alone.</p><h3>From a category to a purchase</h3><p>The transactions view puts merchant search next to account and category filters. You can open an individual purchase or adjust the monthly budget and see how much is left.</p>'],
['UI/UX concept · Mobile commerce','How much does someone need to remember between choosing an item and paying for it? I mapped a path from browsing and filtering to product details, the bag and checkout.',
'<h3>Keep the choice in sight</h3><p>I used wireframes to decide what stays visible at each step. In the Figma prototype, reusable product cards give shoppers a familiar way to compare items.</p><h3>A short checkout</h3><p>The fabric you pick follows the Luna Chair into your bag and through checkout. You can change the quantity and compare delivery costs before confirming a demo order. No payment is taken.</p>'],
['Front-end development · Nov 2025 – Jan 2026','I built a responsive website for Z AXIS Pharmachine, connecting its product catalogue, company information and sales enquiries across more than ten pages.',
'<h3>One system across 10+ pages</h3><p>I built over 20 reusable components using Next.js, React, TypeScript and Tailwind CSS. I used GSAP and Framer Motion for page interactions and connected three enquiry forms to SMTP.</p><h3>Making product pages discoverable</h3><p>I implemented server-side rendering, page metadata, JSON-LD, Open Graph, a sitemap and robots.txt. Automated builds on Vercel handled deployment.</p>'] ,
['Front-end development · Agency website','I built the website for Catalyst Creative Agency. Founders can explore the agency’s approach to social media, compare services and book a strategy call.',
'<h3>Two ways into the site</h3><p>Someone ready to talk can book a call from the opening screen. For a founder still weighing their options, the navigation follows the page from the agency’s approach to its services, work and case studies.</p><h3>Drag to sharpen</h3><p>The interaction shows what a clear message does for a brand. Moving the divider trades a wall of competing words for one focused beam of light.</p><video controls muted loop playsinline preload="none" poster="catalyst/insight.webp" aria-label="Silent demonstration of the Drag to Sharpen interaction" src="catalyst/sharpen.webm"></video><h3>Making room on a phone</h3><p>On smaller screens the headline wraps and the introduction moves above the calls to action. The compact navigation stays within thumb reach at the bottom.</p>']
]
const order=[3,2,0,1]
const slugs=['orbit','forma','z-axis','catalyst']
const originalTitle=document.title
const showcase=matchMedia('(min-width:901px) and (min-height:641px)')
const directory=all('[data-index]')
let active=0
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
   directory[(k+(e.key==='ArrowDown'?1:3))%4].focus()
 }
})
gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.create({
 trigger:'#work',start:'top top',end:'bottom bottom',
 onUpdate(self){
   if(!showcase.matches||dialog.open||document.querySelector('dialog[open]'))return
   const k=Math.min(3,Math.floor(self.progress*4))
   if(self.lastIndex!==k){
     self.lastIndex=k
     if(!cards[active].contains(document.activeElement)||!document.activeElement.matches(':focus-visible'))preview(k)
   }
 }
})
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
 caseDemo($('#demo'),id)
 all('[data-next]').forEach(b=>b.onclick=()=>navigateCase(+b.dataset.next,true))
 if(!dialog.open)dialog.showModal()
 $('.close').focus({preventScroll:true})
 dialog.scrollTop=0
 if(!still)animate(area,{opacity:[0,1],y:[26,0]},{duration:.5,ease})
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
 const id=slugs.findIndex(s=>location.hash==='#project/'+s)
 for(const overlay of all('#player[open],#viewer[open]'))overlay.close()
 if(id!==-1){
   if(!history.state?.fromPortfolio){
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
 link.addEventListener('click',()=>{if(showcase.matches)preview(0)})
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
for(const el of all('.actions .cta,.talk,.scene .circle')){
 el.onpointermove=e=>{
   if(still||e.pointerType!=='mouse')return
   const rect=el.getBoundingClientRect()
   el.style.transform='translate('+((e.clientX-rect.left-rect.width/2)*.13)+'px,'+((e.clientY-rect.top-rect.height/2)*.23)+'px)'
 }
 el.onpointerleave=()=>el.style.removeProperty('transform')
}
$('#contact').onpointermove=e=>{
 if(!still)$('#contact').style.setProperty('--light',(45+10*e.clientX/innerWidth)+'%')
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
 area.innerHTML='<div class="demoLabel">Résumé / Highlights</div><h2 id="case-title">Ashwin Biju<span>.</span></h2><div class="copy"><h3>UI/UX designer &amp; front-end developer</h3><p>I work across wireframes, interactive prototypes and responsive front ends. My tools include Figma, Next.js, React, TypeScript and Tailwind CSS.</p><h3>eClerx · IT Analyst</h3><p>August 2024 – January 2025<br>Diagnosed application and infrastructure issues for international clients.</p><h3>Project highlights</h3><p>I built Catalyst Creative’s agency site. For Z AXIS I built 20+ reusable components and three enquiry forms. My two UI/UX concepts explore a finance dashboard and mobile shopping.</p><h3>Education</h3><p>Master of Computer Applications, SIES College of Management Studies · In progress<br>B.Sc. Information Technology, Pillai College of Arts, Commerce and Science · 2024</p><a href="#experience" id="more" class="cta">Full background <svg class="down"><use href="#arr"/></svg></a></div>'
 $('#more').onclick=()=>dialog.close()
 dialog.showModal();dialog.scrollTop=0
 if(!still)animate(dialog,{opacity:[0,1],y:[25,0]},{duration:.4,ease})
})
