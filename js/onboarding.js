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
 const locationStep=$('#welcome-location')
 const propertyStep=$('#welcome-property')
 const houseSizes=$('#house-sizes')
 const submit=form.querySelector('[type="submit"]')
 const skip=$('#skip-welcome')
 const backButton=$('#welcome-back')
 const preview=location.hash==='#setup'
 let savedSetup
 try{savedSetup=JSON.parse(localStorage.getItem(welcomeStorageKey))}catch{}

 function applyPreferences(setup){
  const layouts=Object.hasOwn(rentalLayouts,setup.type)?rentalLayouts[setup.type]:[]
  filter.type=layouts.length?setup.type:''
  filter.layout=layouts.includes(setup.layout)?setup.layout:''
 }

 function applySetup(setup){
  let area=areas.find(a=>a.name===setup.area)
  if(!area&&typeof setup.area==='string'&&validCoordinates(setup)){
   area={name:setup.area,lat:setup.lat,lng:setup.lng}
  }
  applyPreferences(setup)
  applyArea(area||areas[0],true,Boolean(area))
 }

 if(!preview&&savedSetup?.completed===true){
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

 function remember(setup){
  if(preview)return
  try{localStorage.setItem(welcomeStorageKey,JSON.stringify(setup))}catch{}
 }

 function finish(query=''){
  dialog.close()
  $('#brand').focus({preventScroll:true})
  remember({completed:true})
  if(!query)return

  const setup={completed:true,type:typePicker.value}
  if(setup.type==='House')setup.layout=form.elements.houseLayout.value
  if(setup.type==='Apartment')setup.layout=apartmentPicker.value
  applyPreferences(setup)

  function chooseArea(area){
   applyArea(area)
   remember({...setup,area:area.name,lat:area.lat,lng:area.lng})
  }
  const local=areas.find(area=>normalized(area.name)===normalized(query)||
   normalized(area.name.split(',')[0])===normalized(query))
  if(local){chooseArea(local);return}

  q.value=query
  q.focus({preventScroll:true})
  lookup({onChoose:chooseArea,autoChoose:true})
 }

 function showPropertyStep(show){
  locationStep.hidden=show
  propertyStep.hidden=!show
  skip.hidden=show
  backButton.hidden=!show
  submit.textContent=show?'Search rentals':'Continue'
  const field=show?typePicker:areaPicker
  field.focus()
 }

 form.addEventListener('submit',event=>{
  event.preventDefault()
  const query=areaPicker.value.trim()
  if(!query){
   areaPicker.value=''
   showPropertyStep(false)
   areaPicker.reportValidity()
   return
  }
  if(propertyStep.hidden)showPropertyStep(true)
  else finish(query)
 })
 backButton.addEventListener('click',()=>showPropertyStep(false))
 skip.addEventListener('click',()=>finish())
 dialog.addEventListener('cancel',event=>{
  event.preventDefault()
  if(propertyStep.hidden)finish()
  else showPropertyStep(false)
 })
 dialog.showModal()
}
