import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyState,demoState,saveState,loadState,validateState,validateEvent,validateBooking,occurrences,patchOccurrence,conflicts,totals,money,shift,weekStart,monthShift,onDay,upsert} from '../src/core.js';
const calendars=emptyState().calendars;
const e=(o={})=>({id:'a',title:'Exemple',calendarId:'family',start:'2027-01-04',end:'2027-01-04',time:'10:00',endTime:'11:00',location:'',notes:'',status:'confirmed',repeat:'none',interval:1,until:'',exceptions:{},...o});
const b=(o={})=>({id:'booking',title:'Séjour fictif',calendarId:'travel',start:'2027-08-03',end:'2027-08-10',status:'tentative',total:30000,paid:5000,due:'2027-06-01',location:'',reference:'',notes:'',...o});
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
test('CAL-01 calendrier lundi, mois et année bissextile',()=>{assert.equal(weekStart('2027-01-03'),'2026-12-28');assert.equal(shift('2028-02-28',1),'2028-02-29');assert.equal(monthShift('2027-12-31',1),'2028-01-01')});
test('CAL-02 événements multi-jours inclus et filtre agenda',()=>{const x=e({end:'2027-01-06'});assert.equal(onDay(occurrences([x],[],'2027-01-05','2027-01-05'),'2027-01-05').length,1);assert.equal(occurrences([x],[],'2027-01-05','2027-01-05',['kids']).length,0)});
test('CAL-03 validation dates et heures',()=>{assert.throws(()=>validateEvent(e({start:'2027-02-30'}),calendars));assert.throws(()=>validateEvent(e({time:'11:00',endTime:'10:00'}),calendars));assert.throws(()=>validateEvent(e({calendarId:'inconnu'}),calendars))});
test('CAL-04 création/édition : remplacement sans doublon',()=>{const list=upsert([e()],e({title:'Modifié'}));assert.equal(list.length,1);assert.equal(list[0].title,'Modifié')});
test('REC-01 hebdomadaire, intervalle 2 et date de fin inclusive',()=>{const x=e({repeat:'weekly',interval:2,until:'2027-02-01'});assert.deepEqual(occurrences([x],[],'2027-01-01','2027-02-28').map(x=>x.start),['2027-01-04','2027-01-18','2027-02-01'])});
test('REC-02 quotidien et mensuel le 31 : mois inexistants ignorés',()=>{assert.equal(occurrences([e({repeat:'daily',interval:2})],[],'2027-01-04','2027-01-08').length,3);assert.deepEqual(occurrences([e({start:'2027-01-31',end:'2027-01-31',repeat:'monthly'})],[],'2027-01-01','2027-04-30').map(x=>x.start),['2027-01-31','2027-03-31'])});
test('REC-03 anniversaire 29 février uniquement années bissextiles',()=>{const x=e({start:'2024-02-29',end:'2024-02-29',repeat:'yearly'});assert.equal(occurrences([x],[],'2027-01-01','2027-12-31').length,0);assert.equal(occurrences([x],[],'2028-01-01','2028-12-31').length,1)});
test('REC-04 déplacer une occurrence hors de la période d’origine',()=>{const x=patchOccurrence(e({repeat:'weekly'}),'2027-01-04',{start:'2027-02-03',end:'2027-02-03',title:'Déplacé'});assert.equal(occurrences([x],[],'2027-01-04','2027-01-04').length,0);const result=occurrences([x],[],'2027-02-03','2027-02-03');assert.equal(result.length,1);assert.equal(result[0].title,'Déplacé');assert.equal(occurrences([x],[],'2027-01-11','2027-01-11').length,1)});
test('REC-05 supprimer une occurrence, conserver la série',()=>{const x=patchOccurrence(e({repeat:'weekly'}),'2027-01-04',{cancelled:true});assert.equal(occurrences([x],[],'2027-01-04','2027-01-11').length,1)});
test('REC-06 rejeter une exception qui ne correspond pas à la règle',()=>assert.throws(()=>patchOccurrence(e({repeat:'weekly'}),'2027-01-05',{cancelled:true})));
test('CAL-05 conflits horaires même agenda; fin contiguë non conflictuelle',()=>{const list=occurrences([e(),e({id:'b',time:'10:30',endTime:'11:30'}),e({id:'c',time:'11:30',endTime:'12:00'}),e({id:'d',calendarId:'kids',time:'10:30',endTime:'11:30'}),e({id:'e',status:'cancelled',time:'10:30',endTime:'11:30'})],[],'2027-01-04','2027-01-04');assert.deepEqual(conflicts(list).map(pair=>pair.map(x=>x.id)),[['a','b']])});
test('RES-01 réservation affichée sans dupliquer les événements',()=>{const booking=b();const result=occurrences([], [booking],'2027-08-06','2027-08-06');assert.equal(result.length,1);assert.equal(result[0].source,'booking');assert.equal(result[0].id,booking.id)});
test('RES-02 calcul exact en centimes et exclusion annulée',()=>{assert.deepEqual(totals([b(),b({id:'cancel',status:'cancelled',total:200000,paid:100000})]),{total:30000,paid:5000,remaining:25000});assert.equal(money('10,29'),1029);assert.equal(money('0.01'),1);assert.throws(()=>money('0.001'))});
test('RES-03 validation montant payé et dates',()=>{assert.throws(()=>validateBooking(b({paid:30001}),calendars));assert.throws(()=>validateBooking(b({end:'2027-08-02'}),calendars));assert.throws(()=>validateBooking(b({due:'2027-02-30'}),calendars))});
test('DATA-01 persistance et restauration JSON',()=>{const s=demoState('2027-01-01'),storage=store();saveState(storage,s);assert.deepEqual(loadState(storage),s);assert.deepEqual(validateState(JSON.parse(JSON.stringify(s))),s)});
test('DATA-02 données invalides non écrites',()=>{const storage=store(),s=emptyState();saveState(storage,s);assert.throws(()=>saveState(storage,{...s,events:[e({calendarId:'unknown'})]}));assert.deepEqual(loadState(storage),s)});
test('DATA-03 doublons, version incompatible, couleur hostile refusés',()=>{const s=emptyState();assert.throws(()=>validateState({...s,version:2}));assert.throws(()=>validateState({...s,events:[e(),e()]}));assert.throws(()=>validateState({...s,calendars:[{id:'a',name:'A',color:'url(evil)'}]}))});
test('TASK-01 conserver statut, attribution et échéance',()=>{const s=emptyState();s.tasks=[{id:'task',title:'Tâche fictive',list:'Maison',due:'2027-01-12',done:true,assignee:'parent1'}];assert.deepEqual(validateState(s),s);assert.throws(()=>validateState({...s,tasks:[{...s.tasks[0],assignee:'inconnu'}]}))});
test('SEC-01 démarrage vide sans données familiales',()=>{const s=emptyState();assert.equal(s.demo,false);assert.equal(s.events.length+s.tasks.length+s.bookings.length+s.notes.length,0);assert.ok(s.calendars.every(c=>!c.name.includes('@')))});
test('RES-04 réserver en attente : détecter les événements à coordonner, exclure annulés',async()=>{const {reservationChecks}=await import('../src/core.js');const list=reservationChecks(b(),[e({start:'2027-08-04',end:'2027-08-04'}),e({id:'c',start:'2027-08-05',end:'2027-08-05',status:'cancelled'}),e({id:'d',start:'2027-08-11',end:'2027-08-11'})]);assert.equal(list.length,1);assert.equal(list[0].id,'a');assert.deepEqual(reservationChecks(b({status:'cancelled'}),[e()]),[])})
test('DATA-04 échéances de tâche et solde projetées dans l’agenda',async()=>{const {dueItems}=await import('../src/core.js');const tasks=[{id:'a',title:'Tâche test',due:'2027-06-01',done:false,assignee:'parent1'},{id:'b',title:'Tâche finie',due:'2027-06-01',done:true,assignee:'parent1'}];assert.deepEqual(dueItems(tasks,[b()],'2027-06-01','2027-06-01',['parent1','travel']).map(x=>x.title),['À faire : Tâche test','Solde : Séjour fictif']);assert.deepEqual(dueItems(tasks,[b({paid:30000})],'2027-06-01','2027-06-01',['travel']),[])})
test('FAM-01 migration depuis le prototype précédent sans perte des agendas existants',()=>{const s=emptyState();delete s.members;s.calendars=s.calendars.filter(c=>!['child1','child2'].includes(c.id));s.calendars.find(c=>c.id==='parent1').name='Profil test';s.events=[e()];const migrated=validateState(s);assert.equal(migrated.members.length,4);assert.deepEqual(migrated.events,s.events);assert.equal(migrated.members.find(m=>m.calendarId==='parent1').name,'Profil test');assert.ok(migrated.calendars.some(c=>c.id==='child2'))});
test('FAM-02 profils invalides ou orphelins rejetés',()=>{const s=emptyState();assert.throws(()=>validateState({...s,members:[{...s.members[0],calendarId:'missing'}]}));assert.throws(()=>validateState({...s,members:[{...s.members[0],birthYear:'?'}]}));assert.throws(()=>validateState({...s,members:[s.members[0],{...s.members[1],calendarId:s.members[0].calendarId}]}))});
test('FAM-03 personnalisation fictive et persistance avec agenda individuel',()=>{const s=emptyState();s.members[0].name='Profil fictif';s.calendars.find(c=>c.id===s.members[0].calendarId).name='Profil fictif';const storage=store();saveState(storage,s);assert.equal(loadState(storage).members[0].name,'Profil fictif');assert.equal(loadState(storage).calendars.find(c=>c.id===s.members[0].calendarId).name,'Profil fictif')});
test('RES-05 budget inconnu non comptabilisé, statut prévu autorisé',()=>{const unknown=b({id:'unknown',total:null,paid:null,status:'planned'});assert.deepEqual(validateBooking(unknown,calendars),unknown);assert.deepEqual(totals([b(),unknown]),{total:30000,paid:5000,remaining:25000});assert.throws(()=>validateBooking({...unknown,paid:100},calendars))});
test('DASH-01 aperçu des prochains éléments sans doublon et sans annulations',async()=>{const {upcomingItems}=await import('../src/core.js');const items=[...occurrences([e(),e({id:'cancel',status:'cancelled'})],[b()],'2027-01-01','2027-12-31')];assert.equal(upcomingItems([...items,...items],'2027-01-01',8).length,2);assert.equal(upcomingItems(items,'2027-02-01',8).length,1)});

