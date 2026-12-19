import {data} from './data.js'
export function compare($,group){
 const ranges=document.querySelectorAll('.viewport input')
 let frame
 function split(v){
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(()=>ranges.forEach(r=>{
   r.value=v;r.parentElement.style.setProperty('--pos',v+'%')
   r.setAttribute('aria-valuetext',v+'% first date')
  }))
 }
 ranges.forEach(r=>{
  r.onpointerdown=e=>r.setPointerCapture(e.pointerId)
  r.oninput=()=>split(r.value)
  r.closest('.curtain').querySelectorAll('button').forEach(b=>b.onclick=()=>split(b.dataset.end))
 })
 $('#side').onclick=e=>{
  const on=$('#change .curtain').classList.toggle('side')
  e.currentTarget.setAttribute('aria-pressed',on)
 }
 $('#scale').oninput=e=>{
  const i=+e.target.value
  $('#stride').textContent='S'+i+' / stride '+(2**(i+1))
  e.target.setAttribute('aria-valuetext',$('#stride').textContent)
  const b=$('.features div img')
  b.hidden=i>2;$('.features div span').hidden=i<=2
  for(const [im,p] of [[$('.features>img'),'full'],[b,'boundary']]){
   if(im.hidden)continue
   im.src='./static/images/'+p+'_s'+i+'.webp'
   if(!matchMedia('(prefers-reduced-motion:reduce)').matches)im.animate([{opacity:.4},{opacity:1}],160)
  }
 }
 const cases=Object.values(data.cases),ds=$('#dataset'),ex=$('#example'),m=$('#method'),dlg=$('#viewer-dialog')
 let mode='map',c,z=1,x=0,y=0
 function opts(s,list){s.replaceChildren(...list.map(l=>new Option(l,l)))}
 opts(ds,['WHU-CD','SYSU-CD','DSIFN-CD','LEVIR-CD+'])
 function reset(){
  opts(ex,Object.keys(data.cases).filter(k=>k.startsWith(ds.value)))
  pick()
 }
 function pick(){
  c=data.cases[ex.value];opts(m,Object.keys(c.map).slice(3,-1));render()
 }
 function render(){
  const html=['T2','GT',m.value,'ORBIT-Mamba'].map(k=>'<figure><div><img loading="lazy" draggable="false" alt="'+ex.value+' '+k+' '+mode+'" src="./static/images/'+c[mode][k]+'"></div><figcaption>'+k+'</figcaption></figure>').join('')
  document.querySelectorAll('.panels').forEach(p=>p.innerHTML=html)
  $('#viewer-dialog p').textContent=$('#legend').textContent=mode==='map'?'White · TP / Black · TN / Red · FP / Blue · FN':'Green · Reference / Red · Prediction / Yellow · Overlap'
  $('#original').href='./static/images/'+c.plate
 }
 ds.onchange=reset;ex.onchange=pick;m.onchange=render
 group('#maps',i=>{mode=i?'edge':'map';render()});reset()
 function pan(dx,dy){
  const bound=(z-1)*50,clip=t=>Math.max(-bound,Math.min(bound,t))
  x=clip(x+dx);y=clip(y+dy)
  dlg.querySelectorAll('img').forEach(a=>a.style.transform='translate('+x+'%,'+y+'%) scale('+z+')')
 }
 const mag=group('#mag',i=>{z=2**i;x=y=0;pan(0,0)})
 const p=$('#viewer-dialog .panels');p.tabIndex=0
 p.onpointerdown=e=>{p.setPointerCapture(e.pointerId);p.focus()}
 p.onpointermove=e=>{if(p.hasPointerCapture(e.pointerId)){const scale=100/p.querySelector('img').clientWidth;pan(scale*e.movementX,scale*e.movementY)}}
 p.onkeydown=e=>{const move={ArrowRight:[-10,0],ArrowLeft:[10,0],ArrowUp:[0,10],ArrowDown:[0,-10]}[e.key];if(move){e.preventDefault();pan(...move)}}
 $('#zoom').onclick=()=>{dlg.showModal();mag(0)}
 $('#close').onclick=()=>dlg.close()
}
