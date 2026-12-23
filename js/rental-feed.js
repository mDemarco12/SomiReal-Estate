// The catalog remains usable while the shared daily feed loads.
let offersOnly=false,feed=null,feedUnavailable=false
const originalPlans=new Map(homes.map(h=>[h.id,{plans:h.plans,approx:h.approx}]))
const easternDate=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'})
const dateET=()=>easternDate.format(new Date())
function dateLabel(s,year=false){return new Date(s+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',...(year?{year:'numeric'}:{})})}
function validSpecial(h){
 const s=h.special
 if(!s)return s
 const today=dateET()
 return (!s.until||s.until>=today)&&(Date.parse(today)-Date.parse(s.seen))<=86400000
}
function change(h){
 const [b,p]=h.now,old=h.previous?.[b]
 if(!old||old===p)return ''
 const diff=+(p-old).toFixed(2)
 return '<div class="priceflag '+(diff>0?'higher':'')+'">'+money(Math.abs(diff))+(diff<0?' less':' more')+' since previous check</div>'
}
function external(url,label){
 if(!url||!url.startsWith('https://'))return ''
 return '<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(label)+' '+icon('ExternalLink',15)+'</a>'
}
function factsAbout(h){
 if(h.providerId)return '<p class="notes">Rent from the live listing feed. Check the listing for current prices and availability.</p>'
 const s=h.special
 const deal=validSpecial(h)?'<div class="deal"><strong>Move-in special</strong>'+esc(s.text)+(s.until?' · Deadline '+dateLabel(s.until,true):'')+'.<br><small>Seen '+dateLabel(s.seen)+'. Confirm eligibility and lease terms.</small><br>'+external(s.url,'Check offer')+'</div>':''
 const price=h.priceDate?'Advertised rent from '+dateLabel(h.priceDate,true)+'.':'Rent from the Dec 21, 2026 listing snapshot.'
 const link=h.priceUrl||h.leasingUrl
 return deal+'<p class="notes">'+price+' '+(h.failed?'The latest leasing check failed.':h.checkedAt?'Leasing site checked '+dateLabel(h.checkedAt,true)+'.':h.leasingUrl?'No recent leasing update.':'No direct leasing feed.')+'</p>'+external(link,h.priceUrl?'View advertised rates':'Leasing website')
}
function about(){
 if(areaRentals&&!areaRequest)return '<h3>Rental listings</h3><p>Listings and available photos come from the connected feed for this area. Check individual listings for current prices, fees and availability.</p>'
 const status=feed?.date?'<span class="stat">'+(feedUnavailable?'Snapshot':'Last update')+' · '+dateLabel(feed.date,true)+'</span><p>'+feed.checked+' of '+feed.covered+' monitored properties had readable pages. '+feed.priced+' published usable rents and '+feed.promotions+' advertised move-in specials across South Florida.</p>':'<p>Showing the original rental snapshot. The daily check is currently unavailable.</p>'
 return '<h3>Rental updates</h3>'+status+'<p>The bundled South Florida listings are a fixed snapshot. <a href="https://roam-rentals-miami-5rp.stormypepper64.chatgpt.site/" target="_blank" rel="noopener">Open the live map</a> for daily updates. A missing price keeps the last known rent. Offers can change and are never subtracted from rent. Open a rental for its dates and sources.</p><p>Amenity filters match all selections using the Dec 21, 2026 catalog and leasing descriptions. Listings missing amenity information may be excluded. Base catalog from <a href="https://www.apartments.com/south-miami-fl/" target="_blank" rel="noopener">Apartments.com</a>, Dec 21, 2026. The catalog includes condos under apartments and townhouses under houses.</p><p>Zoom in to see nearby homes. Your character marks the search center in Explore mode. Saved homes stay in this browser.</p>'
}
function feedButtons(){
 const deals=results.filter(validSpecial).length
 const button=$('#specials')
 button.setAttribute('aria-pressed',offersOnly)
 button.innerHTML=icon('Ticket')+'Specials ('+deals+')'
 const stamp=$('#stamp')
 stamp.innerHTML=icon('Clock3')+(areaRentals&&!areaRequest?'Live feed':feed?.date?(feedUnavailable?'Snapshot ':'Updated ')+dateLabel(feed.date):'Snapshot')
 stamp.title='View update dates and coverage'
}
function applyFeed(data){
 feed=data
 const live=new Map(data.listings.map(r=>[r.id,r]))
 for(const h of homes){
  const r=live.get(h.id)
  Object.assign(h,originalPlans.get(h.id),{priceDate:null,special:null,previous:null,priceUrl:null,failed:false,checkedAt:null},r||{})
  if(r?.priceDate)h.approx=true
 }
}
