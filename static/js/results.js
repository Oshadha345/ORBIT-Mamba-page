import {data as d} from './data.js?v=c746f24cceb0'

const datasets=['DSIFN-CD','LEVIR-CD+','SYSU-CD','WHU-CD']
const ours='ORBIT-Mamba'
const metrics=['BF1','F1','OA']
const competitors=['BIT','CGNet','EGAFNet','ChangeMamba','MambaRefine-CD','SAM-Mamba (B+)','PeftCD-SAM2-LoRA']
const whu=new Map(d.whu.map(r=>[r.Method,r]))
function value(row,set,metric){
  return set==='WHU-CD'?whu.get(row.Method)[metric]:row[set+'.'+metric]
}
function track(percent){
  return `<span class="bench-track" aria-hidden="true"><i style="width:${percent}%"></i></span>`
}
function bar(name,score,max,className){
  return `<div class="bench-rank ${className}"><span>${name}</span>${track(score*100/max)}<b>${score}</b></div>`
}
const calm=matchMedia('(prefers-reduced-motion: reduce)')
const gs=window.gsap
function grow(el,transition=false){
  const bars=el.querySelectorAll('.bench-track i')
  if(!gs||!bars.length)return
  if(calm.matches){gs.set(bars,{scaleX:1});return}
  if(!transition)gs.set(bars,{scaleX:0})
  gs.to(bars,{scaleX:1,duration:transition ? .45 : .85,ease:'power3.out',overwrite:true})
}
const seen=new WeakSet()
const reveal=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.intersectionRatio>=.2){
    const el=e.target
    seen.add(el)
    reveal.unobserve(el)
    grow(el)
  }
},{threshold:.2})
function observe(el){
  if(!gs||calm.matches){seen.add(el);return}
  gs.set(el.querySelectorAll('.bench-track i'),{scaleX:0})
  reveal.observe(el)
}
calm.addEventListener('change',()=>{
  if(calm.matches&&gs){
    const bars=document.querySelectorAll('#results .bench-track i')
    gs.killTweensOf(bars)
    gs.set(bars,{scaleX:1})
  }
})

function rankings($,group){
  const container=$('#bench-cards')
  let selected=0,metric=metrics[0]
  const cards=datasets.map(set=>{
    const el=document.createElement('article')
    el.className='card'
    el.innerHTML=`<div class="bench-heading"><h3>${set}</h3><span></span></div><div class="bench-bars"></div><p class="bench-sub"></p>`
    container.append(el)
    return el
  })
  function paint(index,prior){
    const set=datasets[index],card=cards[index],list=card.querySelector('.bench-bars')
    const previous=prior || widths(card)
    const rows=d.main.map(r=>({name:r.Method,score:value(r,set,metric)})).sort((a,b)=>b.score-a.score).slice(0,10)
    const own=rows.find(r=>r.name===ours),other=rows.find(r=>r.name!==ours)
    const first=+own.score>=+other.score
    const note=card.querySelector('p')
    note.innerHTML=set==='SYSU-CD'&&metric==='BF1'
      ? 'ORBIT-Mamba leads MambaRefine-CD by <strong>3.59 pp</strong>.'
      : first?`ORBIT-Mamba leads at <strong>${own.score}%</strong>, followed by ${other.name} at ${other.score}%.`
      : `ORBIT-Mamba ranks second at <strong>${own.score}%</strong>, behind ${other.name} at ${other.score}%.`
    card.querySelector('.bench-heading span').textContent=metric+' (%) ↑'
    list.innerHTML=rows.map(({name,score})=>bar(name,score,100,name===ours?first?'win':'orbit':name===other.name?'rival':'')).join('')
    if(!seen.has(list))observe(list)
    else if(gs&&!calm.matches){
      const bars=list.querySelectorAll('i')
      gs.set(bars,{scaleX:(i,el)=>(previous[i]||0)/Math.max(1,el.offsetWidth)})
      grow(list,true)
    }
  }
  const widths=card=>[...card.querySelectorAll('.bench-bars i')].map(i=>i.getBoundingClientRect().width)
  function draw(){
    const before=cards.map(widths)
    const visible=before.find(row=>row[0]>0)
    container.classList.toggle('bench-single',!!selected)
    cards.forEach((card,i)=>{
      card.hidden=!!selected&&i!==selected-1
      if(card.hidden)return
      if(selected&&visible&&!seen.has(card.querySelector('.bench-bars'))){
        reveal.unobserve(card.querySelector('.bench-bars'))
        seen.add(card.querySelector('.bench-bars'))
      }
      paint(i,before[i][0]?before[i]:visible)
    })
  }
  group('#bench-data',i=>{selected=i;draw()})
  group('#bench-metric',i=>{metric=metrics[i];draw()})
  draw()
}

