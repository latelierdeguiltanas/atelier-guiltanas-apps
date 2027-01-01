// Local, review-first iCalendar reader. Unsupported series are flagged and not silently flattened.
import {validDate,shift,diff,validateEvent,uid,participantIdsFor} from './core.js?v=0.9.0';
const nl=s=>s.replace(/\\[nN]/g,'\n').replace(/\\([,;\\])/g,'$1');
const parts=s=>{const m=/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?$/.exec(s);if(!m)throw Error('Date iCalendar non reconnue');const date=m[1]+'-'+m[2]+'-'+m[3];if(!validDate(date)||m[4]&&(Number(m[4])>23||Number(m[5])>59||Number(m[6]||0)>59))throw Error('Date invalide');return {date,time:m[4]?m[4]+':'+m[5]:'',sec:Number(m[6]||0),utc:!!m[7]}};
function formatDate(ms,zone){const a=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date(ms));const f=Object.fromEntries(a.map(p=>[p.type,p.value]));return {date:f.year+'-'+f.month+'-'+f.day,time:f.hour+':'+f.minute,sec:Number(f.second)}}
const utcMs=p=>Date.parse(p.date+'T'+(p.time||'00:00')+':'+String(p.sec||0).padStart(2,'0')+'Z');
function convert(prop,zone){
 const p=parts(prop.value);
 if(!p.time||!p.utc&&!prop.params.TZID)return p;
 if(p.utc)return formatDate(utcMs(p),zone);
 const source=prop.params.TZID.replace(/^"|"$/g,'');if(source===zone)return p;
 let ms=utcMs(p);for(let i=0;i<3;i++){const actual=formatDate(ms,source),delta=utcMs(p)-utcMs(actual);if(!delta)break;ms+=delta}
 const actual=formatDate(ms,source);if(actual.date!==p.date||actual.time!==p.time)throw Error('Horaire de changement d’heure ambigu ou invalide');
 return formatDate(ms,zone);
}
function getLine(line){const i=line.indexOf(':');if(i<1)return null;const [k,...rest]=line.slice(0,i).split(';');const params={};for(const e of rest){const j=e.indexOf('=');if(j>0)params[e.slice(0,j).toUpperCase()]=e.slice(j+1)}return {key:k.toUpperCase(),params,value:line.slice(i+1)}}
export function parseCalendarFile(text,zone='Europe/Paris'){
 if(typeof text!=='string'||text.length>2_000_000||!/BEGIN:VCALENDAR/i.test(text))throw Error('Choisissez un fichier .ics valide de moins de 2 Mo.');
 const events=[];let current=null,subdepth=0,all=[];
 for(const raw of text.replace(/\r?\n[ \t]/g,'').split(/\r?\n/)){
  const line=raw.trimEnd();if(line==='BEGIN:VEVENT'){current={};subdepth=0;continue}if(!current)continue;
  if(line==='END:VEVENT'){all.push(current);current=null;continue}if(line.startsWith('BEGIN:')){subdepth++;continue}if(line.startsWith('END:')){subdepth--;continue}if(subdepth)continue;
  const prop=getLine(line);if(prop){(current[prop.key]??=[]).push(prop)}
 }
 if(all.length>1500)throw Error('Plus de 1 500 événements : exportez une période plus courte.');
 const unsupportedSeries=new Set(all.filter(x=>x['RECURRENCE-ID']||x.EXDATE||x.RDATE||x.EXRULE).map(x=>x.UID?.[0]?.value).filter(Boolean));
 const warnings=[];
 for(const [i,x] of all.entries()){
  const get=k=>x[k]?.[0],title=nl(get('SUMMARY')?.value||'').trim()||'Événement sans titre';
  try{
   if(get('STATUS')?.value==='CANCELLED')throw Error('Annulé — non importé');
   if(x['RECURRENCE-ID']||x.EXDATE||x.RDATE||x.EXRULE||unsupportedSeries.has(get('UID')?.value))throw Error('Série avec exceptions — à reprendre manuellement');
   if(!get('DTSTART')||x.DURATION)throw Error('Début absent ou durée non prise en charge');
   const start=convert(get('DTSTART'),zone),end=get('DTEND')?convert(get('DTEND'),zone):{...start};if(get('DTEND')&&!start.time&&!end.time)end.date=shift(end.date,-1);
   if(!get('DTEND')&&start.time)end.time='';
   let repeat='none',interval=1,until='';
   if(get('RRULE')){
    const rule=Object.fromEntries(get('RRULE').value.split(';').map(k=>k.split('=')));
    if(Object.keys(rule).some(k=>!['FREQ','INTERVAL','UNTIL'].includes(k)))throw Error('Répétition complexe — à reprendre manuellement');
    repeat={DAILY:'daily',WEEKLY:'weekly',MONTHLY:'monthly',YEARLY:'yearly'}[rule.FREQ];if(!repeat)throw Error('Répétition non prise en charge');
    interval=rule.INTERVAL?Number(rule.INTERVAL):1;if(!Number.isInteger(interval)||interval<1||interval>365)throw Error('Intervalle non pris en charge');
    if(rule.UNTIL)until=convert({value:rule.UNTIL,params:{}},zone).date;
   }
   if(until&&until<start.date||diff(end.date,start.date)>3660||end.date<start.date||end.date===start.date&&end.time&&start.time&&end.time<=start.time)throw Error('Fin non valide');
   events.push({row:i,title:title.slice(0,200),externalUid:String(get('UID')?.value||'').slice(0,500),start:start.date,end:end.date,time:start.time,endTime:end.time,location:nl(get('LOCATION')?.value||'').slice(0,500),notes:nl(get('DESCRIPTION')?.value||'').slice(0,10000),repeat,interval,until,status:get('STATUS')?.value==='TENTATIVE'?'tentative':'confirmed'});
  }catch(e){warnings.push({title:title.slice(0,200),reason:e.message})}
 }
 return {events,warnings};
}
export function appendCalendarEvents(state,rows,calendarId,{descriptions=false,idFactory=uid}={}){
 const next=structuredClone(state);if(!next.calendars.some(c=>c.id===calendarId))throw Error('Choisissez un agenda existant.');
 let added=0,duplicates=0;
 for(const row of rows){
  if(next.events.some(e=>e.calendarId===calendarId&&((row.externalUid&&e.externalUid===row.externalUid)||(e.title===row.title&&e.start===row.start&&e.end===row.end&&e.time===row.time&&e.endTime===row.endTime)))){duplicates++;continue}
  const {row:_,...event}=row;
  const entry={...event,id:idFactory(),calendarId,participantIds:participantIdsFor({calendarId},next.members),notes:descriptions?event.notes:'',exceptions:{}};
  validateEvent(entry,next.calendars,next.members);next.events.push(entry);added++;
 }
 return {state:next,added,duplicates};
}
