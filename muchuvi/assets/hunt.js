(()=>{
 const $=id=>document.getElementById(id)
 if(!$('journey'))return
 const base=new URL('.',document.currentScript.src)
 const t=(ja,en)=>document.documentElement.lang==='ja'?ja:en
 // Positions use 236 × 512 reference artwork. Each group has separate hiding spots.
 const maps=[
 [1007,'はじまりの草原','First Meadow',[[42,327],[23,40],[189,196],[144,450],[78,25],[23,175],[213,321],[94,485],[213,207],[175,171]]],
 [1008,'お菓子の街','Candy Town',[[183,425],[44,80],[205,161],[42,408],[80,99],[162,72],[220,342],[21,489],[159,448],[123,380]]],
 [4202,'サンゴの海','Coral Sea',[[176,443],[36,103],[222,332],[101,415],[13,180],[208,131],[42,392],[74,476],[213,459],[28,449]]],
 [1011,'さくらの都','Cherry Blossom City',[[43,449],[57,25],[168,124],[210,473],[20,67],[91,125],[216,106],[32,361],[95,490],[26,424]]],
 [4201,'砂漠の王国','Desert Kingdom',[[177,372],[31,48],[178,108],[39,449],[78,21],[216,122],[60,344],[211,401],[94,495],[199,169]]],
 [4204,'雲の上','Above the Clouds',[[110,447],[35,64],[211,125],[169,407],[81,80],[19,176],[40,395],[207,450],[67,489],[107,419]]],
 [1009,'雪と氷の街','Ice Town',[[165,444],[53,101],[218,153],[78,463],[23,68],[148,81],[219,260],[35,389],[192,466],[98,490]]],
 [1003,'魔法の森','Enchanted Forest',[[65,374],[27,105],[180,137],[196,405],[75,23],[196,57],[22,228],[83,403],[165,474],[209,371]]],
 [2001,'天空の神殿','Sky Temple',[[35,375],[58,98],[197,163],[194,445],[18,28],[160,61],[214,302],[42,413],[88,484],[22,153]]],
 [1012,'星の世界','Star World',[[53,385],[52,68],[193,174],[167,434],[31,103],[125,87],[219,342],[70,431],[137,482],[198,385]]]
 ]
 const levels=[[0,1,31,1],[1,3,20,.94],[4,5,14,.86],[9,1,10,.77]]
 const progress=new Map(Object.entries(KD.read().hunt||{}).map(([i,a])=>[Number(i),new Set(a)]))
 function save(){KD.write({hunt:Object.fromEntries([...progress].map(([i,set])=>[i,[...set]]))})}
 const difficulties=[...$('difficulty').children]
 let page=0,level=0,found,hintTimer
 const stamps=maps.map((map,i)=>{
  const b=document.createElement('button')
  b.textContent=i+1;b.title=t(map[1],map[2]);b.setAttribute('aria-label',b.title)
  b.onclick=()=>{page=i;render()}
  $('stamps').append(b);return b
 })
 function count(){
  const n=levels[level][1],win=found.size===n
  const label=win?t('みつけた！','Found!'):found.size+' / '+n
  $('found').textContent=label;$('lensScore').textContent=label
  $('found').classList.toggle('won',win)
  $('hintPhoto').disabled=$('lensHint').disabled=win
  stamps.forEach((b,i)=>{
   b.setAttribute('aria-pressed',String(i===page))
   b.classList.toggle('done',progress.get(level*10+i)?.size===n)
  })
 }
 function render(){
  clearTimeout(hintTimer)
  const key=level*10+page
  if(!progress.has(key))progress.set(key,new Set())
  found=progress.get(key)
  const [id,ja,en,points]=maps[page],[start,n,size,opacity]=levels[level]
  const skin=document.querySelector('[data-id="'+id+'"]')
  $('worldNo').textContent='STAGE '+String(page+1).padStart(2,'0')
  $('region').textContent=$('place').alt=t(ja,en)
  $('place').src=new URL('V'+String(page+1).padStart(2,'0')+'.webp',base)
  $('target').src=skin.querySelector('img').src
  $('look').textContent=skin.textContent
  difficulties.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===level)))
  $('hiding').replaceChildren()
  points.slice(start,start+n).forEach(([x,y],i)=>{
   const spot=document.createElement('button'),pic=new Image()
   spot.className='spot'
   spot.setAttribute('aria-label',t('隠れカドリ ','Hidden Kadori ')+(i+1))
   pic.alt='';pic.src=$('target').src;pic.draggable=false
   spot.append(pic)
   spot.style.left=x/236*100+'%';spot.style.top=y/512*100+'%'
   spot.style.width=size/236*100+'%'
   pic.style.opacity=opacity
   pic.style.rotate=((x+y)%23-11)+'deg'
   if(level)pic.style.maskImage='linear-gradient(black '+(level===3?61:72)+'%,transparent 98%)'
   spot.disabled=found.has(i)
   spot.onclick=()=>{
    if(found.has(i))return
    found.add(i);save();spot.disabled=true;spot.classList.remove('suggest')
    count()
    document.dispatchEvent(new CustomEvent('puzzle-sound',{detail:found.size===n?'clear':'reward'}))
   }
   $('hiding').append(spot)
  })
  count()
 }
 function hint(){
  const b=$('hiding').querySelector('button:enabled')
  if(!b)return
  clearTimeout(hintTimer)
  b.classList.add('suggest')
  if($('lens').open)b.scrollIntoView({block:'center',inline:'center'})
  else if(b.getBoundingClientRect().bottom>innerHeight||b.getBoundingClientRect().top<0)b.scrollIntoView({block:'center'})
  hintTimer=setTimeout(()=>b.classList.remove('suggest'),1900)
 }
 difficulties.forEach((b,i)=>b.onclick=()=>{level=i;render()})
 $('prevPhoto').onclick=()=>{page=(page+9)%10;render()}
 $('nextPhoto').onclick=()=>{page=(page+1)%10;render()}
 $('restartPhoto').onclick=()=>{found.clear();save();render()}
 $('hintPhoto').onclick=$('lensHint').onclick=hint
 $('zoomPhoto').onclick=()=>{
  $('place').src=$('place').src.replace('.webp','-large.webp')
  $('pan').append($('scene'));$('lens').showModal()
  $('pan').scrollTop=0;$('pan').scrollLeft=($('pan').scrollWidth-$('pan').clientWidth)/2
 }
 $('closeLens').onclick=()=>$('lens').close()
 $('lens').onclose=()=>{$('photoHome').append($('scene'));$('place').src=$('place').src.replace('-large.webp','.webp')}
 render()
})()

