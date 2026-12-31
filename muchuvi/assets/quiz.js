(()=>{
 const $=id=>document.getElementById(id)
 if(!$('quiz'))return
 const t=(ja,en)=>document.documentElement.lang==='ja'?ja:en
 const base=new URL('.',document.currentScript.src)
 const clip=$('turnClip'),still=$('still'),marks=$('marks')
 const rounds=[
  {score:[35,33],after:[31,33],key:0,
   q:t('どちらにT字を置く？','Where can T leave two spots for Z?'),
   rule:t('次にZ字を置ける場所を2か所残そう！','Count the options immediately after Orange plays T.'),
   options:t(['左下だけ','右下だけ','どちらも'],['Left only','Right only','Both']),
   why:t('左下にT字を置くと中央と右下にZ字が入ります。右下に置くと中央にしか入りません。','Left keeps the middle and right open. In the match Orange took the lead on the right, leaving only the middle.'),
   before:[[283,302,303,304],[333,334,335,354]],end:[[214,233,234,253],[333,334,335,354]]},
  {score:[31,32],after:[27,32],key:1,
   q:t('オレンジが今置けるピースはどれ？','One ahead. Which piece fits?'),
   rule:t('水色に1マス差でリード中！ 回転も裏返しも自由です。','Rotate or flip. Touch Orange at a corner, never a side.'),
   options:['U','Z','F'],
   why:t('中央の少し右に縦向きのZ字が入ります。U字とF字はどこにも置けません。','A vertical Z fits just right of center. Neither U nor F has a legal spot.'),
   end:[[214,233,234,253]]},
  {score:[24,28],after:[24,23],key:2,
   q:t('どのピースだと逆転できない？','Which shape cannot win for Aqua?'),
   rule:t('水色はあと5マスで逆転！ 回転も裏返しも自由です。','Four behind. All cover five squares. Rotate or flip.'),
   options:['I','F','Y'],
   why:t('実戦では白枠にI字を置いて1マス差で勝ちました。金枠にF字を置いても勝てますが、Y字はどこにも入りません。','The recorded I wins by one (white). F also fits (gold), but Y cannot fit anywhere.'),
   end:[[164,165,166,167,168]]}
 ]
 const shapes={U:['101','111'],Z:['110','011'],F:['011','110','010'],P:['11','11','10'],Y:['1111','0100'],I:['11111']}
 let index=0,points=0,solved=false
 function piece(name){
  const el=document.createElement('span')
  el.className='quizPiece'
  el.style.gridTemplateColumns='repeat('+shapes[name][0].length+',1fr)'
  for(const v of shapes[name].join('')){
   const i=document.createElement('i')
   if(v==='1')i.className='filled'
   el.append(i)
  }
  return el
 }
 function mark(groups,outline=false){
  marks.replaceChildren()
  marks.classList.toggle('outlined',outline)
  for(const list of groups||[])for(const i of list){
   const cell=document.createElement('i')
   cell.style.gridArea=Math.floor(i/20)+1+' / '+(i%20+1)
   marks.append(cell)
  }
 }
 function score([a,b]){
  $('orangeLeft').textContent=a;$('aquaLeft').textContent=b
 }
 function start(){
  const r=rounds[index]
  solved=false;clip.pause();clip.hidden=true;still.hidden=false
  clip.src=new URL('round'+(index+1)+'.mp4',base).href
  still.src=new URL('round'+(index+1)+'.webp',base).href
  $('quiz').dataset.side=index===2?'aqua':'orange'
  $('quizStep').textContent='Q '+(index+1)+' / 3'
  $('quizSide').textContent=index===2?t('水色の番','Aqua to play'):t('オレンジの番','Orange to play')
  $('question').textContent=r.q;$('rule').textContent=r.rule
  if(index===0)$('quizSide').append(t('　次の形',' · Next'),piece('Z'))
  $('review').hidden=true;$('answers').hidden=false
  $('answers').replaceChildren()
  r.options.forEach((value,i)=>{
   const b=document.createElement('button')
   if(index===0)b.textContent=value
   else{b.append(piece(value));b.setAttribute('aria-label',value+t('字',' piece'))}
   b.onclick=()=>answer(i)
   $('answers').append(b)
  })
  score(r.score);mark(r.before)
 }
 function answer(i){
  if(solved)return
  solved=true
  const r=rounds[index],ok=i===r.key
  $('finding').classList.toggle('missed',!ok)
  if(ok)points++
  $('finding').textContent=(ok?t('正解！ ','Correct! '):t('不正解　答えは ','Answer: '))+r.options[r.key]+(index?t('字',''):'')
  $('reason').textContent=r.why
  $('answers').hidden=true;$('review').hidden=false
  $('nextTurn').textContent=index===2?t(points+' / 3 正解　もう一度',points+'/3 · Play again'):t('次の問題','Next')
  document.dispatchEvent(new CustomEvent('puzzle-sound',{detail:ok?'clear':'miss'}))
  replay()
 }
 function finish(){
  if(!solved)return
  score(rounds[index].after)
  mark(rounds[index].end,true)
  $('watchTurn').disabled=false
  $('quizSide').textContent=index===0?t('左下に置くと白枠にZ字が入ります','Outlined Z options if you choose left'):t('実戦の一手','Actual move')
  if(index!==1){
   const overlay=index===0?rounds[0].before[0]:[247,267,268,286,287]
   for(const i of overlay){
    const b=document.createElement('i')
    b.className=index===0?'played':'otherWin'
    b.style.gridArea=(Math.floor(i/20)+1)+' / '+(i%20+1)
    marks.append(b)
   }
  }
  if(index===0){clip.hidden=true;still.hidden=false}
  if(index===2)$('quizSide').textContent=t('白枠は実戦のI字　金枠はF字の例','White: played · Gold: alternative')
 }
 function replay(){
  document.querySelector('#film video')?.pause()
  const source=clip.src
  clip.poster=still.src
  score(rounds[index].score);mark()
  $('watchTurn').disabled=true
  $('quizSide').textContent=t('▶ 実戦リプレイ','▶ Match replay')
  clip.currentTime=0;clip.hidden=false;still.hidden=true
  clip.play().catch(()=>{if(clip.src!==source||!solved)return
   clip.hidden=true;still.hidden=false;finish();score(rounds[index].score)
  })
 }
 clip.onended=finish
 $('watchTurn').onclick=replay
 $('nextTurn').onclick=()=>{index=(index+1)%3;if(!index)points=0;start()}
 start()
})()
