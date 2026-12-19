const VIDEO_CONFIG = { ready: false, mp4: './static/videos/orbit-mamba-explainer.mp4', poster: './static/videos/orbit-mamba-poster.png', captions: './static/videos/orbit-mamba-captions.vtt' };
export function media($,group){
 const chapters=[
 [0,'change','Two dates. One site.','Compare the rooftops with the cleared ground.','input_I1','input_I2','gt_mask'],
 [20,'operators','What changed?','Magnitude and direction provide different temporal evidence.','full_s1','full_s2','full_s3'],
 [44,'streams','Two objectives','Region features preserve extent. Boundary features emphasize edges.','full_s1','boundary_s1','boundary_pred'],
 [72,'inference','One prediction','The Region stream predicts the final mask on its own.','input_I1','input_I2','full_pred'],
 [92,'evidence','Look closer','WHU-CD contours show reference, prediction and overlap.','q-whu-c-edge-2','q-whu-c-edge-3','q-whu-c-edge-5']]
 let v,current=0,pending=null
 const stage=$('.stage'),html=stage.innerHTML
 function show(i){
  current=i
  const [time,id,title,desc,...files]=chapters[i]
  $('.caption span').textContent=desc;$('.caption a').href='#'+id
  if(!v)$('.story').innerHTML='<h3>'+title+(i===0?'</h3><div class="split-frame">':'</h3><div>')+(i?files:[files[1],files[0],files[2]]).map(f=>'<img loading="lazy" alt="" src="./static/images/'+f+'.webp">').join('')+'</div>'
 }
 const choose=group('#chapters',i=>{
  show(i)
  if(v){
   const t=chapters[i][0]
   if(v.readyState)v.currentTime=t
   else{pending=t;v.preload='metadata';v.load()}
  }
 })
 if(VIDEO_CONFIG.ready){
  v=document.createElement('video');v.controls=true;v.playsInline=true;v.preload='none'
  v.poster=VIDEO_CONFIG.poster;v.src=VIDEO_CONFIG.mp4
  v.innerHTML='<track kind="captions" label="English" srclang="en" src="'+VIDEO_CONFIG.captions+'">'
  v.onloadedmetadata=()=>{if(pending!==null){v.currentTime=pending;pending=null}}
  v.ontimeupdate=()=>{if(!v)return;const i=chapters.findLastIndex(c=>v.currentTime>=c[0]);if(i!==current){choose(i,false);show(i)}}
  v.onerror=()=>{v=null;stage.innerHTML=html;show(current)}
  stage.replaceChildren(v)
 }
 show(0)
}
