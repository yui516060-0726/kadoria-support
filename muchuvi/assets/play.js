(()=>{
 const $=id=>document.getElementById(id), t=(ja,en)=>document.documentElement.lang==='ja'?ja:en
 let resetGreeting
 for(const pal of document.querySelectorAll('.pal')){
  let timer
  const chat=pal.dataset.chat?.split('|')
  let last=-1
  const prompt=chat&&pal.parentElement.querySelector('b')
  const greeting=prompt?.textContent
  pal.onclick=()=>{
   clearTimeout(timer)
   const bubble=pal.querySelector('span')
   if(chat){
    const choices=chat.map((_,i)=>i).filter(i=>i!==last)
    last=choices[Math.floor(Math.random()*choices.length)]??0
    prompt.textContent=pal.getAttribute('aria-label')+'「'+chat[last]+'」'
    if(document.documentElement.lang!=='ja')prompt.textContent=pal.getAttribute('aria-label')+': '+chat[last]
   }else bubble.textContent=pal.dataset.line
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)pal.querySelector('img').animate([{transform:'scale(1.12,.86)'},{transform:'translateY(-22%) rotate(9deg)'},{transform:'none'}],{duration:480})
   if(chat){clearTimeout(resetGreeting);resetGreeting=setTimeout(()=>prompt.textContent=greeting,3600)}
   else timer=setTimeout(()=>bubble.textContent='',2400)
  }
 }
 if(!$('board'))return
 const cue=id=>document.dispatchEvent(new CustomEvent('puzzle-sound',{detail:id}))
 const shapes={"D":[[0,0],[1,0]],"L":[[0,0],[1,0],[0,1]],"I":[[0,0],[1,0],[-1,0]],"T":[[0,0],[1,0],[-1,0],[0,1]],"S":[[0,0],[1,0],[0,1],[-1,1]],"O":[[0,0],[1,0],[0,1],[1,1]]}
 const stages=[
  {"n":8,"p":"DLID","stars":[44,15],"rocks":[12,61,28,41,45],"path":[[49,0],[43,3],[29,3],[14,0]]},
  {"n":8,"p":"LIDOL","stars":[43,4,14],"rocks":[6,62,10,54,53],"path":[[50,1],[35,3],[17,0],[11,3],[22,2]]},
  {"n":9,"p":"ITLDIS","stars":[46,49,15],"rocks":[22,76,9,42,17,21],"path":[[65,0],[45,3],[39,2],[58,3],[32,3],[7,0]]},
  {"n":9,"p":"SLTOLD","stars":[49,44,4],"rocks":[39,46,52,33,73,80],"path":[[65,2],[40,0],[60,2],[34,0],[15,0],[5,2]]},
  {"n":10,"p":"OLTISLD","stars":[60,4,58,39],"rocks":[95,62,27,22,87,75,93],"path":[[72,1],[50,0],[32,0],[14,1],[46,1],[68,2],[49,3]]},
  {"n":10,"p":"STLIOLTD","stars":[53,23,67,98],"rocks":[49,33,74,83,12,76,57],"path":[[70,3],[63,2],[32,1],[13,3],[34,0],[66,3],[79,1],[97,0]]}
 ]
 let level=0,angle=0,hint=[],buttons=[],won=false
 const date=new Date(),day=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000)
 let dailyStart=null,finished=false
 const daily=stages.length
 const base=stages[day%daily]
 const safe=new Set([base.n*(base.n-1)])
 base.path.forEach(([i,a],j)=>shape(base.p[j],a).forEach(([x,y])=>safe.add(i+x+y*base.n)))
 const available=Array.from({length:base.n**2},(_,i)=>i).filter(n=>!safe.has(n))
 let seed=day
 const rocks=base.rocks.map(()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return available.splice(seed%available.length,1)[0]})
 stages.push({...base,rocks})
 $('today').textContent=t('今日の一問','Daily puzzle')+'　'+(date.getMonth()+1)+'/'+date.getDate()
 $('today').onclick=()=>start(daily)
 const histories=stages.map(()=>[])
 const state=()=>stages[level], moves=()=>histories[level]
 const used=()=>[state().n*(state().n-1),...moves().flat()]
 const piece=()=>state().p[moves().length]
 const box=$('board').parentElement
 function shape(p,a){
  let cells=shapes[p]||[]
  while(a-->0)cells=cells.map(([x,y])=>[-y,x])
  return cells
 }
 function place(board,p,a,index){
  const {n,rocks}=state()
  let corner=false,cells=[]
  for(const [u,v] of shape(p,a)){
   const x=index%n+u,y=Math.floor(index/n)+v,k=x+n*y
   if(x<0||y<0||x>=n||y>=n||rocks.includes(k))return
   for(const b of board){
    const dx=Math.abs(x-b%n),dy=Math.abs(y-Math.floor(b/n))
    if(dx+dy<2)return
    if(dx===1&&dy===1)corner=true
   }
   cells.push(k)
  }
  if(corner)return cells
 }
 let drag=null
 const grip=$('pickUp')
 grip.onpointerdown=e=>{
  if(!piece()||!e.isPrimary||e.button!==0||drag)return
  const d=drag={x:e.clientX,y:e.clientY,held:document.createElement('div')}
  grip.setPointerCapture(e.pointerId)
  d.held.className='heldPiece starHeld'
  d.held.setAttribute('aria-hidden','true')
  for(const [x,y] of shape(piece(),angle)){
   const tile=document.createElement('i')
   tile.style.left=100*x+'%';tile.style.top=100*y+'%'
   d.held.append(tile)
  }
  document.body.append(d.held)
  grip.classList.add('lifting')
  const n=state().n,occupied=used()
  const legal=buttons.map((b,i)=>place(occupied,piece(),angle,i))
  buttons.forEach((b,i)=>{if(legal[i])b.classList.add('canDrop')})
  function aim(){
   const first=buttons[0].getBoundingClientRect(),last=buttons.at(-1).getBoundingClientRect()
   const step=(last.left+last.width/2-first.left-first.width/2)/(n-1)
   const left=first.left+first.width/2-step/2,top=first.top+first.height/2-step/2
   const x=Math.floor((d.x-left)/step),y=Math.floor((d.y-top)/step)
   const inside=x>=0&&y>=0&&x<n&&y<n
   const i=inside?x+n*y:-1
   d.index=legal[i]?i:-1
   if(d.last!==i){
    d.last=i
    buttons.forEach((b,k)=>b.classList.toggle('dropHere',!!legal[i]?.includes(k)))
    say(legal[i]?t('離して置く','Release to place'):inside?t('角だけつなごう','Touch corners only'):t('白い点を光るマスへ','Match the white dot to a lit square'))
   }
   const px=legal[i]?left+x*step:d.x-step/2,py=legal[i]?top+y*step:d.y-step/2
   Object.assign(d.held.style,{width:step+'px',height:step+'px',transform:'translate3d('+px+'px,'+py+'px,0)',opacity:legal[i]?'1':inside?'.48':'.87'})
  }
  function scroll(){
   if(drag!==d)return
   const r=$('board').getBoundingClientRect()
   const dy=d.y>innerHeight-56&&r.bottom>innerHeight?Math.min(14,r.bottom-innerHeight+4):d.y<56&&r.top<0?Math.max(-14,r.top-4):0
   if(dy){(box.classList.contains('expanded')?box:window).scrollBy({top:dy,behavior:'instant'});aim()}
   d.frame=requestAnimationFrame(scroll)
  }
  function clean(){
   if(drag!==d)return
   drag=null;cancelAnimationFrame(d.frame);d.held.remove()
   grip.classList.remove('lifting')
   grip.onpointermove=grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=null
   window.removeEventListener('blur',abort);window.removeEventListener('keydown',escape)
   buttons.forEach(b=>b.classList.remove('dropHere','canDrop'))
  }
  function abort(){clean();draw()}
  function escape(ev){if(ev.key==='Escape')abort()}
  function move(ev){d.x=ev.clientX;d.y=ev.clientY;aim()}
  grip.onpointermove=ev=>{if(ev.pointerId===e.pointerId)move(ev)}
  grip.onpointerup=ev=>{
   if(ev.pointerId!==e.pointerId)return
   move(ev);clean()
   if(d.index>=0)buttons[d.index].click()
   else draw()
  }
  d.clean=clean
  grip.onpointercancel=grip.onlostpointercapture=abort
  window.addEventListener('blur',abort);window.addEventListener('keydown',escape)
  cue('pick');aim();scroll()
 }
 function start(l){
  drag?.clean()
  level=l;angle=0;hint=[]
  $('dailyStats').hidden=l!==daily
  if(l===daily&&dailyStart===null)dailyStart=performance.now()
  const {n}=state()
  $('board').replaceChildren()
  $('board').style.gridTemplateColumns='repeat('+n+',minmax(0,1fr))'
  buttons=Array.from({length:n*n},(_,i)=>{
   const b=document.createElement('button')
   if((Math.floor(i%n/5)+Math.floor((n-1-Math.floor(i/n))/5))%2)b.setAttribute('data-alt','')
   $('board').append(b)
   b.onclick=()=>{
    if(!piece())return
    const move=place(used(),piece(),angle,i)
    if(!move)cue("miss")
    if(!move)return say(t('そこには置けないよ','Use empty squares and touch only corners.'))
    moves().push(move);angle=0;hint=[];draw()
    cue('p'+(1+(moves().length-1)%3))
    if(won&&level===daily&&!finished){
     finished=true;KD.finish(day,performance.now()-dailyStart)
    }
    if(won)cue('clear')
    else if(move.some(n=>state().stars.includes(n)))cue('reward')
   }
   b.onpointerenter=e=>{
    if(e.pointerType==='mouse'&&piece())place(used(),piece(),angle,i)?.forEach(n=>buttons[n].classList.add('ghost'))
   }
   b.onpointerleave=()=>buttons.forEach(n=>n.classList.remove('ghost'))
   return b
  })
  draw()
 }
 function say(s){$('note').textContent=s}
 function preview(parent,p,a,current){
  parent.replaceChildren()
  const coords=shape(p,a)
  const center=axis=>{const v=coords.map(c=>c[axis]);return v.length?(Math.min(...v)+Math.max(...v))/2:0}
  parent.style.translate=(-center(0)*(100/3))+'% '+(-center(1)*(100/3))+'%'
  for(const [x,y] of coords){
   const dot=document.createElement('i')
   dot.className='tile'+(current&&!x&&!y?' pivot':'')
   dot.style.gridArea=(y+2)+' / '+(x+2)
   parent.append(dot)
  }
 }
 const cleared=new Set()
 const tabs=stages.slice(0,daily).map(({n},i)=>{
  const b=document.createElement('button')
  b.textContent=i+1
  b.setAttribute('aria-label',t('問題 ','Stage ')+(i+1)+' · '+n+'×'+n)
  b.onclick=()=>start(i)
  $('levels').append(b)
  return b
 })
 function draw(message){
  drag?.clean()
  const {p,n,stars,rocks}=state(), board=used(),k=moves().length
  const count=stars.filter(s=>board.includes(s)).length
  won=!piece()&&count===stars.length
  if(won)cleared.add(level)
  tabs.forEach((b,i)=>{
   b.setAttribute('aria-pressed',String(i===level))
   b.classList.toggle('passed',cleared.has(i))
  })
  $('today').setAttribute('aria-pressed',String(level===daily))
  $('level').textContent=(level===daily?'DAILY':(level+1)+' / '+daily)+'　'+n+'×'+n
  $('number').textContent=count+'/'+stars.length+' '+(won?'CLEAR!':t('あと','Left ')+(p.length-k))
  preview($('shape'),piece(),angle,true)
  $('queue').replaceChildren()
  for(const ch of p.slice(k+1,k+3)){
   const mini=document.createElement('div')
   preview(mini,ch,0,false);$('queue').append(mini)
  }
  buttons.forEach((b,i)=>{
   const star=stars.includes(i),filled=board.includes(i),rock=rocks.includes(i)
   b.className=(filled?'tile ':'')+(hint.includes(i)?'lit ':'')+(star?'star ':'')+(rock?'rock':'')
   b.textContent=hint[0]===i?'●':''
   b.setAttribute('aria-label',t('上から'+(1+Math.floor(i/n))+'行、左から'+(1+i%n)+'列','Row '+(1+Math.floor(i/n))+', column '+(1+i%n))+(star?' ★':'')+(filled?t(' 配置済み',' filled'):rock?t(' 岩',' rock'):''))
  })
  $('turn').disabled=!piece()
  $('undo').disabled=!k
  $('hint').disabled=won
  $('next').hidden=!won
  $('next').textContent=level>=daily-1?t('最初の問題へ','First puzzle'):t('次のパズルへ →','Next puzzle →')
  $('say').textContent=won?t('やった！ 星を全部集めたよ！','All stars collected!'):t('角だけでつないでね','Place the white dot. Smaller pieces are up next.')
  say(message||(won?t('クリア！','Clear!'):!piece()?t('星が残ってるよ！ ひとつ戻してみよう','Stars left! Undo a move.'):t('ドラッグかタップでピースを置こう','Drag the piece or tap a square')))
 }
 $('turn').onclick=()=>{angle=(angle+1)%4;hint=[];draw()}
 $('hint').onclick=()=>{
  const {path}=state(),board=used(),k=moves().length
  // Only recommend a move if the entire remaining route is legal.
  let test=board.slice(),first
  for(let j=k;j<path.length;j++){
   const [i,a]=path[j],cells=place(test,state().p[j],a,i)
   if(!cells)break
   if(j===k)first=cells
   test.push(...cells)
  }
  if(first&&test.length===1+[...state().p].reduce((sum,ch)=>sum+shapes[ch].length,0)&&state().stars.every(i=>test.includes(i))){
   angle=path[k][1];hint=first;draw(t('光る丸に白い点を合わせよう','Match the white dot to the hint'))
  }else say(t('「戻す」でお手本と同じところまで戻ってね','Different route. Undo to rejoin the example path.'))
 }
 $('undo').onclick=()=>{moves().pop();hint=[];angle=0;draw()}
 $('reset').onclick=()=>{histories[level]=[];if(level===daily){dailyStart=null;finished=false}start(level)}
 $('next').onclick=()=>{const l=level>=daily-1?0:level+1;if(cleared.has(l))histories[l]=[];start(l)}
 $('focusBoard').onclick=()=>{
  const on=box.classList.toggle('expanded')
  document.body.classList.toggle('playing',on)
  $('focusBoard').textContent=on?t('閉じる','Close'):t('拡大','Expand')
  if(!on)box.scrollIntoView({block:'center'})
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&box.classList.contains('expanded'))$('focusBoard').click()})
 start(0)
 const today=()=>{if(location.hash==="#today"){start(daily);$("try").scrollIntoView()}}
 window.addEventListener("hashchange",today);window.addEventListener("load",today)
 document.querySelectorAll('a[href$="#today"]').forEach(a=>a.addEventListener("click",()=>setTimeout(today,0)))
})()
