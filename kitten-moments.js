(() => {
"use strict";
const DAY=86400000;
const parseDay=v=>{if(!v)return null;const d=new Date(String(v).slice(0,10)+"T12:00:00");return Number.isNaN(d.getTime())?null:d};
const dayNumber=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());
const daysSince=d=>Math.floor((dayNumber(new Date())-dayNumber(d))/DAY);
const recent=d=>{const n=daysSince(d);return n>=0&&n<7};
const recentPhoto=d=>{const n=daysSince(d);return n>=0&&n<3};
const addMonths=(d,n)=>{const t=new Date(d.getFullYear(),d.getMonth()+n,1,12),last=new Date(t.getFullYear(),t.getMonth()+1,0,12).getDate();t.setDate(Math.min(d.getDate(),last));return t};
const monthAge=(b,n)=>{let m=(n.getFullYear()-b.getFullYear())*12+n.getMonth()-b.getMonth();if(addMonths(b,m)>n)m--;return m};
const easter=y=>{const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),day=(h+l-7*m+114)%31+1;return new Date(y,mo-1,day,12)};
const thanksgiving=y=>{const d=new Date(y,10,1,12);return new Date(y,10,1+((4-d.getDay()+7)%7)+21,12)};
const halloween=y=>new Date(y,9,31,12);
const christmas=y=>new Date(y,11,25,12);
const newYear=y=>new Date(y,0,1,12);
const holidayWeek=(d,holiday)=>{const start=new Date(holiday);start.setDate(holiday.getDate()-((holiday.getDay()+6)%7));start.setHours(12,0,0,0);const end=new Date(start);end.setDate(start.getDate()+6);return d>=start&&d<=end};
const photoDate=p=>{const m=String(p||"").match(/(?:^|[-_])(\d{13})(?=[-_.])/);if(!m)return null;const d=new Date(Number(m[1]));return Number.isNaN(d.getTime())?null:d};
function getJourney(k){const s=k.adoptionStatus||k.status||"Coming Soon";if(s==="Almost Available")return{value:68,label:"Almost ready"};if(["Available","Returned — Available","Pending Interest"].includes(s))return{value:100,label:"Ready for adoption"};if(s==="Pre-Adopted")return{value:100,label:"Taking the next step"};return{value:34,label:"Growing & learning"}}
function getBadges(k){const now=new Date(),out=[],photos=[...(Array.isArray(k.photos)?k.photos:[]),k.image].filter(Boolean),latest=photos.map(photoDate).filter(Boolean).sort((a,b)=>b-a)[0];if(latest&&recentPhoto(latest))out.push({label:"New Photo",type:"new-photo"});const status=k.adoptionStatus||k.status||"",sd=parseDay(k.statusChangedAt);if(sd&&recent(sd)){if(status==="Almost Available"&&k.statusFrom==="Coming Soon")out.push({label:"I'm Growing Up!",type:"growing"});else if(status==="Available"&&["Coming Soon","Almost Available"].includes(k.statusFrom))out.push({label:"Newly Adoptable",type:"newly-adoptable"})}const birthday=parseDay(k.birthday);if(birthday&&birthday<=now){const age=monthAge(birthday,now);if(age>=1&&age<=12&&recent(addMonths(birthday,age)))out.push({label:"Just Turned "+age+(age===1?" Month!":" Months!"),type:"birthday"})}const customDate=parseDay(k.momentUpdatedAt),until=parseDay(k.momentUntil);if(String(k.momentText||"").trim()&&((until&&dayNumber(until)>=dayNumber(now))||(customDate&&recent(customDate))))out.push({label:String(k.momentText).trim(),type:"custom"});
if(birthday){const y=now.getFullYear(),prior=y-1,holidays=[{date:christmas(y),prior:christmas(prior),label:"🎄 Celebrating My First Christmas! 🎁",week:true},{date:thanksgiving(y),prior:thanksgiving(prior),label:"Celebrating My First Thanksgiving!",week:true},{date:halloween(y),prior:halloween(prior),label:"Celebrating My First Halloween!",week:true},{date:newYear(y),prior:newYear(prior),label:"Celebrating My First New Year!",week:false},{date:easter(y),prior:easter(prior),label:"Celebrating My First Easter!",week:false}];for(const h of holidays){const inWindow=h.week?holidayWeek(now,h.date):dayNumber(now)===dayNumber(h.date);if(inWindow&&birthday>h.prior&&birthday<=h.date){out.push({label:h.label,type:"seasonal"});break}}}
const priority={seasonal:0,birthday:1};out.sort((a,b)=>(priority[a.type]??2)-(priority[b.type]??2));return out.slice(0,2)}
function renderBadges(k){
 const badges=getBadges(k),visible=[];
 for(const badge of badges){
  if(badge.type==="seasonal"){
   const key="paws-seasonal-seen-"+String(k.id||k.name)+"-"+badge.label;
   try{if(sessionStorage.getItem(key))continue;sessionStorage.setItem(key,"1")}catch(_){}
  }
  visible.push(badge);
 }
 if(!visible.length)return "";
 return '<div class="kitten-moment-badges" aria-label="Kitten updates">'+visible.map(b=>'<span class="kitten-moment-badge kitten-moment-badge--'+String(b.type).replace(/[^a-z-]/g,"")+(b.type==="seasonal"?' kitten-moment-badge--seasonal':'')+(b.type==="seasonal"&&/Christmas/.test(b.label)?' kitten-moment-badge--christmas':'')+'"'+(b.type==="seasonal"?' data-seasonal-badge="true"':'')+'>'+String(b.label).replace(/[&<>"]/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch]))+'</span>').join("")+'</div>';
}
function attachBadgeDismissal(root=document){
 root.querySelectorAll("[data-seasonal-badge]").forEach(node=>{
  if(node.dataset.dismissBound)return;node.dataset.dismissBound="true";
  const remove=()=>{node.remove();const wrap=node.parentElement;if(wrap&&!wrap.children.length)wrap.remove()};
  node.addEventListener("animationend",remove,{once:true});
  window.setTimeout(remove,7200);
 });
}
window.PAWS_KITTEN_MOMENTS={getBadges,getJourney,renderBadges,attachBadgeDismissal};
})();