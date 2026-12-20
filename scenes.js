const themes=[['horizon','Event Horizon'],['eclipse','Solar Eclipse'],['galaxy','Spiral Galaxy']]
export function initScenes(paused){
 const root=document.documentElement,hero=document.querySelector('#home')
 const canvas=document.querySelector('#sky'),sky=document.querySelector('#space')
 const cycle=document.querySelector('#cycle-theme'),handle=document.querySelector('#orbit-control')
 const picks=[...document.querySelectorAll('[data-pick]')]
 const small=matchMedia('(max-width:730px),(max-aspect-ratio:9/10)')
 let index=0,draw,started=false,lost=false,visible=true,frame=0,last=0,time=0,zoom=0,quality=1,slow=0,fast=0
 let x=0,y=0,aimX=0,aimY=0,drag,ratio=1,width=1,height=1
 function select(i,initial=false){
   index=(i+3)%3
   root.dataset.scene=themes[index][0]
   document.querySelector('#title').textContent=themes[index][1]
   document.querySelector('#n').textContent='0'+(index+1)
   cycle.title='Switch to '+themes[(index+1)%3][1]
   cycle.setAttribute('aria-label',cycle.title)
   picks.forEach((b,j)=>b.setAttribute('aria-pressed',j===index))
   if(!initial){
     aimX=aimY=0
     try{localStorage.setItem('ashwin-scene',themes[index][0])}catch{}
     if(!paused){
       sky.getAnimations().forEach(a=>a.cancel())
       sky.animate([{opacity:.38,scale:1.12},{opacity:1,scale:1}],{duration:840,easing:'cubic-bezier(.2,.7,.2,1)'})
     }
   }
   request()
 }
 function request(){
   if(frame||lost||paused||!visible||document.hidden||document.querySelector('dialog[open]'))return
   if(!started)load()
   if(draw)frame=requestAnimationFrame(render)
 }
 function resize(){
   width=hero.clientWidth;height=hero.clientHeight
   ratio=Math.min(devicePixelRatio,small.matches?1.65:1.4,Math.sqrt(2300000/(width*height)))*quality
   request()
 }
 function render(now){
   frame=0
   const dt=now-last
   last=now
   if(paused||lost||!visible)return
   time+=Math.min(dt,80)*.001
   if(dt<500){
     slow=dt>38?slow+1:Math.max(0,slow-1)
     fast=dt<21?fast+1:0
     if(slow>14&&quality>.62){quality*=.84;slow=0;resize()}
     if(fast>190&&quality<1){quality=Math.min(1,quality+.08);fast=0;resize()}
   }
   x+=(aimX-x)*.085;y+=(aimY-y)*.085
   const narrow=small.matches
   const r=(narrow?Math.min(width*.235,height*.121):Math.min(width*.137,height*.214))*(1+zoom*.55)
   const cx=width*(narrow?.5:.733)+x*r*.085
   const cy=height*(narrow?.655:.493)+y*r*.08+height*zoom*.18
   try{
     draw(index,Math.round(width*ratio),Math.round(height*ratio),cx*ratio,cy*ratio,r*ratio,x,y,time)
     sky.classList.add('ready')
   }catch(error){
     console.warn('Using still artwork',error)
     sky.classList.remove('ready');handle.hidden=true;draw=null;return
   }
   if(!paused)request()
 }
 function observe(){
   visible=hero.getBoundingClientRect().bottom>0
   zoom=paused?0:Math.min(1,Math.max(0,scrollY/height))
   request()
 }
 window.addEventListener('scroll',observe,{passive:true})
 window.addEventListener('resize',resize)
 document.addEventListener('visibilitychange',request)
 const dialogs=new MutationObserver(request)
 document.querySelectorAll('dialog').forEach(el=>dialogs.observe(el,{attributes:true,attributeFilter:['open']}))
 handle.onpointerdown=e=>{
   if(paused||!e.isPrimary)return
   drag={x:e.clientX,y:e.clientY,startX:x,startY:y}
   handle.setPointerCapture(e.pointerId)
 }
 hero.onpointermove=e=>{
   if(paused)return
   if(drag){
     aimX=Math.max(-1,Math.min(1,drag.startX+(e.clientX-drag.x)*3/width))
     aimY=Math.max(-1,Math.min(1,drag.startY+(e.clientY-drag.y)*3/height))
   }else if(e.pointerType==='mouse'){
     aimX=(e.clientX/width-.5)*.6
     aimY=(e.clientY/height-.5)*.67
   }
 }
 handle.onlostpointercapture=()=>{drag=null}
 hero.onpointerleave=()=>{if(!drag)aimX=aimY=0}
 let start
 hero.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true})
 hero.addEventListener('touchend',e=>{
   if(!start||(!paused&&e.target===handle))return
   const dx=start.clientX-e.changedTouches[0].clientX
   if(Math.abs(dx)>55&&Math.abs(start.clientY-e.changedTouches[0].clientY)<45)select(index+Math.sign(dx))
 },{passive:true})
 document.querySelector('#next').onclick=cycle.onclick=()=>select(index+1)
 document.querySelector('#prev').onclick=()=>select(index-1)
 picks.forEach((el,i)=>el.onclick=()=>select(i))
 document.addEventListener('keydown',e=>{
   if(!visible||document.querySelector('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey)return
   if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();select(index+(e.key==='ArrowRight'?1:-1))}
 })
 try{index=Math.max(0,themes.findIndex(t=>t[0]===localStorage.getItem('ashwin-scene')))}catch{}
 function load(){
   started=true
   const context=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'low-power'})
   if(!context)return
   const script=document.createElement('script')
   script.src='cosmos.js'
   script.onload=()=>{
     try{
       draw=window.Cosmos.createSpace(canvas,context)
       handle.hidden=paused
       request()
     }catch(error){console.warn('Using still artwork',error)}
   }
   document.head.append(script)
   canvas.addEventListener('webglcontextlost',e=>{
     e.preventDefault();lost=true;sky.classList.remove('ready');handle.hidden=true
   })
   canvas.addEventListener('webglcontextrestored',()=>{lost=false;handle.hidden=paused;observe()})
 }
 handle.hidden=true
 resize();select(index,true);observe()
 return {setStill(value){
   paused=value
   handle.hidden=value||!draw||lost
   if(value){
     aimX=aimY=x=y=0
     sky.classList.remove('ready')
     sky.getAnimations().forEach(animation=>animation.cancel())
   }
   observe()
 }}
}
