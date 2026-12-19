(function(){
"use strict";
const data=window.PAWS_EVENT_DATA||{};
const kittens=Array.isArray(window.PAWS_KITTENS)?window.PAWS_KITTENS:[];
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function parts(item){
 if(item&&item.dateISO&&/^\d{4}-\d{2}-\d{2}$/.test(item.dateISO)){const a=item.dateISO.split("-").map(Number);return {y:a[0],m:a[1]-1,d:a[2]};}
 const d=item&&item.date?new Date(item.date+" 12:00:00"):null;return d&&!isNaN(d)?{y:d.getFullYear(),m:d.getMonth(),d:d.getDate()}:null;
}
function time(value,fallback){
 if(typeof value==="string"&&/^\d{2}:\d{2}$/.test(value)){const a=value.split(":").map(Number);return {h:a[0],m:a[1]};}
 const x=String(value||"").match(/(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)/i);if(!x)return time(fallback||"10:00","10:00");
 let h=Number(x[1])%12;if(/p/i.test(x[3]))h+=12;return {h:h,m:Number(x[2]||0)};
}
function laParts(date){
 const p={};new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).formatToParts(date).forEach(x=>p[x.type]=x.value);
 return {y:Number(p.year),m:Number(p.month)-1,d:Number(p.day),h:Number(p.hour),min:Number(p.minute),s:Number(p.second)};
}
function laDate(y,m,d,h,min){
 const target=Date.UTC(y,m,d,h,min,0);let guess=target;
 for(let i=0;i<4;i++){const p=laParts(new Date(guess));guess+=target-Date.UTC(p.y,p.m,p.d,p.h,p.min,0);}
 return new Date(guess);
}
function dt(item,t,fallback){const p=parts(item);if(!p)return null;const q=time(t,fallback);return laDate(p.y,p.m,p.d,q.h,q.m);}
function keyFromParts(p){return p.y+"-"+String(p.m+1).padStart(2,"0")+"-"+String(p.d).padStart(2,"0");}
function key(d){return keyFromParts(laParts(d));}
function todayLA(){return keyFromParts(laParts(new Date()));}
function localDayStart(k){const a=k.split("-").map(Number);return laDate(a[0],a[1]-1,a[2],0,0);}
function nextLocalDayStart(k){const a=k.split("-").map(Number);return laDate(a[0],a[1]-1,a[2]+1,0,0);}
function laZoneLabel(date){return new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",timeZoneName:"short"}).formatToParts(date||new Date()).find(x=>x.type==="timeZoneName")?.value||"PT";}
function timeForVisitor(value,when){const z=Intl.DateTimeFormat().resolvedOptions().timeZone;return z&&z!=="America/Los_Angeles"?String(value||"")+" ("+laZoneLabel(when)+")":String(value||"");}
function cd(start,end,label){
 const now=new Date();
 if(now>=start){
  if(end&&now>=end)return "You missed us today!";
  if(end){
   const remaining=Math.max(1,Math.ceil((end-now)/60000));
   if(remaining===30)return "Last call to stop by!";
   const hours=Math.floor(remaining/60),minutes=remaining%60;
   let left="";
   if(hours&&minutes)left=hours+" "+(hours===1?"hour":"hours")+" and "+minutes+" "+(minutes===1?"minute":"minutes");
   else if(hours)left=hours+" "+(hours===1?"hour":"hours");
   else left=minutes+" "+(minutes===1?"minute":"minutes");
   return "Happening now · ends in "+left+"!";
  }
  return "Happening Now!";
 }
 const startDay=new Date(start.getFullYear(),start.getMonth(),start.getDate());
 const today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
 const days=Math.round((startDay-today)/86400000);
 if(days>1)return "Happening in "+days+" days!";
 if(days===1)return "Happening tomorrow!";
 const ms=start-now;
 const totalMinutes=Math.max(1,Math.ceil(ms/60000));
 const hours=Math.floor(totalMinutes/60),minutes=totalMinutes%60;
 if(hours&&minutes)return "Happening in "+hours+" "+(hours===1?"hour":"hours")+" and "+minutes+" "+(minutes===1?"minute":"minutes")+"!";
 if(hours)return "Happening in "+hours+" "+(hours===1?"hour":"hours")+"!";
 return "Happening in "+totalMinutes+" "+(totalMinutes===1?"minute":"minutes")+"!";
}
function countdown(start,end,label){return '<span class="event-countdown" data-start="'+start.toISOString()+'" data-end="'+(end?end.toISOString():"")+'" data-label="'+esc(label||"")+'">'+esc(cd(start,end,label))+'</span>';}
function tick(){document.querySelectorAll("[data-start]").forEach(n=>{const s=new Date(n.dataset.start),e=n.dataset.end?new Date(n.dataset.end):null;if(!isNaN(s))n.textContent=cd(s,e,n.dataset.label);});}
function map(a,u){return a?'<a class="event-address" href="'+esc(u||("https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(a)))+'" target="_blank" rel="noopener noreferrer">'+esc(a)+'</a>':"";}
function init(){
 const featured=document.querySelector("#event-featured"),homeSpecial=document.querySelector("#home-special-event"),specialHost=document.querySelector("#special-event");
 const scheduleChange=(item,kind)=>kind==="canceled"?'<p class="event-status-label is-canceled">Canceled</p><p class="event-status-reason">'+esc(item.statusReason||"Canceled due to unforeseen circumstances.")+'</p>':'<p class="event-status-label is-rescheduled">Rescheduled</p><p class="event-reschedule-note">'+esc(item.statusReason||"Rescheduled due to unforeseen circumstances.")+'</p><p class="event-original-schedule"><s>'+esc(item.previousDate||"Original date")+' · '+esc(item.previousTime||"Original time")+'</s></p>';
 const kittensFor=item=>{const names=Array.isArray(item.attendingKittens)?item.attendingKittens:(Array.isArray(data.featuredEvent?.attendingKittens)?data.featuredEvent.attendingKittens:[]);return names.filter(n=>kittens.some(k=>k.name===n));};
 const allEvents=()=>{
  const list=[],f=data.featuredEvent||{};
  if(f.active!==false&&parts(f)){const start=dt(f,f.startTime||"10:00","10:00"),end=dt(f,f.endTime||"16:00","16:00");list.push({item:f,kind:"featured",start,end,canceled:f.status==="canceled"});}
  [data.specialEvent].concat(Array.isArray(data.additionalSpecialEvents)?data.additionalSpecialEvents:[]).forEach((item,index)=>{if(!item||item.active===false||!parts(item))return;const start=dt(item,item.startTime||item.adoptionTime||"10:00","10:00"),end=dt(item,item.endTime||"16:00","16:00");list.push({item,kind:"special",index,start,end,canceled:item.status==="canceled"});});
  return list.filter(x=>x.start&&x.end).sort((a,b)=>a.start-b.start);
 };
 const renderActivity=(item,when,changed)=>{
  if(!item.adoptionTime&&!item.yogaTime)return item.time?'<p class="event-time"><strong>'+esc(timeForVisitor(item.time,when))+'</strong></p>':"";
  let html="";if(item.adoptionTime){const a=dt(item,item.startTime||item.adoptionTime,"10:00"),e=dt(item,item.endTime||"16:00","16:00");html+='<p class="special-activity"><strong>Kitten Adoption Event</strong><br>'+esc(timeForVisitor(item.adoptionTime,when))+' <span class="event-audience">Open to everyone</span>'+(a&&!changed?countdown(a,e):"")+'</p>';}
  if(item.yogaTime){const y=dt(item,item.yogaStartTime||item.yogaTime,"11:30");html+='<p class="special-activity"><strong>Kitty Yoga</strong><br>'+esc(timeForVisitor(item.yogaTime,when))+' <span class="members-only">(Members only)</span>'+(y&&!changed?countdown(y,null,"Kitty Yoga"):"")+'</p>';}return html;
 };
 const renderDetails=(record,missed)=>{
  const item=record.item,changed=item.status==="canceled"||item.status==="rescheduled",attending=kittensFor(item);let html="";
  const eventHeading = (eventItem, kind) => { const title=String(eventItem.title||"").trim(); if(kind==="featured"&&(!title||title==="Where to Find Us"||/kitty adoption.*yoga/i.test(title))) return "Kitten Adoption Event"; return title||(kind==="featured"?"Kitten Adoption Event":"Special Adoption Event"); };
  if(missed){html+='<h2>You missed us today!</h2><p class="event-missed-intro">Our adoption event has wrapped up for the day. Our kittens are at home taking their well-deserved break!</p><p>Check back soon for our next available opportunity to meet our adoptable kittens.</p>';return html;
  }
  html+='<p class="eyebrow event-next-label">Coming Up Next</p><h2>'+esc(eventHeading(item,record.kind))+'</h2>';
  if(changed)html+=scheduleChange(item,item.status);
  if(record.kind==="special")html+='<p class="event-date"><strong>'+esc(item.date||"Date coming soon")+'</strong></p>'+renderActivity(item,record.start,changed)+(item.description?'<p>'+esc(item.description)+'</p>':"");
  else html+=countdown(record.start,record.end)+(record.start<=new Date()?'<p class="event-live-label">Happening Now!</p>':"")+'<div class="event-meta-row"><p class="event-date"><strong>'+esc(item.date||"Date coming soon")+'</strong></p><p class="event-time"><strong>'+esc(timeForVisitor(item.time||"10 a.m. – 4 p.m.",record.start))+'</strong></p></div>';
  html+='<div class="event-location-block"><p class="event-location-name"><strong>'+esc(item.location||"Location details to be announced")+'</strong></p>'+map(item.address,item.mapsUrl)+'</div>';
  const attendeePanel=attending.length?'<div class="event-attending-block"><p class="event-attending"><strong>Kittens Attended</strong></p>'+(window.renderPawsAttendeeGallery?window.renderPawsAttendeeGallery(attending):"")+'</div>':"";
  return html;
 };
 const specialHTML=record=>{
  const item=record.item,changed=item.status==="canceled"||item.status==="rescheduled",attendees=kittensFor(item);
  const attendeeLabel=record.end<=new Date()?"Kittens Attended":"Kittens Attending";
  const attending=attendees.length?'<div class="event-attending-block"><p class="event-attending"><strong>'+attendeeLabel+'</strong></p>'+(window.renderPawsAttendeeGallery?window.renderPawsAttendeeGallery(attendees):"")+'</div>':"";
  const activity=renderActivity(item,record.start,changed);
  const meta='<div class="event-meta-row"><p class="event-date"><strong>'+esc(item.date||"Date coming soon")+'</strong></p><p class="event-time"><strong>'+esc(item.time||item.adoptionTime||"Time to be announced")+'</strong></p></div>';
  const location='<div class="event-location-block"><p class="event-location-name"><strong>'+esc(item.location||"Location details to be announced")+'</strong></p>'+map(item.address,item.mapsUrl)+'</div>';
  return '<article class="event-card event-card--compact"><div class="event-card-content"><p class="eyebrow event-next-label">Coming Up Next</p><h2>'+esc(item.title||"Special Adoption Event")+'</h2>'+(changed?scheduleChange(item,item.status):"")+(record.start?countdown(record.start,record.end):"")+meta+'<div class="special-event-activities">'+activity+'</div>'+location+'<p class="special-event-description">'+esc(item.description||"Come meet our foster kittens and learn more about this special event.")+'</p>'+attending+'</div></article>';
 };
 function renderDisplays(){
  const now=new Date(),today=todayLA(),events=allEvents(),canceledFeatured=events.find(x=>x.kind==="featured"&&x.canceled&&now<x.end);
  const endedToday=events.filter(x=>!x.canceled&&key(x.end)===today&&now>=x.end&&now<nextLocalDayStart(today)).sort((a,b)=>b.end-a.end)[0];
  const nextAfterEnded=endedToday?events.find(x=>!x.canceled&&x.start>endedToday.start&&x.end>now):null,upcoming=events.find(x=>!x.canceled&&x.end>now);
  const mainRecord=canceledFeatured||endedToday||upcoming||null,missed=endedToday&&!canceledFeatured?{next:nextAfterEnded}:null,promoted=missed&&missed.next&&missed.next.kind==="special"?missed.next:(mainRecord&&mainRecord.kind==="special"?mainRecord:null);
  if(featured){const isEventsPage=!!document.querySelector(".events-page");
  const eventsHref=isEventsPage?"./":"events/";
  const privateMeetHref=isEventsPage?"#private-meet-greet":"events/#private-meet-greet";
  const comingSoonDetails=isEventsPage?"":'<div class="coming-soon-details"><p><strong>Looking for our regular schedule?</strong></p><p>Visit the <a href="'+eventsHref+'">Events tab</a> for upcoming adoption events, or learn how to arrange a <a href="'+privateMeetHref+'">private meet-and-greet</a> if you can\'t wait to meet your future furry friend!</p><button class="adoption-email-open" type="button">Get Adoption Event Updates</button></div>';
  let body=mainRecord?renderDetails(mainRecord,missed):'<h2 class="coming-soon-title">Adoption Event Coming Soon!</h2><h3 class="coming-soon-secondary-title">Our kittens are busy recharging!</h3><p class="coming-soon-secondary-copy">They\'re taking some well-deserved rest, getting lots of love, and of course, enjoying plenty of snacks!</p><p class="coming-soon-copy">Check back soon for our next available opportunity to meet our adoptable kittens.</p>'+(isEventsPage?'<p class="coming-soon-schedule-note">Scroll down to see our regular adoption schedule.</p><button class="adoption-email-open" type="button">Get Adoption Event Updates</button>':comingSoonDetails);
   if(featured.classList.contains("home-event-square"))body+='<p class="home-event-more"><a class="text-link" href="events/">Learn more →</a></p>';
   featured.classList.toggle("is-coming-soon",!mainRecord);featured.innerHTML='<article class="event-card event-card--compact"><div class="event-feature-layout"><div class="event-feature-details '+(body.includes("coming-soon-title")?"event-coming-soon":"")+'">'+body+'</div>'+(mainRecord?((function(){const names=kittensFor(mainRecord.item);return names.length?'<div class="event-attending-block"><p class="event-attending"><strong>'+(mainRecord.end<=new Date()?"Kittens Attended":"Kittens Attending")+'</strong></p>'+(window.renderPawsAttendeeGallery?window.renderPawsAttendeeGallery(names):"")+'</div>':"";})()):"")+'</div></article>';featured.hidden=false;
  }
  const schedule=document.querySelector("#regular-schedule");
  if(schedule&&data.regularSchedule?.active){
   const locations=(data.regularSchedule.locations||[]).slice(0,2).map(location=>'<article class="schedule-location"><h3>'+esc(location.name)+'</h3><p>'+esc(location.timing)+'</p>'+map(location.address,location.mapsUrl)+'</article>').join("");
   schedule.innerHTML='<p class="eyebrow">Plan a visit</p><h2>Regular Adoption Schedule</h2><div class="schedule-locations">'+locations+'</div><p class="schedule-note">'+esc(data.regularSchedule.note||"Schedule is subject to change.")+'</p>';
   schedule.hidden=false;
  }else if(schedule){schedule.hidden=true;}
  const cards=events.filter(x=>x.kind==="special"&&x.end>now&&!(promoted&&x===promoted)).sort((a,b)=>a.start-b.start);
  if(specialHost){specialHost.innerHTML=cards.map(specialHTML).join("");specialHost.hidden=!cards.length;}
  if(homeSpecial){homeSpecial.innerHTML=cards.map(specialHTML).join("");homeSpecial.hidden=!cards.length;}
  const panel=document.querySelector(".event-panels"),homeSection=document.querySelector(".event");if(panel)panel.classList.toggle("has-special-events",cards.length>0);if(homeSection)homeSection.classList.toggle("has-special-events",cards.length>0);
  if(window.initPawsAttendeeGalleries)window.initPawsAttendeeGalleries();
 }
 renderDisplays();if(window.initPawsAttendeeGalleries)window.initPawsAttendeeGalleries();tick();if(!window.__pawsEventTick)window.__pawsEventTick=setInterval(()=>{renderDisplays();tick();},30000);initMeetGreet();
}
function meetTodayDate() {
 const p={};new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()).forEach(x=>p[x.type]=x.value);
 return new Date(Number(p.year),Number(p.month)-1,Number(p.day));
}
function meetLocalIso(dateKey, hour, minute) {
 const [y,m,d]=dateKey.split("-").map(Number);
 const target=Date.UTC(y,m-1,d,hour,minute);
 let guess=target;
 for(let i=0;i<3;i++){
  const parts=new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date(guess));
  const p={};parts.forEach(x=>p[x.type]=x.value);
  const represented=Date.UTC(Number(p.year),Number(p.month)-1,Number(p.day),Number(p.hour),Number(p.minute));
  guess+=target-represented;
 }
 return new Date(guess).toISOString();
}
function meetTimeParts(label) {
 const m=String(label).match(/(\d{1,2}):(\d{2})\s*(a\.m\.|p\.m\.)/i);
 if(!m)return null;let h=Number(m[1])%12;if(/p/i.test(m[3]))h+=12;
 return {hour:h,minute:Number(m[2])};
}
function initMeetGreet(){
 const host=document.getElementById("private-meet-greet");if(!host)return;
 const manageToken=new URLSearchParams(window.location.search).get("meet-manage");
 if(manageToken){
  const manageMin=meetTodayDate();
  const timeValues=["9:30 a.m.","10:00 a.m.","10:30 a.m.","11:00 a.m.","11:30 a.m.","12:00 p.m.","12:30 p.m.","1:00 p.m.","1:30 p.m.","2:00 p.m.","2:30 p.m.","3:00 p.m.","3:30 p.m.","4:00 p.m."];
  host.innerHTML='<section class="meet-greet-panel manage-meet-greet"><p class="eyebrow">Appointment details</p><h2>Manage your Meet-and-Greet</h2><p>Review your confirmed appointment, cancel it, or ask us to approve a different time.</p><div id="manage-appointment-summary" class="manage-card"><p>Loading your appointment details…</p></div><div class="manage-card"><h3>Cancel appointment</h3><label for="manage-cancel-reason">Reason for cancellation <span class="required-label">Required</span></label><textarea id="manage-cancel-reason" rows="5" maxlength="1000" placeholder="Please let us know why you need to cancel."></textarea><button id="manage-cancel" class="button primary" type="button">Cancel appointment</button></div><div class="manage-card"><h3>Request a different time</h3><p>Your current appointment will stay confirmed while we review your request. It will only change if we approve your new time. You can cancel the original appointment separately if you no longer need it.</p><div class="manage-field"><label>New date <span class="required-label">Required</span></label><div class="manage-calendar-layout"><div class="manage-calendar"><div class="meet-calendar-heading"><button type="button" id="manage-prev" aria-label="Previous month"><span class="meet-arrow-glyph">‹</span></button><strong id="manage-month"></strong><button type="button" id="manage-next" aria-label="Next month"><span class="meet-arrow-glyph">›</span></button></div><div id="manage-days" class="meet-calendar-grid"></div></div><div class="manage-calendar-legend"><span><i class="legend-dot available"></i> Available</span><span><i class="legend-dot unavailable"></i> Unavailable</span><span><i class="legend-dot fully-booked"></i> Fully booked</span><span><i class="legend-dot past"></i> Past date</span></div></div><input type="hidden" id="manage-new-date" required><p id="manage-date-help" class="manage-help" role="status">Choose an available date from the calendar.</p><p id="manage-special-note" class="notice" hidden></p></div><div class="manage-field"><label for="manage-new-time">New start time <span class="required-label">Required</span></label><select id="manage-new-time" required disabled><option value="">Choose an available time</option>'+timeValues.map(v=>'<option value="'+v+'">'+v+'</option>').join("")+'</select><p id="manage-time-help" class="manage-help">Choose a date first to see available start times.</p><p id="manage-new-window" class="manage-window" aria-live="polite"></p></div><div class="manage-field"><label for="manage-reschedule-reason">Reason for rescheduling <span class="required-label">Required</span></label><textarea id="manage-reschedule-reason" rows="5" maxlength="1000" placeholder="Please let us know why you need a different time."></textarea></div><button id="manage-reschedule" class="button primary" type="button">Request new time</button></div><div id="manage-status" class="manage-status" role="status" aria-live="polite"></div></section>';
  const manageDate=host.querySelector("#manage-new-date"),manageTime=host.querySelector("#manage-new-time"),manageStatus=host.querySelector("#manage-status"),manageHelp=host.querySelector("#manage-time-help"),manageDateHelp=host.querySelector("#manage-date-help"),manageWindow=host.querySelector("#manage-new-window");
  const manageTimeOptions=Array.from(manageTime.options).filter(o=>o.value);
  const call=async(payload)=>{const r=await fetch("https://ovnbbpcrwbvotyevghcx.supabase.co/functions/v1/meet-greet",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});const j=await r.json();if(!r.ok)throw new Error(j.error||"Unable to complete request.");return j;};
  let currentAppointment=null,manageOccupied=null,manageDailyCounts={},manageOwn=null,manageScheduleRules=[],manageMonth=new Date(manageMin.getFullYear(),manageMin.getMonth(),1);
  const manageEventDays=new Set([data.featuredEvent,data.specialEvent].concat(data.additionalSpecialEvents||[]).filter(x=>x&&x.active!==false).map(parts).filter(Boolean).map(p=>key(new Date(p.y,p.m,p.d))));
  function manageRule(k){const d=new Date(k+"T12:00:00");return manageScheduleRules.find(r=>r.start_date<=k&&r.end_date>=k&&(r.weekdays||[]).includes(d.getDay()))||null;}
  function manageLimit(k){const r=manageRule(k);return r?.mode==="special"?Number(r.max_appointments||2):4;}
  function manageFullyBooked(k){return !!manageOccupied&&(manageDailyCounts[k]||0)>=manageLimit(k);}
  function manageUnavailable(d){const k=key(d),r=manageRule(k);return d<manageMin||(k===key(manageMin)&&new Date()>=new Date(meetLocalIso(k,16,0)))||manageEventDays.has(k)||manageFullyBooked(k)||isDateClosed(k)||(r?r.mode==="unavailable":[2,4].includes(d.getDay()));}
  function manageReason(d){const k=key(d),r=manageRule(k);if(d<manageMin||(k===key(manageMin)&&new Date()>=new Date(meetLocalIso(k,16,0))))return "Past date";if(manageEventDays.has(k))return "Public adoption event";if(isDateClosed(k))return "Unavailable";if(r?.mode==="unavailable"||(!r&&[2,4].includes(d.getDay())))return "Unavailable";if(manageFullyBooked(k))return "Fully booked";return "";}
  function manageDraw(){
   host.querySelector("#manage-month").textContent=manageMonth.toLocaleDateString("en-US",{month:"long",year:"numeric"});
   let html=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(x=>'<span class="meet-calendar-weekday">'+x+'</span>').join("");
   const offset=new Date(manageMonth.getFullYear(),manageMonth.getMonth(),1).getDay(),n=new Date(manageMonth.getFullYear(),manageMonth.getMonth()+1,0).getDate();
   for(let i=0;i<offset;i++)html+='<span class="meet-calendar-empty"></span>';
   for(let d=1;d<=n;d++){const x=new Date(manageMonth.getFullYear(),manageMonth.getMonth(),d),k=key(x),off=!manageOccupied||manageUnavailable(x),full=manageFullyBooked(k),past=x<manageMin||(k===key(manageMin)&&new Date()>=new Date(meetLocalIso(k,16,0)));html+='<button type="button" class="meet-calendar-day'+(off?" is-unavailable ":"")+(past?" is-past ":"")+(full?" is-fully-booked ":"")+(manageEventDays.has(k)?" is-event-reserved ":"")+(manageDate.value===k?" is-selected":"")+'" data-manage-day="'+k+'" title="'+esc(manageOccupied?(manageReason(x)||"Available for a meet-and-greet"):"Availability is loading")+'" aria-label="'+esc(x.toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"})+(off?". "+(manageReason(x)||"Availability is loading"):", available"))+'" '+(off?"disabled":"")+'>'+d+'</button>';}
   host.querySelector("#manage-days").innerHTML=html;
   host.querySelectorAll("[data-manage-day]").forEach(btn=>btn.addEventListener("click",()=>{manageDate.value=btn.dataset.manageDay;const chosenRule=manageRule(manageDate.value),note=host.querySelector("#manage-special-note");note.textContent=chosenRule?.mode==="special"?(chosenRule.note||"Appointments on this date are limited to two hours due to special scheduling. If you need a longer visit, please choose another available date."):"";note.hidden=!note.textContent;manageDateHelp.textContent="Selected "+new Date(manageDate.value+"T12:00:00").toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"})+".";manageStatus.textContent="";manageUpdateTimes();manageDraw();}));
   host.querySelector("#manage-prev").disabled=manageMonth<=new Date(manageMin.getFullYear(),manageMin.getMonth(),1);
   host.querySelector("#manage-next").disabled=manageMonth>=new Date(manageMin.getFullYear(),manageMin.getMonth()+6,1);
  }
  function manageUpdateWindow(){const value=manageTime.value;if(!value){manageWindow.textContent="";return;}const p=meetTimeParts(value),r=manageRule(manageDate.value),shortVisit=r?.mode==="special"||p.hour>14||(p.hour===14&&p.minute>=30),end=new Date(2000,0,1,p.hour,p.minute+(shortVisit?120:240));const eh=end.getHours(),label=(eh%12||12)+(end.getMinutes()?":"+String(end.getMinutes()).padStart(2,"0"):"")+" "+(eh>=12?"p.m.":"a.m.");manageWindow.textContent="Your reserved window: "+value+" – "+label+" ("+(shortVisit?"2":"4")+" hours).";}
  function manageUpdateTimes(){
   const selected=manageDate.value;
   manageTime.value="";manageWindow.textContent="";
   if(!selected||!manageOccupied){manageTimeOptions.forEach(o=>{o.disabled=true;o.textContent=o.value;});manageTime.disabled=true;manageHelp.textContent="Choose an available date first to see start times.";return;}
   let available=0;
   manageTimeOptions.forEach(o=>{const p=meetTimeParts(o.value);if(!p)return;const start=meetLocalIso(selected,p.hour,p.minute),r=manageRule(selected),duration=r?.mode==="special"?2:((p.hour>14||(p.hour===14&&p.minute>=30))?2:4),startM=p.hour*60+p.minute,from=r?.mode==="special"?Number(r.start_time.slice(0,2))*60+Number(r.start_time.slice(3,5)):0,cutoff=r?.mode==="special"?Number(r.cutoff_time.slice(0,2))*60+Number(r.cutoff_time.slice(3,5)):1440,end=new Date(new Date(start).getTime()+duration*3600000).toISOString();const occupied=[...(manageOccupied||[]),...(manageOwn?[manageOwn]:[])];const overlaps=occupied.some(x=>new Date(x.starts_at)<new Date(end)&&new Date(x.ends_at)>new Date(start));const fullyBooked=(manageDailyCounts[selected]||0)>=manageLimit(selected),outside=r?.mode==="unavailable"||(r?.mode==="special"&&(startM<from||startM+120>cutoff))||(!r&&[2,4].includes(new Date(selected+"T12:00:00").getDay())),disabled=overlaps||fullyBooked||isDateClosed(selected)||outside;o.disabled=disabled;o.textContent=o.value+(fullyBooked?" — fully booked":disabled?" — unavailable":"");if(!disabled)available++;});
   manageTime.disabled=available===0;manageHelp.textContent=available?available+" available start times. Choose one to see the automatically calculated reserved window.":"No available times on this date. Please choose another date.";
  }
  async function manageRefreshAvailability(){
   manageOccupied=null;manageDraw();manageTime.disabled=true;manageHelp.textContent="Checking live availability…";
   const from=meetLocalIso(key(manageMonth),0,0),to=meetLocalIso(key(new Date(manageMonth.getFullYear(),manageMonth.getMonth()+1,1)),0,0);
   try{const result=await call({action:"availability",from,to,visitor_token:manageToken,site_base_url:window.location.origin});manageOccupied=result.blocked||[];manageDailyCounts=result.daily_counts||{};manageOwn=result.own_appointment||null;manageScheduleRules=result.schedule_rules||[];manageDraw();manageUpdateTimes();}catch(e){manageOccupied=null;manageDraw();manageHelp.textContent="Live availability couldn't be loaded. Please try again.";manageStatus.textContent=e.message;}
  }
  host.querySelector("#manage-prev").onclick=()=>{if(!host.querySelector("#manage-prev").disabled){manageMonth=new Date(manageMonth.getFullYear(),manageMonth.getMonth()-1,1);manageDate.value="";manageRefreshAvailability();}};
  host.querySelector("#manage-next").onclick=()=>{if(!host.querySelector("#manage-next").disabled){manageMonth=new Date(manageMonth.getFullYear(),manageMonth.getMonth()+1,1);manageDate.value="";manageRefreshAvailability();}};
  manageTime.addEventListener("change",manageUpdateWindow);
  (async()=>{const box=host.querySelector("#manage-appointment-summary");try{const result=await call({action:"visitor-details",visitor_token:manageToken});const a=result.appointment;currentAppointment=a;const fmtDate=new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",weekday:"long",month:"long",day:"numeric"});const fmtTime=new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",hour:"numeric",minute:"2-digit"});box.innerHTML='<h3>Your confirmed appointment</h3><p><strong>Date:</strong> '+esc(fmtDate.format(new Date(a.starts_at)))+'</p><p><strong>Reserved window:</strong> '+esc(fmtTime.format(new Date(a.starts_at))+' to '+fmtTime.format(new Date(a.ends_at)))+'</p><p><strong>Kittens attending:</strong> '+(a.kittens||[]).map(esc).join(", ")+'</p><p><strong>Location:</strong> '+esc(a.location_name||"Foster home")+(a.location_address?'<br>'+esc(a.location_address):"")+'</p>'+(a.location_instructions?'<p><strong>Instructions:</strong> '+esc(a.location_instructions)+'</p>':"")+(a.personal_message?'<p><strong>Notes:</strong> '+esc(a.personal_message)+'</p>':"")+(a.pending_reschedule?'<div class="manage-reschedule-pending"><h3>Pending rescheduling request</h3><p><strong>Requested new date:</strong> '+esc(fmtDate.format(new Date(a.pending_reschedule.starts_at)))+'</p><p><strong>Requested new window:</strong> '+esc(fmtTime.format(new Date(a.pending_reschedule.starts_at)))+' to '+esc(fmtTime.format(new Date(a.pending_reschedule.ends_at)))+'</p><p>Your original confirmed appointment remains in place until the Paws &amp; Purr Fosters team reviews and approves the new time. We’ll email you when a decision has been made.</p></div>':'')+'<p class="manage-carrier-note"><strong>Planning to adopt during your visit?</strong> Please bring your own carrier. A carrier is required for adoption, and we cannot guarantee one will be available.</p>';}catch(e){box.innerHTML='<p role="alert">'+esc(e.message||"We couldn't load this appointment. Please use the original confirmation email link.")+'</p>';}})();
  host.querySelector("#manage-cancel").onclick=async()=>{const reason=host.querySelector("#manage-cancel-reason").value.trim();if(!reason){manageStatus.textContent="Please enter a reason for cancellation.";host.querySelector("#manage-cancel-reason").focus();return;}if(!window.confirm("Cancel your confirmed meet-and-greet?"))return;const button=host.querySelector("#manage-cancel");button.disabled=true;try{await call({action:"visitor-cancel",visitor_token:manageToken,reason});manageStatus.className="manage-status is-success";manageStatus.innerHTML='<h3>Your appointment has been canceled.</h3><p>We’ve notified the Paws &amp; Purr Fosters team. Your appointment is no longer active.</p><p>If you would like to schedule another visit, you can submit a new request below.</p><a class="button primary" href="'+esc(window.location.pathname)+'#meet-greet-form">Request another visit</a>';button.textContent="Appointment canceled";host.querySelectorAll(".manage-card").forEach(card=>card.hidden=true);}catch(e){button.disabled=false;manageStatus.textContent=e.message;}};
  host.querySelector("#manage-reschedule").onclick=async()=>{const date=manageDate.value,time=manageTime.value,reason=host.querySelector("#manage-reschedule-reason").value.trim();if(!date){manageStatus.textContent="Please choose a new date.";host.querySelector("#manage-month").scrollIntoView({behavior:"smooth",block:"center"});return;}if(!time||manageTime.selectedOptions[0]?.disabled){manageStatus.textContent="Please choose an available start time.";manageTime.focus();return;}if(!reason){manageStatus.textContent="Please enter a reason for rescheduling.";host.querySelector("#manage-reschedule-reason").focus();return;}const m=time.match(/(\d{1,2}):(\d{2})\s*(a\.m\.|p\.m\.)/i);if(!m){manageStatus.textContent="Please choose a valid start time.";return;}let hh=Number(m[1])%12;if(/p/i.test(m[3]))hh+=12;const starts_at=meetLocalIso(date,hh,Number(m[2]));const button=host.querySelector("#manage-reschedule");button.disabled=true;button.textContent="Sending request…";try{await call({action:"reschedule-request",visitor_token:manageToken,starts_at,reason});manageStatus.className="manage-status is-success";manageStatus.innerHTML='<div class="manage-reschedule-pending"><h3>Your rescheduling request has been sent.</h3><p>We’ve notified the Paws &amp; Purr Fosters team, and they’ll review your request shortly.</p><p>Your current appointment remains confirmed unless and until we approve the requested new time. We’ll email you as soon as there’s an update.</p><p><a href="'+esc(window.location.href)+'">View or manage your appointment</a></p></div>';button.textContent="Request sent";}catch(e){manageStatus.className="manage-status";manageStatus.textContent=e.message;button.disabled=false;button.textContent="Request new time";}};
  manageDraw();manageRefreshAvailability();
  return;
 }
 const rescue="https://www.nopawsleftbehindkittyrescue.com/forms";
 const blocked=new Set([data.featuredEvent,data.specialEvent].concat(data.additionalSpecialEvents||[]).filter(function(x){return x&&x.active!==false;}).map(parts).filter(Boolean).map(function(p){return key(new Date(p.y,p.m,p.d));}));
 const eligible=kittens.filter(function(k){return ["Available","Returned — Available"].includes(k.status||k.adoptionStatus);});
 let checks=eligible.map(function(k){return '<label class="meet-greet-kitten"><input type="checkbox" name="kittens[]" value="'+esc(k.name)+'"><span>'+esc(k.name)+'</span></label>';}).join("");
 const bondedPairs={"Diego":"Valentina","Valentina":"Diego","Claudia":"Paloma","Paloma":"Claudia","Harvey":"Melody","Melody":"Harvey","Raymond":"Wally","Wally":"Raymond"};
 host.innerHTML='<section class="meet-greet-panel"><details class="meet-greet-accordion"><summary class="meet-greet-accordion-summary"><span class="meet-greet-accordion-kicker">PRIVATE MEET-AND-GREET</span><span class="meet-greet-accordion-title">Meet-and-Greet with a furry friend</span><span class="meet-greet-accordion-welcome">We’d love to make that happen!</span><span class="meet-greet-accordion-divider" aria-hidden="true"></span><span class="meet-greet-accordion-question">Can’t make it to one of our events?</span><span class="meet-greet-accordion-copy">A private meet-and-greet may be a great option for you! We always encourage potential adopters to meet our kittens at one of our weekend adoption events or special events whenever possible, but we understand that schedules don’t always line up.</span><span class="meet-greet-accordion-copy">If you’re unable to attend an event, you can submit a request for a private meet-and-greet. Please follow the steps below to get started.</span><span class="meet-greet-accordion-learn">⌄ &nbsp; Curious how it works? Open below to learn more!</span><span class="meet-greet-accordion-toggle" aria-hidden="true">⌄</span></summary><div class="meet-greet-accordion-content"><div class="meet-greet-how"><h3>How it works</h3><ol><li>First, submit an adoption application for the kitten(s) you’re interested in through <a href="'+rescue+'" target="_blank" rel="noopener noreferrer">No Paws Left Behind Kitty Rescue</a>.</li><li>Once your adoption application has been approved, let No Paws Left Behind Kitty Rescue know that you’d like to schedule a private meet-and-greet with the kitten(s) you’re interested in. Please let them know that you’d like to coordinate the meeting directly with their foster.</li><li>Fill out the request form below so we can coordinate a date and time that works for everyone.</li><li>Once your request has been reviewed and approved, we’ll get in touch to confirm the arrangements and share the meeting location.</li></ol></div><h3>Private Meet-and-Greet Request</h3><p class="meet-greet-required-note">Fields marked <strong>Required</strong> must be completed.</p><form id="meet-greet-form" class="faq-question-form" action="#" method="POST"><input type="hidden" name="_subject" value="New Private Meet-and-Greet Request — Paws &amp; Purr Fosters"><input type="hidden" name="_template" value="table"><input type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true" class="faq-honeypot"><label for="meet-first">First name <span class="required-label">Required</span></label><input id="meet-first" name="first_name" type="text" maxlength="60" autocomplete="given-name" pattern="(?=.*[A-Za-zÀ-ÖØ-öø-ÿ])[A-Za-zÀ-ÖØ-öø-ÿ’\' -]+" title="Please enter a valid first name using letters only." required><label for="meet-last">Last name <span class="required-label">Required</span></label><input id="meet-last" name="last_name" type="text" maxlength="60" autocomplete="family-name" pattern="(?=.*[A-Za-zÀ-ÖØ-öø-ÿ])[A-Za-zÀ-ÖØ-öø-ÿ’\' -]+" title="Please enter a valid last name using letters only." required><label for="meet-email">Email address <span class="required-label">Required</span></label><input id="meet-email" name="email" type="email" maxlength="254" autocomplete="email" required><span class="faq-field-label">Which kittens are you interested in? <span class="required-label">Required — select at least one</span></span><div class="meet-greet-kitten-options">'+(checks||"<p>No currently adoptable kittens are listed.</p>")+'</div><p id="meet-bonded-note" class="meet-bonded-note" role="status" aria-live="polite" hidden></p><label>Have you submitted an adoption application through No Paws Left Behind Kitty Rescue? <span class="required-label">Required</span></label><div class="meet-greet-radio"><label><input type="radio" name="application_submitted" value="Yes" required> Yes</label><label><input type="radio" name="application_submitted" value="No" required> No</label></div><p id="meet-no-note" class="meet-greet-application-note" hidden>Please submit an <a href="'+rescue+'" target="_blank" rel="noopener noreferrer">adoption application through the rescue</a> first. You can return here once your application has been reviewed and approved by the rescue.</p><div id="meet-approval-question" hidden><label>Has No Paws Left Behind Kitty Rescue approved your adoption application? <span class="required-label">Required</span></label><div class="meet-greet-radio"><label><input type="radio" name="application_approved" value="Yes"> Yes</label><label><input type="radio" name="application_approved" value="No"> No</label></div><p id="meet-not-approved-note" class="meet-greet-application-note" hidden>Your application must be approved by No Paws Left Behind Kitty Rescue before you can schedule a private meet-and-greet. Please return once you’ve received approval from the rescue.</p></div><p id="meet-gate-help" class="meet-greet-application-note">Complete both application questions above to unlock the scheduling calendar.</p><fieldset id="meet-scheduling-fields" class="meet-scheduling-gate" disabled><label>Preferred date <span class="required-label">Required</span></label><div class="meet-calendar-layout"><div class="meet-calendar"><div class="meet-calendar-heading"><button type="button" id="meet-prev" aria-label="Previous month"><span class="meet-arrow-glyph">‹</span></button><strong id="meet-month"></strong><button type="button" id="meet-next" aria-label="Next month"><span class="meet-arrow-glyph">›</span></button></div><div id="meet-days" class="meet-calendar-grid"></div></div><aside class="meet-calendar-side"><div class="meet-calendar-legend"><span><i class="legend-dot available"></i> Available</span><span><i class="legend-dot unavailable"></i> Unavailable</span><span><i class="legend-dot fully-booked"></i> Fully booked</span><span><i class="legend-dot past"></i> Past date</span><p class="meet-weekend-note">Weekend requests are tentative. If an adoption event is added for your selected date, we’ll email you with the event details and invite you to meet the kittens there.</p></div><div id="meet-public-events" class="meet-public-events"></div></aside></div><p class="meet-time-note">Choose a start time. Most meet-and-greets are reserved in a four-hour window to allow enough time, although you may not need the full four hours. Appointments starting after 2:00 p.m. are limited to two hours. The latest start time is 4:00 p.m., ending at 6:00 p.m. If you need a longer appointment, please contact us.</p><input type="hidden" id="meet-date" name="preferred_date" required><p id="meet-date-status" class="meet-greet-date-status" role="status">Select an available date on the calendar.</p><div id="meet-special-note" class="notice" hidden aria-live="polite"></div><label for="meet-time">Preferred time <span class="required-label">Required</span></label><select id="meet-time" name="preferred_time" required><option value="">Choose a time (9:30 a.m. – 4:00 p.m.)</option><option>9:30 a.m.</option><option>10:00 a.m.</option><option>10:30 a.m.</option><option>11:00 a.m.</option><option>11:30 a.m.</option><option>12:00 p.m.</option><option>12:30 p.m.</option><option>1:00 p.m.</option><option>1:30 p.m.</option><option>2:00 p.m.</option><option>2:30 p.m.</option><option>3:00 p.m.</option><option>3:30 p.m.</option><option>4:00 p.m.</option></select><p id="meet-time-window" class="meet-time-window" aria-live="polite"></p><p id="meet-four-pm-note" class="meet-four-pm-note" hidden>Appointments starting after 2:00 p.m. are limited to two hours. The latest start time is 4:00 p.m., ending at 6:00 p.m. If you need a longer meet-and-greet, please contact us.</p><label for="meet-notes">Anything else you’d like us to know? <span>(Optional)</span></label><textarea id="meet-notes" name="additional_notes" rows="3"></textarea><button id="meet-submit" type="submit" class="button button-primary">Request a Meet-and-Greet</button><p id="meet-status" class="faq-form-status" role="status" aria-live="polite"></p><p class="meet-greet-disclaimer">Submitting a request does not confirm an appointment. Private meet-and-greets are subject to availability and scheduling. We’ll contact you by email to discuss your request.</p></fieldset></form></div></details></section>';
 const form=host.querySelector("#meet-greet-form"),date=host.querySelector("#meet-date"),status=host.querySelector("#meet-date-status");
 form.insertAdjacentHTML("afterbegin",'<div id="meet-weekend-notice" class="notice" role="note" hidden><strong>Weekend appointment notice</strong><p>Our foster kittens often attend adoption events on weekends. If you request a private meet-and-greet on a weekend, there is a possibility we may contact you to offer the opportunity to meet the kittens at an adoption event instead or ask you to reschedule.</p><p>If an adoption event is later scheduled during your appointment time, we\'ll email you with your options. Please keep an eye on your inbox for any updates regarding your appointment.</p></div>');
 const weekendNotice=host.querySelector("#meet-weekend-notice");
 function updateWeekendNotice(){const d=date.value?new Date(date.value+"T12:00:00").getDay():-1;weekendNotice.hidden=!(d===0||d===6);}

 const bondedNote=host.querySelector("#meet-bonded-note");
 form.querySelectorAll('input[name="kittens[]"]').forEach(function(box){
  box.addEventListener("change",function(){
   const partnerName=bondedPairs[box.value];
   if(!partnerName)return;
   const partner=Array.from(form.querySelectorAll('input[name="kittens[]"]')).find(function(x){return x.value===partnerName;});
   if(!partner)return;
   partner.checked=box.checked;
   if(box.checked){
    bondedNote.textContent=partnerName+" was automatically selected because "+box.value+" and "+partnerName+" are a bonded pair.";
    bondedNote.hidden=false;
   }else{
    bondedNote.textContent=partnerName+" was also deselected because "+box.value+" and "+partnerName+" are a bonded pair.";
    bondedNote.hidden=false;
   }
  });
 });
 const timeSelect=host.querySelector("#meet-time");
 const timeOptions=Array.from(timeSelect.options).filter(o=>o.value);
  function updateSelectedWindow(){const value=timeSelect.value,windowLabel=host.querySelector("#meet-time-window"),fourNote=host.querySelector("#meet-four-pm-note");if(!value){windowLabel.textContent="";fourNote.hidden=true;return;}const p=meetTimeParts(value),startLabel=value.trim(),endDate=new Date(2000,0,1,p.hour,p.minute);const shortVisit=meetDuration(date.value,p.hour,p.minute)===2;endDate.setHours(p.hour,p.minute+(shortVisit?120:240));const eh=endDate.getHours(),ampm=eh>=12?"p.m.":"a.m.",h=eh%12||12,minutes=endDate.getMinutes(),endLabel=h+(minutes?":"+String(minutes).padStart(2,"0"):"")+" "+ampm;windowLabel.textContent="Your reserved window: "+startLabel+" – "+endLabel+" ("+(shortVisit?"2":"4")+" hours).";fourNote.hidden=!shortVisit;}
 let occupied=[];let dailyCounts={};let scheduleRules=[];
 function meetRule(k){const d=new Date(k+"T12:00:00");return scheduleRules.find(r=>r.start_date<=k&&r.end_date>=k&&(r.weekdays||[]).includes(d.getDay()))||null;}
 function meetLimit(k){const r=meetRule(k);return r?.mode==="special"?Number(r.max_appointments||2):4;}
 function meetDuration(k,h,m){const r=meetRule(k);return r?.mode==="special"?2:((h>14||(h===14&&m>=30))?2:4);}
 function meetNote(k){const r=meetRule(k);return r?.mode==="special"?(r.note||"Appointments on this date are limited to two hours due to special scheduling. If you need a longer visit, please choose another available date."):"";}
 async function refreshAvailability(){
  const from=meetLocalIso(key(new Date(month.getFullYear(),month.getMonth(),1)),0,0);
  const to=meetLocalIso(key(new Date(month.getFullYear(),month.getMonth()+1,1)),0,0);
  try{
   const response=await fetch("https://ovnbbpcrwbvotyevghcx.supabase.co/functions/v1/meet-greet",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"availability",from,to,site_base_url:window.location.origin})});
   const result=await response.json();if(!response.ok)throw new Error(result.error||"Availability could not be loaded.");
   occupied=result.blocked||[];dailyCounts=result.daily_counts||{};scheduleRules=result.schedule_rules||[];timeSelect.disabled=false;updateTimeOptions();draw();
  }catch(e){occupied=null;timeSelect.disabled=true;status.textContent="Live availability is temporarily unavailable. Please refresh the page before choosing a time.";}
 }
 function updateTimeOptions(){
  const selected=date.value;
  if(!selected||!occupied){timeOptions.forEach(option=>{option.disabled=true;option.textContent=option.value;});timeSelect.disabled=true;return;}
  timeOptions.forEach(option=>{
   const p=meetTimeParts(option.value);if(!p)return;
   const r=meetRule(selected),duration=meetDuration(selected,p.hour,p.minute),mins=p.hour*60+p.minute,from=r?.mode==="special"?Number(r.start_time.slice(0,2))*60+Number(r.start_time.slice(3,5)):0,cutoff=r?.mode==="special"?Number(r.cutoff_time.slice(0,2))*60+Number(r.cutoff_time.slice(3,5)):1440;
   const start=meetLocalIso(selected,p.hour,p.minute),end=new Date(new Date(start).getTime()+duration*3600000).toISOString();
   const overlaps=(occupied||[]).some(x=>new Date(x.starts_at)<new Date(end)&&new Date(x.ends_at)>new Date(start));
   const outside=r?.mode==="unavailable"||(r?.mode==="special"&&(mins<from||mins+120>cutoff))||(!r&&[2,4].includes(new Date(selected+"T12:00:00").getDay()));
   option.disabled=!selected||!occupied||overlaps||(dailyCounts[selected]||0)>=meetLimit(selected)||isDateClosed(selected)||outside;
   option.textContent=option.value;
  });
  timeSelect.value="";
  updateSelectedWindow();
  timeSelect.disabled=!selected||!occupied||!applicationApproved;
 }

 timeSelect.addEventListener("change",updateSelectedWindow);
 const today=meetTodayDate();let month=new Date(today.getFullYear(),today.getMonth(),1),applicationSubmitted=false,applicationApproved=false;
 const upcomingPublicEvents=[data.featuredEvent,data.specialEvent].concat(data.additionalSpecialEvents||[]).filter(function(x){if(!x||x.active===false)return false;const p=parts(x);if(!p)return false;const day=new Date(p.y,p.m,p.d);day.setHours(23,59,59,999);return day>=today;});
 const eventList=host.querySelector("#meet-public-events");
 if(eventList){eventList.innerHTML=upcomingPublicEvents.length?'<p class="meet-public-events-title">Upcoming public adoption event'+(upcomingPublicEvents.length===1?"":"s")+'</p>'+upcomingPublicEvents.map(function(x){return '<div class="meet-public-event"><strong>'+esc(x.date||"Upcoming event")+'</strong><span>'+esc(x.location||"Location to be announced")+'</span><small>'+esc(x.time||x.adoptionTime||"")+'</small></div>';}).join(""): '<div class="meet-public-events-empty"><strong>No upcoming public adoption event is listed right now.</strong><p>Please check our Events tab for the next adoption and our regular schedule.</p></div>';}
 function isFullyBooked(dateKey){return !!occupied&&(dailyCounts[dateKey]||0)>=meetLimit(dateKey);}
 function isDateClosed(dateKey){const d=new Date(dateKey+"T12:00:00");const thanksgiving=(()=>{const first=new Date(d.getFullYear(),10,1),firstThu=1+((4-first.getDay()+7)%7);return new Date(d.getFullYear(),10,firstThu+21);})();const start=new Date(thanksgiving);start.setDate(thanksgiving.getDate()-((thanksgiving.getDay()+6)%7));const end=new Date(start);end.setDate(start.getDate()+6);const x=new Date(dateKey+"T12:00:00");return (x>=start&&x<=end)||(x>=new Date(d.getFullYear(),11,21)&&x<=new Date(d.getFullYear(),11,27));}
 function unavailable(d){const k=key(d),todayPassed=d<today||(k===key(today)&&new Date()>=new Date(meetLocalIso(k,16,0))),r=meetRule(k);return todayPassed||blocked.has(k)||isDateClosed(k)||isFullyBooked(k)||(r?r.mode==="unavailable":[2,4].includes(d.getDay()));}
 function reason(d){const k=key(d),r=meetRule(k);if(d<today||(k===key(today)&&new Date()>=new Date(meetLocalIso(k,16,0))))return "This date has passed.";if(blocked.has(k))return "A public adoption event is scheduled for this date. Please check the Events tab for the schedule.";if(isDateClosed(k))return "Unavailable during this holiday week.";if(r?.mode==="unavailable"||(!r&&[2,4].includes(d.getDay())))return "Unavailable";if(isFullyBooked(k))return "This date has reached its limit of "+meetLimit(k)+" meet-and-greet bookings.";return "";}
 function draw(){
  host.querySelector("#meet-month").textContent=month.toLocaleDateString("en-US",{month:"long",year:"numeric"});
  let html=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(function(x){return '<span class="meet-calendar-weekday">'+x+'</span>';}).join("");
  const offset=new Date(month.getFullYear(),month.getMonth(),1).getDay(),n=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
  for(let i=0;i<offset;i++)html+='<span class="meet-calendar-empty"></span>';
  for(let d=1;d<=n;d++){const x=new Date(month.getFullYear(),month.getMonth(),d),k=key(x),past=x<today||(k===key(today)&&new Date()>=new Date(meetLocalIso(k,16,0))),eventDay=blocked.has(k),full=isFullyBooked(k),off=unavailable(x);html+='<button type="button" class="meet-calendar-day'+(off?" is-unavailable ":"")+(past?" is-past ":"")+(full?" is-fully-booked ":"")+(eventDay?" is-event-reserved ":"")+(date.value===k?" is-selected":"")+'" data-day="'+k+'" title="'+esc(reason(x)||"Available for a private meet-and-greet")+'" aria-label="'+esc(x.toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"})+(off?". "+reason(x):", available"))+'" '+(off?"disabled":"")+'>'+d+'</button>';}
  host.querySelector("#meet-days").innerHTML=html;
  host.querySelectorAll("[data-day]").forEach(function(b){b.addEventListener("click",function(){date.value=b.dataset.day;updateWeekendNotice();const specialRule=meetRule(date.value),specialText=meetNote(date.value),specialInfo=host.querySelector("#meet-special-note"),timingNote=host.querySelector(".meet-time-note");specialInfo.textContent=specialText;specialInfo.hidden=!specialText;timingNote.textContent=specialRule?.mode==="special"?"Appointments on this date are exactly two hours long. Start times are offered in 30-minute increments, and every visit must finish by the cutoff shown in the availability schedule.":"Choose a start time. Most meet-and-greets are reserved in a four-hour window to allow enough time, although you may not need the full four hours. Appointments starting after 2:00 p.m. are limited to two hours. The latest start time is 4:00 p.m., ending at 6:00 p.m. If you need a longer appointment, please contact us.";status.textContent="Selected "+new Date(date.value+"T12:00:00").toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"})+". Choose an available start time below.";updateTimeOptions();draw();});});
  host.querySelector("#meet-prev").disabled=month<=new Date(today.getFullYear(),today.getMonth(),1);
  host.querySelector("#meet-next").disabled=month>=new Date(today.getFullYear(),today.getMonth()+6,1);
 }
 host.querySelector("#meet-prev").onclick=function(){if(!this.disabled){month=new Date(month.getFullYear(),month.getMonth()-1,1);draw();refreshAvailability();}};
 host.querySelector("#meet-next").onclick=function(){if(!this.disabled){month=new Date(month.getFullYear(),month.getMonth()+1,1);draw();refreshAvailability();}};
 function updateApplicationGate(){const question=host.querySelector("#meet-approval-question"),noNote=host.querySelector("#meet-no-note"),approvalNote=host.querySelector("#meet-not-approved-note"),gateHelp=host.querySelector("#meet-gate-help"),schedule=host.querySelector("#meet-scheduling-fields");question.hidden=!applicationSubmitted;noNote.hidden=applicationSubmitted;approvalNote.hidden=!(applicationSubmitted&&form.querySelector('input[name="application_approved"]:checked')?.value==="No");schedule.disabled=!(applicationSubmitted&&applicationApproved);gateHelp.hidden=applicationSubmitted&&applicationApproved;updateTimeOptions();draw();}
 form.querySelectorAll('input[name="application_submitted"]').forEach(function(r){r.addEventListener("change",function(){applicationSubmitted=r.value==="Yes"&&r.checked;applicationApproved=false;form.querySelectorAll('input[name="application_approved"]').forEach(x=>{x.checked=false;x.required=applicationSubmitted;});updateApplicationGate();});});
 form.querySelectorAll('input[name="application_approved"]').forEach(function(r){r.addEventListener("change",function(){applicationApproved=r.value==="Yes"&&r.checked;updateApplicationGate();});});
 form.addEventListener("submit",async function(e){
  e.preventDefault();const out=host.querySelector("#meet-status"),button=host.querySelector("#meet-submit");
  if(!form.reportValidity())return;
  if(!form.querySelector('input[name="kittens[]"]:checked')){out.textContent="Please select at least one kitten you’re interested in.";return;}
  if(!applicationSubmitted||!applicationApproved){out.textContent="Your adoption application must be approved by No Paws Left Behind Kitty Rescue before you can request a private meet-and-greet.";return;}
  if(!date.value||unavailable(new Date(date.value+"T12:00:00"))){out.textContent="That date is unavailable. Please choose another date.";return;}
  button.disabled=true;button.textContent="Sending…";out.textContent="Sending your request. Please wait.";
  try{const selectedTime=host.querySelector("#meet-time").value;const timeMatch=selectedTime.match(/(\d{1,2}):(\d{2})\s*(a\.m\.|p\.m\.)/i);if(!timeMatch)throw new Error("Please choose a valid start time.");let hh=Number(timeMatch[1])%12;if(/p/i.test(timeMatch[3]))hh+=12;const mm=Number(timeMatch[2]);const startsAt=meetLocalIso(date.value,hh,mm);const eventDates=[data.featuredEvent,data.specialEvent].concat(data.additionalSpecialEvents||[]).filter(x=>x&&x.active!==false).map(parts).filter(Boolean).map(p=>key(new Date(p.y,p.m,p.d)));const response=await fetch("https://ovnbbpcrwbvotyevghcx.supabase.co/functions/v1/meet-greet",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"request",first_name:form.elements.first_name.value,last_name:form.elements.last_name.value,email:form.elements.email.value,kittens:Array.from(form.querySelectorAll('input[name="kittens[]"]:checked')).map(x=>x.value),application_approved:applicationApproved,starts_at:startsAt,additional_notes:form.elements.additional_notes.value,event_dates:eventDates,site_base_url:new URL("../",window.location.href).href,_honey:form.elements._honey.value})});const result=await response.json();if(!response.ok)throw new Error(result.error||"Your request could not be sent.");form.reset();date.value="";applicationSubmitted=false;applicationApproved=false;form.querySelectorAll('input[name="application_approved"]').forEach(x=>x.required=false);updateApplicationGate();updateWeekendNotice();draw();status.textContent="Select an available date on the calendar.";out.textContent="Thank you! Your request has been received. It is not confirmed until we review it and email you.";}
  catch(err){out.textContent="Sorry, your request could not be sent right now. Please try again later or email pawsandpurrsfosters@gmail.com directly.";}
  finally{button.disabled=false;button.textContent="Request a Meet-and-Greet";}
 });
 draw();refreshAvailability();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();

/* Restore the Events page position after returning from an attendee profile. */
if (document.querySelector(".events-page") && window.location.hash === "#event-featured") {
  const restoreFeaturedEventPosition = () => {
    const target = document.getElementById("event-featured");
    if (!target || target.hidden) return;
    window.requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: "auto", block: "start" });
    });
  };
  window.addEventListener("pageshow", restoreFeaturedEventPosition);
  window.addEventListener("load", restoreFeaturedEventPosition, { once: true });
  window.setTimeout(restoreFeaturedEventPosition, 0);
}
