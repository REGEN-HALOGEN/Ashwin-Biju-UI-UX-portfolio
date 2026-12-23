import {play,openViewer} from './projects.js'

const demo=document.querySelector('[data-demo]')
const id=Number(demo.dataset.demo)
demo.onclick=()=>id<2?play(id):openViewer(id)
demo.hidden=false
if(matchMedia('(prefers-reduced-motion:reduce)').matches)document.documentElement.classList.add('still')

// Local file previews have no web server to resolve directory links.
if(location.protocol==='file:'){
 for(const link of document.querySelectorAll('a[href^="./"]')){
  link.href='index.html'+link.hash
 }
}
