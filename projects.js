let orbitBundle
function loadOrbit(){
  if(!orbitBundle){
    const css=document.createElement('link')
    css.rel='stylesheet'
    css.href='orbit.css'
    const script=document.createElement('script')
    script.src='orbit.js'
    const load=el=>new Promise((resolve,reject)=>{
      el.onload=resolve
      el.onerror=reject
      document.head.append(el)
    })
    orbitBundle=Promise.all([load(css),load(script)]).catch(error=>{
      orbitBundle=undefined
      css.remove()
      script.remove()
      throw error
    })
  }
  return orbitBundle
}
function mountOrbit(container){
  let active=true,dispose
  container.innerHTML='<p class="loading-app" role="status">Loading Orbit…</p>'
  loadOrbit().then(()=>{
    if(!active)return
    container.replaceChildren()
    dispose=window.Orbit.mountOrbit(container)
  }).catch(()=>{
    if(active)container.innerHTML='<p class="loading-app" role="alert">Couldn’t load Orbit. Choose Restart to try again.</p>'
  })
  return ()=>{
    active=false
    dispose?.()
    container.replaceChildren()
  }
}

// Keep the supplied store isolated from portfolio styles and navigation.
function mountKesara(container) {
  const frame=document.createElement('iframe')
  frame.title='Kesarā Indian perfumery shopping prototype'
  frame.setAttribute('sandbox','allow-scripts')
  frame.src='kesara/index.html'
  container.replaceChildren(frame)
  function receive(event) {
    if (event.source!==frame.contentWindow) return
    if (event.data==='exit-kesara') player.close()
    if (event.data==='restart-kesara') start()
  }
  window.addEventListener('message',receive)
  return ()=>{
    window.removeEventListener('message',receive)
    frame.remove()
  }
}

const player = document.querySelector('#player')
const screen = player.querySelector('#screen')
const devices = player.querySelectorAll('[data-mode]')
const viewer = document.querySelector('#viewer')
const viewport = viewer.querySelector('.shot-scroll')
const picture = viewport.querySelector('img')
const zoomButton = viewer.querySelector('#zoom-shot')
const sites = {
  3:{folder:'catalyst',name:'Catalyst',subtitle:'Creative Agency',url:'https://www.catalystcreativ.in/',shots:[
    ['home','Home','Catalyst Creative agency homepage'],
    ['insight','Insight','Drag to sharpen comparison with an illuminated desk lamp'],
    ['services','Services','Catalyst social media services'],
    ['mobile','Mobile','Catalyst Creative homepage on a phone']
  ]},
  2:{folder:'zaxis',name:'Z AXIS',subtitle:'Pharmachine',url:'https://www.zaxispharmachine.com/',shots:[
  ['home', 'Home', 'Z AXIS homepage featuring the filling line'],
  ['systems', 'Systems', 'Pro, Pre and Core systems and the machine catalogue'],
  ['about', 'About', 'About Z AXIS and the production facility'],
  ['mobile', 'Mobile', 'Z AXIS homepage on a phone']
  ]}
}
let site, shots
let cleanup, currentApp, hintTimer, shot = 0, firstShot = 0

function hideHints() {
  clearTimeout(hintTimer)
  screen.classList.remove('highlight-controls')
}

function showHints() {
  screen.querySelector('iframe')?.contentWindow.postMessage('hints','*')
  hideHints()
  screen.classList.add('highlight-controls')
  hintTimer = setTimeout(hideHints, 1250)
}

function changeMode(mode) {
  player.dataset.size = mode
  for (const button of devices) button.setAttribute('aria-pressed', button.dataset.mode === mode)
}

function start() {
  hideHints()
  cleanup?.()
  cleanup = currentApp(screen)
}

export function play(id) {
  currentApp = id === 0 ? mountOrbit : mountKesara
  player.querySelector('#player-title').textContent = id === 0 ? 'Orbit' : 'Kesarā'
  changeMode(id === 0 || innerWidth>680 ? 'desktop' : 'phone')
  player.showModal()
  start()
}

for (const button of devices) button.onclick = () => changeMode(button.dataset.mode)
player.querySelector('#reset').onclick = start
player.querySelector('#hints').onclick = showHints
player.onkeydown = event => {
  if (event.ctrlKey || event.altKey || event.metaKey || event.repeat ||
      event.target.closest('input,select,textarea,[contenteditable]')) return
  if (event.key.toLowerCase() === 'h') showHints()
  if (event.key.toLowerCase() === 'r') {
    start()
    player.querySelector('#reset').focus({preventScroll:true})
  }
}
screen.addEventListener('click', event => {
  if (event.target.closest('button,input,select,label,a,form,.or-shade,.or-sheet')) hideHints()
  else if (!window.getSelection()?.toString()) showHints()
}, true)
player.querySelector('#exit-player').onclick = () => player.close()
player.onclose = () => {
  hideHints()
  cleanup?.()
  cleanup = undefined
}

