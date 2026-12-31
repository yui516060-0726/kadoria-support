(()=>{
 const $=id=>document.getElementById(id)
 if(!$('duel'))return
 const t=(j,e)=>document.documentElement.lang==='ja'?j:e
 const cue=detail=>document.dispatchEvent(new CustomEvent('puzzle-sound',{detail}))
 const pieces=[[[0,0],[1,0],[0,-1],[1,-1]],[[0,0],[1,0],[-1,0],[0,1]],[[0,0],[0,1],[0,-1],[1,1]],[[0,0],[1,0],[0,-1],[-1,-1]],[[0,0],[1,0],[0,-1]],[[0,0],[1,0],[-1,0]],[[0,0],[1,0]],[[0,0]]]
 const rotate=p=>p.map(([x,y])=>[-y,x]),flip=p=>p.map(([x,y])=>[-x,y])
 const moves=pieces.map(p=>{
  const options=new Map()
  for(let a=0;a<8;a++){
   if(a===4)p=flip(p)
   for(let i=0;i<64;i++){
    const list=cells(p,i)
    if(list)options.set([...list].sort((a,b)=>a-b).join(),list)
   }
   p=rotate(p)
  }
  return [...options.values()]
 })
 function cells(p,i){
  const result=[]
  for(const [u,v] of p){
   const x=i%8+u,y=(i>>3)+v
   if(x<0||x>7||y<0||y>7)return null
   result.push(x+8*y)
  }
  return result
 }
 let grid,bags,shape,selected,preview,busy,over,timer
 const edges=[],diags=[]
 for(let i=0;i<64;i++){
  edges[i]=[];diags[i]=[]
  for(let j=0;j<64;j++){
   const x=Math.abs(i%8-j%8),y=Math.abs((i>>3)-(j>>3))
   if(x+y===1)edges[i].push(j)
   if(x===1&&y===1)diags[i].push(j)
  }
 }
 function valid(list,side){
  if(!list||list.some(i=>grid[i]||edges[i].some(j=>grid[j]===side)))return false
  if(!grid.includes(side))return list.includes(side===1?56:7)
  return list.some(i=>diags[i].some(j=>grid[j]===side))
 }
 function legal(side){
  const options=[]
  for(const id of bags[side])for(const list of moves[id])if(valid(list,side))options.push({id,list})
  return options
 }
 function choose(options){
  let best=-Infinity,move
  for(const opt of options){
   const {list}=opt
   let score=list.length*2+Math.random()*1.6
   for(const i of list){
    score+=.1*(7-Math.abs(i%8-3.5)-Math.abs((i>>3)-3.5))
    if(diags[i].some(j=>grid[j]===1)&&!edges[i].some(j=>grid[j]===1))score+=1.2
   }
   const free=new Set(list.flatMap(i=>diags[i]).filter(i=>!grid[i]&&!list.includes(i)&&edges[i].every(j=>grid[j]!==2&&!list.includes(j))))
   score+=free.size*.35
   if(score>best){best=score;move=opt}
  }
  return move
 }
 const board=Array.from({length:64},(_,i)=>{
  const b=document.createElement('button')
  b.setAttribute('aria-label',t('行','Row ')+((i>>3)+1)+t(' 列',' column ')+(i%8+1))
  b.onclick=()=>{
   if(busy||over)return
   const list=cells(shape,i)
   preview=valid(list,1)?list:null
   cue(preview?'pick':'miss')
   draw(preview?t('ここに置く？','Place here?'):grid.includes(1)?t('自分のピースの角につなごう','Touch your corners only'):t('左下の星に重ねてね','Cover your lower-left star'))
  }
  if((Math.floor(i%8/5)+Math.floor((8-1-Math.floor(i/8))/5))%2)b.setAttribute('data-alt','')
   $('arenaGrid').append(b);return b
 })
 function pick(id){selected=id;shape=pieces[id];preview=null}
 // Capture on the original button until release. Rebuilding the hand mid-drag
 // would drop pointer capture, especially on touch screens.
 let drag=null
 function grab(e,id,button){
  if(busy||over||drag||!e.isPrimary||e.button!==0)return
  button.setPointerCapture(e.pointerId)
  const d=drag={button,id,pointer:e.pointerId,x:e.clientX,y:e.clientY,coords:id===selected?shape:pieces[id]}
  button.onpointermove=ev=>{
   if(d!==drag||ev.pointerId!==d.pointer)return
   if(!d.float){
    if(Math.hypot(ev.clientX-d.x,ev.clientY-d.y)<7)return
    d.float=document.createElement('div')
    d.float.className='heldPiece'
    d.float.setAttribute('aria-hidden','true')
    for(const [x,y] of d.coords){
     const tile=document.createElement('i')
     tile.style.left=x*100+'%';tile.style.top=y*100+'%'
     d.float.append(tile)
    }
    document.body.append(d.float)
    button.classList.add('lifting')
    if(selected!==id)pick(id)
    preview=null;cue('pick')
    for(const b of $('hand').children)b.setAttribute('aria-pressed',String(b===button))
    for(const [i,b] of board.entries()){
     b.classList.remove('testMove')
     b.classList.toggle('legalMove',valid(cells(shape,i),1))
    }
    $('confirmMove').disabled=$('cancelMove').disabled=true
    window.addEventListener('blur',abort)
    window.addEventListener('keydown',escape)
    d.frame=requestAnimationFrame(scrollEdge)
   }
   d.x=ev.clientX;d.y=ev.clientY
   aim()
  }
  function aim(){
   const a=board[0].getBoundingClientRect(),z=board[63].getBoundingClientRect()
   const size=(z.left+z.width/2-a.left-a.width/2)/7
   const left=a.left+a.width/2-size/2,top=a.top+a.height/2-size/2
   const x=Math.floor((d.x-left)/size),y=Math.floor((d.y-top)/size)
   const inside=x>=0&&y>=0&&x<8&&y<8
   let index=inside?8*y+x:-1
   let list=inside?cells(shape,index):null
   // A finger can cover any part of the first piece on the starting star.
   if(index===56&&!grid.includes(1)&&!valid(list,1)){
    for(let i=0;i<64;i++)if(valid(cells(shape,i),1)){index=i;list=cells(shape,i);break}
   }
   d.list=valid(list,1)?list:null
   const key=index+':'+!!d.list
   if(key!==d.key){
    d.key=key
    for(const [i,b] of board.entries())b.classList.toggle('dropTarget',!!d.list?.includes(i))
    $('matchNote').textContent=d.list?t('離して置く','Release to place'):!inside?t('置きたいマスに白い点を合わせよう','Drag the white dot to a square'):!grid.includes(1)?t('左下の星に重ねてね','Cover the lower-left star'):t('自分のピースの角につなごう','Touch your corners only')
   }
   const px=d.list?left+index%8*size:d.x-size/2
   const py=d.list?top+(index>>3)*size:d.y-size/2
   Object.assign(d.float.style,{width:size+'px',height:size+'px',transform:'translate3d('+px+'px,'+py+'px,0)',opacity:d.list?'1':inside?'.52':'.9'})
  }
  function scrollEdge(){
   if(d!==drag)return
   const box=$('arenaGrid').getBoundingClientRect()
   const dy=d.y>innerHeight-58&&box.bottom>innerHeight-5?Math.min(13,box.bottom-innerHeight+6):d.y<58&&box.top<5?Math.max(-13,box.top-6):0
   if(dy){window.scrollBy({top:dy,behavior:'instant'});aim()}
   d.frame=requestAnimationFrame(scrollEdge)
  }
  function abort(){finish(false)}
  function escape(ev){if(ev.key==='Escape')abort()}
  function finish(drop){
   if(d!==drag)return
   drag=null
   button.onpointermove=button.onpointerup=button.onpointercancel=button.onlostpointercapture=null
   if(!d.float)return
   cancelAnimationFrame(d.frame)
   window.removeEventListener('blur',abort)
   window.removeEventListener('keydown',escape)
   d.float.remove()
   if(drop&&d.list&&!busy&&!over&&bags[1].has(id)&&valid(d.list,1))play(1,id,d.list)
   else draw()
  }
  button.onpointerup=ev=>{
   if(ev.pointerId!==d.pointer)return
   if(d.float){d.x=ev.clientX;d.y=ev.clientY;aim()}
   finish(true)
  }
  button.onpointercancel=button.onlostpointercapture=abort
  d.abort=abort
 }
 function draw(message){
  if(drag)drag.abort()
  const score=s=>grid.filter(v=>v===s).length
  $('humanPoints').textContent=score(1);$('botPoints').textContent=score(2)
  let available=false
  for(const [i,b] of board.entries()){
   b.className=preview?.includes(i)?'testMove':grid[i]===1?'mine':grid[i]===2?'theirs':''
   if(!grid[i]&&(i===56||i===7))b.classList.add('baseStar')
   b.disabled=busy||over
   if(!preview&&!b.disabled&&valid(cells(shape,i),1)){b.classList.add("legalMove");available=true}
  }
  $('hand').replaceChildren()
  for(const id of bags[1]){
   const b=document.createElement('button')
   b.setAttribute('aria-pressed',String(id===selected))
   b.setAttribute('aria-label',t('ピース','Piece ')+(id+1));b.disabled=busy||over
   const coords=id===selected?shape:pieces[id]
   const center=axis=>{const v=coords.map(c=>c[axis]);return (Math.min(...v)+Math.max(...v))/2}
   for(const [x,y] of coords){
    const tile=document.createElement('i')
    tile.style.translate=(-center(0)*100)+'% '+(-center(1)*100)+'%'
    tile.style.gridArea=(y+2)+' / '+(x+2)
    if(!x&&!y)tile.className='origin'
    b.append(tile)
   }
   b.onpointerdown=e=>grab(e,id,b)
   b.onclick=()=>{if(selected!==id)pick(id);preview=null;cue('pick');draw()}
   $('hand').append(b)
  }
  $('rotatePiece').disabled=$('flipPiece').disabled=busy||over
  $('confirmMove').disabled=$('cancelMove').disabled=!preview||busy||over
  $('matchNote').textContent=message||(!available?t('回すか別のピースを選んでね','Rotate, flip or switch pieces'):null)||(grid.includes(1)?t('白い点を置くマスをタップ','Tap to place the white dot'):t('左下の星にドラッグ','Drag to the lower-left star'))
 }
 function play(side,id,list){
  bags[side].delete(id)
  for(const i of list)grid[i]=side
  preview=null;cue('p'+(id%3+1))
  const next=side===1?2:1
  let turn=next,options=legal(turn)
  if(!options.length){turn=side;options=legal(turn)}
  busy=turn===2
  if(!options.length){
   over=true;busy=false
   const tally=grid.reduce((a,b)=>a+(b===1?1:b===2?-1:0),0)
   draw(!tally?t('引き分け！','Draw!'):tally>0?t('あなたの勝ち！','You win!'):t('CPUの勝ち！','CPU wins!'))
   if(tally>0)cue('clear')
   return
  }
  if(busy){
   draw(side===2?t('あなたはパスです。次はCPUの番！','You pass. CPU to play'):t('CPUの番です…','CPU is thinking…'))
   timer=setTimeout(()=>{const m=choose(options);play(2,m.id,m.list)},640)
  }else{
   pick(options[0].id)
   draw(side===1?t('CPUはパスです。もう一度どうぞ！','CPU passes. Play again!'):null)
  }
 }
 $('rotatePiece').onclick=()=>{shape=rotate(shape);preview=null;cue('pick');draw()}
 $('flipPiece').onclick=()=>{shape=flip(shape);preview=null;cue('pick');draw()}
 $('confirmMove').onclick=()=>{if(preview&&!over&&!busy)play(1,selected,preview)}
 $('cancelMove').onclick=()=>{preview=null;draw()}
 $('fresh').onclick=()=>{
  clearTimeout(timer);grid=Array(64).fill(0);bags=[null,new Set(pieces.keys()),new Set(pieces.keys())]
  over=false;busy=false;pick(0);draw()
 }
 $('fresh').onclick()
})()
