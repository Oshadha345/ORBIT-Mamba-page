import {CONFIG} from './data.js'
import {compare} from './compare.js'
import {graph} from './graph.js'
import {results} from './results.js'
import {media} from './media.js'
const $=s=>document.querySelector(s)
function group(id,update){
 const buttons=[...$(id).querySelectorAll('button')]
 function choose(i,call=true){
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
  if(call)update(i,buttons[i].textContent)
 }
 buttons.forEach((b,i)=>{
  b.onclick=()=>choose(i)
  b.onkeydown=e=>{
   const j={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:buttons.length-1}[e.key]
   if(j===undefined)return
   e.preventDefault()
   const k=(j+buttons.length)%buttons.length
   buttons[k].focus();choose(k)
  }
 })
 return choose
}
if(CONFIG.ARXIV_URL){const a=document.createElement('a');a.href=CONFIG.ARXIV_URL;a.textContent='arXiv ↗';$('.actions').append(a)}
for(const run of [compare,graph,results,media])run($,group)
function openHash(){
 const el=document.getElementById(location.hash.slice(1))
 if(el?.matches('details')){el.open=true;el.scrollIntoView()}
}
onhashchange=openHash;openHash()
for(const id of ['expand','collapse'])$('#'+id).onclick=()=>document.querySelectorAll('#audit details').forEach(d=>d.open=id==='expand')
let closed=[]
onbeforeprint=()=>{closed=[...document.querySelectorAll('details:not([open]):not(.mobile)')];closed.forEach(d=>d.open=true)}
onafterprint=()=>closed.forEach(d=>d.open=false)
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('pre').textContent);$('#feedback').textContent='Citation copied'}
 catch{getSelection().selectAllChildren($('pre'));$('#feedback').textContent='Selected for manual copy'}
}
document.addEventListener('click',e=>{if(!e.target.closest('.mobile summary'))$('.mobile').open=false})
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('.mobile').open=false})

$('#inspect').onclick=()=>$('#dates').showModal()
$('#dates button').onclick=()=>$('#dates').close()

// A single reading position drives both navigation surfaces, including short sections.
const sections=[...document.querySelectorAll('main > section')]
const jumps=[...document.querySelectorAll('.rail a')]
const primary=[...document.querySelectorAll('nav .links a,nav .mobile a')]
const parents={qualitative:'evidence',transfer:'evidence'}
let active='',queued=false
function locate(){
 queued=false
 const index=window.scrollY+innerHeight>=document.documentElement.scrollHeight-2
   ? sections.length-1
   : Math.max(0,sections.findLastIndex(s=>s.getBoundingClientRect().top<=Math.min(innerHeight*.35,270)))
 const id=sections[index].id
 if(id===active)return
 active=id
 for(const a of [...primary,...jumps]){
  const target=a.closest('.links')?parents[id]||id:id
  if(a.hash==='#'+target)a.setAttribute('aria-current','location')
  else a.removeAttribute('aria-current')
 }
 $('.mobile summary span').textContent=jumps[index].textContent
}
function schedule(){
 if(!queued){queued=true;requestAnimationFrame(locate)}
}
addEventListener('scroll',schedule,{passive:true})
addEventListener('resize',schedule)
new ResizeObserver(schedule).observe(document.body)
locate()
jumps.forEach((a,i)=>a.onkeydown=e=>{
 const n={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:jumps.length-1}[e.key]
 if(n===undefined)return
 e.preventDefault()
 jumps[(n+jumps.length)%jumps.length].focus({preventScroll:true})
})

// Swap registered ASTER observations beneath the same fixed screen grid.
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const cover=$('.cover'),coast=$('.coast'),motion=$('#motion')
const years=[...document.querySelectorAll('[data-year]')]
let frame=years.length-1,visible=false,paused=reduce.matches||!!navigator.connection?.saveData
let timer,version=0
function playback(){
 clearTimeout(timer)
 const action=paused?'Play background':'Pause background'
 motion.title=action
 motion.setAttribute('aria-label',action)
 motion.textContent=paused?'▶':'Ⅱ'
 if(!paused&&visible&&!document.hidden)timer=setTimeout(()=>displayYear((frame+1)%years.length),4400)
}
async function displayYear(i){
 const token=++version
 const photo=new Image()
 photo.alt=''
 photo.src='./static/images/coast-'+years[i].dataset.year+'.webp'
 try{await photo.decode()}catch{if(token===version){paused=true;playback()}return}
 if(token!==version)return
 coast.getAnimations({subtree:true}).forEach(a=>a.cancel())
 const previous=coast.lastElementChild
 coast.replaceChildren(previous,photo)
 if(!reduce.matches){
  const reveal=photo.animate([{opacity:0},{opacity:1}],{duration:paused?260:1450,easing:'cubic-bezier(.2,.7,.2,1)'})
  reveal.onfinish=()=>previous.remove()
 }else previous.remove()
 frame=i
 years.forEach((b,k)=>b.setAttribute('aria-pressed',i===k))
 playback()
}
years.forEach((b,i)=>b.onclick=()=>{paused=true;playback();displayYear(i)})
motion.onclick=()=>{paused=!paused;version++;playback();if(!paused)displayYear((frame+1)%years.length)}
reduce.onchange=()=>{if(reduce.matches){paused=true;version++;coast.getAnimations({subtree:true}).forEach(a=>a.finish());playback()}}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;playback()}).observe(cover)
document.addEventListener('visibilitychange',playback)
playback()
