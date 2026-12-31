(()=>{
 const $=id=>document.getElementById(id)
 if(!$('outfit'))return
 const t=(j,e)=>document.documentElement.lang==='ja'?j:e
 const base=new URL('.',document.currentScript.src),url=p=>new URL(p,base).href
 const skins=[...document.querySelectorAll('.skin')]
 const themes=['star','thunder','seasons','ocean','moon','dragon','garden','candy','aurora','clock','sakura','cosmos','moon','cosmos','garden','sakura','seasons','candy','dragon','ocean','star','aurora']
 const sources=new Set([1001,1002,1004,1005,1006,1008,1009,1010,1011,1012])
 const movie=$('fxWell').querySelector('video'),face=$('starModel').querySelector('img')
 const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches
 const cue=detail=>document.dispatchEvent(new CustomEvent('puzzle-sound',{detail}))
 let current,hold
 const stage=face.parentElement.parentElement
 function shine(){
  stage.querySelectorAll('i').forEach(node=>node.remove())
  if(!motion())return
  const count=({R:4,SR:7,SSR:12,UR:20})[$('grade').textContent]||6
  for(let i=0;i<count;i++){
   const star=document.createElement('i')
   star.textContent=i%3?'✧':'✦'
   const a=Math.PI*2*i/count
   star.style.left=50+Math.sin(a)*37+'%';star.style.top=50+Math.cos(a)*38+'%'
   stage.append(star)
   star.animate([{transform:'scale(.15)',opacity:0},{transform:'scale(1.2)',opacity:1},{transform:'translateY(-20px) scale(.6)',opacity:0}],{duration:800+count*18,delay:i*24}).onfinish=()=>star.remove()
  }
 }
 function tiles(placed){
  const art=$('dropBlock').querySelector('img').src
  $('demoTiles').replaceChildren()
  for(let i=0;i<20;i++){
   const cell=document.createElement('span')
   if([4,15,16,7,8,11].includes(i)){
    const pic=new Image();pic.src=art;pic.alt=''
    if([7,8,11].includes(i)){
     if(!placed)pic.style.opacity='.25'
     else if(motion())pic.animate([{transform:'translateY(-45%) scale(.7)'},{transform:'scale(1.12)'},{transform:'none'}],{duration:350})
    }
    cell.append(pic)
   }
   $('demoTiles').append(cell)
  }
 }
 function open(index){
  current=(index+skins.length)%skins.length
  const item=skins[current],id=+item.dataset.id,meta=item.dataset.meta.split('　·　')
  clearTimeout(hold);movie.pause();movie.hidden=true
  $('demoTiles').hidden=false
  $('outfitName').textContent=item.textContent
  $('where').textContent=t('入手方法　','Source · ')+meta[1]
  $('grade').textContent=meta[0]
  stage.dataset.rank=meta[0]
  stage.style.backgroundImage='url("'+url('scene-'+themes[current]+'.webp')+'")'
  face.src=item.querySelector('img').src
  $('dropBlock').querySelector('img').src=url('sets/'+id+'-block.webp')
  tiles(false)
  $('effectType').textContent=sources.has(id)?t('この衣装のエフェクト（開発中）','Outfit effect · development preview'):t('ブロックを置く練習','Block placement · web demo')
  if(!$('outfit').open)$('outfit').showModal()
  shine()
 }
 $('starModel').onclick=()=>{
  cue('touch')
  if(motion())face.animate([{transform:'scale(1.12,.85)'},{transform:'translateY(-12%) scale(.97,1.06)'},{transform:'none'}],{duration:470})
  shine()
 }
 $('lastLook').onclick=()=>open(current-1)
 $('nextLook').onclick=()=>open(current+1)
 $('outfit').onclose=()=>{clearTimeout(hold);movie.pause()}
 $('dropBlock').onclick=()=>{
  const id=+skins[current].dataset.id
  clearTimeout(hold)
  function fallback(){
   movie.hidden=true;$('demoTiles').hidden=false;tiles(true);shine();cue('p1')
   hold=setTimeout(()=>tiles(false),1800)
  }
  if(!sources.has(id)||!motion())return fallback()
  movie.src=url('fx/'+id+'.mp4')
  movie.hidden=false;$('demoTiles').hidden=true
  movie.onended=()=>{movie.hidden=true;$('demoTiles').hidden=false}
  movie.play().then(()=>{hold=setTimeout(()=>{cue('p2');shine()},530)}).catch(e=>{if(e.name!=='AbortError')fallback()})
 }
 $('detailsSkin').onclick=()=>open(skins.findIndex(s=>s.getAttribute('aria-pressed')==='true'))
 $('wear').onclick=()=>$('detailsSkin').click()
 const index=skins.findIndex(s=>s.dataset.id===new URLSearchParams(location.search).get('look'))
 if(index>=0){skins[index].click();open(index)}
})()
