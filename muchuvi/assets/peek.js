(()=>{
 const base=new URL('.',document.currentScript.src)
 const ja=document.documentElement.lang==='ja'
 const characters=['kadori','cat','bear','bunny']
 const names=ja?['カドリ','ねこ','くま','うさぎ']:['Kadori','Cat','Bear','Bunny']
 const page=location.pathname.split('/').pop().replace(/\.html$/,'')||'index'
 const nav=document.querySelector('#nav')
 function face(host,i){
  const frame=document.createElement('span'),image=new Image()
  frame.className='peek-frame'
  frame.setAttribute('aria-hidden','true')
  image.alt='';image.src=new URL(characters[i]+'.webp',base)
  host.dataset.friend=characters[i]
  frame.append(image);host.prepend(frame)
 }
 const links=[...nav.querySelectorAll('a')]
 links.forEach((a,i)=>{
  const label=document.createElement('span')
  label.className='peek-label'
  label.append(...a.childNodes)
  a.append(label)
  face(a,[0,1,3,2,2,3,0][i])
  if(page==='kadoria'&&i===1)a.setAttribute('aria-current','true')
 })
 const active=nav.querySelector('[aria-current]')
 if(active){
  function revealCurrent(){
   if(nav.scrollWidth<=nav.clientWidth)return
   const item=active.getBoundingClientRect(),bar=nav.getBoundingClientRect()
   if(item.left<bar.left||item.right>bar.right)nav.scrollLeft+=item.left-bar.left+(item.width-bar.width)/2
  }
  document.fonts.ready.then(revealCurrent)
  window.addEventListener('resize',revealCurrent)
 }
 // A small pair of ears rests on an edge. Tap it to meet the character.
 let counter=0
 function hide(selector,i,x){
  const ledge=document.querySelector(selector)
  if(!ledge)return
  const stamp=page==='book'?'kadoria'+(1+counter++):page==='kadoria'?'kadoria'+(selector==='footer'?3:0):page+(counter++)
  const button=document.createElement('button')
  button.className='peek-guest'
  button.type='button'
  button.style.left=x+'%'
  button.setAttribute('aria-label',ja?'かくれているのはだれ？':'Who’s hiding?')
  const caught=KD.read().stamps?.includes(stamp)
  button.setAttribute('aria-pressed',String(!!caught))
  if(caught)button.setAttribute('aria-label',names[i])
  face(button,i)
  button.onclick=()=>{
   const found=button.getAttribute('aria-pressed')!=='true'
   button.setAttribute('aria-pressed',String(found))
   button.setAttribute('aria-label',found?names[i]:(ja?'かくれているのはだれ？':'Who’s hiding?'))
   if(found)KD.collect(stamp)
   if(found)document.dispatchEvent(new CustomEvent('puzzle-sound',{detail:'touch'}))
  }
  ledge.classList.add('peek-ledge')
  ledge.append(button)
 }
 if(page==='index'){
  hide('.game',3,32)
  hide('.mint',2,81)
 }
 if(page==='studio')hide('.text h2',1,78)
 if(page==='games')hide('.game',0,12)
 if(page==='kadoria'){
  hide('#quiz',1,82)
 }
 if(page==='book'){
  hide('#book',3,16)
  hide('#journey',0,78)
 }
 if(['index','games','studio','contact','support','kadoria'].includes(page))
  hide('footer',({index:1,games:3,studio:0,contact:2,support:1,kadoria:2})[page],87)
})()