function comparison($){
  const cols=[r=>r.Params_M,r=>r.FPS,...datasets.flatMap(ds=>['F1','BF1'].map(metric=>r=>value(r,ds,metric)))]
  const best=cols.map((get,i)=>(i===0?Math.min:Math.max)(...d.main.map(get)))
  function row(r){
    const main=r.Method===ours
    return `<tr class="${main?'bench-ours':''}"><th scope="row">${r.Method}${main?' (Ours)':''}</th>${cols.map((get,i)=>{
      const score=get(r)
      return `<td class="${+score===best[i]?'bench-best':''}">${score}${i>1?track(score):''}</td>`
    }).join('')}</tr>`
  }
  const initial=$('#bench-eight'),others=$('#bench-others')
  initial.innerHTML=[...competitors,ours].map(name=>row(d.main.find(r=>r.Method===name))).join('')
  others.innerHTML=d.main.filter(r=>r.Method!==ours&&!competitors.includes(r.Method)).map(row).join('')
  for(const row of initial.rows)observe(row)
  const btn=$('#bench-expand')
  btn.onclick=()=>{
    others.hidden=!others.hidden
    btn.setAttribute('aria-expanded',!others.hidden)
    btn.textContent=others.hidden?'Show all 25 evaluated methods':'Show selected methods'
    if(!others.hidden){
      for(const row of others.rows)if(!seen.has(row))observe(row)
      if(!calm.matches)others.animate([{opacity:0},{opacity:1}],350)
    }else if(btn.getBoundingClientRect().top<0)btn.scrollIntoView({block:'nearest'})
  }
}

const svg=(label,h,content)=>`<svg viewBox="0 0 460 ${h}" role="group" aria-label="${label}" text-anchor="middle" font-size="14">${content}</svg>`
const text=(x,y,label,color='#475569',anchor='middle')=>`<text x="${x}" y="${y}" fill="${color}" text-anchor="${anchor}">${label}</text>`
const line=(d,stroke='#E5EAF1',dash='',width=1)=>`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-dasharray="${dash||'none'}"/>`
function geometry($){
  const rows=d.structural.filter(r=>r.Dataset==='WHU-CD').reverse()
  const colors=['#047857','#0369A1','#7C8799','#B45309']
  const tolerances=[1,2,6],x=t=>40+(t-1)*73,y=v=>224-(v-50)*5.2
  let g=''
  for(const k of [50,60,70,80])g+=text(15,y(k)+4,k)+line('M35 '+y(k)+'H430')
  for(const t of tolerances)g+=text(x(t),248,t+' px')
  rows.forEach((r,i)=>{
    const points=tolerances.map(t=>[x(t),y(r['BF1-C@'+t])])
    g+=line('M'+points.join('L'),colors[i],['','','6 4','2 3'][i],i?2:3.5)
    points.forEach(([cx,cy],j)=>{
      const v=r['BF1-C@'+tolerances[j]]
      g+=`<circle cx="${cx}" cy="${cy}" r="4.5" fill="${colors[i]}" stroke="white" stroke-width="1.5"><title>${r.Method} · ${v}%</title></circle>`
      if(!i)g+=text(cx,cy-12,v,colors[i])
    })
  })
  $('#bench-curve').innerHTML=svg('WHU-CD boundary F1 on changed tiles by matching tolerance',260,g)+
    '<div class="bench-key">'+rows.map((r,i)=>`<div><b style="color:${colors[i]}">●</b> ${r.Method}<span>${tolerances.map(t=>r['BF1-C@'+t]).join(' · ')}</span></div>`).join('')+'</div>'
}

function transfer($,group){
  const box=$('#bench-transfer-grid')
  const keys=d.ops.flatMap(r=>d.ops.map(b=>r+'/'+b))
  box.innerHTML='<small>Region ↓ · Boundary →</small>'+
    '<div><b></b>'+d.ops.map(c=>'<b>'+c+'</b>').join('')+'</div>'+
    d.ops.map(r=>'<div><b>'+r+'</b>'+d.ops.map(b=>
      '<button tabindex="-1" aria-label="'+r+' / '+b+'"></button>'
    ).join('')+'</div>').join('')
  const buttons=[...box.querySelectorAll('button')]
  let selected=keys.indexOf('FULL/AS')
  let target='SYSU-CD',metric='F1'
  function paint(){
    buttons.forEach((btn,i)=>{
      const v=d.transfer[target][metric][keys[i]]
      const intensity=Math.round(100*v/50)
      btn.textContent=v
      btn.setAttribute('aria-label',keys[i]+' · '+v+'%')
      btn.style.background='hsl(202 64% '+(97-intensity*.75)+'%)'
      btn.style.color=intensity>73?'white':'#000'
    })
    pin(selected,false)
  }
  group('#bench-destination',(i,name)=>{target=name;paint()})
  group('#bench-score',(i,name)=>{metric=name;paint()})
  function pin(i,focus){
    selected=i
    const name=keys[i]
    buttons.forEach((b,k)=>{b.tabIndex=i===k?0:-1;b.setAttribute('aria-pressed',k===i)})
    if(focus)buttons[i].focus()
    $('#bench-readout').innerHTML=`<b>${name} · F1 / BF1 (%)</b><br>`+['SYSU-CD','LEVIR-CD+'].map(ds=>ds+' · '+d.transfer[ds].F1[name]+' / '+d.transfer[ds].BF1[name]).join('<br>')
  }
  buttons.forEach((b,i)=>{
    b.onclick=()=>pin(i,true)
    b.onkeydown=e=>{
      const n={ArrowLeft:i-1,ArrowRight:i+1,ArrowDown:i+7,ArrowUp:i-7}[e.key]
      if(n!==undefined){e.preventDefault();pin(Math.max(0,Math.min(48,n)),true)}
    }
  })
  paint()
}


