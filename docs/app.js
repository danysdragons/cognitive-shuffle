const $ = selector => document.querySelector(selector)
const paths = {
 sun:'M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0',
 moon:'M20 15A9 9 0 0 1 9 3a9.5 9.5 0 1 0 11 12Z M17 2v6m-3-3h6m1 4v3m-1.5-1.5h3',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3h.01',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 play:'M6 4Q6 2 8 3L21 11Q22.5 12 21 13L8 21Q6 22 6 20Z',
 pause:'M6 4h3v16H6zM15 4h3v16h-3z',
 next:'M4 5l11 7-11 7zM19 5v14',
 reset:'M3 10a9 9 0 1 1 1 7M3 4v6h6',
 Mode:'M2 6h3c6 0 7 12 13 12h4m-4-4 4 4-4 4M2 18h3q2 0 4-3m6-8q1-1 3-1h4m-4-4 4 4-4 4',
 Pace:'M2 12h3l4-9 5 18 4-9h4',
 Timer:'M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 1h4m-2 12 3-4m3-3 2-2',
 Voice:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12',
 down:'M6 9l6 6 6-6'
}
function icon(name) {
 const fill=['play','pause','next'].includes(name)?'currentColor':'none'
 return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="${fill}" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
}
document.querySelectorAll('i').forEach(i=>i.outerHTML=icon(i.dataset.icon))

function setTheme(day){
 document.body.classList.toggle('day',day)
 const button=$('#theme')
 button.innerHTML=icon(day?'sun':'moon')+'Drift'
 button.title=day?'Use night theme':'Use daylight theme'
 button.setAttribute('aria-label','Drift · '+button.title)
 paint()
}
let themePreference
try{themePreference=localStorage.getItem('drift-theme')}catch{}
setTheme(themePreference ? themePreference==='day' : matchMedia('(prefers-color-scheme: light)').matches)
$('#theme').onclick=()=>{
 const day=!document.body.classList.contains('day')
 setTheme(day)
 try{localStorage.setItem('drift-theme',day?'day':'night')}catch{}
}

