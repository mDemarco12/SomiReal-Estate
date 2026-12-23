const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const rentWhole=new Intl.NumberFormat('en-US',{maximumFractionDigits:2})
const rentFraction=new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
const money=n=>'$'+(Number.isInteger(+n)?rentWhole:rentFraction).format(n)
function icon(n,size=20){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">${icons[n].map(([t,attrs])=>'<'+t+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')}</svg>`}
$$('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))
const areas=[
 ['South Miami',25.7076,-80.29339],['Coral Gables',25.73311,-80.25851],['Dadeland',25.689,-80.312],['Coconut Grove',25.728,-80.242],['Miami',25.774,-80.194],['Brickell',25.761,-80.193],['Downtown Miami',25.776,-80.19],['Kendall',25.679,-80.317],['West Kendall',25.68,-80.433],['Pinecrest',25.668,-80.306],['Miami Beach',25.79,-80.13],['South Beach',25.782,-80.134],['North Miami',25.89,-80.185],['Doral',25.819,-80.355],['Glenvar Heights',25.707,-80.325],['West Miami',25.764,-80.297],['Coral Terrace',25.745,-80.305],['Palmetto Bay',25.621,-80.321],['University of Miami',25.71727,-80.27871],['Westchester',25.746,-80.338],['Hollywood',26.011,-80.144],['Fort Lauderdale',26.123,-80.143],['Wynwood',25.801,-80.199],['Little Havana',25.767,-80.222],['Edgewater',25.804,-80.188],['Sunset',25.706,-80.35],['Key Biscayne',25.693,-80.163],['Miami Springs',25.82,-80.29],['Miami-Dade County',25.761,-80.26]
].map(([n,lat,lng])=>({name:n+', FL',lat,lng}))
for(const zip of new Set(homes.map(h=>h.address.match(/\d{5}$/)?.[0]).filter(Boolean))){
 let group=homes.filter(h=>h.address.endsWith(zip)),avg=k=>group.reduce((n,h)=>n+h[k],0)/group.length
 areas.push({name:zip+', FL',lat:avg('lat'),lng:avg('lng')})
}
const landmarks=[['University of Miami',25.71727,-80.27871,'GraduationCap'],['Tropical Park',25.72517,-80.32318],['Matheson Hammock Park',25.67738,-80.26608],['Dante B. Fascell Park',25.69039,-80.28592],['Palmer Park',25.71333,-80.30350],['Dadeland Mall',25.69072,-80.31217,'ShoppingBag'],['South Miami',25.70506,-80.28907,'TrainFront'],['South Miami Park',25.73057,-80.29049],['Granada Park',25.72291,-80.27272],['Merrie Christmas Park',25.71137,-80.25997],['Sunrise Park',25.70816,-80.25338],['Fuchs Park',25.69604,-80.2981],['Peacock Park',25.72576,-80.24073],['Brewer Park',25.718,-80.29633],['Dadeland South',25.68503,-80.31368,'TrainFront'],['Coral Pine Park',25.67522,-80.30771],['Douglas Road',25.73277,-80.25487,'TrainFront']]
const mobile=()=>innerWidth<=830, main=$('main'),pop=$('#popup'),q=$('#q')
let center=areas[0],radius=3,sort='Recommended',mode='explore',savedOnly=false,results=[],detail=null,selected=null,searchMatch=null,active='',showPOI=true,showRadius=false,filter={min:0,max:0,beds:[],type:'',layout:'',features:[]}
let saved=new Set()
try{saved=new Set(JSON.parse(localStorage.roamSaved||'[]'))}catch{}
let timer
function toast(msg){$('#message').textContent=msg;$('#message').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('#message').hidden=true,2800)}
const map=L.map('map',{attributionControl:false,zoomControl:false,minZoom:2,maxZoom:19,zoomSnap:.25,zoomDelta:1,wheelPxPerZoomLevel:95,zoomAnimation:true,worldCopyJump:true})
const tiles=new base({keepBuffer:2,updateWhenIdle:true}).addTo(map)
const pins=L.layerGroup().addTo(map)
const offset=()=>mobile()||main.classList.contains('fold')?0:$('#rail').getBoundingClientRect().right/2
function go(pos,z,shift=0){
 const p=map.project(pos,z).subtract([offset()+shift,0])
 map.setView(map.unproject(p,z),z,{animate:false})
 $('#redo').hidden=true
}
function viewpoint(){return map.containerPointToLatLng(map.getSize().divideBy(2).add([offset(),0]))}
function homeZoom(){return Math.round(Math.max(7,Math.min(18,(mobile()?13.5:13.75)-Math.log2(radius/3)))*4)/4}
function resetView(){go(center,homeZoom(),center===areas[0]&&!mobile()?-45:0)}
const fullName=h=>h.name+' '+h.address
const bedsLabel=n=>n===0?'Studio':n===1?'1 bed':n+' beds'
function evaluate(h,keys=filter.features){
 if(!featuresMatch(h,keys))return null
 const dist=map.distance(center,h)/1609.344
 if(savedOnly?!saved.has(h.id):searchMatch?h.id!==searchMatch:dist>radius)return null
 if(offersOnly&&!validSpecial(h))return null
 if(filter.type&&h.type!==filter.type)return null
 let plans=h.plans.filter(([b,p,ba])=>
  (!filter.layout||filter.layout===b+':'+ba)&&
  (!filter.beds.length||filter.beds.includes(Math.min(3,b)))&&
  p>=filter.min&&(!filter.max||p<=filter.max)
 ).sort((a,b)=>a[1]-b[1])
 return plans.length?{...h,dist,plans,now:plans[0]}:null
}
let refreshFrame=0
const cardCache=new Map()
let cardCenter
const cardNote=document.createElement('p')
cardNote.className='notes'
cardNote.textContent='Select a rental for its source and last price date. Check fees, specials and availability with the leasing office.'

function renderCards(){
 const list=$('#cards')
 if(cardCenter!==center){
  cardCenter=center
  cardCache.clear()
 }
 if(!results.length){
  list.innerHTML=empty()
  return
 }
 const changed=[]
 for(const listing of results){
  const html=card(listing)
  if(cardCache.get(listing.id)?.html!==html){
   cardCache.set(listing.id,{html})
   changed.push(html)
  }
 }
 if(changed.length){
  const template=document.createElement('template')
  template.innerHTML=changed.join('')
  for(const node of template.content.children)cardCache.get(node.dataset.id).element=node
 }
 const cards=results.map(listing=>cardCache.get(listing.id).element)
 const wanted=new Set(cards)
 for(const node of [...list.children]){
  if(node!==cardNote&&!wanted.has(node))node.remove()
 }
 let next=list.firstChild
 for(const node of cards){
  if(node!==next)list.insertBefore(node,next)
  next=node.nextSibling
 }
 if(cardNote.parentNode!==list)list.append(cardNote)
}

function refreshAfterPaint(){
 if(refreshFrame)return
 refreshFrame=requestAnimationFrame(()=>{
  refreshFrame=requestAnimationFrame(()=>refresh())
 })
}
function refresh(scroll=true){
 if(refreshFrame){
  cancelAnimationFrame(refreshFrame)
  refreshFrame=0
 }
 highlightListing(null)
 results=rentalCatalog().map(h=>evaluate(h)).filter(Boolean)
 if(sort==='Price low to high')results.sort((a,b)=>a.now[1]-b.now[1])
 if(sort==='Price high to low')results.sort((a,b)=>b.now[1]-a.now[1])
 if(sort==='Nearest')results.sort((a,b)=>a.dist-b.dist)
 if(sort==='Recommended')results.sort((a,b)=>(a.dist<2.2?0:Math.floor(a.dist))-(b.dist<2.2?0:Math.floor(b.dist)))
 $('#heading').textContent=savedOnly?'Saved homes':searchMatch?'Search results':center.name
 const status=$('#listing-status')
 status.hidden=savedOnly||!areaStatus
 status.textContent=status.hidden?'':areaStatus
 $('#count').textContent=results.length+' rental'+(results.length!==1?'s':'')+(savedOnly||searchMatch?'':' within '+radius+' mi')
 renderCards()
 if(scroll)$('#cards').scrollTop=0
 buttons();schedulePlot()
}
function hasFilters(){
 return offersOnly||filter.features.length||filter.type||filter.layout||filter.min||filter.max||filter.beds.length
}
function empty(){
 const filtered=hasFilters()
 if(!savedOnly&&areaRequest)return ''
 return `<div class="empty">${icon(savedOnly?'Heart':'MapPin',36)}<h3>${savedOnly&&!saved.size?'No saved homes yet':'No matching rentals'}</h3><p>${savedOnly&&!saved.size?'Tap a heart to save a home on this device.':filtered?'Try fewer amenities, expand the radius or adjust the other filters.':areaRentals?'Try a larger radius or choose a different area.':'The bundled listing snapshot covers selected South Florida neighborhoods.'}</p><button data-action="${filtered||savedOnly?'reset':'search'}">${filtered?'Clear filters':savedOnly?'Explore homes':'Search another area'}</button>${savedOnly?'':'<a target="_blank" rel="noopener" href="https://www.apartments.com/'+encodeURIComponent(center.name.toLowerCase().replace(/, /g,'-').replaceAll(' ','-'))+'/">Search Apartments.com</a>'}</div>`
}
function heart(h){return `<button class="heart ${saved.has(h.id)?'yes':''}" aria-label="${saved.has(h.id)?'Unsave':'Save'} ${esc(h.name)}" aria-pressed="${saved.has(h.id)}" data-action="save">${icon('Heart')}</button>`}
function photo(h,big=false){
 const photos=h.photos||[]
 const image=photos.length?`<img src="${esc(photos[0])}" alt="${esc(h.name)}" loading="${big?'eager':'lazy'}" referrerpolicy="no-referrer">`:''
 const placeholder='<div class="photo-placeholder" aria-hidden="true">'+skyline(h.id,h.type==='House')+'</div>'
 return `<div class="photo" data-idx="0">${image}${placeholder}${photos.length>1?`<button aria-label="Previous photo" data-action="prev" class="slide prev">${icon('ChevronLeft')}</button><button aria-label="Next photo" data-action="next" class="slide next">${icon('ChevronRight')}</button><div class="dots">${photos.map((p,i)=>'<b class="'+(i?'':'current')+'"></b>').join('')}</div>`:''}${validSpecial(h)&&!big?'<span class="promo">'+icon('Ticket')+' Move-in special</span>':''}${heart(h)}${big?'<button data-action="back" class="back" aria-label="Back to results">'+icon('ChevronLeft')+'</button>':''}</div>`
}
function copy(h){
 const [b,p,ba,sq]=h.now
 const specs=[['BedDouble',bedsLabel(b)],ba?['Bath',ba+' bath'+(ba>1?'s':'')]:null,sq?['Maximize',sq.toLocaleString()+' ft²']:[h.type==='House'?'House':'Building2',h.type]]
 return `<div class="rent">${money(p)}${h.plans.length>1||h.hi>p&&h.approx?'+':''}<small> /mo</small></div>${change(h)}<div class="name">${esc(h.name)}</div><div class="addr">${esc(h.address)}</div><div class="facts">${specs.filter(Boolean).map(([i,v])=>'<span>'+icon(i)+v+'</span>').join('')}</div>`
}
function card(h){return `<article class="card" data-id="${h.id}" tabindex="0" role="button" aria-label="View ${esc(h.name)}">${photo(h)}<div class="copy">${copy(h)}</div></article>`}
function showDetail(h,pan=true){
 closePop();highlightListing(null);detail=h.id;selected=h.id
 main.classList.remove('fold');main.classList.add('show','detail')
 const d=$('#detail');d.hidden=false;d.dataset.id=h.id
 const options=h.plans.filter(([b],i,a)=>a.findIndex(p=>p[0]===b)===i)
 d.innerHTML=photo(h,true)+'<div class="copy">'+copy(h)+`<p class="notes">${h.sourceType==='Townhouse'||h.sourceType==='Condo'?h.sourceType:h.type} · ${h.dist.toFixed(1)} mi from search center</p>${factsAbout(h)}<a href="${esc(h.url)}" class="primary" target="_blank" rel="noopener">${h.providerId?'View listing':'View on Apartments.com'} ${icon('ExternalLink',17)}</a><h3>Matching floor plans</h3>${options.map(([b,p,ba,sq])=>`<div class="plan"><span>${bedsLabel(b)}<small>${[ba?ba+' bath':'',sq?sq.toLocaleString()+' sq ft':''].filter(Boolean).join(' · ')}</small></span><strong>${money(p)}${h.plans.filter(t=>t[0]===b).length>1||h.approx&&h.hi>p?'+':''}/mo</strong></div>`).join('')}${featureDetails(h)}<p class="notes">Prices may include different fees or lease lengths. Contact the property to verify availability.</p></div>`
 d.scrollTop=0
 if(pan)go(h,Math.max(15,map.getZoom()))
 schedulePlot()
}
function back(redraw=true){
 detail=null;selected=null;highlightListing(null);$('#detail').hidden=true;main.classList.remove('detail')
 if(redraw)schedulePlot()
}
function save(id){
 if(saved.has(id))saved.delete(id);else saved.add(id)
 try{localStorage.roamSaved=JSON.stringify([...saved]);if(id.startsWith('live-'))rememberRental(id)}catch{toast('Saved for this session only')}
 $$('[data-id="'+id+'"] .heart').forEach(el=>el.outerHTML=heart({id,name:results.find(x=>x.id===id).name}))
 if(savedOnly){if(detail===id)back();refresh(false)}else{buttons();schedulePlot()}
}
$('#rail').addEventListener('click',e=>{
 let owner=e.target.closest('[data-id]'),action=e.target.closest('[data-action]')?.dataset.action
 if(action==='search'){q.focus();return}
 if(action==='reset'){if(hasFilters()){resetFilters();refresh()}else start();return}
 if(!owner)return
 const h=results.find(x=>x.id===owner.dataset.id)
 if(!h)return
 if(action==='save')save(h.id)
 else if(action==='back'){back();if(mobile())main.classList.remove('show');buttons()}
 else if(['prev','next'].includes(action)){
 let f=e.target.closest('.photo'),idx=(+f.dataset.idx+(action==='prev'?-1:1)+h.photos.length)%h.photos.length;f.dataset.idx=idx;const image=f.querySelector('img');image.hidden=false;image.src=h.photos[idx];f.querySelectorAll('.dots b').forEach((b,i)=>b.classList.toggle('current',idx===i))
 }else if(owner.matches('.card'))showDetail(h)
})
$('#rail').addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.hidden=true},true)
$('#rail').addEventListener('keydown',e=>{if(e.target.matches('.card')&&e.key==='Enter')e.target.click()})
function buttons(){
 feedButtons()
 const {min,max,beds,type,layout}=filter
 const cost=min&&max?(innerWidth<1000?'Price (2)':money(min)+' – '+money(max)):min?money(min)+'+':max?'≤ '+money(max):'Price'
 const bedroomLabel=layout?layoutLabel(layout,true):beds.length===1?beds[0]===3?'3+ beds':bedsLabel(beds[0]):beds.length?'Beds ('+beds.length+')':'Beds'
 const labels={radius:['Radius',radius+' mi'],price:['CircleDollarSign',cost],beds:['BedDouble',bedroomLabel],type:['House',type||(innerWidth<550?'Type':'Home type')],features:['SlidersHorizontal','Amenities'+(filter.features.length?' ('+filter.features.length+')':'')],sort:['ArrowUpDown',sort]}
 Object.entries(labels).forEach(([id,[i,t]])=>{
 const el=$('#'+id);el.innerHTML=icon(i)+t+icon('ChevronDown');el.classList.toggle('active',!!({price:min||max,beds:layout||beds.length,type:type,features:filter.features.length})[id])
 })
 $('#saved').setAttribute('aria-label',savedOnly?'Exit saved homes':'Saved homes');$('#saved').classList.toggle('selected',savedOnly);$('#saved').lastElementChild.textContent='Saved'+(saved.size?' ('+saved.size+')':'')
 $('#mobile').innerHTML=main.classList.contains('show')?icon('Map')+'Map':icon('List')+'List ('+results.length+')'
}
let plotFrame=0,hovering=null,hoverFrame=0,hoverPin
function schedulePlot(){
 if(plotFrame)return
 plotFrame=requestAnimationFrame(()=>{
  plotFrame=0
  plot()
 })
}

