export const VERSION=1;
export const STATUSES=['confirmed','planned','tentative','cancelled'];
export const FAMILY_ROLES=['','papa','maman','grande-soeur','petite-soeur','grand-frere','petit-frere','parent','enfant','autre'];
export const REPEATS=['none','daily','weekly','monthly','yearly'];
export const BUDGET_CATEGORIES={accommodation:'Hébergement',transport:'Transport',food:'Repas & courses',activities:'Activités & loisirs',shopping:'Achats',other:'Autres'};
export const CALENDAR_DEFAULTS=[
 {id:'family',name:'Famille',color:'#267b72'},{id:'parent1',name:'Parent 1',color:'#557fc9'},
 {id:'parent2',name:'Parent 2',color:'#c4769c'},{id:'kids',name:'Enfants',color:'#d48d35'},
 {id:'appointments',name:'Rendez-vous',color:'#8d74bf'},{id:'birthdays',name:'Anniversaires',color:'#b6803f'},
 {id:'travel',name:'Vacances & sorties',color:'#3999a8'},
 {id:'child1',name:'Enfant 1',color:'#c58b3e'},{id:'child2',name:'Enfant 2',color:'#9274bc'}
];
export const DEFAULT_MEMBERS=[
 {id:'m-adult1',name:'Parent 1',role:'adult',calendarId:'parent1',birthYear:''},
 {id:'m-adult2',name:'Parent 2',role:'adult',calendarId:'parent2',birthYear:''},
 {id:'m-child1',name:'Enfant 1',role:'child',calendarId:'child1',birthYear:''},
 {id:'m-child2',name:'Enfant 2',role:'child',calendarId:'child2',birthYear:''}
];
export const DAY=86400000;
export const uid=()=>globalThis.crypto?.randomUUID?.()??Math.random().toString(36).slice(2)+Date.now().toString(36);
export const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
export const today=()=>iso(new Date());
export function validDate(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false; const d=new Date(s+'T00:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===s;}
export function shift(s,n){const d=new Date(s+'T00:00:00Z'); d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
export function diff(a,b){return Math.round((Date.parse(a)-Date.parse(b))/DAY)}
export function monthStart(s){return s.slice(0,7)+'-01'}
export function monthShift(s,n){const d=new Date(monthStart(s)+'T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+n);return d.toISOString().slice(0,10)}
export function weekStart(s){const day=new Date(s+'T00:00:00Z').getUTCDay();return shift(s,-((day+6)%7))}
export const dateLabel=(s,opts={day:'numeric',month:'long'})=>new Intl.DateTimeFormat('fr-FR',{...opts,timeZone:'UTC'}).format(new Date(s+'T00:00:00Z'));
export const euro=c=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(c/100);
export function money(value){const s=String(value).trim().replace(',','.'); if(!/^\d+(\.\d{1,2})?$/.test(s))throw Error('Montant invalide (2 décimales maximum).');const [eu,ce='']=s.split('.');const n=Number(eu)*100+Number(ce.padEnd(2,'0'));if(!Number.isSafeInteger(n))throw Error('Montant trop élevé.');return n}
export function emptyState(){return {version:VERSION,calendars:structuredClone(CALENDAR_DEFAULTS),members:structuredClone(DEFAULT_MEMBERS),events:[],tasks:[],bookings:[],notes:[],demo:false}}
export function demoState(base=today()){const s=emptyState();s.demo=true;['Camille','Alex','Nina','Lou'].forEach((name,i)=>{s.members[i].name=name;s.members[i].familyRole=['papa','maman','grande-soeur','petite-soeur'][i];s.members[i].age=['','','9','5'][i];const c=s.calendars.find(c=>c.id===s.members[i].calendarId);c.name=name;c.color=['#2869cf','#d64c80','#20976d','#e58b1f'][i]});s.events=[
 {id:'sample1',title:'Sortie au parc',calendarId:'family',participantIds:s.members.map(m=>m.id),start:shift(base,1),end:shift(base,1),time:'14:00',endTime:'17:00',location:'Parc (exemple)',notes:'',status:'confirmed',repeat:'none',interval:1,until:'',exceptions:{}},
 {id:'sample2',title:'Activité des enfants',calendarId:'kids',participantIds:s.members.filter(m=>m.role==='child').map(m=>m.id),start:base,end:base,time:'16:30',endTime:'17:30',location:'',notes:'',status:'confirmed',repeat:'weekly',interval:1,until:'',exceptions:{}},
 {id:'sample3',title:'Rendez-vous à confirmer',calendarId:'appointments',participantIds:[s.members[1].id,s.members[2].id],start:shift(base,3),end:shift(base,3),time:'09:00',endTime:'10:00',location:'',notes:'',status:'tentative',repeat:'none',interval:1,until:'',exceptions:{}},
 {id:'sample4',title:'Anniversaire (exemple)',calendarId:'birthdays',participantIds:[s.members[2].id],start:shift(base,5),end:shift(base,5),time:'',endTime:'',location:'',notes:'',status:'confirmed',repeat:'yearly',interval:1,until:'',exceptions:{}}
 ];s.tasks=[{id:'samplet',title:'Préparer le sac de sortie',list:'Maison',due:shift(base,1),done:false,assignee:'parent1'},{id:'samplet2',title:'Acheter des fruits',list:'Courses',due:'',done:false,assignee:''}];
 s.bookings=[{id:'sampleb',title:'Week-end nature (exemple)',calendarId:'travel',start:shift(base,12),end:shift(base,14),status:'tentative',total:24000,paid:6000,due:shift(base,8),location:'',reference:'',notes:''},{id:'sampleb2',title:'Vacances à la mer (exemple)',calendarId:'travel',start:shift(base,35),end:shift(base,42),status:'planned',total:null,paid:null,due:'',location:'Destination à choisir',reference:'',notes:''}];s.notes=[{id:'samplen',title:'Idées pour un week-end',text:'Balade, pique-nique, jeux.',kind:'Idée'}];return s}
const isText=x=>typeof x==='string'&&x.length<=10000;
const idOk=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(x);
const timeOk=x=>typeof x==='string'&&(x===''||/^([01]\d|2[0-3]):[0-5]\d$/.test(x));
// Les personnes sont indépendantes de la catégorie; les anciens agendas
// individuels sont interprétés sans modifier les sauvegardes existantes.
export function participantIdsFor(e,members=[]){
 if(Array.isArray(e.participantIds))return e.participantIds;
 return members.filter(m=>m.calendarId===e.calendarId).map(m=>m.id);
}
export function eventMatchesCalendars(e,allowed,members=[]){
 if(!allowed)return true;
 return allowed.has(e.calendarId)||participantIdsFor(e,members).some(id=>members.some(m=>m.id===id&&allowed.has(m.calendarId)));
}
export function validateBudgetLines(lines){
 if(lines===undefined)return;
 if(!Array.isArray(lines)||lines.length>100||new Set(lines.map(x=>x?.id)).size!==lines.length)throw Error('Liste de dépenses invalide.');
 for(const x of lines){
  if(!x||!idOk(x.id)||!Object.hasOwn(BUDGET_CATEGORIES,x.category)||!isText(x.label)||!x.label.trim()||x.label.length>120||![x.planned,x.paid].every(n=>n===null||Number.isSafeInteger(n)&&n>=0))throw Error('Dépense invalide : vérifiez le libellé et les montants.');
 }
}
export function validateEvent(e,calendars,members=null){
 if(!idOk(e.id)||!isText(e.title)||!e.title.trim()||!calendars.some(c=>c.id===e.calendarId))throw Error('Titre ou agenda invalide.');
 validateBudgetLines(e.budgetLines);if(e.linkedBookingId!==undefined&&(typeof e.linkedBookingId!=='string'||e.linkedBookingId!==''&&!idOk(e.linkedBookingId)))throw Error('Séjour associé invalide.');
 if(e.participantIds!==undefined&&(!Array.isArray(e.participantIds)||e.participantIds.length>10000||new Set(e.participantIds).size!==e.participantIds.length||e.participantIds.some(id=>!idOk(id)||(members&&!members.some(m=>m.id===id)))))throw Error('Personnes concernées invalides.');
 if(!validDate(e.start)||!validDate(e.end)||e.end<e.start||diff(e.end,e.start)>3660)throw Error('Dates invalides (durée maximale de 10 ans).');
 if(!timeOk(e.time)||!timeOk(e.endTime)||(!e.time&&e.endTime)||(e.time&&e.endTime&&e.start===e.end&&e.endTime<=e.time))throw Error('Horaires invalides.');
 if(!STATUSES.includes(e.status)||!REPEATS.includes(e.repeat)||!Number.isInteger(e.interval)||e.interval<1||e.interval>365||!isText(e.location)||!isText(e.notes))throw Error('Événement invalide.');
 if(e.until!==''&&(!validDate(e.until)||e.until<e.start))throw Error('Fin de répétition invalide.');
 if(!e.exceptions||Array.isArray(e.exceptions)||typeof e.exceptions!=='object')throw Error('Exceptions invalides.');
 for(const [date,ex] of Object.entries(e.exceptions)){if(!validDate(date)|| !ex||typeof ex!=='object')throw Error('Exception invalide.');if(ex.cancelled===true)continue;const copy={...e,...ex,id:e.id,repeat:'none',exceptions:{},until:''};validateEvent(copy,calendars,members);}
 return e;
}
export function validateBooking(b,calendars){
 validateBudgetLines(b.budgetLines);
 if(!idOk(b.id)||!isText(b.title)||!b.title.trim()||!calendars.some(c=>c.id===b.calendarId)||!validDate(b.start)||!validDate(b.end)||b.end<b.start||diff(b.end,b.start)>370||!STATUSES.includes(b.status))throw Error('Réservation invalide.');
 if(!(b.total===null&&b.paid===null)&&(!Number.isSafeInteger(b.total)||!Number.isSafeInteger(b.paid)||b.total<0||b.paid<0||b.paid>b.total))throw Error('Les paiements doivent être compris entre 0 et le montant total.');
 if(b.due!==''&&!validDate(b.due))throw Error('Échéance invalide.');
 if(![b.location,b.reference,b.notes].every(isText))throw Error('Informations de réservation invalides.');return b;
}
export function validateMember(m,calendars){
 if(!m||!idOk(m.id)||!isText(m.name)||!m.name.trim()||m.name.length>80||!['adult','child','other'].includes(m.role)||!calendars.some(c=>c.id===m.calendarId)||typeof m.birthYear!=='string'||(m.birthYear!==''&&!/^(19|20)\d\d$/.test(m.birthYear)))throw Error('Profil familial invalide.');
 if(m.familyRole!==undefined&&!FAMILY_ROLES.includes(m.familyRole))throw Error('Rôle familial invalide.');
 if(m.age!==undefined&&(typeof m.age!=='string'||(m.age!==''&&(!/^\d{1,3}$/.test(m.age)||Number(m.age)>120))))throw Error('Âge invalide.');
 return m;
}
export function normalizeState(s){
 if(!s||s.version!==VERSION||!Array.isArray(s.calendars)||s.members!==undefined)return s;
 // V0.1 : conservez les catégories, événements et identifiants existants, ajoutez uniquement les profils absents.
 const calendars=[...s.calendars];
 for(const m of DEFAULT_MEMBERS)if(!calendars.some(c=>c.id===m.calendarId)){
   const template=CALENDAR_DEFAULTS.find(c=>c.id===m.calendarId);calendars.push({...template});
 }
 return {...s,calendars,members:DEFAULT_MEMBERS.map(m=>({...m,name:calendars.find(c=>c.id===m.calendarId).name}))};
}
export function validateState(input){
 const s=normalizeState(input);
 if(!s||s.version!==VERSION||typeof s.demo!=='boolean'||!['calendars','members','events','tasks','bookings','notes'].every(k=>Array.isArray(s[k])&&s[k].length<=10000))throw Error('Sauvegarde incompatible.');
 if(s.calendars.length===0||s.calendars.some(c=>!idOk(c.id)||!isText(c.name)||!c.name.trim()||!/^#[0-9a-f]{6}$/i.test(c.color)))throw Error('Agendas invalides.');
 for(const k of ['calendars','members','events','tasks','bookings','notes']){if(new Set(s[k].map(x=>x.id)).size!==s[k].length)throw Error('Identifiants en double.')}
 s.members.forEach(m=>validateMember(m,s.calendars));if(new Set(s.members.map(m=>m.calendarId)).size!==s.members.length)throw Error('Un agenda individuel ne peut être attribué à deux profils.');
 s.events.forEach(e=>validateEvent(e,s.calendars,s.members));s.bookings.forEach(b=>validateBooking(b,s.calendars));
 for(const e of s.events){const links=[e.linkedBookingId,...Object.values(e.exceptions).filter(ex=>!ex.cancelled).map(ex=>ex.linkedBookingId)];if(links.some(link=>link&&!s.bookings.some(b=>b.id===link)))throw Error('Un événement est associé à un séjour introuvable.');}
 for(const t of s.tasks){if(!idOk(t.id)||!isText(t.title)||!t.title.trim()||!isText(t.list)||!t.list.trim()||typeof t.done!=='boolean'||(t.due!==''&&!validDate(t.due))||(t.assignee!==''&&!s.calendars.some(c=>c.id===t.assignee)))throw Error('Tâche invalide.')}
 for(const n of s.notes){if(!idOk(n.id)||!isText(n.title)||!n.title.trim()||!isText(n.text)||!isText(n.kind))throw Error('Note invalide.')}
 return s;
}
// Une mise à jour des profils depuis un fichier privé ne touche jamais les activités, séjours ou listes.
export function mergeMemberProfiles(current,source){
 const old=validateState(current),incoming=validateState(source),next=structuredClone(old);
 let count=0;
 for(const member of next.members){
  const found=incoming.members.find(m=>m.id===member.id&&m.calendarId===member.calendarId);
  if(!found)continue;
  const sourceCal=incoming.calendars.find(c=>c.id===found.calendarId),targetCal=next.calendars.find(c=>c.id===member.calendarId);
  for(const key of ['name','role','birthYear','familyRole','age'])if(found[key]!==undefined)member[key]=found[key];
  if(sourceCal&&targetCal){targetCal.name=found.name;targetCal.color=sourceCal.color}
  count++;
 }
 if(!count)throw Error('Aucun profil correspondant dans ce fichier.');
 return {state:validateState(next),count};
}
// Aperçu pour regarder ensemble. Ne constitue pas un contrôle d'accès.
// Les rendez-vous des adultes, échéances financières, tâches et notes sont volontairement exclus.
export function familyViewItems(state,from,to){
 const allowed=['family','kids','birthdays','travel',...state.members.filter(m=>m.role==='child').map(m=>m.calendarId)];
 return occurrences(state.events,state.bookings,from,to,allowed).filter(x=>x.status!=='cancelled');
}
export function saveState(storage,state){const normalized=validateState(state);storage.setItem('qg-family-v1',JSON.stringify(normalized));return normalized}
export function loadState(storage){const raw=storage.getItem('qg-family-v1');return raw?validateState(JSON.parse(raw)):emptyState()}
export function upsert(list,item){return list.some(x=>x.id===item.id)?list.map(x=>x.id===item.id?item:x):[...list,item]}
function repeatOn(e,d){if(d<e.start||(e.until&&d>e.until))return false;const days=diff(d,e.start);if(e.repeat==='none')return days===0;if(e.repeat==='daily')return days%e.interval===0;if(e.repeat==='weekly')return days%(7*e.interval)===0;const [y,m,day]=d.split('-').map(Number),[y0,m0,day0]=e.start.split('-').map(Number);if(e.repeat==='monthly')return day===day0&&((y-y0)*12+m-m0)%e.interval===0;if(e.repeat==='yearly')return m===m0&&day===day0&&(y-y0)%e.interval===0;return false}
export function occurrences(events,bookings,from,to,allowed=null,members=[]){
 if(!validDate(from)||!validDate(to)||from>to||diff(to,from)>370)throw Error('Période non valide (maximum 371 jours).');
 const allowedSet=allowed?new Set(allowed):null;let all=[];
 for(const e of events){const duration=diff(e.end,e.start);const begin=shift(from,-Math.min(duration,3660));const add=(original,ex)=>{if(ex?.cancelled)return;const start=ex?.start??original;const end=ex?.end??shift(start,duration);const item={...e,...ex,start,end,source:'event',original,id:e.id};if(start<=to&&end>=from&&eventMatchesCalendars(item,allowedSet,members))all.push(item)};
 for(let day=begin;day<=to;day=shift(day,1)){if(repeatOn(e,day))add(day,e.exceptions[day]);}
 for(const [original,ex] of Object.entries(e.exceptions)){if((original<begin||original>to)&&repeatOn(e,original))add(original,ex)}
 }
 for(const b of bookings){if(b.start<=to&&b.end>=from&&(!allowedSet||allowedSet.has(b.calendarId)))all.push({...b,source:'booking',original:b.start,time:'',endTime:''})}
 return all.sort((a,b)=>a.start.localeCompare(b.start)||a.time.localeCompare(b.time)||a.title.localeCompare(b.title,'fr'));
}
export function onDay(items,day){return items.filter(e=>e.start<=day&&e.end>=day)}
export function conflicts(items,members=[]){const result=[];for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){const a=items[i],b=items[j];if(a.status==='cancelled'||b.status==='cancelled'||a.source!=='event'||b.source!=='event'||!a.time||!a.endTime||!b.time||!b.endTime)continue;const ap=participantIdsFor(a,members),bp=participantIdsFor(b,members),known=a.participantIds!==undefined||b.participantIds!==undefined||ap.length||bp.length;if(known?!ap.some(id=>bp.includes(id)):a.calendarId!==b.calendarId)continue;if(a.start+'T'+a.time<b.end+'T'+b.endTime&&b.start+'T'+b.time<a.end+'T'+a.endTime)result.push([a,b]);}return result}
// Les montants sont en centimes et les inconnues ne deviennent jamais zéro.
export function summarizeBudget(lines){
 const s={planned:0,paid:0,remaining:0,over:0,plannedKnown:0,paidKnown:0,pairedKnown:0,unknown:0,count:lines.length,pairedPlanned:0,pairedPaid:0};
 for(const x of lines){
  if(x.planned!==null){s.planned+=x.planned;s.plannedKnown++}
  if(x.paid!==null){s.paid+=x.paid;s.paidKnown++}
  if(x.planned!==null&&x.paid!==null){s.pairedKnown++;s.pairedPlanned+=x.planned;s.pairedPaid+=x.paid;s.remaining+=Math.max(0,x.planned-x.paid);s.over+=Math.max(0,x.paid-x.planned)}
  else s.unknown++;
 }
 return s;
}
export function eventBudgetLines(e){return e.status==='cancelled'?[]:(e.budgetLines||[])}
export function bookingBudgetLines(booking,events=[]){
 if(booking.status==='cancelled')return [];
 const lines=[{id:'reservation-'+booking.id,label:booking.title,category:booking.calendarId==='travel'?'accommodation':'other',planned:booking.total,paid:booking.paid,source:'reservation'},...(booking.budgetLines||[]).map(x=>({...x,source:'extra'}))];
 // Les événements liés sont comptés une fois, par occurrence réelle pour les récurrences.
 // Un événement non récurrent peut être une dépense de préparation hors dates du séjour.
 const candidates=events.filter(e=>e.linkedBookingId===booking.id||Object.values(e.exceptions).some(ex=>!ex.cancelled&&ex.linkedBookingId===booking.id));
 const linked=[...occurrences(candidates,[],booking.start,booking.end).filter(e=>e.linkedBookingId===booking.id&&e.status!=='cancelled'),...candidates.filter(e=>e.repeat==='none'&&e.linkedBookingId===booking.id&&e.status!=='cancelled'&&(e.start>booking.end||e.end<booking.start)).map(e=>({...e,original:e.start}))];
 for(const e of linked)for(const x of eventBudgetLines(e))lines.push({...x,id:e.id+'-'+e.original+'-'+x.id,source:'event',eventId:e.id,original:e.original,eventTitle:e.title});
 return lines;
}
export function groupTravelBookings(bookings){
 const groups=[],active=bookings.filter(b=>b.status!=='cancelled').slice().sort((a,b)=>a.start.localeCompare(b.start)||a.end.localeCompare(b.end)||a.id.localeCompare(b.id));
 for(const b of active.filter(b=>b.calendarId==='travel')){
  const last=groups[groups.length-1];
  if(last&&b.start<=shift(last.end,1)){last.bookings.push(b);if(b.end>last.end)last.end=b.end;}
  else groups.push({start:b.start,end:b.end,travel:true,bookings:[b]});
 }
 for(const b of active.filter(b=>b.calendarId!=='travel'))groups.push({start:b.start,end:b.end,travel:false,bookings:[b]});
 return groups.sort((a,b)=>a.start.localeCompare(b.start));
}
export function balance(b){return b.total===null?null:b.total-b.paid}
export function totals(bookings){return bookings.filter(b=>b.status!=='cancelled'&&b.total!==null).reduce((a,b)=>({total:a.total+b.total,paid:a.paid+b.paid,remaining:a.remaining+balance(b)}),{total:0,paid:0,remaining:0})}
export function patchOccurrence(e,original,patch){if(!repeatOn(e,original))throw Error('Occurrence inconnue.');return {...e,exceptions:{...e.exceptions,[original]:patch}}}

// Un chevauchement réservation / événement signale un point d’organisation, pas une incompatibilité médicale.
export function reservationChecks(booking,events){if(booking.status==='cancelled')return [];return occurrences(events,[],booking.start,booking.end).filter(e=>e.status!=='cancelled')}
export function dueItems(tasks,bookings,from,to,allowed,defaultCalendarId='family'){const set=new Set(allowed);const out=[];for(const t of tasks){const calendarId=t.assignee||defaultCalendarId;if(!t.done&&t.due&&t.due>=from&&t.due<=to&&set.has(calendarId))out.push({id:t.id,title:'À faire : '+t.title,calendarId,start:t.due,end:t.due,time:'',endTime:'',status:'tentative',source:'task',original:t.due});}for(const b of bookings){if(b.status!=='cancelled'&&b.total!==null&&b.paid<b.total&&b.due&&b.due>=from&&b.due<=to&&set.has(b.calendarId))out.push({id:b.id,title:'Solde : '+b.title,calendarId:b.calendarId,start:b.due,end:b.due,time:'',endTime:'',status:'tentative',source:'booking',original:b.due});}return out}

// Un aperçu unique : un séjour multijours n’est pas répété chaque jour dans la liste.
export function upcomingItems(items,from,limit=8){const seen=new Set();return items.filter(e=>e.status!=='cancelled'&&e.end>=from).filter(e=>{const key=[e.source,e.id,e.original,e.title].join('|');if(seen.has(key))return false;seen.add(key);return true}).slice(0,limit)}