const words = `Lantern Apple Anchor Apron Acorn Almond Arch Arrow
Basket Button Bamboo Bowl Bridge Balloon Book Beach Berry Blanket Boot Bell
Candle Cloud Cabin Cherry Canoe Clock Coral Cup Cactus Clover Carpet Castle
Daisy Duck Door Drum Dolphin Desk Diamond Dune Envelope Eagle Elm Egg Easel
Feather Forest Fig Frog Flower Fork Flute Fern Fountain Flag Fox
Garden Grapes Glove Glass Guitar Gate Grass Goose
Honey Hat Hill Hammock Harbor Horse House Hedge Island Ice Igloo Ivy
Jar Jacket Jelly Jewel Kite Kettle Kiwi Key Koala
Leaf Ladder Lake Lemon Lamp Lily Lighthouse Log Loaf
Mug Mirror Maple Mushroom Monkey Mountain Moon Marble Melon Mitten
Nest Notebook Needle Nutmeg Noodle Ocean Owl Orange Olive Oak
Pillow Pine Peach Pocket Pond Pencil Pumpkin Pebble Pear Piano Penguin Petal
Quilt Rainbow Rabbit River Ribbon Rock Rose Ring Roof Raspberry
Shell Spoon Sunflower Star Sailboat Soap Scarf Socks Seal Snowflake Swan Stone
Table Tiger Turtle Tomato Teapot Tent Train Tulip Tree Towel
Umbrella Valley Vase Violin Velvet Window Whale Walnut Willow Wheel Wave Wool Yarn Zebra`.split(/\s+/)
const choices = {
 Mode:['Random','Switch','Seed word','By letter','Custom'],
 Pace:['5 sec','8 sec','10 sec','15 sec','20 sec','30 sec','Manual'],
 Timer:['Untimed','1 min','3 min','5 min','10 min','15 min','20 min','30 min','45 min','60 min'],
 Voice:['Off','On','Slow']
}
const details = {
 'Seed word':'Think of your own objects for each letter of a word.',
 Switch:'Shift your attention between shape, texture, color and setting.',
 Random:'Imagine unrelated objects, one at a time.',
 'By letter':'Picture three words with the same initial, then switch letters.',
 Custom:'Make your own list of words to shuffle.',
 Manual:'Tap next when you’re ready.',On:'Hear each word at a gentle pace.',Slow:'Hear each word more slowly.'
}
const settings={Mode:'Random',Pace:'10 sec',Timer:'15 min',Voice:'Off',seed:'CAKE',list:[]}
try {
 const saved=JSON.parse(localStorage.getItem('drift'))
 if(saved){
  for(const key in choices) if(choices[key].includes(saved[key])) settings[key]=saved[key]
  if(/^[A-Z]{2,12}$/.test(saved.seed || '')) settings.seed=saved.seed
  if(Array.isArray(saved.list)&&saved.list.length>=2) settings.list=saved.list
  else if(settings.Mode==='Custom') settings.Mode='Random'
 }
} catch {}
const modal=$('dialog'), content=$('#content'), play=$('#play'), title=$('h1')
let elapsed=0, lastWord=0, started=0, interval=null, deck=[], current='', previousLetter=''
const seedMode=()=>settings.Mode==='Seed word'
const seeds=['CAKE','PINE','BOAT','LAMP','CLOUD','MINT','PEAR','STONE','BOWL','SAND','PLUM']
let seedWord='', position=-1
const cues=['Trace its outline in your mind.','Imagine how it feels to touch.','Picture it in a different color.','Imagine where you might find it.']
let cueIndex=-1
const limit=()=>settings.Timer==='Untimed'?Infinity:parseInt(settings.Timer)*60
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
function update(){
 $('#elapsed').textContent=clock(elapsed)
 const timed=Number.isFinite(limit())
 $('.time').classList.toggle('untimed',!timed)
 $('progress').hidden=!timed
 $('#total').textContent=timed?clock(limit()):'Untimed'
 if(!timed) return
 $('progress').max=limit()
 $('progress').value=elapsed
}
function speak(){
 window.speechSynthesis?.cancel()
 if(!interval || settings.Voice==='Off') return
 let prompt=seedMode() ? 'Letter '+current : current
 if(settings.Mode==='Switch') prompt+='. '+cues[cueIndex]
 const message=new SpeechSynthesisUtterance(prompt)
 message.lang='en-US'
 message.rate=settings.Voice==='Slow'?.65:.9
 message.onerror=e=>{
  if(!['canceled','interrupted'].includes(e.error)) $('#hint').textContent='Voice unavailable on this device.'
 }
 speechSynthesis.speak(message)
}
function shuffle(items){
 const copy=[...items]
 for(let i=copy.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[copy[i],copy[j]]=[copy[j],copy[i]]
 }
 return copy
}
function advance(first=false){
 if(seedMode()){
  if(++position>=seedWord.length){
   seedWord=shuffle(seeds.filter(word=>word!==seedWord))[0]
   position=0
  }
  current=seedWord[position]
  title.textContent=current
  title.style.fontSize=''
  $('#label').textContent=seedWord+' · '+(position+1)+' of '+seedWord.length
  $('#hint').textContent='Picture things starting with '+current+'.'
  speak()
  return
 }
 if(!deck.length){
  if(settings.Mode==='By letter'){
   const letters=[...new Set(words.map(w=>w[0]))].filter(l=>l!==previousLetter && words.filter(w=>w[0]===l).length>=3)
   previousLetter=shuffle(letters)[0]
   deck=shuffle(words.filter(w=>w[0]===previousLetter)).slice(0,3)
  } else {
   deck=shuffle(settings.Mode==='Custom'?settings.list:words)
   if(first && settings.Mode==='Random') deck=[...deck.filter(w=>w!=='Lantern'),'Lantern']
   if(deck.at(-1)===current) deck.unshift(deck.pop())
  }
 }
 current=deck.pop()
 lastWord=elapsed
 title.textContent=current
 const context=$('canvas').getContext('2d')
 context.font='100px Georgia, serif'
 const width=context.measureText(current).width
 title.style.fontSize=`min(12.7vh,16vw,${9200/width}vw)`
 $('#label').textContent=settings.Mode==='By letter'?'Letter '+current[0]:'Cognitive shuffle'
 $('#hint').textContent='Picture this in your mind.'
 if(settings.Mode==='Switch'){
  cueIndex=(cueIndex+1)%cues.length
  $('#hint').textContent=cues[cueIndex]
 }
 if(!first && !matchMedia('(prefers-reduced-motion: reduce)').matches) title.animate([{opacity:.2},{opacity:1}],450)
 speak()
}
function pause(){
 clearInterval(interval)
 interval=null
 play.innerHTML=icon('play')
 play.setAttribute('aria-label',elapsed && elapsed<limit()?'Resume session':'Start session')
 window.speechSynthesis?.cancel()
}
function reset(first=false){
 elapsed=0
 pause()
 deck=[]
 cueIndex=-1
 seedWord=settings.seed
 position=-1
 const action=seedMode()?'Next letter':'Next word'
 $('#next').title=action
 $('#next').setAttribute('aria-label',action)
 advance(first)
 update()
}
function tick(){
 elapsed=Math.min(limit(),(performance.now()-started)/1000)
 update()
 if(elapsed>=limit()){
  pause()
  title.textContent='Done'
  title.style.fontSize=''
  $('#label').textContent='Session complete'
  $('#hint').textContent='Take a moment before moving on.'
 } else if(!seedMode() && elapsed-lastWord>=parseInt(settings.Pace)) advance()
}
play.onclick=()=>{
 if(interval){ tick(); pause(); return }
 if(elapsed>=limit()) reset()
 started=performance.now()-elapsed*1000
 interval=setInterval(tick,100)
 play.innerHTML=icon('pause')
 play.setAttribute('aria-label','Pause session')
 speak()
}
$('#reset').onclick=()=>reset()
$('#next').onclick=()=>elapsed>=limit()?reset():advance()
function openPanel(heading){
 $('#heading').textContent=heading
 content.replaceChildren()
 if(!modal.open) modal.showModal()
}
function select(key,value){
 settings[key]=value
 try{localStorage.setItem('drift',JSON.stringify(settings))}catch{}
 modal.close()
 if(key==='Mode'||elapsed>=limit()||$('#label').textContent==='Session complete') reset()
 else if(key==='Pace') lastWord=elapsed
 else if(key==='Voice') speak()
 update()
 renderSettings()
}
function editSeed(){
 openPanel('Seed word')
 content.innerHTML=`<p>Pick a neutral word. For each letter, picture as many objects as you like, one at a time. Tap next when you run out of ideas. A new word follows the last letter.</p>
 <label for="seed">Starting word · 2–12 letters</label>
 <input id="seed" maxlength="12" autocomplete="off" spellcheck="false">
 <button id="suggest">Suggest another word</button>
 <button id="save">Use this word</button>`
 const input=$('#seed')
 input.value=settings.seed
 input.oninput=()=>input.setCustomValidity('')
 $('#suggest').onclick=()=>{
  input.value=shuffle(seeds.filter(word=>word!==input.value.toUpperCase()))[0]
  input.setCustomValidity('')
 }
 $('#save').onclick=()=>{
  if(!/^[a-zA-Z]{2,12}$/.test(input.value.trim())){
   input.setCustomValidity('Use 2 to 12 letters from A to Z.')
   input.reportValidity()
   return
  }
  settings.seed=input.value.trim().toUpperCase()
  select('Mode','Seed word')
 }
 input.onkeydown=e=>{if(e.key==='Enter') $('#save').click()}
}
function editList(){
 openPanel('Custom words')
 content.innerHTML='<p>Enter at least two different words, separated by commas or new lines. Up to 20 characters each.</p><textarea rows="5" aria-label="Custom words" placeholder="Pebble, kite, pear"></textarea><button id="save">Use these words</button>'
 const input=$('textarea')
 input.value=settings.list.join(', ')
 input.focus()
 $('#save').onclick=()=>{
  const entries=[...new Set(input.value.split(/[,\n]/).map(w=>w.trim().toLowerCase()).filter(Boolean))]
  if(entries.length<2||entries.some(w=>w.length>20)){
   input.setCustomValidity('Use two or more distinct words, each 20 characters or shorter.')
   input.reportValidity()
   return
  }
  settings.list=entries.map(w=>w[0].toUpperCase()+w.slice(1))
  select('Mode','Custom')
 }
 input.oninput=()=>input.setCustomValidity('')
}
function renderSettings(){
 $('.settings').replaceChildren()
 for(const key in choices){
  const button=document.createElement('button')
  const manual=seedMode() && key==='Pace'
  const display=manual?'Manual':settings[key]
  button.innerHTML=icon(key)+'<span><small>'+key+'</small>'+display+'</span>'+icon('down')
  button.onclick=()=>{
   openPanel(key)
   if(manual){
    content.innerHTML='<p>Seed word mode is self-paced. Tap next to move to another letter. Press play to start the session. For automatic prompts, choose another mode.</p>'
    return
   }
   for(const value of choices[key]){
    const option=document.createElement('button')
    const active=settings[key]===value
    option.setAttribute('aria-pressed',active)
    option.innerHTML='<span>'+value+(details[value]?'<small>'+details[value]+'</small>':'')+'</span>'+(active?'✓':'')
    option.onclick=()=>value==='Seed word'?editSeed():value==='Custom'?editList():select(key,value)
    if(key==='Voice'&&value!=='Off'&&!window.speechSynthesis) option.disabled=true
    content.append(option)
   }
   if(key==='Voice') content.insertAdjacentHTML('beforeend','<p>Speech depends on your browser and may stop when the screen locks. Some voices process words online.</p>')
  }
  $('.settings').append(button)
 }
}
$('#help').onclick=()=>{
 openPanel('How it works')
 content.innerHTML='<p>Press play for a quick break or a longer wind-down. Picture each word as a separate image. Notice a color or texture, then let it go when the next word appears. There’s no story to follow or list to remember.</p><p>In Seed word mode, try CAKE. Picture a cup, a cloud, then a canoe. Tap next to move to A whenever you like. There’s no target count.</p><p>Choose a mode and pace that feel easy. Changing modes starts a fresh session. Turn on Voice to close your eyes. Keep the page open and the screen unlocked.</p><p>Try Switch for a one-minute exercise in changing focus, or choose Untimed to go at your own pace. Tap the Drift logo to change between daylight and night.</p>'
}
if(!document.fullscreenEnabled) $('#full').hidden=true
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
modal.onclick=e=>{
 const r=modal.getBoundingClientRect()
 if(e.target===modal && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) modal.close()
}
renderSettings()
reset(true)
