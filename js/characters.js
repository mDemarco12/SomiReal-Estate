// Each scout fits the same 100 × 110 coordinate system as the original fox.
function companion({fur,ink,feet=fur,scarf,tail,head,markings='',eyes='#302439',nose='#302439',y=47,smile=false}){
 const pair=shape=>shape+'<g transform="translate(100 0) scale(-1 1)">'+shape+'</g>'
 return `<svg viewBox="0 0 100 110" aria-hidden="true">
 <g fill="${fur}" stroke="${ink}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
 ${tail}
 ${pair(`<ellipse cx="40" cy="94" rx="9" ry="6.5" fill="${feet}"/>`)}
 <path d="M35 63Q19 87 35 93Q50 98 65 93Q81 86 65 63Z"/>
 <ellipse cx="50" cy="85" rx="12" ry="9" stroke="none" fill="#fffdf7"/>
 ${pair(`<path fill="${feet}" d="M32 71Q19 87 30 88Q35 89 39 79"/>`)}
 <path fill="${scarf}" d="M31 64L69 64L68 72L81 79L72 80L70 86L60 75Q44 81 30 73Z"/>
 <circle cx="50" cy="76" r="4" fill="#ffcf68" stroke-width="1.8"/>
 ${head}
 <g stroke="none">${markings}</g>
 <g transform="translate(0 ${y-47})">
 ${pair(`<ellipse cx="34" cy="47" rx="4.7" ry="6.1" fill="${eyes}" stroke="#292438" stroke-width="1.5"/>
 <circle cx="33" cy="45" r="1.8" fill="#fff" stroke="none"/>
 <ellipse cx="25" cy="55" rx="5" ry="2.7" fill="#ff9c9f" opacity=".85" stroke="none"/>`)}
 ${smile?'<path fill="#fb858d" stroke-width="2" d="M44 59Q50 56 56 59Q50 72 44 59Z"/>':''}
 <path fill="${nose}" stroke="none" d="M44.5 54Q45 50 55 53Q57 55 50 58Q46 57 44.5 54Z"/>
 <path fill="none" stroke-width="2" d="M42 58Q46 62 50 57Q54 62 58 58"/>
 </g></g></svg>`
}
const characters={
 fox:{name:'Fox',svg:fox},
 panda:{name:'Panda',svg:companion({
  fur:'#fffef7',feet:'#363349',ink:'#262535',scarf:'#38c997',
  tail:'<circle cx="71" cy="85" r="9" fill="#393548"/>',
  head:'<g fill="#383448"><circle cx="24" cy="25" r="15"/><circle cx="76" cy="25" r="15"/></g><path d="M12 47C12 6 87 2 88 47C89 80 12 80 12 47Z"/>',
  markings:'<g fill="#454153"><ellipse cx="32" cy="47" rx="11" ry="13" transform="rotate(27 32 47)"/><ellipse cx="68" cy="47" rx="11" ry="13" transform="rotate(-27 68 47)"/></g><path fill="#72cf72" d="M49 19Q34 18 34 9Q47 7 49 19Q51 4 65 6Q62 18 49 19"/>'
 })},
 rabbit:{name:'Rabbit',svg:companion({
  fur:'#fff1e6',ink:'#80535e',scarf:'#f67398',nose:'#d7757f',y:51,
  tail:'<circle cx="73" cy="84" r="10" fill="#fff"/>',
  head:'<path d="M31 32C7 -2 38 -11 43 30L56 30C58 -11 93 -2 68 32C96 44 86 74 50 74C14 74 5 45 31 32Z"/>',
  markings:'<path fill="#ffb0bf" d="M34 31Q18 4 30 10Q35 13 39 30ZM61 30Q66 5 73 10Q78 15 66 31Z"/><path fill="white" d="M29 61Q49 49 71 61Q57 78 29 61"/>'
 })},
 samoyed:{name:'Samoyed',svg:companion({
  fur:'#fff',ink:'#53627c',scarf:'#54c2ff',smile:true,
  tail:'<path d="M62 91Q98 102 93 71L89 76Q93 50 71 56Q83 64 68 70Z"/>',
  head:'<path d="M20 35Q13 18 23 9Q32 10 39 23L47 16L47 21L57 16L63 23Q72 9 80 11Q88 20 81 37L90 44L85 46L94 57L86 57L88 63L75 66L76 70L59 69L50 74L39 69L24 71L25 66L12 63L15 57L6 57L15 45L10 44Z"/>',
  markings:'<path fill="#f9c8c7" d="M24 32L23 17L35 26ZM66 26L77 18L77 33Z"/><path fill="#dfe8f6" d="M15 54L29 62L26 59L48 71L26 68L29 65ZM85 54L71 62L74 59L52 71L74 68L71 65Z"/>'
 })},
 shiba:{name:'Shiba Inu',svg:companion({
  fur:'#e99745',ink:'#774034',scarf:'#e85047',feet:'#fff1d8',smile:true,
  tail:'<path d="M62 87C90 98 101 67 81 61C64 57 65 82 79 76Q84 73 80 69L85 73Q84 84 68 82Z"/>',
  head:'<path d="M19 36Q13 17 22 8Q32 10 40 23Q50 20 60 23Q67 10 78 8Q88 17 81 36C110 84 -10 84 19 36Z"/>',
  markings:'<path fill="#a3533a" d="M25 31L23 16L34 26ZM66 26L77 16L75 31Z"/><path fill="#fff3d8" d="M16 48Q29 49 34 56Q50 40 66 56Q73 49 84 48C84 76 16 76 16 48Z"/><g fill="#ffebce"><ellipse cx="35" cy="36" rx="5" ry="3"/><ellipse cx="65" cy="36" rx="5" ry="3"/></g>'
 })},
 ragdoll:{name:'Ragdoll cat',svg:companion({
  fur:'#fdf6eb',ink:'#514759',scarf:'#af81f6',eyes:'#4fbdf8',nose:'#d27d86',
  tail:'<path fill="#91828b" d="M57 91C80 98 81 71 78 63Q75 46 89 52C105 71 88 105 60 97Z"/>',
  head:'<path d="M18 39L15 9Q22 6 39 23Q50 19 61 23Q79 5 85 9L82 39L90 54L84 55L86 61L72 65L74 70L54 70L49 74L39 69L25 70L28 65L13 61L16 55L10 54Z"/>',
  markings:'<path fill="#8c7880" d="M20 41L17 10L38 24L50 22L62 24L83 10L80 41Q85 58 66 56Q55 48 50 32Q44 49 34 56Q15 57 20 41Z"/><path fill="#efaeae" d="M24 31L21 17L33 27ZM67 27L79 17L76 31Z"/><path stroke="#65505e" stroke-width="2" d="M30 56L7 53M29 60L8 64M70 56L93 53M71 60L92 64"/>'
 })}
}
let character='fox'
try{
 const value=localStorage.getItem('somiScout')
 if(Object.hasOwn(characters,value))character=value
}catch{}
function scoutArt(slot){
 return characters[character].svg.replaceAll('coat','coat-'+slot)
}
function updateCharacter(){
 const el=$('#character')
 el.innerHTML=scoutArt('control')
 el.title='Change character · '+characters[character].name
}
function characterMenu(el){
 const grid=Object.entries(characters).map(([id,c])=>
  `<button data-animal="${id}" aria-pressed="${id===character}">${c.svg}<span>${c.name}</span>${id===character?icon('Check',15):''}</button>`).join('')
 openPop('character',el,'<h3>Choose your character</h3><div class="companions">'+grid+'</div><p>Drag your character in Explore mode to search for rentals near its new location.</p>',354)
 $$('#popup [data-animal]').forEach(b=>b.onclick=()=>{
  character=b.dataset.animal
  try{localStorage.setItem('somiScout',character)}catch{toast('Character saved for this session only')}
  updateCharacter()
  closePop()
  if(mode!=='explore')$('[data-mode="explore"]').click()
  else schedulePlot()
  el.focus({preventScroll:true})
 })
}
