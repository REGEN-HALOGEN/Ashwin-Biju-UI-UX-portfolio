const clamp=value=>Math.max(0,Math.min(1,value))
function ramp(from,to,value){
 const t=clamp((value-from)/(to-from))
 return t*t*(3-2*t)
}

export function initScenes(still,sections,updateNavigation,syncWork){
 const $=selector=>document.querySelector(selector)
 const touch=matchMedia('(pointer:coarse)')
 const root=document.documentElement,sky=$('#space'),canvas=$('#sky')
 const intro=$('.intro'),dock=$('#home .controls'),contact=$('.totality')
 const markers=[...document.querySelectorAll('.passage .controls')]
 const markerStages=[1,4.54,8]
 const work=$('#work'),nova=$('#nova'),transit=$('#transit')
 let width,height,stops,draw,started=false,lost=false,frame=0,dirty=true
 let stage=0,previous=0,speed=0,time=1.4,last=0,nextDraw=0
 let layoutChanged=true,scrolled=true,ratio,pixelWidth,pixelHeight
 let ranges,blocked=!!$('dialog[open]'),previousY=-1
 let aimX=0,aimY=0,x=0,y=0
 let wheelUntil=0,wheelStep=false
 const scales=[1,.75,.55,.35]
 let level=0,lastTick=0,slow=0,steady=0,stalled=0,lastScale=1

 // Measure consecutive browser frames, not the deliberately spaced idle draws.
 // Ignore isolated hitches and require several smooth seconds before stepping up.
 function surfaceScale(now,interactive){
   const elapsed=lastTick?now-lastTick:0
   lastTick=now
   if(touch.matches||dirty){
     slow=steady=stalled=0
     return 1
   }
   // On machines without usable graphics acceleration even the smallest
   // pass can block scrolling. Only fall back after repeated severe stalls.
   if(lastScale===scales[scales.length-1]&&elapsed>80)stalled++
   else stalled=Math.max(0,stalled-1)
   if(stalled>=5)return 0
   if(elapsed>22&&(interactive||elapsed>55)){
     slow+=elapsed>55?2:1
     steady=0
     if(slow>=8){
       level=elapsed>80?scales.length-1:Math.min(level+1,scales.length-1)
       slow=0
     }
   }else{
     slow=Math.max(0,slow-.5)
     if(interactive&&elapsed<19)steady+=elapsed
     else steady=0
     if(steady>3500&&level>0){
       level--
       steady=0
     }
   }
   return interactive?scales[level]:1
 }

 // Resolve positions from the actual layout, including the sticky gallery and expandable history.
 function measure(){
   width=sky.clientWidth
   height=sky.clientHeight
   // The footer fills the *visible* viewport. Its start stays fixed even as
   // browser chrome moves, unlike scrollHeight - innerHeight during a swipe.
   const end=$('#contact').offsetTop
   ratio=Math.min(devicePixelRatio,1.55,Math.sqrt(2180000/(width*height)))
   pixelWidth=Math.round(width*ratio)
   pixelHeight=Math.round(height*ratio)
   stops=[0,$('#horizon').offsetTop,work.offsetTop,nova.offsetTop-height,nova.offsetTop,
     $('#about').offsetTop,$('#experience').offsetTop,transit.offsetTop-height*.4,
     end-height,end]
   for(let i=1;i<stops.length;i++)stops[i]=Math.max(stops[i-1]+1,stops[i])
   ranges=sections.map(el=>[el.offsetTop,el.offsetTop+el.offsetHeight])
   layoutChanged=false
   dirty=true
 }
 function show(el,opacity){
   if(el.style.opacity===String(opacity))return
   el.style.opacity=opacity
   el.style.pointerEvents=opacity<.08?'none':''
 }
 function sync(){
   scrolled=false
   const y=scrollY
   if(!dirty&&y===previousY)return
   updateNavigation(y,height,stops[9],ranges)
   if(y!==previousY){
     wheelStep=Math.abs(y-previousY)>=48&&performance.now()<wheelUntil
     syncWork(clamp((y-stops[2])/(stops[3]-stops[2])))
     previousY=y
   }
   const oldStage=stage
   let i=0
   while(i<8&&y>=stops[i+1])i++
   stage=i+clamp((y-stops[i])/(stops[i+1]-stops[i]))
   const name=stage<.66?'galaxy':stage<3.49?'horizon':stage<7.08?'nova':'eclipse'
   if(root.dataset.scene!==name)root.dataset.scene=name
   const phase=stage>=3.49&&stage<4.16?'star':stage>=7.08&&stage<7.98?'giant':name
   if(root.dataset.phase!==phase)root.dataset.phase=phase
   const staticSky=still||!sky.classList.contains('ready')
   if(dirty||stage<.45||oldStage<.45){
     const dive=staticSky?0:ramp(0,.38,stage)
     intro.style.opacity=1-dive
     intro.style.transform='translateY('+(staticSky?0:Math.min(stage,.38)*height*.86)+'px) scale('+(1+dive*.41)+')'
     intro.style.setProperty('--spread',dive*7+'vw')
     show(dock,staticSky?1:1-ramp(.04,.45,stage))
     sky.style.setProperty('--opening',1-ramp(0,.37,stage))
   }
   markers.forEach((el,i)=>{
     const start=markerStages[i]
     show(el,staticSky?1:1-ramp(start,start+(i===1?.15:.31),stage))
   })
   const gallery=ramp(1.09,1.72,stage)*(1-ramp(3.08,3.65,stage))
   const story=ramp(4.54,4.91,stage)*(1-ramp(6.68,7.21,stage))
   const shade=staticSky?.88*(gallery+story):(width<height?.75:.66)*gallery+story*(.77-.44*ramp(5.45,6.05,stage))
   sky.style.setProperty('--shade',shade)
   sky.style.setProperty('--reading',story)
   if(dirty||stage>8.69||oldStage>8.69){
     const reveal=staticSky?1:ramp(8.7,8.95,stage)
     const remaining=Math.max(0,stops[9]-y)
     contact.style.setProperty('--rise',(staticSky?0:Math.min(height*.3,remaining*.91))+'px')
     contact.style.setProperty('--reveal',reveal)
     contact.style.pointerEvents=reveal<.1?'none':''
   }
 }
 function request(){
   if(frame||document.hidden||blocked)return
   frame=requestAnimationFrame(paint)
 }
 function invalidateLayout(){
   layoutChanged=true
   request()
 }
 function useArtwork(){
   sky.classList.remove('ready')
   sky.classList.add('fallback')
   dirty=true
   sync()
   dirty=false
 }
 function paint(now){
   frame=0
   if(document.hidden||blocked)return
   // Collect layout reads once, then apply scroll UI and draw in the same tick.
   if(layoutChanged)measure()
   if(scrolled||dirty)sync()
   if(still||lost||!draw||sky.classList.contains('fallback')){dirty=false;return}
   const dt=now-last
   const delta=stage-previous
   const moving=Math.abs(delta)>.00001
   const reading=(stage>=2&&stage<=3)||(stage>=5&&stage<=6.65)
   const interactive=moving||speed>.04||Math.abs(aimX-x)+Math.abs(aimY-y)>.004
   const scale=surfaceScale(now,interactive)
   if(!scale){useArtwork();return}
   // Never gate a scroll tick. Use deadlines to avoid uneven idle pacing on
   // different display refresh rates.
   const interval=reading||level>=2?100:1000/30
   if(!dirty&&!interactive&&now+.5<nextDraw){request();return}
   nextDraw=(dirty||interactive||now-nextDraw>=interval?now:nextDraw)+interval
   last=now
   time+=Math.min(dt,85)*.001
   // A wheel notch can arrive as a single 100+ px jump. Ease only the
   // camera, leaving trackpad samples, page position and links immediate.
   const distance=Math.abs(delta)
   const bridge=touch.matches&&dt<50&&moving&&distance<.12
   const notch=wheelStep&&level<2&&distance>.0004&&distance<.3
   const lag=bridge?Math.exp(-dt/18):notch?Math.exp(-Math.min(dt,32)/30):0
   const camera=dirty?stage:stage-delta*lag
   const velocity=dirty||dt>280?0:clamp(Math.abs(camera-previous)*300/Math.max(dt,1))
   speed=Math.max(velocity,speed*Math.exp(-dt/130))
   previous=camera
   x+=(aimX-x)*(1-Math.exp(-dt/165))
   y+=(aimY-y)*(1-Math.exp(-dt/165))
   dirty=false
   try{
     draw(camera,pixelWidth,pixelHeight,x,y,time,speed,ratio,scale)
     lastScale=scale
     if(!sky.classList.contains('ready')){sky.classList.add('ready');dirty=true;sync()}
   }catch(error){
     draw=null
     useArtwork()
     console.warn('Using still artwork',error)
     return
   }
   // On a struggling GPU leave one sharp frame at rest. Input wakes it up.
   if(interactive||level<2||dirty)request()
   else lastTick=0
 }
 function start(){
   started=true
   const context=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:touch.matches?'low-power':'default'})
   if(!context){sky.classList.add('fallback');return}
   const script=document.createElement('script')
   script.src='cosmos.js'
   script.onerror=()=>sky.classList.add('fallback')
   script.onload=()=>{
     try{
       draw=window.Cosmos.createSpace(canvas,context)
       level=0
       invalidateLayout()
     }
     catch(error){sky.classList.add('fallback');console.warn('Using still artwork',error)}
   }
   document.head.append(script)
   canvas.addEventListener('webglcontextlost',e=>{
     e.preventDefault()
     lost=true
     draw=null
     sky.classList.add('fallback')
     sky.classList.remove('ready')
     dirty=true
     request()
   })
   canvas.addEventListener('webglcontextrestored',()=>{
     lost=false
     sky.classList.remove('fallback')
     script.onload()
   })
 }
 window.addEventListener('pointermove',e=>{
   if(still||!draw||e.pointerType!=='mouse'||!width||!height)return
   aimX=e.clientX/width-.5
   aimY=.5-e.clientY/height
   request()
 },{passive:true})
 document.addEventListener('pointerleave',()=>{aimX=aimY=0;request()})
 window.addEventListener('wheel',e=>{
   if(!e.ctrlKey&&e.deltaY&&!touch.matches&&!still&&!blocked)wheelUntil=performance.now()+80
 },{passive:true})
 window.addEventListener('scroll',()=>{scrolled=true;request()},{passive:true})
 document.addEventListener('visibilitychange',invalidateLayout)
 const dialogs=new MutationObserver(()=>{
   blocked=!!$('dialog[open]')
   if(!blocked){dirty=true;request()}
 })
 document.querySelectorAll('dialog').forEach(el=>dialogs.observe(el,{attributes:true,attributeFilter:['open']}))
 const layout=new ResizeObserver(invalidateLayout)
 for(const el of document.querySelectorAll('main > *,#space'))layout.observe(el)
 return {setStill(value){
   still=value
   if(still){
     sky.classList.remove('ready')
     x=y=aimX=aimY=speed=0
   }else if(!started)start()
   else if(draw&&!lost){
     level=0
     sky.classList.remove('fallback')
   }
   invalidateLayout()
 }}
}
