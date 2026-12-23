// The map and result cards share the same twelve skyline illustrations.
function skylineId(variant,house){return 'skyline-'+(house?'house-':'building-')+variant}
function skyline(id,house){
 const variant=[...id].reduce((sum,letter)=>sum+letter.charCodeAt(0),0)%6
 return `<svg class="mini" viewBox="0 0 88 84" aria-hidden="true"><use href="#${skylineId(variant,house)}"/></svg>`
}
function skylineSymbol(seed,house){
 const colors=[['#7473ee','#4649b5','#e5e7ff'],['#ff9862','#d85d39','#ffecd1'],['#42bdcd','#177f9e','#d6f6f7'],['#ffcb4d','#e88326','#fff4c7'],['#a782ed','#7044b6','#efe6ff'],['#48ceab','#07869c','#d9f5f5']]
 const [a,b,c]=colors[seed%6],rh=seed%3
 function tree(x,y,r){return `<g transform="translate(${x} ${y}) scale(${r})"><path stroke="#925135" stroke-width="3" d="M0 0v-10"/><path fill="#138258" d="M-7-10Q-6-24 0-24Q6-24 7-10C8 0-8 0-7-10"/><path fill="#52cb65" d="M-7-11Q-6-24 0-24Q4-24 3-12C3-5-7-5-7-11"/><ellipse fill="#a1ef78" rx="2" ry="4" cx="-2.8" cy="-17"/></g>`}
 function block(x,y,w,n,hue,shadow){
 const h=n*10+6,H=y-h
 let s=`<path fill="${shadow}" d="M${x+w} ${H}l13-6v${h}l-13 6"/><path fill="${c}" d="M${x} ${H}h${w}v${h}h-${w}"/><path fill="white" d="M${x} ${H}h${w-5}v${h-3}h-${w-5}"/>`
 for(let i=0;i<n;i++){
 let k=H+4+i*10
 for(let u=3;u<w-5;u+=9)s+=`<rect x="${x+u}" y="${k}" width="6" height="${i===n-1?8:6}" rx="1" fill="#325289"/><path fill="#76c9f2" d="M${x+u+1} ${k+1}h5l-5 5"/>`
 s+=`<path fill="${hue}" d="M${x+w+3} ${k}l7-3v5l-7 3"/>`
 if(i<n-1&&rh!==2)s+=`<path stroke="${hue}" stroke-width="2.3" d="M${x-1} ${k+6}h${w+2}"/>`
 }
 return s+`<path fill="${hue}" d="M${x-2} ${H-1}h${w+3}v4h-${w+3}"/><path fill="${shadow}" d="M${x+w+1} ${H-1}l13-6v4l-13 6"/><path fill="${c}" stroke="white" d="M${x-2} ${H-1}l13-6h${w+3}l-13 6z"/><path fill="${hue}" d="M${x+5} ${H-2}l7-4h${w-7}l-8 4"/><path fill="white" d="M${x+10} ${H-3}v-6h9v6"/><path fill="${shadow}" d="M${x+19} ${H-3}v-6l4-2v6"/>`
 }
 let villa=`<path fill="#f3ac67" d="M43 38h27v29l-13 6H43Z"/><path fill="#fff4da" d="M14 45L36 24l21 21v28H14z"/><path fill="${b}" d="M7 47L32 18h22l24 25-20 8-24-24-23 24z"/><path fill="${a}" d="M32 18h22l24 25-20 2z"/><path d="M11 47l23-24 24 25" stroke="white" stroke-width="3" fill="none"/><circle cx="34" cy="38" r="5" fill="#4281ab"/><path fill="#674738" d="M29 73V54q6-6 12 0v19"/><path fill="#4a93bd" d="M17 52h8v10h-8zm27 0h8v10h-8zm17-2 6-2v10l-6 2z"/><path fill="#ffcb78" d="M12 63h15v3H12zm31 0h12v3H43z"/>`
 return `<symbol id="${skylineId(seed,house)}" viewBox="0 0 88 84"><ellipse cx="44" cy="74" rx="41" ry="7.5" fill="#225b53" opacity=".19"/><path fill="#5cc26c" d="M3 70l17-8 62 1-10 13H12Z"/>${tree(76,65,.86)}${house?villa:block(35,69,29,4+rh,a,b)+block(12,74,30,2+(seed%2),rh===1?'#ffa14e':a,b)}${tree(10,73,1.05)}${tree(70,74,1.24)}${tree(79,72,.64)}<path d="M12 77q0-10 6-7 4-9 10 1 6-4 7 6M48 76q2-9 8-5 6-10 11 1l9 5" fill="#20ab67"/><path fill="#89df58" d="M15 74q3-13 11-4-6-1-11 4m38-1q4-12 12-4-6-1-12 4"/></symbol>`
}
const skylines=Array.from({length:6},(_,i)=>skylineSymbol(i,false)+skylineSymbol(i,true)).join('')
document.body.insertAdjacentHTML('afterbegin',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${skylines}</defs></svg>`)
const fox=`<svg viewBox="0 0 100 110" aria-hidden="true">
<defs><linearGradient id="coat" x2=".3" y2="1"><stop stop-color="#ffca55"/><stop offset="1" stop-color="#ff7627"/></linearGradient></defs>
<g stroke-linejoin="round" stroke-linecap="round" stroke="#853e34" stroke-width="2.5">
<path d="M54 92Q57 70 91 58q9 39-30 39" fill="url(#coat)"/><path d="M78 66l13-8q4 19-4 27l-2-8-6 2 3-8z" fill="#fff9e8" stroke="none"/>
<path fill="#693c39" d="M36 87q-9 12 2 12l8-1 3-9 3 9q17 4 12-7l-4-6z"/>
<path fill="url(#coat)" d="M34 64Q9 93 42 94h13q26-4 6-30"/><path fill="#fff6e3" stroke="none" d="M47 69q-22 25 1 24 19 0-1-24"/>
<path fill="#7555e6" stroke="#5536a9" d="M29 61l37 1-1 8 14 6-10 4-9-8q-19 8-31-3z"/>
<path fill="url(#coat)" d="M19 42Q9 18 15 7q16 2 26 17 10-3 19 0Q72 8 86 7q5 19-5 35l7 12q-6 16-39 17Q18 69 11 55z"/>
<path stroke="none" fill="#853e34" d="M22 35l-3-20 15 13zm43-8 17-12-5 20z"/>
<path stroke="none" fill="#fff9e9" d="M13 54q16-11 35 1 17-11 37-1-6 13-36 16-25-1-36-16Z"/>
<g fill="#302338" stroke="none"><ellipse cx="32" cy="46" rx="4.7" ry="6.5"/><ellipse cx="64" cy="46" rx="4.7" ry="6.5"/><path d="M43 54q5-3 10 0-5 9-10 0"/></g>
<path fill="none" stroke-width="2" d="M42 59q3 3 6-1 3 4 6 1"/>
<path stroke="#fff" stroke-width="3.4" d="M31 44h.1m32 0h.1"/><path stroke="#ff996b" stroke-width="4" d="M23 54h4m42 0h4"/>
<path fill="#7851ec" stroke="#4c32a1" d="M26 31Q26 12 48 12q20 0 23 19z"/><path fill="#a990ff" stroke="#4c32a1" d="M25 31q17-6 42-2-15 10-42 2Z"/><path stroke="#fff" d="M44 22l3-3 3 3"/>
</g></svg>`
