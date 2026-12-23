function publicHttps(value){
 if(typeof value!=='string')return ''
 try{
  const url=new URL(value)
  return url.protocol==='https:'&&!url.username&&!url.password?url.href:''
 }catch{return ''}
}

const rentalEndpoint=publicHttps(document.querySelector('meta[name="rental-api"]').content.trim())
const savedRentalKey='somiEstateSavedRentals'
let areaRentals=null,areaRequest=null,areaStatus=''
const savedRentals=new Map()

function validCoordinates({lat,lng}){
 return Number.isFinite(lat)&&Math.abs(lat)<=90&&Number.isFinite(lng)&&Math.abs(lng)<=180
}

function normalizeRental(row){
 if(!row||typeof row.id!=='string'||!/^[\w-]{1,120}$/.test(row.id)||
    typeof row.name!=='string'||!row.name.trim()||typeof row.address!=='string'||
    !validCoordinates(row)||!['House','Apartment'].includes(row.type)||!Array.isArray(row.plans))return null
 const url=publicHttps(row.url)
 const plans=row.plans.filter(plan=>Array.isArray(plan)&&Number.isInteger(plan[0])&&plan[0]>=0&&
  Number.isFinite(plan[1])&&plan[1]>0).map(([beds,rent,baths,sqft])=>
  [beds,rent,Number.isFinite(baths)&&baths>0?baths:null,Number.isFinite(sqft)&&sqft>0?sqft:0])
 if(!url||!plans.length)return null
 const photos=Array.isArray(row.photos)?[...new Set(row.photos.map(publicHttps).filter(Boolean))]:[]
 const features=Array.isArray(row.features)?row.features.filter(key=>Object.hasOwn(amenityNames,key)):[]
 return {
  id:'live-'+row.id,providerId:row.id,name:row.name,address:row.address,lat:row.lat,lng:row.lng,
  type:row.type,url,plans,photos,features
 }
}

function restoreSavedRentals(){
 try{
  for(const row of JSON.parse(localStorage.getItem(savedRentalKey)||'[]')){
   const rental=normalizeRental({...row,id:row.providerId})
   if(rental&&saved.has(rental.id))savedRentals.set(rental.id,rental)
  }
 }catch{}
}

function rememberRental(id){
 const rental=areaRentals?.find(h=>h.id===id)
 if(!saved.has(id))savedRentals.delete(id)
 else if(rental)savedRentals.set(id,rental)
 localStorage.setItem(savedRentalKey,JSON.stringify([...savedRentals.values()]))
}

function rentalCatalog(){
 return savedOnly?[...homes,...savedRentals.values()]:areaRentals??homes
}

async function loadAreaRentals({afterPaint=false}={}){
 areaRequest?.abort()
 const request=rentalEndpoint?new AbortController():null
 areaRequest=request
 areaRentals=rentalEndpoint?[]:null
 areaStatus=rentalEndpoint?'Loading rentals in this area…':''
 if(afterPaint)refreshAfterPaint()
 else refresh()
 if(!request)return

 const url=new URL(rentalEndpoint)
 url.searchParams.set('lat',center.lat)
 url.searchParams.set('lng',center.lng)
 url.searchParams.set('radius',radius)
 try{
  const response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',
   signal:AbortSignal.any([request.signal,AbortSignal.timeout(10000)])})
  if(!response.ok)throw Error('Rental feed unavailable')
  const data=await response.json()
  if(!Array.isArray(data.listings))throw Error('Invalid rental feed response')
  const listings=new Map()
  for(const row of data.listings){
   const rental=normalizeRental(row)
   if(rental)listings.set(rental.id,rental)
  }
  if(data.listings.length&&!listings.size)throw Error('No valid listings in rental feed response')
  if(areaRequest!==request)return
  areaRentals=[...listings.values()]
  areaStatus=''
 }catch{
  if(areaRequest!==request)return
  areaRentals=null
  areaStatus='Live listings are unavailable. Showing the local snapshot where it has coverage.'
 }
 areaRequest=null
 if(!savedOnly&&!searchMatch&&!refreshFrame)refresh(false)
}

async function findAreas(query){
 const url=new URL('https://geocoding-api.open-meteo.com/v1/search')
 url.search=new URLSearchParams({name:query,count:'12',language:'en',format:'json'})
 const response=await fetch(url,{signal:AbortSignal.timeout(7000)})
 if(!response.ok)throw Error('Area search unavailable')
 const data=await response.json()
 return (data.results??[]).map(place=>({
  name:[place.name,place.admin1,place.country_code].filter(Boolean).join(', '),
  lat:place.latitude,lng:place.longitude
 })).filter(area=>area.name&&validCoordinates(area))
}
