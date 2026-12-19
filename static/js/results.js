import {data as d} from './data.js'
export function results($,group){
 let ds='DSIFN-CD',sort='BF1',dir=-1
 const cols=['Method','Recall','Precision','OA','F1','BF1'],table=$('#benchmark')
 function render(){
  const rows=ds==='WHU-CD'?d.whu:d.main
  const value=(r,c)=>r[(c==='Method'||ds==='WHU-CD'?'':ds+'.')+c]
  const ranks=cols.map(c=>[...new Set(rows.map(r=>+value(r,c)))].sort((a,b)=>b-a))
  const sorted=[...rows].sort((a,b)=>dir*(sort==='Method'?a.Method.localeCompare(b.Method):value(a,sort)-value(b,sort)))
  table.innerHTML='<caption>'+ds+' · % · #1 best / underlined second</caption><thead><tr>'+cols.map(c=>'<th scope="col" aria-sort="'+(sort!==c?'none':dir===1?'ascending':'descending')+'"><button>'+c+(c===sort?dir===1?' ↑':' ↓':' ↕')+'</button></th>').join('')+'</tr></thead><tbody>'+sorted.map(r=>'<tr class="'+(r.Method==='ORBIT-Mamba'?'ours':'')+'">'+cols.map((c,i)=>{
   const n=value(r,c),rank=ranks[i].indexOf(+n)+1
   return i?'<td class="rank'+rank+'">'+(rank===1?'<small>#1 </small>':'')+n+'</td>':'<th scope="row">'+n+'</th>'
  }).join('')+'</tr>').join('')+'</tbody>'
  table.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
   dir=sort===cols[i]?-dir:i?-1:1;sort=cols[i];render()
   table.querySelectorAll('button')[i].focus({preventScroll:true})
  })
 }
 group('#datasets',(i,v)=>{ds=v;sort='BF1';dir=-1;render();table.parentNode.scrollTop=0});render()
 const svg=(h,label,inner)=>'<svg viewBox="0 0 460 '+h+'" aria-label="'+label+'" role="group" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="13">'+inner+'</svg>'
 const txt=(x,y,t,c='currentColor')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'">'+t+'</text>'
 for(const transfer of [true,false]){
  const box=$(transfer?'#heat':'#matrix')
  let source=transfer?'SYSU-CD':'V',metric='F1',selected=46
  const draw=()=>{
   const lo=transfer?0:source==='V'?metric==='F1'?90:65:metric==='F1'?60:25
   const hi=transfer?50:source==='V'?metric==='F1'?95:80:metric==='F1'?75:40
   const rows=d.grid.filter(r=>r.Split===source)
   let g='',values=[]
   d.ops.forEach((a,i)=>{
    g+=txt(84+i*57,21,a)+txt(26,56+i*46,a)
    d.ops.forEach((b,j)=>{
     const k=a+'/'+b,n=transfer?d.transfer[source][metric][k]:rows[i][b].split('/')[+(metric==='BF1')].trim()
     values.push([k,n])
     const v=Math.max(0,Math.min(1,(n-lo)/(hi-lo))),color='rgb('+[244-205*v,248-192*v,252-176*v].map(Math.round).join(',')+')'
     g+='<g role="button" aria-label="'+k+' '+n+' percent" tabindex="-1" transform="translate('+(57+j*57)+' '+(30+i*46)+')"><rect width="54" height="42" rx="5" fill="'+color+'" '+(k==='FULL/AS'?'stroke="#F97316" stroke-width="3"':'')+'/>'+txt(27,26,n,v>.56?'white':'#090E1A')+'</g>'
    })
   })
   box.innerHTML='<small>Region ↓ / Boundary → · '+metric+' (%) · scale '+lo+'–'+hi+'</small>'+svg(356,source+' '+metric,g)+'<output aria-live="polite"></output>'
   const cells=box.querySelectorAll('g')
   function pin(i,focus){
    selected=i
    cells.forEach((el,j)=>{el.tabIndex=i===j?0:-1;el.setAttribute('aria-pressed',i===j)})
    if(focus)cells[i].focus()
    const [key,n]=values[i]
    box.querySelector('output').textContent=key+' · '+(transfer?Object.keys(d.transfer).map(s=>s+' '+d.transfer[s][metric][key]+'%').join(' / '):source+' · '+metric+' '+n+'%')
   }
   cells.forEach((el,i)=>{
    el.onclick=()=>pin(i,true)
    el.onkeydown=e=>{
     const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Enter:0,' ':0}[e.key]
     if(step!==undefined){e.preventDefault();pin(Math.max(0,Math.min(48,i+step)),true)}
    }
   })
   pin(selected,false)
  }
  group(transfer?'#target':'#split',(i,v)=>{source=transfer?v:v[0];draw()})
  group(transfer?'#tm':'#metric',(i,v)=>{metric=v;draw()});draw()
 }
 const sel=$('#models'),x=n=>48+380*Math.log(n/5)/Math.log(40),y=n=>290-(n-35)*6.5
 const f=r=>r['DSIFN-CD.F1']
 let g=txt(237,347,'Image pairs/s · log scale')+txt(83,17,'Test F1 (%)')
 for(let n=35;n<=70;n+=5)g+=txt(21,y(n)+5,n)+'<path d="M46 '+y(n)+'h388" stroke="#DCE2EA"/>'
 for(const n of [5,10,20,50,100,200])g+=txt(x(n),317,n)
 g+='<polyline fill="none" stroke="#475569" stroke-width="2" stroke-dasharray="5 4" points="'+d.front.map(m=>d.main.find(r=>r.Method===m)).map(r=>x(r.FPS)+','+y(f(r))).join(' ')+'"/>'
 d.main.forEach((r,i)=>{
  sel.add(new Option(r.Method,i))
  g+='<circle r="5" fill="'+(d.front.includes(r.Method)?'#03628B':'#64748B')+'" cx="'+x(r.FPS)+'" cy="'+y(f(r))+'"><title>'+r.Method+'</title></circle>'
 })
 $('#plot').innerHTML=svg(360,'Throughput and accuracy. Select a method below.',g)
 const points=$('#plot').querySelectorAll('circle')
 function inspect(i){
  const r=d.main[i];sel.selectedIndex=i
  points.forEach((p,j)=>p.classList.toggle('active',i===j))
  $('#point').textContent=r.Method+' · '+r.FPS+' pairs/s · '+f(r)+'% F1 · '+r.Memory_MiB+' MiB'+(d.front.includes(r.Method)?' · frontier':'')
 }
 points.forEach((p,j)=>p.onclick=()=>inspect(j))
 sel.onchange=()=>inspect(sel.selectedIndex);inspect(24)
}
