const groups=[
 ['Special features',{penthouse:'Penthouse',view:'Water view',sauna:'Sauna',resort:'Resort-style pool'}],
 ['Inside the home',{laundry:'In-unit laundry',balcony:'Balcony or patio',closet:'Walk-in closet',dish:'Dishwasher',ac:'Air conditioning',steel:'Stainless steel'}],
 ['Building & recreation',{pool:'Pool',gym:'Fitness center',roof:'Rooftop space',work:'Work space',grill:'Grilling area',concierge:'Concierge',lift:'Elevator',gate:'Controlled access'}],
 ['Pets & parking',{pets:'Pet friendly',dog:'Dog park or run',garage:'Garage',ev:'EV charging'}]
]
const amenityNames=Object.assign({},...groups.map(g=>g[1]))
function featuresMatch(h,keys){
 return keys.every(key=>h.features?.includes(key))
}
function amenitiesMenu(el){
 const sections=groups.map(([name,items])=>`<fieldset><legend>${name}</legend><div class="featureGrid">${Object.entries(items).map(([id,label])=>
  `<label><input type="checkbox" value="${id}" ${filter.features.includes(id)?'checked':''}><span>${label}</span><small aria-hidden="true"></small></label>`
 ).join('')}</div></fieldset>`).join('')
 openPop('features',el,`<form class="amenities"><h3>Amenities</h3>
 <p>Match all selected features. Availability varies by unit.</p>
 <div class="featureList">${sections}</div>
 <div class="actions"><button type="button" id="clearFeatures">Reset</button><output aria-live="polite"></output><button type="submit" class="primary">Apply</button></div></form>`,466)
 const form=$('#popup .amenities')
 const inputs=$$('#popup input')
 const checked=()=>inputs.filter(i=>i.checked).map(i=>i.value)
 function counts(){
  const keys=checked()
  const matches=rentalCatalog().filter(h=>evaluate(h,keys))
  for(const i of inputs)i.nextElementSibling.nextElementSibling.textContent=matches.filter(h=>h.features?.includes(i.value)).length
  form.querySelector('output').textContent=matches.length+' rental'+(matches.length===1?'':'s')
 }
 function apply(keys){
  filter.features=keys
  closePop();back();main.classList.remove('fold');refresh()
  if(savedOnly)fitSaved()
  el.focus({preventScroll:true})
 }
 form.onchange=counts
 form.onsubmit=e=>{e.preventDefault();apply(checked())}
 $('#clearFeatures').onclick=()=>apply([])
 counts()
}
function featureDetails(h){
 const names=Object.keys(amenityNames).filter(key=>h.features?.includes(key))
 if(!names.length&&!h.amen)return ''
 const chips=names.map(k=>'<span class="'+(filter.features.includes(k)?'match':'')+'">'+amenityNames[k]+'</span>').join('')
 return '<h3>Advertised amenities</h3><div class="featureChips">'+chips+'</div>'+
 (h.amen?'<p>'+esc(h.amen)+'</p>':'')+
 '<p class="notes">From the listing and available leasing information. Some features apply only to certain units or shared spaces. Confirm with the property.</p>'
}
