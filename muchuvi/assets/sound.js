(()=>{
 const base=new URL('sound/',document.currentScript.src)
 const movie=document.querySelector('#film video')
 const board=document.querySelector('.console')
 const t=(ja,en)=>document.documentElement.lang==='ja'?ja:en
 const clips=new Map()
 function track(id){
  if(!clips.has(id))clips.set(id,new Audio(new URL(id+'.mp3',base).href))
  return clips.get(id)
 }
 let music=false,fx=false,visible=false
 const toggles=document.querySelectorAll('[data-sound]')
 function render(){
  for(const btn of toggles){
   const bg=btn.dataset.sound==='theme',on=bg?music:fx
   btn.setAttribute('aria-pressed',String(on))
   btn.textContent=(bg?t('♫ BGM','♫ Music'):t('♪ 効果音','♪ SFX'))+(on?' ON':' OFF')
  }
 }
 function sync(){
  if(!music||!visible||document.hidden||movie&&!movie.paused){
   clips.get('theme')?.pause()
   return
  }
  const loop=track('theme')
  loop.loop=true
  if(loop.paused)loop.play().catch(e=>{if(e.name!=='AbortError'){music=false;render()}})
 }
 function cue(id){
  if(!fx||document.hidden||movie&&!movie.paused)return
  const sound=track(id)
  sound.currentTime=0
  sound.play().catch(()=>{})
 }
 for(const btn of toggles)btn.onclick=()=>{
  if(btn.dataset.sound==='theme'){music=!music;sync()}
  else{
   fx=!fx
   if(fx)cue('tap')
   else for(const [name,a] of clips)if(name!=='theme')a.pause()
  }
  render()
 }
 render()
 document.addEventListener('visibilitychange',sync)
 document.addEventListener('click',e=>{
  if(e.target.closest('.pal'))cue('touch')
  if(e.target.closest('#turn'))cue('pick')
  if(e.target.closest('#levels button,.tools button,#next'))cue('tap')
 })
 document.addEventListener('puzzle-sound',e=>cue(e.detail))
 const arena=document.querySelector('#arenaGrid')
 if(!board&&!arena)return
 const playingAreas=new Set()
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(entry.isIntersecting)playingAreas.add(entry.target)
   else playingAreas.delete(entry.target)
  }
  visible=playingAreas.size>0;sync()
 },{threshold:0.12})
 if(board)observer.observe(board)
 if(arena)observer.observe(arena)
 if(movie)for(const event of ['play','pause','ended'])movie.addEventListener(event,sync)
})()
