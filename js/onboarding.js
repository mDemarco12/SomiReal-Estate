const rentalLayouts={
 House:['1:1','2:1','2:2','3:1','3:2','3:2.5','3:3','4:2','4:3','5:3','5:4'],
 Apartment:['0:1','1:1','1:1.5','2:1','2:2','2:2.5','3:2','3:3','4:3']
}
const welcomeStorageKey='somiEstateWelcome'

function layoutLabel(layout,short=false){
 const [beds,baths]=layout.split(':').map(Number)
 if(short)return (beds===0?'Studio':beds+' bd')+' · '+baths+' ba'
 return bedsLabel(beds)+' / '+baths+' bath'+(baths===1?'':'s')
}

function initializeWelcome(){
 const dialog=$('#welcome')
 const form=dialog.querySelector('form')
 const areaPicker=form.elements.area
 const typePicker=form.elements.type
 const apartmentPicker=form.elements.apartmentLayout
 const houseSizes=$('#house-sizes')
 const matchField=$('#move-matches')
 const matchPicker=form.elements.match
 const status=$('#move-status')
 const submit=form.querySelector('[type="submit"]')
 let matches=[]
 let savedSetup
 try{savedSetup=JSON.parse(localStorage.getItem(welcomeStorageKey))}catch{}

 function applySetup(setup){
  let area=areas.find(a=>a.name===setup.area)
  if(!area&&typeof setup.area==='string'&&validCoordinates(setup)){
   area={name:setup.area,lat:setup.lat,lng:setup.lng}
  }
  const layouts=Object.hasOwn(rentalLayouts,setup.type)?rentalLayouts[setup.type]:[]
  filter.type=layouts.length?setup.type:''
  filter.layout=layouts.includes(setup.layout)?setup.layout:''
  applyArea(area||areas[0],true,Boolean(area))
 }

 if(savedSetup?.completed===true){
  applySetup(savedSetup)
  document.body.classList.add('startup-reveal')
  return
 }
 applySetup({})

 $('#move-areas').append(...areas.map(area=>new Option(area.name,area.name)))
 apartmentPicker.add(new Option('Any apartment layout',''))
 for(const layout of rentalLayouts.Apartment){
  apartmentPicker.add(new Option(layoutLabel(layout),layout))
 }
 houseSizes.querySelector('fieldset').insertAdjacentHTML('beforeend',
  [['','Any house size'],...rentalLayouts.House.map(layout=>[layout,layoutLabel(layout)])]
   .map(([value,label])=>`<label><input type="radio" name="houseLayout" value="${value}" ${value?'':'checked'}> ${label}</label>`)
   .join('')
 )

 typePicker.addEventListener('change',()=>{
  houseSizes.hidden=typePicker.value!=='House'
  $('#apartment-layouts').hidden=typePicker.value!=='Apartment'
  apartmentPicker.disabled=typePicker.value!=='Apartment'
 })
 houseSizes.addEventListener('change',()=>{
  const layout=form.elements.houseLayout.value
  houseSizes.querySelector('summary').textContent=layout?'House size · '+layoutLabel(layout):'House size'
 })

 function finish(area){
  const setup={completed:true}
  if(area){
   setup.area=area.name
   setup.lat=area.lat
   setup.lng=area.lng
   setup.type=typePicker.value
   if(setup.type==='House')setup.layout=form.elements.houseLayout.value
   if(setup.type==='Apartment')setup.layout=apartmentPicker.value
  }
  try{localStorage.setItem(welcomeStorageKey,JSON.stringify(setup))}catch{}
  dialog.close()
  if(area)applySetup(setup)
  $('#brand').focus({preventScroll:true})
 }

 function showStatus(message){
  status.hidden=!message
  status.textContent=message
 }
 areaPicker.addEventListener('input',()=>{
  matches=[]
  matchField.hidden=true
  showStatus('')
 })
 form.addEventListener('submit',async event=>{
  event.preventDefault()
  if(submit.disabled)return
  const query=areaPicker.value.trim()
  const local=areas.find(a=>normalized(a.name)===normalized(query)||
   normalized(a.name.split(',')[0])===normalized(query))
  if(local||matches.length){finish(local||matches[+matchPicker.value]);return}
  if(!query){areaPicker.focus();return}

  submit.disabled=true
  showStatus('Finding this area…')
  try{
   const found=await findAreas(query)
   if(!dialog.open||areaPicker.value.trim()!==query)return
   if(found.length===1){finish(found[0]);return}
   if(found.length===0){showStatus('Enter a city and state, or try a ZIP code.');return}
   matches=found
   matchPicker.replaceChildren(...matches.map((area,index)=>new Option(area.name,index)))
   matchField.hidden=false
   showStatus('')
   matchPicker.focus()
  }catch{
   if(dialog.open&&areaPicker.value.trim()===query)showStatus('Area search is unavailable. Try again or skip to the map.')
  }finally{
   submit.disabled=false
  }
 })
 $('#skip-welcome').addEventListener('click',()=>finish())
 dialog.addEventListener('cancel',event=>{event.preventDefault();finish()})
 dialog.showModal()
}