test('FAM-04 rôles familiaux et âges déclarés facultatifs, contrôle des valeurs',async()=>{
 const {validateMember}=await import('../src/core.js');const s=emptyState();const m={...s.members[0],familyRole:'papa',age:'40'};assert.equal(validateMember(m,s.calendars),m);
 assert.throws(()=>validateMember({...m,familyRole:'intrus'},s.calendars),/rôle/i);assert.throws(()=>validateMember({...m,age:'-2'},s.calendars),/âge/i);assert.throws(()=>validateMember({...m,age:'121'},s.calendars),/âge/i);
 assert.ok(validateMember(s.members[0],s.calendars));
});
test('FAM-05 import des seuls profils sans écraser événements, réservations, listes et membres ajoutés',async()=>{
 const {mergeMemberProfiles}=await import('../src/core.js');const old=demoState('2027-01-01'),fresh=structuredClone(old);
 old.calendars.push({id:'extra',name:'Autre',color:'#abcdef'});old.members.push({id:'extra-member',name:'Autre',role:'other',calendarId:'extra',birthYear:''});old.events[0].title='Événement fictif conservé';fresh.members[0].name='Nouveau prénom fictif';fresh.members[0].familyRole='papa';fresh.members[0].age='40';fresh.calendars.find(x=>x.id===fresh.members[0].calendarId).color='#123456';fresh.events=[];fresh.bookings=[];fresh.tasks=[];fresh.notes=[];
 const result=mergeMemberProfiles(old,fresh);assert.equal(result.count,4);assert.equal(result.state.members.length,5);assert.equal(result.state.members[0].name,'Nouveau prénom fictif');assert.equal(result.state.members[0].familyRole,'papa');assert.equal(result.state.calendars.find(x=>x.id===fresh.members[0].calendarId).color,'#123456');
 for(const k of ['events','bookings','tasks','notes'])assert.deepEqual(result.state[k],old[k]);
 assert.equal(old.members[0].name,'Camille');
});
test('KID-01 vue à regarder ensemble : activités famille/enfants et vacances, pas de rendez-vous adulte, tâche ou échéance',async()=>{
 const {familyViewItems}=await import('../src/core.js');const s=demoState('2027-01-01');s.events.push({...s.events[0],id:'adult-event',title:'Rendez-vous adulte fictif',calendarId:'parent1'});
 const list=familyViewItems(s,'2027-01-01','2027-02-28');assert(list.some(e=>e.title==='Sortie au parc'));assert(list.some(e=>e.source==='booking'));assert(!list.some(e=>e.calendarId==='appointments'||e.calendarId==='parent1'||e.source==='task'||e.title.startsWith('Solde :')));
});