function mark(pos,cls,html,title,level,layer=pins){
 const marker=L.marker(pos,{icon:L.divIcon({html,className:cls,iconSize:[0,0]}),interactive:!!title,keyboard:!!title,title:title||'',zIndexOffset:level,autoPanOnFocus:false}).addTo(layer)
 if(title)marker.getElement()?.setAttribute('aria-label',title)
 return marker
}

function rentalPin(h,hot=false,layer=pins){
 const illustration=mode==='explore'?skyline(h.id,h.type==='House'):''
 const rent=money(Math.round(h.now[1]))
 const heartIcon=saved.has(h.id)?icon('Heart'):''
 const html=`<div class="pin ${hot?'hot':''}">${illustration}<div class="tag">${heartIcon}${rent}</div></div>`
 if(layer===map)return mark(h,'marker hover-pin',html,null,1800,map)
 const pin=mark(h,'marker',html,h.name+' · '+money(h.now[1]),hot?1800:700)
 pin.on('click',()=>showDetail(h,false))
 pin.on('mouseover',()=>$('.card[data-id="'+h.id+'"]')?.classList.add('hover'))
 pin.on('mouseout',()=>$('.card[data-id="'+h.id+'"]')?.classList.remove('hover'))
 return pin
}

function highlightListing(id){
 if(hovering===id)return
 hovering=id
 if(hoverFrame)return
 hoverFrame=requestAnimationFrame(()=>{
  hoverFrame=0
  hoverPin?.remove()
  hoverPin=null
  const listing=hovering&&results.find(h=>h.id===hovering)
  if(listing&&!detail&&!mobile())hoverPin=rentalPin(listing,true,map)
 })
}

