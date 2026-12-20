import {data, CONFIG} from './data.js?v=b414a4ebfb01'
import {compare} from './compare.js?v=e4434085df5d'
import {graph} from './graph.js?v=4f09c3d35d23'
import {media} from './media.js?v=fb967efec6bd'
import {results} from './results.js?v=6bb97f1e6d20'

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
for (const run of [media,compare,boundaryLab,graph,sensitivity,discovery,gradientPath,results]) {
  try { run($,group,data) }
  catch (error) { console.error('Could not initialize ' + run.name, error) }
}


// Five decoded sheets are shared by all fifteen sites. The grid never moves.
function earthGallery(){
  const grid = $('.mosaic'), tiles = [...grid.children], motion = $('#motion')
  const gallery = $('#earth-gallery'), slider = gallery.querySelector('input')
  const sheets = grid.dataset.atlases.split(' ')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const cache = new Map()
  const layer = n => 'url("' + sheets[n] + '")'
  function load(n){
    if (!cache.has(n)) {
      const photo = new Image()
      photo.src = sheets[n]
      cache.set(n,photo.decode().then(()=>photo).catch(err=>{cache.delete(n);throw err}))
    }
    return cache.get(n)
  }
  let paused = reduce.matches || !!navigator.connection?.saveData
  let visible = false, timer, generation = 0, tick = 0
  const frame = tiles.map(()=>4)
  // Sweep one diagonal at a time. The middle and lower rows run at half speed.
  const cadence = 950, step = cadence/5
  const phases = tiles.map((_,i)=>(i%5 + 2*Math.floor(i/5))%5)
  function play(){
    clearTimeout(timer)
    const token = ++generation
    for (const a of grid.getAnimations({subtree:true})) a.finish()
    motion.title = paused ? 'Play background' : 'Pause background'
    motion.setAttribute('aria-label',motion.title)
    motion.querySelector('path').setAttribute('d',paused?'M4 2v12l10-6z':'M3 2h3v12H3zm7 0h3v12h-3z')
    if (paused || !visible || document.hidden || gallery.open) return
    timer = setTimeout(()=>advance(token),cadence)
  }
  async function advance(token){
    const start = performance.now()
    const cells = tiles.map((_,i)=>i).filter(i=>phases[i]===tick%5 &&
      (i<5 || Math.floor(tick/5)%2===(i<10?0:1)))
    try {
      await Promise.all(cells.map(i=>load((frame[i]+1)%5)))
    } catch {
      if (token===generation) {paused = true;play()}
      return
    }
    if (token!==generation) return
    for (const i of cells){
      const tile = tiles[i], old = tile.firstElementChild
      frame[i] = (frame[i]+1)%5
      const fresh = document.createElement('i')
      fresh.style.backgroundImage = layer(frame[i])
      tile.append(fresh)
      if (reduce.matches) old.remove()
      else fresh.animate([{opacity:0},{opacity:1}],{duration:520,easing:'ease-in-out'}).onfinish=()=>old.remove()
    }
    tick++
    timer = setTimeout(()=>advance(token),Math.max(50,step-(performance.now()-start)))
  }
  motion.onclick=()=>{paused=!paused;play()}
  reduce.onchange=()=>{if(reduce.matches){paused=true;play()}}
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;play()}).observe(grid)
  document.addEventListener('visibilitychange',play)
  play()

  // This view has its own manual timeline. Dates are specific to each site.
  let request = 0
  $('#open-atlas').onclick=()=>{
    gallery.showModal()
    gallery.scrollTop=0
    play()
  }
  gallery.onclose=play
  slider.oninput=async()=>{
    const token = ++request, n = +slider.value, status = $('#atlas-status')
    slider.setAttribute('aria-valuetext',(n+1)+' of 5')
    status.textContent=''
    try {await load(n)}
    catch {
      if(token===request) status.textContent='Could not load this observation. The previous images are still shown.'
      return
    }
    if (token!==request) return
    for (const link of gallery.querySelectorAll('[data-years]')){
      link.querySelector('i').style.backgroundImage = layer(n)
      link.querySelector('time').textContent = link.dataset.years.split(' ')[n]
    }
  }
}
earthGallery()
// The teaching example uses an artificial footprint, separate from all measured data.
function boundaryLab($,group) {
  const W=104, H=64, size=W*H
  const shift=$('#roof-shift')
  let tolerance=2

  function roof(dx,omit=false) {
    const mask=new Uint8Array(size)
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const u=x-dx
      mask[y*W+x]= (u>=12 && u<78 && y>=13 && y<37) ||
                    (!omit && u>=12 && u<34 && y>=37 && y<54) ||
                    (u>=52 && u<78 && y>=37 && y<48) ||
                    (u>=38 && u<63 && y>=7 && y<13)
    }
    return mask
  }

  // A summed-area table gives the count of "on" pixels in each square window.
  function morph(mask,r,band=false) {
    const stride=W+1, sums=new Int32Array(stride*(H+1))
    for(let y=0;y<H;y++){
      let row=0
      for(let x=0;x<W;x++){
        row+=mask[y*W+x]
        sums[(y+1)*stride+x+1]=row+sums[y*stride+x+1]
      }
    }
    const result=new Uint8Array(size),area=(2*r+1)**2
    for(let y=0;y<H;y++)for(let x=0;x<W;x++) {
      const top=Math.max(0,y-r)*stride,bottom=Math.min(H,y+r+1)*stride
      const left=Math.max(0,x-r),right=Math.min(W,x+r+1)
      const count=sums[bottom+right]-sums[bottom+left]-sums[top+right]+sums[top+left]
      result[y*W+x]=count>0 && (!band || count<area)
    }
    return result
  }
  const truth=roof(0), ref=morph(truth,2,true)
  const pixels=mask=>mask.reduce((n,v)=>n+v,0)
  const overlap=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0)
  const pct=x=>(x*100).toFixed(2)+'%'
  function draw(id,paint) {
    const ctx=$(id).getContext('2d'), frame=ctx.createImageData(W,H)
    for(let i=0;i<size;i++) {
      const rgb=paint(i)
      if(!rgb)continue
      frame.data[4*i]=rgb>>16
      frame.data[4*i+1]=(rgb>>8)&255
      frame.data[4*i+2]=rgb&255
      frame.data[4*i+3]=255
    }
    ctx.putImageData(frame,0,0)
  }
  function score() {
    const omit=$('#bf-wing').getAttribute('aria-pressed')==='true'
    const dx=Number(shift.value),pred=roof(dx,omit),edge=morph(pred,2,true)
    const nearTruth=morph(ref,tolerance), nearPred=morph(edge,tolerance)
    const f1=2*overlap(pred,truth)/(pixels(pred)+pixels(truth))
    // Neither band is empty for the slider's range of valid translations.
    const p=overlap(edge,nearTruth)/pixels(edge), r=overlap(ref,nearPred)/pixels(ref)
    const bf1=p+r ? 2*p*r/(p+r) : 0
    draw('#roof-fill',i=>truth[i] ? (pred[i]?0x0369a1:0xc2410c) : pred[i]?0x7dd3fc:0)
    draw('#roof-edge',i=>{
      if(edge[i] || ref[i])return (edge[i] && nearTruth[i] || ref[i] && nearPred[i]) ? 0xf97316:0x1e293b
      return truth[i]?0xe2e8f0:0
    })
    $('#pixel-f1').textContent=pct(f1)
    $('#edge-f1').textContent=pct(bf1)
    $('#bp').textContent=pct(p)
    $('#br').textContent=pct(r)
    $('#shift-readout').textContent=dx+' px'
    shift.setAttribute('aria-valuetext',dx+' pixels')
    $('#bf-reading').textContent=(omit ? 'The predicted roof is missing a wing. The exposed edge also adds a new predicted boundary.' :
      !dx ? 'The masks coincide. Every changed pixel and every band pixel matches.' :
      dx<=tolerance ? 'All boundary pixels still have a match within tolerance, even though the masks differ.' :
      'The two roofs have the same area. Some edges now fall outside the '+tolerance+' px tolerance.')+
      ' Simulated F1 '+pct(f1)+' · BF1 '+pct(bf1)+'.'
  }
  const select=group('#bf-radius',i=>{tolerance=[1,2,6][i];score()})
  shift.oninput=score
  const wing=$('#bf-wing')
  function toggleWing(on){
    wing.setAttribute('aria-pressed',on)
    wing.textContent=on?'Restore wing':'Remove wing'
  }
  wing.onclick=()=>{toggleWing(wing.getAttribute('aria-pressed')!=='true');score()}
  $('#bf-reset').onclick=()=>{shift.value=5;toggleWing(false);select(1)}
  score()
}

