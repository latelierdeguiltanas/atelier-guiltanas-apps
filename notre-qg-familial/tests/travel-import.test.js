import test from 'node:test';
import assert from 'node:assert/strict';
import {destinationFor,regionalContacts,travelPolicy,localSearch} from '../src/travel-services.js';
import {parseCalendarFile,appendCalendarEvents} from '../src/calendar-import.js';
import {emptyState} from '../src/core.js?v=0.9.0';
test('TRAVEL-01 contacts vérifiés pour Catalogne, pas d’invention ailleurs',()=>{
 assert.equal(destinationFor('Montblanc, Espagne').country,'ES');assert.equal(destinationFor('Mont-Blanc, France').country,'FR');assert.equal(destinationFor('Tarragone').country,'ES');
 assert.equal(regionalContacts('ES','Tarragone').filter(x=>x.type==='dialysis').length,2);assert.equal(regionalContacts('ES','Montblanc').filter(x=>x.type==='taxi').length,3);assert.equal(regionalContacts('ES','Madrid').length,0);
 assert.equal(regionalContacts('FR','Montblanc').length,0);assert.match(travelPolicy('ES').info,/CEAM/);assert.match(travelPolicy('FR').info,/36 46/);assert.match(travelPolicy('MA').info,/dépend/);assert.match(localSearch('Tarragone','ES','taxi'),/^https:\/\/www.google.com\/maps\/search/);
});
const file=(...events)=>['BEGIN:VCALENDAR','VERSION:2.0',...events.flatMap(x=>['BEGIN:VEVENT',...x,'END:VEVENT']),'END:VCALENDAR'].join('\r\n');
test('ICAL-01 UTC, heures locales, fin exclusive journée entière, notes repliées',()=>{
 const data=parseCalendarFile(file(['UID:abc','SUMMARY:Vacances','DTSTART;VALUE=DATE:20270703','DTEND;VALUE=DATE:20270710'],['UID:def','SUMMARY:Réunion','DTSTART:20270101T100000Z','DTEND:20270101T110000Z','DESCRIPTION:Texte\\nligne','LOCATION:Rue du','  Parc']));
 assert.equal(data.events.length,2);assert.equal(data.events[0].end,'2027-07-09');assert.equal(data.events[1].time,'11:00');assert.equal(data.events[1].endTime,'12:00');assert.equal(data.events[1].notes,'Texte\nligne');assert.equal(data.events[1].location,'Rue du Parc');
});
test('ICAL-02 répétitions complexes et exceptions écartées sans perte silencieuse',()=>{
 const data=parseCalendarFile(file(['UID:series','SUMMARY:Anniversaire','DTSTART;VALUE=DATE:20270101','RRULE:FREQ=YEARLY'],['UID:complex','DTSTART:20270101T100000','RRULE:FREQ=WEEKLY;BYDAY=MO,WE'],['UID:exception','DTSTART:20270101T100000','RRULE:FREQ=DAILY'],['UID:exception','RECURRENCE-ID:20270102T100000','DTSTART:20270102T120000']));
 assert.equal(data.events.length,1);assert.equal(data.events[0].repeat,'yearly');assert.equal(data.warnings.length,3);
});
test('ICAL-03 import choisi par agenda, personne, notes facultatives et dédoublonnage',()=>{
 const data=parseCalendarFile(file(['UID:abc','SUMMARY:Rendez-vous fictif','DTSTART:20270101T100000','DTEND:20270101T110000','DESCRIPTION:Note privée']));
 const s=emptyState(),a=appendCalendarEvents(s,data.events,'parent1',{idFactory:()=> 'event-a'});assert.equal(a.added,1);assert.equal(a.state.events[0].notes,'');assert.deepEqual(a.state.events[0].participantIds,['m-adult1']);assert.equal(s.events.length,0);
 const b=appendCalendarEvents(a.state,data.events,'parent1');assert.equal(b.added,0);assert.equal(b.duplicates,1);let c=appendCalendarEvents(s,data.events,'family',{descriptions:true});assert.equal(c.state.events[0].notes,'Note privée');
});
