(()=>{
 const $=id=>document.getElementById(id),t=(j,e)=>document.documentElement.lang==='ja'?j:e
 const base=new URL('.',document.currentScript.src),url=p=>new URL(p,base).href
 const pets=['kadori','cat','bear','bunny'],names=t(['カドリ','ねこ','くま','うさぎ'],['Kadori','Cat','Bear','Bunny'])
 const db='muchuvi.kadoria.v1'
 let memory={}
 function read(){try{return JSON.parse(localStorage.getItem(db))||memory}catch{return memory}}
 function write(fields){
  memory={...read(),...fields}
  try{localStorage.setItem(db,JSON.stringify(memory))}catch{
   if($('saveInfo'))$('saveInfo').textContent=t('記録を保存できません。ページを移動すると今回の記録は消えます。','Storage unavailable. Progress lasts for this page only.')
  }
 }
 function day(d=new Date()){return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
 function stats(){
  const times=read().times||{},now=day()
  let d=times[now]?now:now-1,n=0
  while(times[d--])n++
  const best=times[now]?(times[now]/1000).toFixed(1)+t('秒','s'):'—'
  return t(n+'日連続　今日のベスト '+best,n+' day streak · Best '+best)
 }
 function updateStats(){
  for(const id of ['journalStats','dailyStats'])if($(id))$(id).textContent=stats()
 }
 let timer
 function notice(s){
  $('notice').textContent=s
  clearTimeout(timer);timer=setTimeout(()=>$('notice').textContent='',2400)
 }
 function finish(d,elapsed){
  const times=read().times||{}
  times[d]=Math.min(times[d]||Infinity,Math.max(100,Math.round(elapsed)))
  write({times});updateStats();notice(t('今日の一問 クリア！','Daily puzzle cleared!'))
 }
 const pages=['index','games','studio','support','contact','kadoria','book']
 const labels=t(['ホーム','ゲーム','スタジオ','サポート','お問い合わせ','カドリア','カドリア図鑑'],['Home','Games','Studio','Support','Contact','Kadoria','Collection'])
 // Retain the original stamp identifiers after moving the collection.
 const groups=pages.map((p,i)=>i===5?['kadoria0','kadoria3']:i===6?['kadoria1','kadoria2']:Array.from({length:[3,2,2,1,1][i]},(_,j)=>p+j))
 const keys=groups.flat()
 const rewards=[1,4,8,13]
 function collect(key){
  const stamps=read().stamps||[]
  if(!keys.includes(key)||stamps.includes(key))return
  write({stamps:[...stamps,key]});render()
  const count=parseInt($('stampTotal').textContent,10)
  notice(rewards.includes(count)?t('やった！ スタンプ帳から壁紙を受け取ってね！','New wallpaper! Open Stamps to save it.'):t('みつけた！　','Found!　')+$('stampTotal').textContent)
 }
 function render(){
  const stamps=read().stamps||[],n=keys.filter(k=>stamps.includes(k)).length
  $('stampCount').textContent=n+'/13';$('stampTotal').textContent=n+' / 13'
  const next=rewards.find(goal=>goal>n)
  $('stampInvite').textContent=next?t('ぼくたちを探してみて！','Can you find us?'):t('みんなを見つけてくれてありがとう！','You found us all!')
  $('stampReward').textContent=!n?t('1人見つけたら\nスマホ壁紙をプレゼント！','Find one of us to get a phone wallpaper!'):next?t('あと'+(next-n)+'人で次の壁紙がもらえるよ！','Find '+(next-n)+' more for the next wallpaper!'):t('壁紙が4枚そろったよ！','All four wallpapers are yours!')
  $('collection').replaceChildren()
  pages.forEach((p,i)=>{
   const a=document.createElement('a')
   a.href=p+'.html';a.textContent=labels[i]
   const dots=document.createElement('span')
   for(const key of groups[i])dots.textContent+=stamps.includes(key)?'★':'☆'
   a.append(dots);$('collection').append(a)
  })
  $('gifts').replaceChildren()
  rewards.forEach((need,i)=>{
   const id=['01','04','07','10'][i]
   const a=document.createElement(n>=need?'a':'div')
   const pic=new Image();pic.src=url('V'+id+'.webp');pic.alt='';pic.loading='lazy'
   if(n>=need){a.href=url('gifts/kadoria-'+id+'.jpg');a.download='Kadoria-'+id+'.jpg'}
   a.append(pic,n>=need?t('保存','Save'):t(need+'人で入手','Find '+need))
   $('gifts').append(a)
  })
  updateStats()
 }
 function pet(){
  const index=read().pet??0
  document.querySelectorAll('#passport img,.myFriend,.coach .pal img').forEach(el=>el.src=url(pets[index]+'.webp'))
  const rival=document.querySelector('.opponent')
  if(rival)rival.src=url(index===1?'bear.webp':'cat.webp')
  const guide=document.querySelector('.coach .pal')
  if(guide){
   guide.setAttribute('aria-label',names[index])
   const match=[...document.querySelectorAll('.trail .pal')].find(p=>p.getAttribute('aria-label')===names[index])
   if(match)guide.dataset.line=match.dataset.line
  }
  document.querySelectorAll('[data-pet]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.pet===index)))
  if($('heroArt'))season()
 }
 const narrow=matchMedia('(max-width:700px)')
 function season(){
  const now=new Date(),hour=now.getHours()
  // A meadow day every fifth local date, stable across reloads.
  const k=day(now)%5===0?5:1+Math.floor((now.getMonth()+10)%12/3)
  const light=(hour<5||hour>=19?4:hour<10?1:hour<16?2:3)
  const hero=document.querySelector('.hero')
  hero.dataset.season=k;hero.dataset.light=light
  const art=$('heroArt')
  const place=['','spring','summer','autumn','winter','meadow'][k]
  const time=['','morning','','dusk','night'][light]
  const scene=k===2&&narrow.matches?'beach':place
  const file=time?'hero-'+scene+'-'+time:(k===5?'hero':'hero-'+place)
  const src=url(file+'.webp')
  if(art.src!==src)art.src=src
 }
 window.KD={read,write,collect,finish,stats}
 document.querySelectorAll('[data-dismiss]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
 if(!$('passport'))return
 $('passport').onclick=()=>{render();$('journal').showModal();$('journal').scrollTop=0}
 $('journal').querySelectorAll('a').forEach(a=>a.onclick=()=>$('journal').close())
 $('collection').onclick=()=>$('journal').close()
 document.querySelectorAll('[data-pet]').forEach(b=>b.onclick=()=>{write({pet:+b.dataset.pet});pet()})
 if($('heroArt')){
  narrow.addEventListener('change',season)
  setInterval(season,60000)
 }
 function restore(){render();pet()}
 window.addEventListener('pageshow',restore)
 window.addEventListener('storage',e=>{if(e.key===db)restore()})
 restore()
})()