function gradientPath($,group,d) {
  const root=$('#gradient-path')
  const descriptions=[
    'The boundary loss is switched off. Only the Region objective and its side losses train the shared features.',
    'The Boundary head learns from S1 and S2. Its gradient stops before the encoder, leaving the shared features under Region supervision.',
    'The Boundary loss also updates the stem, S1 and S2. The Region decoder uses these shared features after the auxiliary head is removed.'
  ]
  group('#gradient-mode',i=>{
    const row=d.controls[i]
    root.dataset.control=row.Variant
    $('#gradient-explain').textContent=descriptions[i]
    $('#route-note').textContent=['No boundary loss','Gradient stopped','Gradient reaches encoder'][i]
    $('#gradient-score').textContent=row['T.BF1@2']+'% BF1'
    $('#gradient-f1').textContent=row['T.F1']+'% F1'
    for(const [j,el] of [...document.querySelectorAll('#gradient-bars > div')].entries())
      el.classList.toggle('gradient-focus',i===j)
  })(2)
}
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
    AD: 'A', FP: '[F₁, F₂]', SD: 'Δ', FA: '[FP, A]',
    AS: '[A, Δ]', FS: '[FP, Δ]', FULL: '[FP, A, Δ]'
  }
  // Show which feature channels are concatenated before projection.
  const inputs = {
    AD: 'A', FP: '12', SD: 'Δ', FA: '12A', AS: 'AΔ', FS: '12Δ', FULL: '12AΔ'
  }
  const definitions = {
    AD: 'Absolute difference · How much each feature changed, regardless of direction.',
    FP: 'Feature pair · Keeps both dates so the model can compare their appearance.',
    SD: 'Signed difference · Preserves which features increased and which decreased.',
    FA: 'Features and absolute difference · Adds the size of each change to both dates.',
    AS: 'Absolute and signed differences · Combines size and direction. The Boundary stream uses AS at S1 and S2.',
    FS: 'Features and signed difference · Adds the direction of change to both dates.',
    FULL: 'Full representation · Both dates, change magnitude and direction. The Region stream uses FULL at all four scales.'
  }
  const channels = [...document.querySelectorAll('.operator-channels span')]
  const choice = label => '<button type="button" aria-pressed="false">' + label + '</button>'
  $('#operator-key').innerHTML = d.ops.map(choice).join('')
  group('#operator-key', i => {
    const op = d.ops[i]
    $('#operator-meaning').textContent = definitions[op]
    channels.forEach((el,k) => el.classList.toggle('included', inputs[op].includes('12AΔ'[k])))
    $('#operator-formula').textContent = op + ' = ' + terms[op]
  })(d.ops.indexOf('FULL'))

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

  // Each objective has a separate percentile ranking. Do not compare the scores.
  const criteria = {
    'Region accuracy': 'F1 across all four evaluations',
    'Boundary accuracy': 'BF1 across all four evaluations',
    'Cross-dataset transfer': 'F1 and BF1 on the two transfer targets',
    'Overall balanced': 'F1 and BF1 across all four evaluations'
  }
  const sources = [
    ['Validation','DSIFN validation'], ['Test','DSIFN test'],
    ['SYSU-CD','SYSU-CD transfer'], ['LEVIR-CD+','LEVIR-CD+ transfer']
  ]
  $('#application-choice').innerHTML = d.selection.map(row => choice(row.Application)).join('')
  group('#application-choice', i => {
    const row = d.selection[i]
    const [r,b] = row.Pair.split('/')
    const key = row.Application
    $('#application-readout').innerHTML =
      '<div class="app-criterion">Ranked by ' + criteria[key] +
      ' · Normalized percentile <b>' + row.Score + '</b></div>' +
      '<div class="app-values"><div><span>Region / Boundary</span>' +
      '<b><span>' + r + '</span> / <span>' + b + '</span></b></div>' +
      sources.map(([source,label],j) => {
        const [f,bf] = row[source].split('/')
        const active = j >= 2 || key !== 'Cross-dataset transfer'
        const value = (v, used) => active && used ? '<strong>' + v + '</strong>' : v
        return '<div><span>' + label + '</span><b>' + value(f,key !== 'Boundary accuracy') +
          ' / ' + value(bf,key !== 'Region accuracy') + '</b></div>'
      }).join('') + '</div><div class="app-unit">F1 / BF1 (%) · Bold scores contribute to this ranking</div>'
  })(d.selection.findIndex(row => row.Application === 'Overall balanced'))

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
  const steps = ['Baseline','+ WARF-FPN','+ FULL','+ Region gate','+ Boundary','+ Gradients']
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
// Call before discovery() so its shared study observer animates the decoder bars.
export function sensitivity($,group,d){
  const best = (rows,key) => rows.reduce((a,b)=>+b[key]>+a[key]?b:a)
  const top = best(d.decoder,'T.BF1')
  $('#decoder-study tbody').innerHTML = d.decoder.map(row=>{
    const bf = row['T.BF1']
    const bar = '<span aria-hidden="true"><i data-grow style="width:'+100*bf/top['T.BF1']+'%"></i></span>'
    return '<tr class="'+(row===top?'peak':'')+'"><th scope="row"><span>'+row.Variant+'</span>'+
      (row.Decoder==='MRF'?'Multiple fields':row.Decoder==='ARF'?'Adaptive fields':row.Decoder)+'</th><td>'+row['T.F1']+'</td><td><div>'+bar+bf+'</div></td></tr>'
  }).join('')
  const plain = d.decoder.find(r=>r.Decoder==='WARF-FPN')
  $('#decoder-conclusion').innerHTML = 'With deep supervision (DS), WARF-FPN reaches <strong>'+
    top['T.BF1']+'% BF1</strong> compared with '+plain['T.BF1']+'% for the same decoder without it.'

  const series = d.weights
  const metrics = ['T.BF1@2','T.F1','T.IoU']
  const labels = ['BF1','F1','IoU']
  const list = $('#weight-plot ol')
  const line = $('#weight-plot path')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  list.innerHTML = series.map(row=>'<li><span>'+row.lambda_B+'</span> <b></b><i aria-hidden="true"></i></li>').join('')
  const marks = [...list.querySelectorAll('b')]
  const dots = [...list.querySelectorAll('i')]
  let current, target, tween, observer

  // The solid path and dots share coordinates for the entire tween. No dash
  // lengths depend on the ratio between the SVG viewBox and its screen size.
  function draw(y){
    current = y
    line.setAttribute('d', 'M'+y.map((v,i)=>(2*i+1)+' '+v).join(' L'))
    dots.forEach((dot,i)=>{ dot.style.top = y[i]+'%' })
  }
  function move(start,duration){
    tween?.kill()
    if(!window.gsap || reduce.matches || !start) return draw(target)
    const progress = {t:0}
    tween = window.gsap.to(progress,{
      t:1,duration,ease:'power3.out',
      onUpdate:()=>draw(start.map((v,i)=>v+(target[i]-v)*progress.t)),
      onComplete:()=>draw(target)
    })
  }
  function plot(index){
    observer?.disconnect()
    const metric = metrics[index], values = series.map(r=>+r[metric])
    const min = Math.min(...values), max = Math.max(...values)
    target = values.map(v=>88-(v-min)*64/(max-min))
    list.setAttribute('aria-label','Boundary weight and test '+labels[index]+' (%)')
    marks.forEach((mark,i)=>{
      mark.textContent = series[i][metric]
      mark.parentElement.classList.toggle('peak',values[i]===max)
    })
    move(current,.45)
  }
  const peak = best(series,metrics[0])
  $('#weight-conclusion').innerHTML = 'All three scores peak at <strong>λ<sub>B</sub> = '+
    peak.lambda_B+'</strong>. Higher weights give the edge loss more influence, but none improves on that BF1.'
  group('#weight-metric',i=>plot(i))
  plot(0)
  if(window.gsap && !reduce.matches && 'IntersectionObserver' in window){
    observer = new IntersectionObserver(entries=>{
      if(!entries.some(entry=>entry.intersectionRatio>=.2)) return
      observer.disconnect()
      move(target.map(()=>88),.85)
    }, {threshold:.2})
    observer.observe($('#weight-plot'))
  }
  reduce.addEventListener('change',()=>{
    if(reduce.matches){
      observer?.disconnect()
      tween?.kill()
      draw(target)
    }
  })
}