let scoutMarker,scoutMotion,scoutDragging=false
function animateScout(carried){
 const icon=scoutMarker.getElement()
 const art=icon.querySelector('.scout-art')
 const start=getComputedStyle(art).transform
 const motionAllowed=!matchMedia('(prefers-reduced-motion: reduce)').matches
 scoutMotion?.cancel()
 scoutMotion=null
 icon.classList.toggle('is-carried',carried)
 icon.classList.toggle('is-landing',!carried&&motionAllowed)
 if(!motionAllowed)return

 const frames=carried?[
  {transform:start,easing:'cubic-bezier(.2,.8,.3,1)'},
  {transform:getComputedStyle(art).transform}
 ]:[
  {transform:start,easing:'ease-in'},
  {transform:'translateY(4px) scale(1.08,.86)',offset:.58,easing:'ease-out'},
  {transform:'none'}
 ]
 const motion=art.animate(frames,{duration:carried?200:320})
 scoutMotion=motion
 motion.onfinish=()=>{
  if(scoutMotion!==motion)return
  scoutMotion=null
  icon.classList.remove('is-landing')
 }
}

function placeScout(compact){
 if(!scoutMarker){
  scoutMarker=L.marker(center,{draggable:true,autoPanOnFocus:false,zIndexOffset:1100,
   title:'Drag to search this area. Click to change character.',
   icon:L.divIcon({
    html:'<div class="halo"></div><div class="drop-shadow" aria-hidden="true"></div><div class="scout-art"></div>',
    className:'scout',iconSize:[0,0]
   })
  })
  scoutMarker.on('click',()=>$('#character').click())
  scoutMarker.on('dragstart',()=>{
   scoutDragging=true
   animateScout(true)
   closePop()
  })
  scoutMarker.on('dragend',()=>{
   scoutDragging=false
   animateScout(false)
   searchAt(scoutMarker.getLatLng(),{afterPaint:true})
  })
 }
 scoutMarker.setLatLng(center)
 if(!map.hasLayer(scoutMarker))scoutMarker.addTo(map)
 const icon=scoutMarker.getElement()
 icon.classList.toggle('compact',compact)
 const art=icon.querySelector('.scout-art')
 if(art.dataset.character!==character){
  art.innerHTML=scoutArt('map')
  art.dataset.character=character
 }
}
function plot(){
 if(!map._loaded)return
 const smallScreen=mobile(),railEdge=offset()*2
 const size=map.getSize(),z=map.getZoom(),game=mode==='explore',boxes=[]
 function xy(loc){return map.latLngToContainerPoint(loc)}
 const points=new Map(results.map(h=>[h.id,xy(h)]))
 function reserve(p,w,h,force=false){
  if(!force&&(p.x<railEdge-18||p.y<0||p.x>size.x+18||p.y>size.y+30||boxes.some(a=>Math.abs(a.x-p.x)<(a.w+w)/2&&Math.abs(a.y-p.y)<(a.h+h)/2)))return false
  boxes.push({x:p.x,y:p.y,w,h});return true
 }
 pins.clearLayers()
 if(showRadius&&!savedOnly)L.circle(center,{radius:radius*1609.344,color:palette.vars.amber,weight:2,dashArray:'8 7',fillOpacity:.045,interactive:false}).addTo(pins)
 const hero=xy(center)
 const nearby=results.some(h=>{
  const p=points.get(h.id)
  return Math.abs(p.x-hero.x)<90&&Math.abs(p.y-hero.y)<100
 })
 const compact=nearby&&(z<13.4||results.length<5||results.every(h=>points.get(h.id).distanceTo(hero)<145))
 const showScout=!savedOnly&&!searchMatch&&(!selected||(points.get(selected)||hero).distanceTo(hero)>90)
 if(showScout){
  if(!compact)reserve(hero.subtract([0,18]),game?92:25,game?103:25,true)
  if(!game)mark(center,'scout','<div class="dot"></div>',null,550)
 }
 if(!scoutDragging){
  if(showScout&&game)placeScout(compact)
  else scoutMarker?.remove()
 }
 const height=game?(smallScreen?84:108):42
 const hidden=[]
 const ordered=results.slice().sort((a,b)=>Number(b.id===selected)-Number(a.id===selected)||Number(saved.has(b.id))-Number(saved.has(a.id)))
 for(const h of ordered){
  const isSel=h.id===selected,p=points.get(h.id).subtract([0,height/2-7])
  if(!isSel&&(p.y<height/2-7||p.y>size.y-height/2||p.x<railEdge+36||p.x>size.x-34||!reserve(p,(smallScreen?83:112)+(saved.has(h.id)?14:0),height+12))){hidden.push(h);continue}
  if(isSel)reserve(p,99,height+14,true)
  rentalPin(h,isSel)
 }
 if(z>=12&&z<16){
  let pos=[25.7076,-80.29339],pt=xy(pos)
  for(let off of [[0,48],[5,66],[0,-95],[95,0],[0,0]]){
   let loc=pt.add(off)
   if(reserve(loc,120,24)){mark(map.containerPointToLatLng(loc),'town','<div>South Miami</div>',null,-200);break}
  }
 }
 if(z>=12.5&&z<16&&showPOI)for(let [name,lat,lng,i='Trees'] of landmarks){
  const loc=[lat,lng],p=xy(loc)
  if(p.x>size.x-35||p.x<railEdge+34||!reserve(p,94,65))continue
  const tint={Trees:'#20b762',ShoppingBag:'#f69334',TrainFront:'#378beb',GraduationCap:'#5383e9'}[i]
  mark(loc,'poi',`<div style="--poi:${tint};color:${i==='Trees'?'#298453':'#446c95'}">${icon(i)}<span>${name}</span></div>`,null,-300)
 }
 for(const h of hidden){
  const point=points.get(h.id)
  if(point.x<railEdge+9||point.y<9||point.y>size.y-9||point.x>size.x-9||!reserve(point,35,35))continue
  const m=mark(h,'marker','<div class="minor" aria-label="'+esc(h.name)+'"></div>',h.name+' · '+money(h.now[1]),600)
  m.on('click',()=>showDetail(h,false))
  m.bindTooltip(esc(h.name)+' · '+money(h.now[1]),{direction:'top',offset:[0,-8]})
 }
}
$('#cards').onmouseover=e=>{
 const h=e.target.closest('.card')
 if(!h||detail||mobile()||h.dataset.id===hovering)return
 highlightListing(h.dataset.id)
}
$('#cards').onmouseout=e=>{
 const h=e.target.closest('.card')
 if(h&&!h.contains(e.relatedTarget)&&hovering===h.dataset.id)highlightListing(null)
}
map.on('moveend',()=>{schedulePlot();$('#redo').hidden=map.distance(center,viewpoint())<Math.min(650,radius*250)||savedOnly})
map.on('click',()=>{closePop();if(detail)back()})
$('#redo').onclick=()=>searchAt(viewpoint())
$('#center').onclick=()=>{back();if(savedOnly||searchMatch)fitSaved();else resetView()}
$('#plus').onclick=()=>map.setZoomAround(map.latLngToContainerPoint(viewpoint()),map.getZoom()+1)
$('#minus').onclick=()=>map.setZoomAround(map.latLngToContainerPoint(viewpoint()),map.getZoom()-1)
$('#retry').onclick=()=>{$('#mapwarn').hidden=true;tiles.repaint(true)}
$('#collapse').onclick=()=>{main.classList.toggle('fold');const text=main.classList.contains('fold')?'Show listings':'Hide listings';$('#collapse').setAttribute('aria-label',text);$('#collapse').title=text;schedulePlot()}
$('#mobile').onclick=()=>{main.classList.toggle('show');buttons()}
$$('[data-mode]').forEach(el=>el.onclick=()=>{
 mode=el.dataset.mode;$$('[data-mode]').forEach(e=>e.classList.toggle('on',e===el));tiles.repaint();schedulePlot()
})
function fitSaved(){
 if(results.length===1)go(results[0],15)
 else if(results.length)map.fitBounds(results.map(h=>[h.lat,h.lng]),{paddingTopLeft:[offset()*2+55,110],paddingBottomRight:[70,65],maxZoom:16,animate:false})
}
$('#saved').onclick=()=>{
 back();savedOnly=!savedOnly;searchMatch=null;q.value=center.name;main.classList.remove('fold');main.classList.add('show')
 if(savedOnly)resetFilters()
 refresh();if(savedOnly)fitSaved();else resetView()
}
function resetFilters(){offersOnly=false;filter={min:0,max:0,beds:[],type:'',layout:'',features:[]}}
function start(){resetFilters();radius=3;sort='Recommended';applyArea(areas[0])}
$('#brand').onclick=start
function applyArea(a,move=true,load=true,{afterPaint=false}={}){
 closePop();savedOnly=false;searchMatch=null;center=a;back(!afterPaint);q.value=a.name;main.classList.remove('show','fold')
 if(move)resetView()
 if(load)loadAreaRentals({afterPaint});else refresh()
}
function searchAt(point,{afterPaint=false}={}){
 const {lat,lng}=point.wrap()
 applyArea({name:'Map area',lat,lng},false,true,{afterPaint})
 $('#redo').hidden=true
}
function closePop(){
 pop.hidden=true;pop.removeAttribute('data-view');active='';$$('.open').forEach(e=>e.classList.remove('open'))
}
function openPop(which,el,html,width=310){
 closePop();active=which;pop.dataset.view=which;pop.innerHTML=html;pop.scrollTop=0;pop.hidden=false;el.classList.add('open')
 const rect=el.getBoundingClientRect()
 pop.style.width=Math.min(width,innerWidth-20)+'px'
 pop.style.left=Math.max(10,Math.min(rect.left,innerWidth-pop.offsetWidth-10))+'px'
 pop.style.top=Math.max(8,Math.min(rect.bottom+9,innerHeight-pop.offsetHeight-10))+'px'
}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#popup,[data-pop],#search'))closePop()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#welcome').open){if(active)closePop();else if(detail)back();else{main.classList.remove('show');buttons()}}})
window.addEventListener('resize',()=>{closePop();map.invalidateSize();buttons();schedulePlot()})
const actions='<p class="error" role="alert"></p><div class="actions"><button type="button" id="reset">Reset</button><button type="submit" class="primary">Apply</button></div>'
function choices(arr,check){return '<div class="choices">'+arr.map(([k,v])=>`<button type="button" class="choice ${check(k)?'picked':''}" data-v="${k}">${v}</button>`).join('')+'</div>'}
function openMenu(k,el){
 if(active===k){closePop();return}
 if(k==='character')return characterMenu(el)
 if(k==='features')return amenitiesMenu(el)
 let html='',size=310
 if(k==='price')html='<h3>Monthly rent</h3><div class="row"><label>Minimum ($)<input min="0" type="number" id="low" placeholder="No min" value="'+(filter.min||'')+'"></label><label>Maximum ($)<input min="0" type="number" id="high" placeholder="No max" value="'+(filter.max||'')+'"></label></div>'
 if(k==='beds'){
  const layoutNote=filter.layout?'<p>Current layout: '+layoutLabel(filter.layout)+'. Apply a bedroom filter to change it, or select Reset.</p>':''
  html='<h3>Bedrooms</h3>'+layoutNote+choices([[0,'Studio'],[1,'1 bed'],[2,'2 beds'],[3,'3+ beds']],v=>filter.beds.includes(v))
 }
 if(k==='type')html='<h3>Home type</h3>'+choices([['','Any'],['Apartment','Apartment'],['House','House']],v=>filter.type===v)
 if(k==='radius')html='<h3>Search radius</h3>'+choices([1,3,5,10,25].map(v=>[v,v+' mi']),v=>radius===v)+'<label style="display:block;margin-top:12px">Miles<input type="number" id="miles" step="0.1" min="0.1" max="250" required value="'+radius+'"></label>'
 if(k==='sort'){size=219;html=['Recommended','Nearest','Price low to high','Price high to low'].map(v=>'<button class="opt '+(sort===v?'picked':'')+'">'+v+'</button>').join('')}
 if(k==='about')html=about()
 if(k==='theme')html='<h3>Color theme</h3>'+Object.entries(somiThemes).map(([id,t])=>'<button data-palette="'+id+'" class="opt '+(t===palette?'picked':'')+'"><span class="swatch" style="background:'+t.vars.amber+'"></span>'+t.name+(t===palette?icon('Check'):'')+'</button>').join('')
 if(k==='layers')html='<h3>Map layers</h3>'+['Landmarks','Radius circle'].map((s,i)=>'<button class="opt '+((i?showRadius:showPOI)?'picked':'')+'">'+icon(i?'Radius':'Trees')+s+((i?showRadius:showPOI)?icon('Check'):'')+'</button>').join('')
 const form=['radius','price','beds','type'].includes(k)
 openPop(k,el,form?'<form>'+html+actions+'</form>':html,size)
 if(k==='theme')$$('#popup [data-palette]').forEach(b=>b.onclick=()=>{pickTheme(b.dataset.palette);closePop();tiles.repaint();schedulePlot()})
 if(k==='sort')$$('#popup .opt').forEach(b=>b.onclick=()=>{sort=b.textContent;closePop();back();refresh()})
 if(k==='layers')$$('#popup .opt').forEach((b,i)=>b.onclick=()=>{if(i)showRadius=!showRadius;else showPOI=!showPOI;schedulePlot();closePop();openMenu(k,el)})
 if(!form)return
 $$('#popup .choice').forEach(b=>b.onclick=()=>{
  if(k!=='beds')$$('#popup .choice').forEach(c=>c.classList.remove('picked'))
  b.classList.toggle('picked')
  if(k==='radius')$('#miles').value=b.dataset.v
 })
 if(k==='radius')$('#miles').oninput=()=>$$('#popup .choice').forEach(c=>c.classList.toggle('picked',+c.dataset.v===+$('#miles').value))
 function apply(reset){
  if(k==='price'){
   const min=reset?0:+$('#low').value,max=reset?0:+$('#high').value
   if(!reset&&$('#high').value!==''&&(!max||min>max)){$('.error').textContent='Maximum must be at least the minimum.';return}
   filter.min=min;filter.max=max
  }
  if(k==='beds'){
   const picked=$$('#popup .picked')
   if(reset||picked.length)filter.layout=''
   filter.beds=reset?[]:picked.map(b=>+b.dataset.v)
  }
  if(k==='type'){
   const type=reset?'':$('#popup .picked').dataset.v
   if(type!==filter.type)filter.layout=''
   filter.type=type
  }
  if(k==='radius'){
   radius=reset?3:+$('#miles').value;savedOnly=false;if(searchMatch){let h=results.find(a=>a.id===searchMatch);center={name:h.name,lat:h.lat,lng:h.lng}}searchMatch=null;q.value=center.name;resetView()
  }
  closePop();back();main.classList.remove('fold')
  if(k==='radius')loadAreaRentals();else refresh()
  if(savedOnly)fitSaved()
 }
 $('#reset').onclick=()=>apply(true)
 $('#popup form').onsubmit=e=>{e.preventDefault();apply(false)}
}
$$('[data-pop]').forEach(b=>b.onclick=()=>openMenu(b.dataset.pop,b))
function normalized(s){return s.toLowerCase().replace(/[.,]/g,'').replace(/\s+/g,' ').trim().replace(/ florida$/,' fl')}
function suggestions(){
 const term=normalized(q.value)
 let cities=areas.filter(a=>normalized(a.name).includes(term)).sort((a,b)=>Number(normalized(b.name).startsWith(term))-Number(normalized(a.name).startsWith(term))).slice(0,5)
 let props=term?(areaRentals??homes).filter(h=>normalized(fullName(h)).includes(term)).sort((a,b)=>Number(normalized(b.name).includes(term))-Number(normalized(a.name).includes(term))).slice(0,6):[]
 const all=cities.concat(props)
 const html=all.map(h=>'<button class="opt">'+icon(h.id?'Building2':'MapPin')+'<span>'+esc(h.name)+(h.id?'<small>'+esc(h.address)+'</small>':'')+'</span></button>').join('')+(term?'<button class="opt">'+icon('Globe')+'Search map for “'+esc(q.value)+'”</button>':'')
 openPop('query',$('#searchbox'),html,$('#searchbox').offsetWidth)
 $$('#popup .opt').forEach((b,i)=>b.onclick=()=>all[i]?choose(all[i]):lookup())
 return all
}
function choose(a){
 if(!a.id){applyArea(a);return}
 savedOnly=false;searchMatch=a.id;q.value=a.name;resetFilters();refresh();showDetail(results[0])
}
async function lookup({onChoose=applyArea,autoChoose=false}={}){
 const keyword=q.value.trim()
 if(!keyword)return
 openPop('query',$('#searchbox'),'<p>Finding this area…</p>')
 try{
 const list=await findAreas(keyword)
 if(active!=='query'||q.value.trim()!==keyword)return
 if(!list.length)throw Error()
 if(autoChoose&&list.length===1){onChoose(list[0]);return}
 openPop('query',$('#searchbox'),list.map(h=>'<button class="opt">'+icon('MapPin')+esc(h.name)+'</button>').join('')+'<p class="notes">Geocoding by Open-Meteo / GeoNames</p>',420)
 $$('#popup .opt').forEach((b,i)=>b.onclick=()=>onChoose(list[i]))
 if(autoChoose)$('#popup .opt')?.focus({preventScroll:true})
 }catch{if(active==='query'&&q.value.trim()===keyword)openPop('query',$('#searchbox'),'<p>Couldn’t find that area. Try a city name, a ZIP or an apartment name.</p>')}
}
q.oninput=suggestions;q.onfocus=()=>{q.select();suggestions()};q.onclick=()=>{if(active!=='query')suggestions()}
$('#clear').onclick=()=>{if(searchMatch)applyArea(center);q.value='';q.focus();suggestions()}
$('#search').onsubmit=e=>{e.preventDefault();if(!q.value.trim())return;let all=suggestions();if(all.length){choose(all[0]);q.blur()}else lookup()}
$('#specials').onclick=()=>{offersOnly=!offersOnly;back();refresh()}
updateCharacter();applyFeed(backupFeed);feedUnavailable=true;restoreSavedRentals();initializeWelcome()