test('PEOPLE-01 sélection multiple de membres, sauvegarde et validation stricte',async()=>{
 const s=emptyState();const ids=[s.members[1].id,s.members[2].id];s.events=[e({participantIds:ids})];
 const storage=store();saveState(storage,s);assert.deepEqual(loadState(storage).events[0].participantIds,ids);
 assert.throws(()=>validateState({...s,events:[e({participantIds:['inconnu']})]}),/Personnes/);
 assert.throws(()=>validateState({...s,events:[e({participantIds:[ids[0],ids[0]]})]}),/Personnes/);
 assert.throws(()=>validateState({...s,events:[e({participantIds:'m-adult1'})]}),/Personnes/);
});
test('PEOPLE-02 anciens agendas individuels, sélection vide explicite et catégorie non attribuée',async()=>{
 const {participantIdsFor}=await import('../src/core.js');const s=emptyState();
 assert.deepEqual(participantIdsFor(e({calendarId:'parent2'}),s.members),[s.members[1].id]);
 assert.deepEqual(participantIdsFor(e({calendarId:'parent2',participantIds:[]}),s.members),[]);
 assert.deepEqual(participantIdsFor(e(),s.members),[]);
 // Ne met pas à jour l'ancien événement sur lecture.
 const old=e({calendarId:'parent2'});assert.deepEqual(validateState({...s,events:[old]}).events,[old]);
});
test('PEOPLE-03 événement commun visible sur deux agendas personnels sans doublon',()=>{
 const s=emptyState();const appointment=e({calendarId:'appointments',participantIds:[s.members[1].id,s.members[2].id]});
 assert.equal(occurrences([appointment],[],'2027-01-04','2027-01-04',['parent2'],s.members).length,1);
 assert.equal(occurrences([appointment],[],'2027-01-04','2027-01-04',['child1'],s.members).length,1);
 assert.equal(occurrences([appointment],[],'2027-01-04','2027-01-04',['parent1'],s.members).length,0);
 assert.equal(occurrences([appointment],[],'2027-01-04','2027-01-04',['parent2','child1','appointments'],s.members).length,1);
});
test('PEOPLE-04 exception de série peut avoir d’autres participants sans modifier la série',()=>{
 const s=emptyState(),a=s.members[0].id,b=s.members[1].id;
 const x=patchOccurrence(e({repeat:'weekly',participantIds:[a]}),'2027-01-11',{participantIds:[b]});s.events=[x];validateState(s);
 const items=occurrences([x],[],'2027-01-04','2027-01-11');assert.deepEqual(items.map(i=>i.participantIds),[[a],[b]]);
 assert.equal(occurrences([x],[],'2027-01-04','2027-01-11',['parent2'],s.members).length,1);
});
test('PEOPLE-05 chevauchements par personne entre catégories, pas entre personnes différentes',()=>{
 const s=emptyState(),a=s.members[0].id,b=s.members[1].id;
 const items=occurrences([e({participantIds:[a]}),e({id:'b',calendarId:'appointments',participantIds:[a,b]}),e({id:'c',participantIds:[b]})],[],'2027-01-04','2027-01-04');
 assert.deepEqual(conflicts(items,s.members).map(pair=>pair.map(x=>x.id)),[['a','b'],['b','c']]);
});
test('PEOPLE-06 vue enfants ne divulgue pas un rendez-vous par simple affectation d’un enfant',async()=>{
 const {familyViewItems}=await import('../src/core.js');const s=emptyState();s.events=[e({calendarId:'appointments',participantIds:[s.members[2].id]})];
 assert.equal(familyViewItems(s,'2027-01-04','2027-01-04').length,0);
});