function setZoom(enabled) {
  viewport.classList.toggle('zoomed', enabled)
  zoomButton.setAttribute('aria-pressed', enabled)
  zoomButton.setAttribute('aria-label', enabled ? 'Fit screenshot' : 'Zoom screenshot')
  zoomButton.title = zoomButton.getAttribute('aria-label')
  viewport.scrollTo(0, 0)
}

function showShot(index) {
  shot = (index + shots.length) % shots.length
  const [file, label, alt] = shots[(firstShot + shot) % shots.length]
  setZoom(false)
  picture.src = site.folder + '/' + file + '.webp'
  picture.alt = alt
  if (viewer.open && !document.documentElement.classList.contains('still')) {
    picture.animate([{opacity:.35,transform:'translateY(4px)'}, {opacity:1,transform:'none'}],
      {duration:280, easing:'ease-out'})
  }
  viewer.querySelector('.shot-nav span').textContent = (shot + 1) + ' / ' + shots.length + ' · ' + label
}

export function openViewer(id,index) {
  site=sites[id]
  shots=site.shots
  viewer.setAttribute('aria-label',site.name+' website screenshots')
  viewer.querySelector('.player-name strong').textContent=site.name
  viewer.querySelector('.player-name span').textContent=site.subtitle
  const link=viewer.querySelector('.live-link')
  link.href=site.url
  link.setAttribute('aria-label','Visit live '+site.name+' website')
  firstShot = index == null && matchMedia('(max-width:620px)').matches ? 3 : 0
  showShot(index ?? 0)
  viewer.showModal()
}

function toggleZoom(event) {
  const oldBox = picture.getBoundingClientRect()
  const pointed = event.target === picture
  const left = pointed ? (event.clientX - oldBox.left) / oldBox.width : .5
  const top = pointed ? (event.clientY - oldBox.top) / oldBox.height : 0
  setZoom(!viewport.classList.contains('zoomed'))
  if (viewport.classList.contains('zoomed')) {
    viewport.scrollLeft = left * picture.offsetWidth - viewport.clientWidth / 2
    viewport.scrollTop = top * picture.offsetHeight - viewport.clientHeight / 2
    viewport.focus({preventScroll:true})
  }
}
zoomButton.onclick = picture.onclick = toggleZoom
viewer.querySelector('#exit-viewer').onclick = () => viewer.close()
viewer.querySelector('.shot-nav button:first-child').onclick = () => showShot(shot - 1)
viewer.querySelector('.shot-nav button:last-child').onclick = () => showShot(shot + 1)
viewer.onkeydown = event => {
  if (viewport.classList.contains('zoomed') && event.target === viewport) return
  if (['ArrowLeft', 'ArrowRight'].includes(event.key)) {
    event.preventDefault()
    showShot(shot + (event.key === 'ArrowLeft' ? -1 : 1))
  }
}
let touch
viewport.addEventListener('touchstart', e => {
  touch = e.touches.length === 1 && !viewport.classList.contains('zoomed') ? e.touches[0] : null
}, {passive:true})
viewport.addEventListener('touchend', e => {
  if (!touch) return
  const dx = touch.clientX - e.changedTouches[0].clientX
  if (Math.abs(dx) > 55 && Math.abs(touch.clientY - e.changedTouches[0].clientY) < 50)
    showShot(shot + Math.sign(dx))
  touch = null
}, {passive:true})

export function caseDemo(container, id) {
  if (id < 2) {
    container.innerHTML = '<button class="cta"><svg><use href="#play"/></svg>Play prototype</button>'
    container.querySelector('button').onclick = () => play(id)
    if(id===1){
      const link=document.getElementById('figma-link').cloneNode(true)
      link.removeAttribute('id')
      const actions=document.createElement('div')
      actions.className='prototype-actions'
      actions.append(container.firstElementChild,link)
      container.append(actions)
    }
    const cover=document.createElement('img')
    cover.className='concept-cover'
    cover.src=id===0?'overview.webp':'kesara/desktop.jpg'
    cover.alt=id===0?'Orbit dashboard overview':'Kesarā perfume discovery and shopping experience'
    container.append(cover)
    return
  }
  const {folder,url,shots}=sites[id]
  container.innerHTML = '<a class="cta" target="_blank" rel="noopener" href="'+url+'">Visit live site <svg><use href="#ne"/></svg></a>' +
    '<div class="switches" role="group" aria-label="Website screenshots"></div>' +
    '<button class="shot-preview" aria-label="Expand screenshot"><img alt=""><span><svg><use href="#expand"/></svg></span></button>'
  const preview = container.querySelector('.shot-preview')
  const buttons = shots.map(([file, name, alt], i) => {
    const button = document.createElement('button')
    button.textContent = name
    button.onclick = () => {
      for (const item of buttons) item.setAttribute('aria-pressed', item === button)
      preview.querySelector('img').src = folder + '/' + file + '.webp'
      preview.querySelector('img').alt = alt
      preview.onclick = () => openViewer(id,i)
    }
    container.querySelector('.switches').append(button)
    return button
  })
  buttons[0].click()
}