function scatter($){
  const x=v=>42+380*Math.log(v/5)/Math.log(40),y=v=>275-(v-35)*6
  const score=r=>r['DSIFN-CD.F1']
  let g=text(235,326,'Throughput (pairs/s, log scale) ↑')
  for(const k of [35,45,55,65,70])g+=text(14,y(k)+5,k)+line('M35 '+y(k)+' H432')
  for(const k of [5,10,20,50,100,200])g+=text(x(k),299,k)
  const front=d.front.map(name=>d.main.find(r=>r.Method===name))
  g+=line('M'+front.map(r=>x(r.FPS)+','+y(score(r))).join('L'),'#334155','5 4',1.7)
  const labels=[[190,31],[315,28],[384,64],[397,99],[420,130],[327,196],[401,218]]
  front.forEach((r,i)=>{
    const cx=x(r.FPS),cy=y(score(r)),[tx,ty]=labels[i]
    g+=line('M'+cx+' '+cy+'L'+tx+' '+(ty>cy?ty-14:ty+5),'#94A3B8')
    g+=text(tx,ty,r.Method,i?'#334155':'#047857')
  })
  d.main.forEach(r=>{
    const mark=r.Method===ours?'<path fill="#059669" stroke="#fff" d="M0 -12L3 -4L12 -4L5 2L8 11L0 5L-8 11L-5 2L-12 -4L-3 -4Z"/>'
      :`<circle r="4.8" stroke="#fff" fill="${d.front.includes(r.Method)?'#0369A1':'#94A3B8'}"/>`
    g+=`<g role="button" aria-label="${r.Method}, ${r.FPS} FPS, ${score(r)}% F1" transform="translate(${x(r.FPS)} ${y(score(r))})" tabindex="-1"><circle r="8" fill="transparent"/>${mark}</g>`
  })
  $('#bench-scatter').innerHTML=svg('DSIFN-CD efficiency chart. Use arrow keys to inspect methods.',338,g)
  const marks=$('#bench-scatter').querySelectorAll('g')
  function pin(i,focus){
    const r=d.main[i]
    marks.forEach((m,j)=>{m.tabIndex=i===j?0:-1;m.setAttribute('aria-pressed',i===j)})
    if(focus)marks[i].focus()
    $('#bench-inspect').textContent=`${r.Method} · ${r.FPS} FPS · ${score(r)}% F1`
  }
  marks.forEach((m,i)=>{
    m.onclick=()=>pin(i,true)
    m.onpointerenter=e=>{if(e.pointerType==='mouse')pin(i,false)}
    m.onkeydown=e=>{
      const n={ArrowLeft:i-1,ArrowRight:i+1,Enter:i,' ':i}[e.key]
      if(n!==undefined){e.preventDefault();pin((n+marks.length)%marks.length,true)}
    }
  })
  pin(d.main.findIndex(r=>r.Method===ours),false)
}

export function results($,group){
  rankings($,group)
  comparison($)
  geometry($)
  transfer($,group)
  scatter($)
  const area=$('#bench-errors')
  const rows=d.geo.filter(r=>r.Dataset==='WHU-CD').sort((a,b)=>b['MAE_px²']-a['MAE_px²'])
  area.innerHTML=rows.map(r=>bar(r.Model,r['MAE_px²'],rows[0]['MAE_px²'],r.Model===ours?'win':r.Model==='ChangeMamba'?'rival':'')).join('')
  observe(area)
  for(const [id,first,second] of [['geometry','structure','cross'],['speed','area','pareto']]){
    group('#bench-'+id,i=>{
      const a=$('#bench-'+first),b=$('#bench-'+second)
      a.hidden=!!i;b.hidden=!i
      if(!calm.matches)(i?b:a).animate([{opacity:.4},{opacity:1}],280)
      if(first==='area'&&!i)grow(area)
    })
  }
}
