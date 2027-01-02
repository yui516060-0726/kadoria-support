(()=>{
 const $=id=>document.getElementById(id)
 if(!$('book'))return
 const base=new URL('.',document.currentScript.src)
 const t=(ja,en)=>document.documentElement.lang==='ja'?ja:en
 const all=s=>[...document.querySelectorAll(s)]
 const skins=all('.skin'),tabs=all('#cast-tabs button')
 const secrets=all('.mystery')
 let chosen=null
 let character=tabs[0],skin=skins[0],plain=false,voice
 const selected=(list,b)=>list.forEach(x=>x.setAttribute('aria-pressed',String(b===x)))
 function show(){
  const mystery=!!chosen
  if(mystery)$('secret').src=chosen.querySelector('img').src
  selected(secrets,plain?null:chosen)
  $('secret').hidden=!mystery||plain
  $('profile').hidden=!plain
  $('profile').textContent=t(['「いっしょにゲームしよう！」','「負けないにゃ！」','「のんびり遊ぼうよ」','「わたしもまぜて！」'],['“Let’s play a game!”','“I’m playing to win!”','“Let’s take our time.”','“Can I play too?”'])[tabs.indexOf(character)]
  selected(tabs,character);selected(skins,mystery||plain?null:skin)
  $('normal').src=character.querySelector('img').src
  $('normal').hidden=!plain
  $('wear').hidden=plain||mystery
  $('detailsSkin').hidden=plain||mystery
  $('wear').src=skin.querySelector('img').src
  $('blockpic').src=new URL('sets/'+skin.dataset.id+'-block.webp',base)
  $('blockpic').parentElement.hidden=plain||mystery
  $('caption').querySelector('h3').textContent=plain?character.dataset.name:mystery?'':skin.textContent
  $('caption').querySelector('small').textContent=plain?'ORIGINAL':mystery?t('宝箱の中身はひみつ！','A treasure chest surprise!'):skin.dataset.meta
  $('plain').textContent=plain&&mystery?t('宝箱に戻す','Treasure chest'):plain?t('着せ替える','Wear outfit'):t('通常の姿','Original')
 }
 tabs.forEach(b=>b.onclick=()=>{character=b;plain=true;show()})
 skins.forEach(b=>b.onclick=()=>{chosen=null;skin=b;plain=false;show()})
 secrets.forEach(b=>b.onclick=()=>{chosen=b;plain=false;show()})
 $('plain').onclick=()=>{plain=!plain;show()}
 $('voice').onclick=()=>{
  voice?.pause()
  voice=new Audio(new URL('sound/'+character.dataset.voice+'.mp3',base))
  voice.play().catch(()=>{})
 }
 const groups=all('#filters button')
 groups.forEach(b=>b.onclick=()=>{
  selected(groups,b)
  const g=b.dataset.group,locked=g==='treasure'
  for(const x of skins)x.hidden=g!=='all'&&x.dataset.kind!==g
  for(const x of all('.mystery'))x.hidden=!locked&&g!=='all'

  document.querySelector('.shelf').scrollTop=0
  chosen=locked?secrets[0]:null
  if(!locked){skin=skins.find(x=>!x.hidden);plain=false;show()}
  else{plain=false;show()}
 })
 groups[new URLSearchParams(location.search).get('tab')==='locked'||new URLSearchParams(location.search).get('tab')==='treasure'?groups.length-1:0].click()
})()
