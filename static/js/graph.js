export function graph($,group){
 const root=$('#schema')
 let inference=false,tl,mm
 function status(){
  $('#params').textContent=inference?'57.44M → 56.48M deployed':'57.44M training parameters'
  $('#announce').textContent=$('#params').textContent
 }
 const choose=group('#mode',i=>{
  inference=!!i
  if(tl){if(i)tl.play();else{status();tl.reverse()}}
  else{$('#graph').classList.toggle('infer',inference);status()}
 })
 new IntersectionObserver(([entry],observer)=>{
  if(!entry.isIntersecting)return
  observer.disconnect()
  fetch('./static/images/architecture.svg').then(r=>r.text()).then(svg=>{
   root.innerHTML=svg
   const g=window.gsap
   if(!g)return
   mm=g.matchMedia()
   mm.add({reduce:'(prefers-reduced-motion: reduce)',full:'(prefers-reduced-motion: no-preference)'},ctx=>{
    $('#graph').classList.remove('infer')
    if(ctx.conditions.reduce){tl=null;choose(+inference);return}
    const routes=root.querySelectorAll('.route')
    const fade={duration:.14,ease:'power2.out'}
    const pulse=g.to(routes,{strokeOpacity:.55,duration:1.2,ease:'none',repeat:1})
    tl=g.timeline({paused:true,onComplete:status,onReverseComplete:status})
    .to(pulse,{timeScale:0,duration:.14},0)
    .to(routes,{strokeDasharray:(i,a)=>a.getTotalLength()+' '+a.getTotalLength(),strokeDashoffset:(i,a)=>a.getTotalLength(),duration:.24,ease:'power2.in'},.14)
    .to('#graph .aux',{...fade,opacity:0},.38)
    .fromTo('.cost',{opacity:0},{opacity:1,duration:.12},.52)
    .to('#params',{duration:.12,opacity:1,onStart:status},.52)
    tl.progress(+inference);status()
    return ()=>{tl=null}
   })
  })
 },{rootMargin:'300px'}).observe(root)
}
