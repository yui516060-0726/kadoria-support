// Preserve bookmarks to the former in-page collection.
if(location.pathname.endsWith('/kadoria.html')){
 const followBook=()=>{
  const query=new URLSearchParams(location.search)
  if(['#book','#journey'].includes(location.hash)||query.has('look')||query.has('tab'))location.replace('book.html'+location.search+location.hash)
 }
 followBook()
 window.addEventListener('hashchange',followBook)
}
const copy=document.getElementById('copy')
if(copy)copy.onclick=async()=>{let ja=document.documentElement.lang==='ja',out=document.getElementById('status'),request=document.getElementById('request')
try{await navigator.clipboard.writeText(request.textContent);out.textContent=ja?'コピーしました。DMに貼り付けて送信してください。':'Copied. Paste and send in a direct message.'}catch{let r=document.createRange();r.selectNodeContents(request);getSelection().removeAllRanges();getSelection().addRange(r);out.textContent=ja?'選択した文章をコピーしてください。':'Copy the selected message.'}};const loaded=()=>document.querySelector('.loadline')?.remove()
if(document.readyState==='complete')loaded()
else window.addEventListener('load',loaded)
const guide=document.querySelector('.guide')
if(guide){
 let step=0
 const modes=[...document.querySelectorAll('.modes article')]
 guide.onclick=()=>{
 const card=modes[step++%modes.length]
 modes.forEach(el=>el.classList.toggle('active',el===card))
 guide.querySelector('span').textContent=card.querySelector('h3').textContent
 card.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
}

/* Little scenes that respond to the reader, without delaying the page. */
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 if('IntersectionObserver' in window){
  const appear=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
   if(isIntersecting){appear.unobserve(target);target.animate([{opacity:.25,transform:'translateY(22px)'},{opacity:1,transform:'translateY(0)'}],{duration:640,easing:'cubic-bezier(.2,.75,.22,1)'})}
  }))
  document.querySelectorAll('.modes article,.studio-cover,.space h2').forEach(t=>appear.observe(t))
 }
 document.querySelectorAll('.modes article').forEach(card=>card.addEventListener('pointerenter',e=>{
  if(e.pointerType==='mouse'&&guide)guide.querySelector('span').textContent=card.querySelector('h3').textContent
 }))
}

document.querySelectorAll('.pieceGroup button').forEach(button=>{
 let turns=0
 button.onclick=()=>{button.firstElementChild.style.rotate=(++turns*90)+'deg'}
})