const expense=(o={})=>({id:'expense',category:'transport',label:'Frais fictifs',planned:12000,paid:2000,...o});
test('BUD-01 centimes, dépassement et inconnues distinguées des zéros',async()=>{
 const {summarizeBudget}=await import('../src/core.js');const summary=summarizeBudget([expense(),expense({id:'x',planned:1000,paid:1300}),expense({id:'y',planned:5000,paid:null}),expense({id:'z',planned:null,paid:400})]);
 assert.deepEqual([summary.planned,summary.paid,summary.remaining,summary.over,summary.unknown],[18000,3700,10000,300,2]);assert.equal(summary.pairedKnown,2);
 const empty=summarizeBudget([expense({planned:null,paid:null})]);assert.equal(empty.plannedKnown,0);assert.equal(empty.paidKnown,0);assert.equal(empty.pairedKnown,0);
 const zero=summarizeBudget([expense({planned:0,paid:0})]);assert.equal(zero.pairedKnown,1);assert.equal(zero.remaining,0);
});
test('BUD-02 sauvegarde des dépenses facultatives et refus des montants invalides/liens orphelins',()=>{
 const s=emptyState();s.bookings=[b({budgetLines:[expense()]})];s.events=[e({linkedBookingId:'booking',budgetLines:[expense({category:'food',planned:null,paid:1000})]})];
 const storage=store();saveState(storage,s);assert.deepEqual(loadState(storage),s);
 assert.throws(()=>validateState({...s,events:[e({linkedBookingId:'missing'})]}),/introuvable/);
 assert.throws(()=>validateState({...s,events:[e({budgetLines:[expense({paid:-1})]})]}),/Dépense/);
 assert.throws(()=>validateState({...s,bookings:[b({budgetLines:[expense(),expense()]})]}),/Liste de dépenses/);
 assert.throws(()=>validateState({...s,bookings:[b({budgetLines:[expense({category:'bad'})]})]}),/Dépense/);
});
test('BUD-03 regroupe les étapes de voyage contiguës, exclut annulés et séjours éloignés',async()=>{
 const {groupTravelBookings}=await import('../src/core.js');
 const rows=[b({id:'stay1',start:'2027-07-03',end:'2027-07-10'}),b({id:'stay2',start:'2027-07-10',end:'2027-07-20'}),b({id:'other',calendarId:'family',start:'2027-07-07',end:'2027-07-08'}),b({id:'later',start:'2027-08-03',end:'2027-08-10'}),b({id:'cancel',start:'2027-07-20',end:'2027-08-03',status:'cancelled'})];
 const groups=groupTravelBookings(rows);assert.deepEqual(groups.map(g=>g.bookings.map(b=>b.id)),[['stay1','stay2'],['other'],['later']]);assert.equal(groups[0].end,'2027-07-20');
});
test('BUD-04 réservation, frais supplémentaires et événements liés comptés une fois, autres exclus',async()=>{
 const {bookingBudgetLines,summarizeBudget}=await import('../src/core.js');const booking=b({budgetLines:[expense()]});
 const linked=e({id:'linked',start:'2027-08-05',end:'2027-08-05',linkedBookingId:booking.id,budgetLines:[expense({id:'ticket',planned:5000,paid:5000})]});
 const prep=e({id:'prep',start:'2027-07-01',end:'2027-07-01',linkedBookingId:booking.id,budgetLines:[expense({planned:3000,paid:0})]});
 const lines=bookingBudgetLines(booking,[linked,prep,{...linked,id:'unlinked',linkedBookingId:''},{...linked,id:'cancel',status:'cancelled'}]);assert.equal(lines.length,4);const sum=summarizeBudget(lines);assert.deepEqual([sum.planned,sum.paid,sum.remaining],[50000,12000,38000]);
 assert.equal(bookingBudgetLines({...booking,status:'cancelled'},[linked]).length,0);
});
test('BUD-05 budget par occurrence et changement d’affectation sans doublon',async()=>{
 const {bookingBudgetLines,summarizeBudget}=await import('../src/core.js');const booking=b({start:'2027-08-03',end:'2027-08-10'});
 let x=e({start:'2027-08-03',end:'2027-08-03',repeat:'daily',linkedBookingId:booking.id,budgetLines:[expense({planned:1000,paid:100})]});
 x=patchOccurrence(x,'2027-08-04',{linkedBookingId:''});x=patchOccurrence(x,'2027-08-06',{cancelled:true});
 const lines=bookingBudgetLines(booking,[x]);assert.equal(lines.filter(l=>l.source==='event').length,6);assert.equal(summarizeBudget(lines).planned,36000);
});
test('BUD-06 anciens dossiers sans budget restent strictement compatibles, inconnus pas additionnés',async()=>{
 const {bookingBudgetLines,summarizeBudget}=await import('../src/core.js');const s=emptyState();s.bookings=[b({total:null,paid:null})];s.events=[e()];assert.deepEqual(validateState(s),s);const result=summarizeBudget(bookingBudgetLines(s.bookings[0],s.events));assert.equal(result.plannedKnown,0);assert.equal(result.unknown,1);
});
