import {data, CONFIG} from './data.js?v=c746f24cceb0'
import {compare} from './compare.js?v=e4434085df5d'
import {graph} from './graph.js?v=4f09c3d35d23'
import {media} from './media.js?v=fb967efec6bd'
import {results} from './results.js?v=28e8fd0fafb7'

const $ = s => document.querySelector(s)
function group(id, update) {
  const buttons = [...$(id).querySelectorAll('button')]
  function choose(i, call = true) {
    buttons.forEach((b,j) => b.setAttribute('aria-pressed', j === i))
    if (call) update(i, buttons[i].textContent)
  }
  buttons.forEach((b,i) => {
    b.onclick = () => choose(i)
    b.onkeydown = e => {
      const next = {ArrowLeft:i-1, ArrowRight:i+1, Home:0, End:buttons.length-1}[e.key]
      if (next === undefined) return
      e.preventDefault()
      const k = (next + buttons.length) % buttons.length
      buttons[k].focus()
      choose(k)
    }
  })
  return choose
}
if (CONFIG.ARXIV_URL) {
  const link = document.createElement('a')
  link.href = CONFIG.ARXIV_URL
  link.className = 'btn'
  link.id = 'paper'
  link.textContent = 'Paper · arXiv ↗'
  $('#paper').replaceWith(link)
  const figures = link.cloneNode()
  figures.removeAttribute('id')
  figures.removeAttribute('class')
  figures.textContent = 'Paper · Figs. 2–4 for dimensions and equations ↗'
  $('#paper-figures').replaceWith(figures)
}
const nav = $('nav'), menu = $('.menu'), rail = [...document.querySelectorAll('.rail a')]
const links = [...document.querySelectorAll('.links a')]
const sections = [...document.querySelectorAll('main > section')].reverse()
function showMenu(open) {
  menu.setAttribute('aria-expanded', open)
  nav.classList.toggle('opened', open)
}
menu.onclick = () => showMenu(!nav.classList.contains('opened'))
document.addEventListener('click', e => { if (!menu.contains(e.target)) showMenu(false) })
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('opened')) {
    showMenu(false)
    menu.focus()
  }
})
nav.addEventListener('focusout',e => { if (!nav.contains(e.relatedTarget)) showMenu(false) })
rail.forEach((a,i) => a.onkeydown=e=>{
  const n={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:rail.length-1}[e.key]
  if(n===undefined)return
  e.preventDefault()
  rail[(n+rail.length)%rail.length].focus({preventScroll:true})
})
let queued = false
function locate() {
  queued = false
  nav.classList.toggle('scrolled',scrollY>3)
  const id = scrollY+innerHeight >= document.documentElement.scrollHeight-2 ? 'cite' :
    (sections.find(s=>s.getBoundingClientRect().top<=Math.min(innerHeight*.32,270))||sections[0]).id
  const navID = {top:'overview',ablation:'discovery'}[id] || id
  for (const a of [...rail,...links]) {
    const on = a.hash === '#'+(a.closest('aside')?id:navID)
    if (on) a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
  }
  const current=$('.links a[aria-current]')
  $('.links i').style.cssText='width:'+current.offsetWidth+'px;transform:translateX('+current.offsetLeft+'px)'
}
function schedule(){if (!queued) {queued=true; requestAnimationFrame(locate)}}
addEventListener('scroll',schedule,{passive:true})
addEventListener('resize',schedule)
new ResizeObserver(schedule).observe(document.body)
document.fonts.ready.then(locate)
locate()
$('#copy').onclick=async()=>{
  try {await navigator.clipboard.writeText($('pre').textContent);$('#feedback').textContent='Citation copied'}
  catch {getSelection().selectAllChildren($('pre'));$('#feedback').textContent='Selected for manual copy'}
}
if(window.gsap){
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)',()=>{
    for(const el of document.querySelectorAll('.stat strong')){
      const end=el.textContent, number=end.match(/[\d.]+/)[0]
      if(!+number)continue
      el.closest('a').setAttribute('aria-label',el.closest('a').innerText)
      el.dataset.end=end
      const counter={v:0}
      gsap.to(counter,{v:+number,duration:.85,ease:'power3.out',
        onUpdate:()=>el.textContent=end.replace(number,counter.v.toFixed(number.includes('.')?1:0)),
        onComplete:()=>el.textContent=end})
    }
    return ()=>document.querySelectorAll('.stat strong').forEach(el=>{
      if(el.dataset.end)el.textContent=el.dataset.end
    })
  })
}
// A failure in one interactive figure must not suppress the other figures.
for (const run of [media,compare,graph,discovery,results]) {
  try { run($,group,data) }
  catch (error) { console.error('Could not initialize ' + run.name, error) }
}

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
 if(!paused&&visible&&!document.hidden)timer=setTimeout(()=>displayYear((frame+1)%years.length),2450)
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
  const reveal=photo.animate([{opacity:0},{opacity:1}],{duration:paused?220:780,easing:'cubic-bezier(.2,.7,.2,1)'})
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

