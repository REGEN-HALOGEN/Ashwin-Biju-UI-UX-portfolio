const clamp=value=>Math.max(0,Math.min(1,value))
function ramp(from,to,value){
 const t=clamp((value-from)/(to-from))
 return t*t*(3-2*t)
}

export function initScenes(still,sections,updateNavigation,syncWork){
 const $=selector=>document.querySelector(selector)
 const root=document.documentElement,sky=$('#space'),canvas=$('#sky')
 const intro=$('.intro'),dock=$('#home .controls'),contact=$('.totality')
 const markers=[...document.querySelectorAll('.passage .controls')]
 const work=$('#work'),nova=$('#nova'),transit=$('#transit')
 let width,height,stops,draw,started=false,lost=false,frame=0,dirty=true
 let stage=0,previous=0,speed=0,time=1.4,last=0,quality=1,slow=0,fast=0
 let ranges,blocked=!!$('dialog[open]'),previousY=-1
 let aimX=0,aimY=0,x=0,y=0

 // Resolve positions from the actual layout, including the sticky gallery and expandable history.
 function measure(){
   width=sky.clientWidth
   height=sky.clientHeight
   const end=root.scrollHeight-innerHeight
   stops=[0,$('#horizon').offsetTop,work.offsetTop,nova.offsetTop-height,nova.offsetTop,
     $('#about').offsetTop,$('#experience').offsetTop,transit.offsetTop-height*.4,
     end-height,end]
   for(let i=1;i<stops.length;i++)stops[i]=Math.max(stops[i-1]+1,stops[i])
   ranges=sections.map(el=>[el.offsetTop,el.offsetTop+el.offsetHeight])
   sync()
   dirty=true
   request()
 }
 function show(el,opacity){
   el.style.opacity=opacity
   el.style.pointerEvents=opacity<.08?'none':''
 }
 function sync(){
   const y=scrollY
   updateNavigation(y,height,stops[9],ranges)
   if(y!==previousY){
     syncWork(clamp((y-stops[2])/(stops[3]-stops[2])))
     previousY=y
   }
   let i=0
   while(i<8&&y>=stops[i+1])i++
   stage=i+clamp((y-stops[i])/(stops[i+1]-stops[i]))
   const name=stage<.66?'galaxy':stage<3.49?'horizon':stage<7.08?'nova':'eclipse'
   if(root.dataset.scene!==name)root.dataset.scene=name
   const phase=stage>=3.49&&stage<4.16?'star':stage>=7.08&&stage<7.98?'giant':name
   if(root.dataset.phase!==phase)root.dataset.phase=phase
   const staticSky=still||!sky.classList.contains('ready')
   const dive=staticSky?0:ramp(0,.38,stage)
   intro.style.opacity=1-dive
   intro.style.transform='translateY('+(staticSky?0:Math.min(stage,.38)*height*.86)+'px) scale('+(1+dive*.41)+')'
   intro.style.setProperty('--spread',dive*7+'vw')
   show(dock,staticSky?1:1-ramp(.04,.45,stage))
   sky.style.setProperty('--opening',1-ramp(0,.37,stage))
   markers.forEach((el,i)=>{
     const start=[1,4.54,8][i]
     show(el,staticSky?1:1-ramp(start,start+(i===1?.15:.31),stage))
   })
   const gallery=ramp(1.09,1.72,stage)*(1-ramp(3.08,3.65,stage))
   const story=ramp(4.54,4.91,stage)*(1-ramp(6.68,7.21,stage))
   const shade=staticSky?.88*(gallery+story):(width<height?.75:.66)*gallery+story*(.77-.44*ramp(5.45,6.05,stage))
   sky.style.setProperty('--shade',shade)
   sky.style.setProperty('--reading',story)
   const reveal=staticSky?1:ramp(8.7,8.95,stage)
   const remaining=Math.max(0,stops[9]-y)
   contact.style.setProperty('--rise',(staticSky?0:Math.min(height*.3,remaining*.91))+'px')
   contact.style.setProperty('--reveal',reveal)
   contact.style.pointerEvents=reveal<.1?'none':''
   request()
 }
 function request(){
   if(frame||still||lost||!draw||document.hidden||blocked)return
   frame=requestAnimationFrame(paint)
 }
 function paint(now){
   frame=0
   if(still||lost||document.hidden||blocked)return
   const dt=now-last
   const moving=Math.abs(stage-previous)>.0001
   const reading=(stage>=2&&stage<=3)||(stage>=5&&stage<=6.65)
   const interactive=moving||speed>.04||Math.abs(aimX-x)+Math.abs(aimY-y)>.004
   // Stay responsive during input, but spare the GPU behind reading sections.
   if(!dirty&&!interactive&&dt<(reading?99:40)){request();return}
   last=now
   time+=Math.min(dt,85)*.001
   // Keep the camera tied to native scrolling. Only the trails and pointer have inertia.
   const velocity=dirty||dt>280?0:clamp(Math.abs(stage-previous)*300/Math.max(dt,1))
   speed=Math.max(velocity,speed*Math.exp(-dt/130))
   previous=stage
   x+=(aimX-x)*(1-Math.exp(-dt/165))
   y+=(aimY-y)*(1-Math.exp(-dt/165))
   if(!dirty&&interactive&&dt<250){
     slow=dt>46?slow+(dt>90?3:1):Math.max(0,slow-1)
     fast=dt<36?fast+1:0
     if(slow>12&&quality>.62){quality*=.86;slow=0}
     if(fast>200&&quality<1){quality=Math.min(1,quality+.05);fast=0}
   }
   dirty=false
   const ratio=Math.min(devicePixelRatio,1.55,Math.sqrt(2180000/(width*height)))*quality
   try{
     draw(stage,Math.round(width*ratio),Math.round(height*ratio),x,y,time,speed,ratio)
     if(!sky.classList.contains('ready')){sky.classList.add('ready');sync()}
   }catch(error){
     draw=null
     sky.classList.remove('ready')
     sky.classList.add('fallback')
     sync()
     console.warn('Using still artwork',error)
     return
   }
   request()
 }
 function start(){
   started=true
   const context=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'low-power'})
   if(!context){sky.classList.add('fallback');return}
   const script=document.createElement('script')
   script.src='cosmos.js'
   script.onerror=()=>sky.classList.add('fallback')
   script.onload=()=>{
     try{draw=window.Cosmos.createSpace(canvas,context);request()}
     catch(error){sky.classList.add('fallback');console.warn('Using still artwork',error)}
   }
   document.head.append(script)
   canvas.addEventListener('webglcontextlost',e=>{
     e.preventDefault()
     lost=true
     sky.classList.add('fallback')
     sky.classList.remove('ready')
     sync()
   })
   canvas.addEventListener('webglcontextrestored',()=>{
     lost=false
     sky.classList.remove('fallback')
     script.onload()
     measure()
   })
 }
 window.addEventListener('pointermove',e=>{
   if(still||e.pointerType!=='mouse')return
   aimX=e.clientX/width-.5
   aimY=.5-e.clientY/height
 },{passive:true})
 document.addEventListener('pointerleave',()=>{aimX=aimY=0})
 window.addEventListener('scroll',sync,{passive:true})
 window.addEventListener('resize',measure)
 document.addEventListener('visibilitychange',request)
 const dialogs=new MutationObserver(()=>{
   blocked=!!$('dialog[open]')
   if(!blocked){dirty=true;request()}
 })
 document.querySelectorAll('dialog').forEach(el=>dialogs.observe(el,{attributes:true,attributeFilter:['open']}))
 const layout=new ResizeObserver(measure)
 for(const el of document.querySelectorAll('main > *,footer,#space'))layout.observe(el)
 measure()
 return {setStill(value){
   still=value
   if(still){
     sky.classList.remove('ready')
     x=y=aimX=aimY=speed=0
   }else if(!started)start()
   measure()
 }}
}