// Operator choices and matched controls. Only summary labels use derived means.
export function discovery($, group, d) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const rows = split => d.grid.filter(row => row.Split === split)
  const means = rows('T').map(row => {
    const sum = d.ops.reduce((s, key) => s + Math.round(parseFloat(row[key]) * 100), 0)
    return {region: row.Region, mean: (sum / (100 * d.ops.length)).toFixed(2)}
  }).sort((a, b) => b.mean - a.mean)

  $('#region-means').innerHTML = means.map(({region, mean}) =>
    '<div><strong>' + region + '</strong><span><i data-grow style="width:' + mean +
    '%"></i></span><b>' + mean + '</b></div>').join('')

  // Keep the same focus targets while changing validation/test split or metric.
  const grid = $('#pair-grid')
  const terms = {
    AD: '|Δ|', FP: '[F₁, F₂]', SD: 'Δ', FA: '[FP, A]',
    AS: '[A, Δ]', FS: '[FP, Δ]', FULL: '[FP, A, Δ]'
  }
  let split = 'V', metric = 0
  const n = d.ops.length
  let selected = d.ops.indexOf('FULL') * n + d.ops.indexOf('AS')
  const heading = op => '<span title="' + terms[op] + '">' + op + '</span>'
  grid.innerHTML = '<span></span>' + d.ops.map(heading).join('') +
    d.ops.map(op => heading(op) + '<button type="button"></button>'.repeat(n)).join('')
  const cells = [...grid.querySelectorAll('button')]
  function inspect(i, focus = false) {
    selected = i
    cells.forEach((b, k) => {
      b.tabIndex = k === i ? 0 : -1
      b.setAttribute('aria-pressed', String(k === i))
    })
    const region = d.ops[Math.floor(i / n)], boundary = d.ops[i % n]
    const values = rows(split)[Math.floor(i / n)][boundary].split('/').map(v => v.trim())
    $('#pair-value').textContent = region + '/' + boundary + ' · ' +
      (split === 'V' ? 'Validation' : 'Test') + ' F1 ' + values[0] + '% · BF1 ' + values[1] + '%'
    if (focus) cells[i].focus({preventScroll:true})
  }
  cells.forEach((b, i) => {
    b.onclick = () => inspect(i, true)
    b.onkeydown = event => {
      const k = {ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-n,ArrowDown:i+n,Home:0,End:n*n-1}[event.key]
      if (k === undefined) return
      event.preventDefault()
      inspect(Math.max(0, Math.min(k, n*n-1)), true)
    }
  })
  function updateGrid() {
    const scores = rows(split).flatMap(r => d.ops.map(op => r[op].split('/')[metric].trim()))
    const lo = Math.min(...scores), hi = Math.max(...scores)
    cells.forEach((b, i) => {
      const region = d.ops[Math.floor(i/n)], boundary = d.ops[i%n]
      b.textContent = scores[i]
      b.title = region + ' ' + terms[region] + ' / ' + boundary + ' ' + terms[boundary]
      b.setAttribute('aria-label', 'Region ' + region + ', Boundary ' + boundary + ', ' +
        (metric ? 'BF1 ' : 'F1 ') + scores[i] + '%')
      const share = (scores[i] - lo) / (hi - lo)
      b.style.backgroundColor = 'hsl(201 85% ' + (97 - 28 * share) + '%)'
    })
    inspect(selected)
  }
  updateGrid()
  group('#study-split', i => {split = i ? 'T' : 'V'; updateGrid()})
  group('#study-metric', i => {metric = i; updateGrid()})
  group('#study-view', i => {
    $('#study-summary').hidden = i === 1
    $('#study-grid').hidden = i === 0
  })

  const stageNotes = [
    $('#stage-note').textContent,
    'At S2, the Boundary stream still receives fine spatial features. This is the last scale where the Boundary loss directly supervises the encoder.',
    'At S3, broader responses emerge across the changed area. Only the Region stream uses this stage directly.',
    'At S4, coarse spatial context feeds the top-down decoder. WARF-FPN combines it with finer levels to produce the final mask.'
  ]
  group('#feature-stage', i => {
    $('#stage-note').textContent = stageNotes[i]
    $('#boundary-end').hidden = i < 2
    for (const lane of ['region','boundary']) {
      const image = $('#' + lane + '-map')
      image.hidden = lane === 'boundary' && i >= 2
      if (image.hidden) continue
      image.alt = (lane === 'region' ? 'Region' : 'Boundary') + ' activation at S' + (i+1)
      image.src = './static/images/' + (lane === 'region' ? 'full' : 'boundary') + '_s' + (i+1) + '.webp'
      if (!reduce.matches) image.animate([{opacity:.55},{opacity:1}], {duration:200})
    }
  })

  const valueBar = value => '<i data-rise style="height:' + value + '%"><b>' + value + '</b></i>'
  $('#gradient-bars').innerHTML = d.controls.map(r =>
    '<div><div>' + valueBar(r['T.F1']) + valueBar(r['T.BF1@2']) + '</div><small>' +
    r.Variant + '</small>' + r.Configuration + '</div>').join('')
  const steps = ['Baseline','+ WARF-FPN','+ FULL','+ R-Mod','+ Bnd','+ Grad']
  const paramsMax = Math.max(...d.components.map(r => +r.Params_M))
  $('#build-steps tbody').innerHTML = d.components.map((r,i) =>
    '<tr><th scope="row"><span>' + r.Variant + '</span>' + steps[i] + '</th>' +
    ['T.F1','T.BF1','Params_M'].map(k => {
      const pct = k === 'Params_M' ? 100 * r[k] / paramsMax : +r[k]
      return '<td>' + r[k] + '<span class="build-track"><i data-grow style="width:' + pct + '%"></i></span></td>'
    }).join('') + '</tr>').join('')

  if (window.gsap && 'IntersectionObserver' in window) {
    const mm = window.gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const g = window.gsap
      const boxes = [...document.querySelectorAll('[data-study-animation]')]
      const timelines = new Map()
      const observer = new IntersectionObserver(entries => {
        for (const e of entries) {
          if (e.intersectionRatio < .2) continue
          timelines.get(e.target).play()
          observer.unobserve(e.target)
        }
      }, {threshold:.2})
      for (const box of boxes) {
        const timeline = g.timeline({paused:true, defaults:{duration:.85,ease:'power3.out'}})
        const grow = box.querySelectorAll('[data-grow]')
        timeline.fromTo(grow,{scaleX:0},{scaleX:1},0)
        box.querySelectorAll('[data-rise]').forEach(el =>
          timeline.fromTo(el,{height:'0%'},{height:el.style.height},0))
        box.querySelectorAll('[data-arc]').forEach(el =>
          timeline.fromTo(el,{attr:{'stroke-dasharray':'0 100'}},
            {attr:{'stroke-dasharray':el.dataset.arc+' 100'}},0))
        timelines.set(box,timeline)
        observer.observe(box)
      }
      return () => observer.disconnect()
    })
  }
}
