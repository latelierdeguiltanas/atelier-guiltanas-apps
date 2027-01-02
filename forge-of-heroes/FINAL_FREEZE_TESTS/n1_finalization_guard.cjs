'use strict';
// Reversible mutations of QA copies: a failed/stale/missing proof must prevent completion.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),cp=require('node:child_process'),vm=require('node:vm');
const root=path.resolve(__dirname,'../..'),qa=root+'/forge-of-heroes/QA/N1',temp=fs.mkdtempSync(path.join(os.tmpdir(),'foh-finalization-')),output=temp+'/result.json',cases=[];
const execute=()=>{fs.rmSync(output,{force:true});cp.spawnSync(process.execPath,[__dirname+'/n1_pure_finalization.cjs'],{cwd:root,env:{...process.env,FOH_FINALIZATION_OUTPUT:output},encoding:'utf8'});assert(fs.existsSync(output),'Even a missing required proof must write a non-complete report');return JSON.parse(fs.readFileSync(output));};
const appendCase=cases.push.bind(cases);cases.push=(...rows)=>{const n=appendCase(...rows);if(n%10===0)console.log('PASS negative guards '+n);return n;};
const arq=r=>r.profiles.find(p=>p.name==='Arquebusier');
const base=execute();assert(arq(base).completed,'The frozen complete witness must pass before testing exclusions');assert(base.profiles.find(p=>p.name==='Barbare').completed,'The complete Barbare witness must pass before negative tests');
function mutation(name,file,fn){const p=qa+'/'+file,original=fs.readFileSync(p);try{const j=JSON.parse(original);fn(j,p);const result=execute();assert.equal(arq(result).completed,false,name);assert(arq(result).percent<100,name);cases.push({name,status:'PASS'});}finally{fs.writeFileSync(p,original);}}
mutation('Failed official PDF blocks completion','arquebusier-official-template.json',(j,p)=>{j.status='FAIL';fs.writeFileSync(p,JSON.stringify(j));});
mutation('Stale mobile index blocks completion','arquebusier-80-real-mobile-choices.json',(j,p)=>{j.indexSha256='stale';fs.writeFileSync(p,JSON.stringify(j));});
mutation('Missing mobile case cannot be hidden behind passed=80','arquebusier-80-real-mobile-choices.json',(j,p)=>{j.cases.pop();fs.writeFileSync(p,JSON.stringify(j));});
mutation('Missing age proof writes a partial report','arquebusier-pure-age-ranks.json',(_j,p)=>fs.unlinkSync(p));
mutation('Changed runtime invalidates old certificates','pure-finalization-runtime.json',(j,p)=>{j.files['fiches-personnages/fiche/fiche.js']='stale';fs.writeFileSync(p,JSON.stringify(j));});
mutation('Empty runtime snapshot cannot certify a profile','pure-finalization-runtime.json',(j,p)=>{j.files={};fs.writeFileSync(p,JSON.stringify(j));});
mutation('Missing Forgesort runtime component cannot certify a current product','pure-finalization-runtime.json',(j,p)=>{delete j.files['fiches-personnages/fiche/forgesort.js'];fs.writeFileSync(p,JSON.stringify(j));});
const barbarian=r=>r.profiles.find(p=>p.name==='Barbare');
for(const [name,file,fn]of [
 ['A failed Barbare effect witness removes effect credit','barbare-effects-n1.json',j=>{j.rows[0].status='FAIL';}],
 ['A stale tattoo engine removes effect credit','barbare-tattoo-transfer.json',j=>{j.inputs['forge-of-heroes/ENGINE/barbare-combat.js']='stale';}],
 ['A missing native tattoo removes effect credit','barbare-tattoo-transfer.json',j=>{j.rows.splice(j.rows.findIndex(r=>r.tattoo==='CON'),1);}],
 ['A missing interactive tattoo removes effect credit','barbare-choices-click.json',j=>{j.cases.find(c=>c.interactiveTattoo?.stat==='CON').interactiveTattoo=null;}]
]){const p=qa+'/'+file,original=fs.readFileSync(p);try{const j=JSON.parse(original);fn(j);fs.writeFileSync(p,JSON.stringify(j));const result=execute();assert(barbarian(result).checks.filter(c=>['r1effects','r2effects','r3effects'].includes(c.id)).every(c=>c.status!=='ACQUIS'),name);assert(arq(result).completed);cases.push({name,status:'PASS'});}finally{fs.writeFileSync(p,original);}}
for(const [name,file,fn]of [
 ['A failed Barbare weapon removes completion','barbare-equipment-source.json',j=>{j.rows.find(r=>r.tag==='weapon:musket').status='FAIL';}],
 ['Missing Barbare mobile case removes completion','barbare-choices-shard-3.json',j=>{j.cases.pop();}],
 ['Stale Barbare origin witness removes completion','barbare-history-origins.json',j=>{j.indexSha256='stale';}],
 ['Missing Barbare PDF widget removes completion','barbare-pdf-widget-audit.json',j=>{j.rows.pop();}],
 ['Missing Barbare download removes completion','barbare-official-template-real-click.json',j=>{j.downloads=2;}],
 ['Missing native console after a history gift removes completion','barbare-history-choices-click.json',j=>{j.cases.find(c=>c.history==='courtier').steps=[];}]
]){const p=qa+'/'+file,original=fs.readFileSync(p);try{const j=JSON.parse(original);fn(j);fs.writeFileSync(p,JSON.stringify(j));const result=execute();assert(!barbarian(result).completed,name);assert(barbarian(result).percent<100,name);assert(arq(result).completed);cases.push({name,status:'PASS'});}finally{fs.writeFileSync(p,original);}}
const bard=r=>r.profiles.find(p=>p.name==='Barde');assert(bard(base).completed,'The Barde complete witness must pass before testing exclusions');
for(const [name,file,fn]of [
 ['Barde failed longbow refusal blocks completion','barde-equipment-source.json',j=>{j.rows.find(r=>r.tag==='weapon:longbow').status='FAIL';}],
 ['Barde missing native rank effect blocks completion','barde-effects-n1.json',j=>{j.covered.pop();}],
 ['Barde missing age witness blocks completion','barde-ages-shard-3.json',j=>{j.cases.pop();}],
 ['Barde missing language replay blocks completion','barde-history-choices-click.json',j=>{j.cases.find(c=>c.history==='scholar'&&c.rank===5).steps=[];}],
 ['Barde stale PDF widget audit blocks completion','barde-pdf-widget-audit.json',j=>{j.indexSha256='stale';}]
]){const p=qa+'/'+file,original=fs.readFileSync(p);try{const j=JSON.parse(original);fn(j);fs.writeFileSync(p,JSON.stringify(j));const result=execute();assert(!bard(result).completed,name);assert(bard(result).percent<100,name);assert(arq(result).completed);assert(barbarian(result).completed);cases.push({name,status:'PASS'});}finally{fs.writeFileSync(p,original);}}
const knight=r=>r.profiles.find(p=>p.name==='Chevalier');assert(knight(base).completed,'The Chevalier complete witness must pass before testing exclusions');
for(const [name,file,fn]of [
 ['Chevalier missing charge effect blocks completion','chevalier-effects-n1.json',j=>{j.covered.splice(j.covered.indexOf('cavalier:3'),1);}],
 ['Chevalier missing deferred-damage UI check blocks completion','chevalier-native-dom.json',j=>{j.cases.pop();}],
 ['Chevalier failed full-plate boundary blocks completion','chevalier-equipment-source.json',j=>{j.rows.find(r=>r.authority&&r.tag.includes('plaque-complete')).status='FAIL';}],
 ['Chevalier missing mobile case blocks completion','chevalier-ages-shard-2.json',j=>{j.cases.pop();}],
 ['Chevalier stale PDF exporter blocks completion','chevalier-history-choices-pdf.json',j=>{j.sharedExporterSha256='stale';}]
]){const p=qa+'/'+file,original=fs.readFileSync(p);try{const j=JSON.parse(original);fn(j);fs.writeFileSync(p,JSON.stringify(j));const result=execute();assert(!knight(result).completed,name);assert(knight(result).percent<100,name);assert(arq(result).completed);assert(barbarian(result).completed);assert(bard(result).completed);cases.push({name,status:'PASS'});}finally{fs.writeFileSync(p,original);}}
const druid=r=>r.profiles.find(p=>p.name==='Druide');assert(druid(base).completed,'The Druid complete witness must pass before testing exclusions');
for(const [name,file,fn]of [
 ['Druid missing R3 spell effect blocks completion','druide-effects-n1.json',j=>{j.covered.splice(j.covered.indexOf('animaux:3'),1);}],
 ['Druid failed real staff DEF blocks completion','druide-native-browser.json',j=>{j.cases.find(c=>c.path==='nature').status='FAIL';}],
 ['Druid stale native engine blocks completion','druide-native-dom.json',j=>{j.inputs['forge-of-heroes/ENGINE/druide-combat.js']='stale';}],
 ['Druid missing equipment refusal blocks completion','druide-equipment-source.json',j=>{j.rows.pop();}],
 ['Druid missing age route blocks completion','druide-ages-shard-2.json',j=>{j.cases.pop();}],
 ['Druid stale PDF exporter blocks completion','druide-history-choices-pdf.json',j=>{j.sharedExporterSha256='stale';}]
]){const p=qa+'/'+file,original=fs.readFileSync(p);try{const j=JSON.parse(original);fn(j);fs.writeFileSync(p,JSON.stringify(j));const result=execute();assert(!druid(result).completed,name);assert(druid(result).percent<100,name);assert(arq(result).completed);assert(barbarian(result).completed);assert(bard(result).completed);assert(knight(result).completed);cases.push({name,status:'PASS'});}finally{fs.writeFileSync(p,original);}}
for(const mutation of ['missing','failed','stale']){const p=qa+'/spell-concentration.json',original=fs.readFileSync(p);try{const j=JSON.parse(original);if(mutation==='missing')fs.unlinkSync(p);else{if(mutation==='failed')j.rows[0].status='FAIL';else j.inputs['forge-of-heroes/ENGINE/spell-casting.js']='stale';fs.writeFileSync(p,JSON.stringify(j));}const r=execute();assert(!bard(r).completed);assert(!druid(r).completed);assert(arq(r).completed);assert(knight(r).completed);cases.push({name:'Concentration '+mutation+' blocks dependent spell-effect closures',status:'PASS'});}finally{fs.writeFileSync(p,original);}}
for(const [file,change,id]of [['ensorceleur-source-oracle.json',j=>{j.covered.pop();},'r3'],['ensorceleur-source-oracle.json',j=>{j.expectedRejected=0;},'derived'],['ensorceleur-equipment-source.json',j=>{j.rows.find(r=>r.tag==='weapon:light-crossbow').status='FAIL';},'gear']]){const p=qa+'/'+file,original=fs.readFileSync(p);try{const j=JSON.parse(original);change(j);fs.writeFileSync(p,JSON.stringify(j));const r=execute(),e=r.profiles.find(p=>p.name==='Ensorceleur');assert(e.checks.find(c=>c.id===id).status!=='ACQUIS');assert(arq(r).completed);assert(bard(r).completed);assert(druid(r).completed);cases.push({name:'Ensorceleur missing/failed '+id+' proof loses credit',status:'PASS'});}finally{fs.writeFileSync(p,original);}}
const browserProof=qa+'/spell-concentration-browser.json',browserOriginal=fs.readFileSync(browserProof);try{const j=JSON.parse(browserOriginal);j.rows[0].status='FAIL';fs.writeFileSync(browserProof,JSON.stringify(j));const r=execute();assert(!bard(r).completed);assert(!druid(r).completed);assert(arq(r).completed);cases.push({name:'Failed real concentration browser witness blocks dependent closures',status:'PASS'});}finally{fs.writeFileSync(browserProof,browserOriginal);}
const sorcerer=r=>r.profiles.find(p=>p.name==='Ensorceleur');assert.equal(sorcerer(base).passed,16,'Ensorceleur must have all sixteen evidence gates');assert(sorcerer(base).completed);
for(const[name,file,change]of [
 ['Ensorceleur missing R3 capacity removes effect credit','ensorceleur-effects-n1.json',j=>{j.covered.pop();}],
 ['Ensorceleur failed mechanical case removes effect credit','ensorceleur-effects-n1.json',j=>{j.rows[0].status='FAIL';}],
 ['Ensorceleur stale native UI removes effect credit','ensorceleur-native-dom.json',j=>{j.inputs['fiches-personnages/fiche/ensorceleur.js']='stale';}],
 ['Ensorceleur missing real R3 path removes effect credit','ensorceleur-native-browser.json',j=>{j.cases.pop();}],
 ['Ensorceleur failed real mana blade removes effect credit','ensorceleur-native-browser.json',j=>{j.cases.find(c=>c.path==='invocation').status='FAIL';}]
]){const p=qa+'/'+file,original=fs.readFileSync(p);try{const j=JSON.parse(original);change(j);fs.writeFileSync(p,JSON.stringify(j));const r=execute();assert(sorcerer(r).checks.filter(c=>['r1effects','r2effects','r3effects'].includes(c.id)).every(c=>c.status!=='ACQUIS'),name);assert(arq(r).completed);assert(bard(r).completed);assert(druid(r).completed);cases.push({name,status:'PASS'});}finally{fs.writeFileSync(p,original);}}
for(const[name,file,change]of [
 ['Ensorceleur missing historical gift UI removes completion','ensorceleur-history-choices-click.json',j=>{j.cases.find(c=>c.history==='courtier').steps=[];}],
 ['Ensorceleur wrong people/history count removes completion','ensorceleur-history-people-cross.json',j=>{j.counts.passed--;}],
 ['Ensorceleur stale PDF exporter removes completion','ensorceleur-history-choices-pdf.json',j=>{j.sharedExporterSha256='stale';}],
 ['Ensorceleur missing PDF widget removes completion','ensorceleur-pdf-widget-audit.json',j=>{j.rows.pop();}],
 ['Ensorceleur missing mobile age removes completion','ensorceleur-ages-shard-1.json',j=>{j.cases.pop();}],
 ['Ensorceleur failed common Mage path reprise removes completion','mage-path-reopen.json',j=>{j.rows[0].status='FAIL';}]
]){const p=qa+'/'+file,original=fs.readFileSync(p);try{const j=JSON.parse(original);change(j);fs.writeFileSync(p,JSON.stringify(j));const r=execute();assert(!sorcerer(r).completed,name);assert(sorcerer(r).percent<100,name);assert(arq(r).completed);assert(bard(r).completed);assert(druid(r).completed);cases.push({name,status:'PASS'});}finally{fs.writeFileSync(p,original);}}
const smith=r=>r.profiles.find(p=>p.name==='Forgesort');assert.equal(smith(base).passed,16,'Forgesort has all sixteen required criteria');assert(smith(base).completed);
for(const[name,file,change,ids]of [
 ['Forgesort failed arithmetic removes R3 and derived credit','forgesort-source-oracle.json',j=>{j.status='FAIL';},['r3','derived']],
 ['Forgesort stale arithmetic removes credit','forgesort-source-oracle.json',j=>{j.indexSha256='stale';},['r3','derived']],
 ['Forgesort missing rank3 acquisition removes credit','forgesort-source-oracle.json',j=>{j.covered.pop();},['r3','derived']],
 ['Forgesort failed wooden staff boundary removes gear credit','forgesort-equipment-source.json',j=>{j.rows.find(r=>r.tag==='weapon:staff').status='FAIL';},['gear']],
 ['Forgesort missing career equipment row removes credit','forgesort-equipment-source.json',j=>{j.rows.pop();},['gear']],
 ['Forgesort stale native equipment dependency removes credit','forgesort-equipment-source.json',j=>{j.inputs['forge-of-heroes/native-progression.js']='stale';},['gear']]
]){const p=qa+'/'+file,original=fs.readFileSync(p);try{const j=JSON.parse(original);change(j);fs.writeFileSync(p,JSON.stringify(j));const r=execute();assert(ids.every(id=>smith(r).checks.find(c=>c.id===id).status!=='ACQUIS'),name);assert(!smith(r).completed,name);assert(sorcerer(r).completed);cases.push({name,status:'PASS'});}finally{fs.writeFileSync(p,original);}}
for(const[name,file,change]of [
 ['Forgesort failed staff effect removes all effect credits','forgesort-effects-n1.json',j=>{j.rows[0].status='FAIL';}],
 ['Forgesort missing golem R3 removes all effect credits','forgesort-effects-n1.json',j=>{j.covered.splice(j.covered.indexOf('golem:3'),1);}],
 ['Forgesort stale engine removes all effect credits','forgesort-effects-n1.json',j=>{j.inputs['forge-of-heroes/ENGINE/forgesort-combat.js']='stale';}],
 ['Forgesort missing legacy record UI removes effect credits','forgesort-native-dom.json',j=>{j.cases.splice(j.cases.findIndex(r=>r.legacy===true),1);}],
 ['Forgesort failed magical staff UI removes effect credits','forgesort-native-dom.json',j=>{j.cases.find(r=>r.steps.includes('equipped-magical-staff-INT-damage-and-magic-bonuses-once')).status='FAIL';}],
 ['Forgesort missing actual R3 rune replay removes effect credits','forgesort-native-browser.json',j=>{j.cases.pop();}],
 ['Forgesort stale installed console removes effect credits','forgesort-rune-browser.json',j=>{j.inputs['fiches-personnages/fiche/forgesort.js']='stale';}]
]){const p=qa+'/'+file,original=fs.readFileSync(p);try{const j=JSON.parse(original);change(j);fs.writeFileSync(p,JSON.stringify(j));const r=execute();assert(smith(r).checks.filter(c=>['r1effects','r2effects','r3effects'].includes(c.id)).every(c=>c.status!=='ACQUIS'),name);assert(!smith(r).completed,name);assert(sorcerer(r).completed);cases.push({name,status:'PASS'});}finally{fs.writeFileSync(p,original);}}
for(const[name,file,change]of [
 ['Forgesort failed people/history cross removes history credit','forgesort-history-people-cross.json',j=>{j.counts.failed=1;}],
 ['Forgesort stale origin engine removes history credit','forgesort-history-origins.json',j=>{j.contextSha256='stale';}],
 ['Forgesort missing Courtisan gift witness removes history credit','forgesort-history-choices.json',j=>{j.courtierCases=74;}],
 ['Forgesort missing native console after gift removes history credit','forgesort-history-choices-click.json',j=>{j.cases.find(r=>r.history==='courtier').steps=[];}],
 ['Forgesort missing context replay removes history credit','forgesort-history-conditions-click.json',j=>{j.cases.pop();}]
]){const p=qa+'/'+file,original=fs.readFileSync(p);try{const j=JSON.parse(original);change(j);fs.writeFileSync(p,JSON.stringify(j));const r=execute();assert(smith(r).checks.find(c=>c.id==='history').status!=='ACQUIS',name);assert(!smith(r).completed,name);assert(sorcerer(r).completed);cases.push({name,status:'PASS'});}finally{fs.writeFileSync(p,original);}}
for(const[name,file,change]of [
 ['Forgesort missing PDF widget removes completion','forgesort-pdf-widget-audit.json',j=>{j.rows.pop();}],
 ['Forgesort stale shared exporter removes completion','forgesort-history-choices-pdf.json',j=>{j.sharedExporterSha256='stale';}],
 ['Forgesort missing visual page removes completion','forgesort-pdf-visual.json',j=>{j.pages=[];}],
 ['Forgesort missing actual PDF download removes completion','forgesort-official-template-real-click.json',j=>{j.downloads=2;}],
 ['Forgesort missing real pair removes completion','forgesort-10-real-mobile-pairs.json',j=>{j.cases.pop();}],
 ['Forgesort missing people/age witness removes completion','forgesort-ages-shard-2.json',j=>{j.cases.pop();}],
 ['Forgesort stale common Mage path proof removes completion','mage-path-reopen.json',j=>{j.indexSha256='stale';}]
]){const p=qa+'/'+file,original=fs.readFileSync(p);try{const j=JSON.parse(original);change(j);fs.writeFileSync(p,JSON.stringify(j));const r=execute();assert(!smith(r).completed,name);assert(smith(r).percent<100,name);assert(arq(r).completed);assert(barbarian(r).completed);cases.push({name,status:'PASS'});}finally{fs.writeFileSync(p,original);}}
const warrior=r=>r.profiles.find(p=>p.name==='Guerrier');assert.equal(warrior(base).passed,16,'Warrior closes only with all sixteen gates');assert(warrior(base).completed);
for(const[name,file,change,ids]of [
 ['Warrior failed PDF removes PDF gate','guerrier-official-pdf.json',j=>{j.status='FAIL';},['pdf']],
 ['Warrior missing PDF widget removes PDF gate','guerrier-pdf-widget-audit.json',j=>{j.rows.pop();},['pdf']],
 ['Warrior stale visual PDF hash removes PDF gate','guerrier-pdf-visual.json',j=>{j.pdfHashes[0]='stale';},['pdf']],
 ['Warrior missing actual download removes PDF gate','guerrier-official-template-real-click.json',j=>{j.downloads=2;},['pdf']],
 ['Warrior missing mobile pair removes click gate','guerrier-10-real-mobile-pairs.json',j=>{j.cases.pop();},['click']],
 ['Warrior missing halfelin age case removes click gate','guerrier-ages-shard-0.json',j=>{j.cases.pop();},['click']],
 ['Warrior missing old broken draft proof removes click gate','guerrier-existing-halfelin-draft.json',j=>{j.cases[0].steps=[];},['click']],
 ['Warrior wrong resource in age witness removes click gate','guerrier-ages-shard-1.json',j=>{j.cases.find(c=>c.resource).resource='wrong';},['click']],
 ['Warrior missing people/history case removes history','guerrier-history-people-cross.json',j=>{j.counts.passed--;},['history']],
 ['Warrior stale origins removes history','guerrier-history-origins.json',j=>{j.indexSha256='stale';},['history']],
 ['Warrior missing professional refusal removes history','guerrier-history-professions.json',j=>{j.refusals--;},['history']],
 ['Warrior missing gift native console removes history','guerrier-history-choices-click.json',j=>{j.cases.find(c=>c.history==='courtier').steps=[];},['history']],
 ['Warrior missing weekly justice UI removes history','guerrier-history-conditions-click.json',j=>{j.cases.find(c=>c.history==='wealthy').steps=[];},['history']],
 ['Warrior failed effects remove all effect gates','guerrier-effects-n1.json',j=>{j.status='FAIL';},['r1effects','r2effects','r3effects']],
 ['Warrior missing Resilient source case removes effects','guerrier-effects-n1.json',j=>{j.covered.splice(j.covered.indexOf('resistance:2'),1);},['r1effects','r2effects','r3effects']],
 ['Warrior stale combat metadata removes effects','guerrier-effects-n1.json',j=>{j.inputs['forge-of-heroes/ENGINE/guerrier-source-repair.js']='stale';},['r1effects','r2effects','r3effects']],
 ['Warrior missing actual legacy plate case removes effects','guerrier-native-browser.json',j=>{j.rows.splice(j.rows.findIndex(r=>r.path==='plate'&&r.legacy),1);},['r1effects','r2effects','r3effects']],
 ['Warrior failed actual combat action removes effects','guerrier-native-browser.json',j=>{j.rows.find(r=>r.path==='combat').status='FAIL';},['r1effects','r2effects','r3effects']],
 ['Warrior failed arithmetic removes R3/derived','guerrier-source-oracle.json',j=>{j.status='FAIL';},['r3','derived']],
 ['Warrior missing rank acquisition removes R3/derived','guerrier-source-oracle.json',j=>{j.covered.pop();},['r3','derived']],
 ['Warrior stale arithmetic removes R3/derived','guerrier-source-oracle.json',j=>{j.indexSha256='stale';},['r3','derived']],
 ['Warrior falsely mastered powder removes gear credit','guerrier-equipment-source.json',j=>{j.rows.find(r=>r.tag==='weapon:powder-pistol').legal=true;},['gear']],
 ['Warrior missing equipment row removes gear credit','guerrier-equipment-source.json',j=>{j.rows.pop();},['gear']],
 ['Warrior missing legacy repair removes gear credit','guerrier-legacy-source-repair.json',j=>{j.rows.pop();},['gear']],
 ['Warrior failed actual legacy powder sheet removes gear credit','guerrier-repair-browser.json',j=>{j.rows.find(r=>r.legacy&&r.weapon==='weapon:powder-pistol').status='FAIL';},['gear']],
 ['Warrior stale repair module removes gear credit','guerrier-legacy-source-repair.json',j=>{j.inputs['forge-of-heroes/ENGINE/guerrier-source-repair.js']='stale';},['gear']]
]){const p=qa+'/'+file,original=fs.readFileSync(p);try{const j=JSON.parse(original);change(j);fs.writeFileSync(p,JSON.stringify(j));const r=execute();assert(ids.every(id=>warrior(r).checks.find(c=>c.id===id).status!=='ACQUIS'),name);assert(!warrior(r).completed,name);assert(smith(r).completed);cases.push({name,status:'PASS'});}finally{fs.writeFileSync(p,original);}}
mutation('Missing Warrior repair runtime component blocks a current product','pure-finalization-runtime.json',(j,p)=>{delete j.files['forge-of-heroes/ENGINE/guerrier-source-repair.js'];fs.writeFileSync(p,JSON.stringify(j));});
for(const[name,change]of [['Failed common navigation reopens all completed click recipes',j=>{j.status='FAIL';}],['Missing viewport reopens all completed click recipes',j=>{j.rows.pop();}],['Stale navigation source reopens all completed click recipes',j=>{j.indexSha256='stale';}]]){const p=qa+'/mobile-navigation.json',bytes=fs.readFileSync(p);try{const j=JSON.parse(bytes);change(j);fs.writeFileSync(p,JSON.stringify(j));const result=execute();for(const profile of base.profiles.filter(p=>p.completed)){const now=result.profiles.find(p=>p.id===profile.id);assert(!now.completed,name);assert.notEqual(now.checks.find(c=>c.id==='click').status,'ACQUIS',name);}cases.push({name,status:'PASS'});}finally{fs.writeFileSync(p,bytes);}}
const context={};vm.runInNewContext(fs.readFileSync(root+'/centre-synchronisation/forge-n1/pure-finalization-view.js','utf8'),context);assert(context.FOHPureFinalizationView.valid(base));const falseHundred=JSON.parse(JSON.stringify(base));falseHundred.profiles.find(p=>!p.completed).percent=100;assert.equal(context.FOHPureFinalizationView.valid(falseHundred),false);cases.push({name:'Renderer rejects a forged 100% label',status:'PASS'});
assert(arq(execute()).completed,'All original proof bytes restored');

const mage=r=>r.profiles.find(p=>p.name==='Magicien');
assert.equal(mage(base).passed,16,'All sixteen Wizard criteria must pass before testing exclusions');
assert.equal(mage(base).completed,true,'Independent effects and official PDF proofs close the Wizard');
for(const[name,file,change,ids]of [
 ['Wizard failed arithmetic removes R3/derived','magicien-source-oracle.json',j=>{j.status='FAIL';},['r3','derived']],
 ['Wizard missing acquisition removes R3/derived','magicien-source-oracle.json',j=>{j.covered.pop();},['r3','derived']],
 ['Wizard stale source removes R3/derived','magicien-source-oracle.json',j=>{j.indexSha256='stale';},['r3','derived']],
 ['Wizard failed equipment removes gear','magicien-equipment-source.json',j=>{j.rows.find(r=>r.tag==='weapon:dagger').status='FAIL';},['gear']],
 ['Wizard illegal extra mastery removes gear','magicien-equipment-source.json',j=>{j.rows.find(r=>r.tag==='unauthorized-extra|weapon:long-sword').status='FAIL';},['gear']],
 ['Wizard missing shared malformed-choice witness removes gear','extra-mastery-guard.json',j=>{j.rows.pop();},['gear']],
 ['Wizard failed history choice removes history','magicien-history-choices.json',j=>{j.failed=1;},['history']],
 ['Wizard missing people-age creation removes click','magicien-ages-shard-0.json',j=>{j.cases.pop();},['click']]
]){const p=qa+'/'+file,original=fs.readFileSync(p);try{const j=JSON.parse(original);change(j);fs.writeFileSync(p,JSON.stringify(j));const r=execute();for(const id of ids)assert(mage(r).checks.find(c=>c.id===id).status!=='ACQUIS',name);assert(r.profiles.filter(p=>p.completed).length===9,'Other closures remain completed');cases.push({name,status:'PASS'});}finally{fs.writeFileSync(p,original);}}

for(const[name,file,change]of [
 ['Wizard failed effect removes spell-effect criteria','magicien-effects-n1.json',j=>{j.rows[0].status='FAIL';}],
 ['Wizard missing spell removes spell-effect criteria','magicien-effects-n1.json',j=>{j.covered.pop();}],
 ['Wizard stale effect engine removes spell-effect criteria','magicien-effects-n1.json',j=>{j.inputs['forge-of-heroes/ENGINE/magicien-combat.js']='stale';}],
 ['Wizard missing legacy familiar run removes spell-effect criteria','magicien-native-browser.json',j=>{j.cases.splice(j.cases.findIndex(c=>c.path==='universelle'&&c.legacy),1);}],
 ['Wizard missing R1/R2 control removes spell-effect criteria','magicien-native-browser.json',j=>{j.cases[0].steps=j.cases[0].steps.filter(s=>s!=='native-rank1-rank2-targets-and-resources');}],
 ['Wizard stale installed update removes spell-effect criteria','magicien-installed-update.json',j=>{j.version='old';}],
 ['Wizard missing installed update witness removes spell-effect criteria','magicien-installed-update.json',j=>{j.results.pop();}]
]){const p=qa+'/'+file,original=fs.readFileSync(p);try{const j=JSON.parse(original);change(j);fs.writeFileSync(p,JSON.stringify(j));const r=execute();for(const id of ['r1effects','r2effects','r3effects'])assert(mage(r).checks.find(c=>c.id===id).status!=='ACQUIS',name);assert(r.profiles.filter(p=>p.completed).length===9);cases.push({name,status:'PASS'});}finally{fs.writeFileSync(p,original);}}
for(const[name,file,change]of [
 ['Wizard missing PDF path removes PDF credit','magicien-official-pdf.json',j=>{j.exports.pop();}],
 ['Wizard stale PDF exporter removes PDF credit','magicien-official-pdf.json',j=>{j.sharedExporterSha256='stale';}],
 ['Wizard failed history PDF removes PDF credit','magicien-history-choices-pdf.json',j=>{j.exports[0].status='FAIL';}],
 ['Wizard missing widget appearance removes PDF credit','magicien-pdf-widget-audit.json',j=>{j.widgets--;}],
 ['Wizard mismatched visual PDF removes PDF credit','magicien-pdf-visual.json',j=>{j.pdfHashes[0]='stale';}],
 ['Wizard missing actual download removes PDF credit','magicien-official-template-real-click.json',j=>{j.downloads=2;}]
]){const p=qa+'/'+file,original=fs.readFileSync(p);try{const j=JSON.parse(original);change(j);fs.writeFileSync(p,JSON.stringify(j));const r=execute();assert.notEqual(mage(r).checks.find(c=>c.id==='pdf').status,'ACQUIS',name);assert(!mage(r).completed,name);assert.equal(r.profiles.filter(p=>p.completed).length,9);cases.push({name,status:'PASS'});}finally{fs.writeFileSync(p,original);}}
const monk=r=>r.profiles.find(p=>p.name==='Moine');assert.equal(monk(base).passed,16,'Sixteen Monk criteria require their own positive witnesses');assert(monk(base).completed,'Scoped Monk recipe is complete');
for(const[name,file,change,ids]of [
 ['Monk failed arithmetic removes acquisition and derived credit','moine-source-oracle.json',j=>{j.status='FAIL';},['r3','derived']],
 ['Monk missing rank removes acquisition and derived credit','moine-source-oracle.json',j=>{j.covered.pop();},['r3','derived']],
 ['Monk stale source removes acquisition and derived credit','moine-source-oracle.json',j=>{j.indexSha256='stale';},['r3','derived']],
 ['Monk powder mastery cannot keep equipment credit','moine-equipment-source.json',j=>{j.rows.find(r=>r.tag==='weapon:musket').legal=true;},['gear']],
 ['Monk failed equipment removes equipment credit','moine-equipment-source.json',j=>{j.rows[0].status='FAIL';},['gear']],
 ['Monk failed historical choice removes history credit','moine-history-choices.json',j=>{j.failed=1;},['history']],
 ['Monk missing people-age witness removes click credit','moine-ages-shard-0.json',j=>{j.cases.pop();},['click']],
 ['Monk missing conditional Pacifism witness removes click credit','moine-10-real-mobile-pairs.json',j=>{const c=j.cases.find(c=>[c.first,c.second].includes('meditation'));c.steps=c.steps.filter(s=>s!=='pacifism-conditional-defense-offense-new-combat');},['click']]
]){const p=qa+'/'+file,original=fs.readFileSync(p);try{const j=JSON.parse(original);change(j);fs.writeFileSync(p,JSON.stringify(j));const r=execute();for(const id of ids)assert.notEqual(monk(r).checks.find(c=>c.id===id).status,'ACQUIS',name);assert.equal(r.profiles.filter(p=>p.completed).length,9);cases.push({name,status:'PASS'});}finally{fs.writeFileSync(p,original);}}
for(const[name,file,change,ids]of [
 ['Monk failed effect','moine-effects-n1.json',j=>{j.rows[0].status='FAIL';},['r1effects','r2effects','r3effects']],
 ['Monk missing effect coverage','moine-effects-n1.json',j=>{j.covered.pop();},['r1effects','r2effects','r3effects']],
 ['Monk stale engine','moine-effects-n1.json',j=>{j.inputs['forge-of-heroes/ENGINE/moine-combat.js']='stale';},['r1effects','r2effects','r3effects']],
 ['Monk missing old actor','moine-native-browser.json',j=>{j.cases=j.cases.filter(c=>!c.legacy);},['r1effects','r2effects','r3effects']],
 ['Monk missing saved state','moine-native-browser.json',j=>{j.cases[0].steps=[];},['r1effects','r2effects','r3effects']],
 ['Monk missing shared rest','moine-shared-rest.json',j=>{j.rows.pop();},['r1effects','r2effects','r3effects']],
 ['Monk missing installed old controls','moine-installed-update.json',j=>{j.results[0].oldMonkControls=false;},['r1effects','r2effects','r3effects']],
 ['Monk stale installed version','moine-installed-update.json',j=>{j.version='stale';},['r1effects','r2effects','r3effects']],
 ['Monk missing PDF exporter','moine-official-pdf.json',j=>{j.exports.pop();},['pdf']],
 ['Monk stale PDF exporter','moine-official-pdf.json',j=>{j.sharedExporterSha256='stale';},['pdf']],
 ['Monk missing PDF widget','moine-pdf-widget-audit.json',j=>{j.rows.pop();},['pdf']],
 ['Monk mismatched visual hash','moine-pdf-visual.json',j=>{j.pdfHashes[0]='stale';},['pdf']],
 ['Monk missing actual download','moine-official-template-real-click.json',j=>{j.downloads=2;},['pdf']]
]){const p=qa+'/'+file,original=fs.readFileSync(p);try{const j=JSON.parse(original);change(j);fs.writeFileSync(p,JSON.stringify(j));const r=execute();for(const id of ids)assert.notEqual(monk(r).checks.find(c=>c.id===id).status,'ACQUIS',name);assert.equal(r.profiles.filter(p=>p.completed).length,9,name);cases.push({name,status:'PASS'});}finally{fs.writeFileSync(p,original);}}
for(const file of ['forge-of-heroes/ENGINE/moine-combat.js','fiches-personnages/fiche/moine.js'])mutation('Missing Monk runtime invalidates closure: '+file,'pure-finalization-runtime.json',(j,p)=>{delete j.files[file];fs.writeFileSync(p,JSON.stringify(j));});
const priest=r=>r.profiles.find(p=>p.name==='Prêtre');assert.equal(priest(base).passed,13,'Thirteen documented Priest criteria have positive witnesses; native spell effects remain open');assert(!priest(base).completed);
for(const[name,file,change,ids]of [
 ['Priest missing religion PDF','pretre-official-pdf.json',j=>{j.exports.pop();},['pdf']],
 ['Priest duplicate exporter cannot replace choice','pretre-official-pdf.json',j=>{j.exports[j.exports.length-1]=j.exports[0];},['pdf']],
 ['Priest stale creator PDF','pretre-official-pdf.json',j=>{j.indexSha256='stale';},['pdf']],
 ['Priest stale shared exporter PDF','pretre-official-pdf.json',j=>{j.sharedExporterSha256='stale';},['pdf']],
 ['Priest missing historical PDF hash','pretre-history-choices-pdf.json',j=>{delete j.exports[0].sha256;},['pdf']],
 ['Priest missing PDF widget','pretre-pdf-widget-audit.json',j=>{j.rows.pop();},['pdf']],
 ['Priest mismatched PDF visual hash','pretre-pdf-visual.json',j=>{j.pdfHashes[0]='stale';},['pdf']],
 ['Priest missing actual downloaded PDF','prêtre-official-template-real-click.json',j=>{j.downloads=2;},['pdf']],
 ['Priest stale independent source','pretre-source-oracle.json',j=>{j.indexSha256='stale';},['r3','derived']],
 ['Priest missing divine replacement','pretre-specialists.json',j=>{j.rows.pop();},['r3','derived']],
 ['Priest missing foreign armor boundary','pretre-specialists.json',j=>{j.armorRows.pop();},['r3','derived']],
 ['Priest forbidden weapon falsely mastered','pretre-equipment-source.json',j=>{j.rows.find(r=>r.tag==='generalist|weapon:musket').legal=true;},['gear']],
 ['Priest old individual repair missing','pretre-repair-browser.json',j=>{j.rows=j.rows.filter(r=>!r.legacy||!r.individual);},['gear']],
 ['Priest appearance preservation missing','pretre-repair-browser.json',j=>{j.rows[0].steps=j.rows[0].steps.filter(s=>s!=='appearance-preserved');},['gear']],
 ['Priest historical choice failed','pretre-history-choices.json',j=>{j.failed=1;},['history']],
 ['Priest missing people-age witness','pretre-ages-shard-1.json',j=>{j.cases.pop();},['click']],
 ['Priest missing native stat comparison','pretre-10-real-mobile-pairs.json',j=>{j.cases[0].steps=[];},['click']]
]){const p=qa+'/'+file,original=fs.readFileSync(p);try{const j=JSON.parse(original);change(j);fs.writeFileSync(p,JSON.stringify(j));const result=execute();for(const id of ids)assert.notEqual(priest(result).checks.find(c=>c.id===id).status,'ACQUIS',name);assert.equal(result.profiles.filter(p=>p.completed).length,10,name);cases.push({name,status:'PASS'});}finally{fs.writeFileSync(p,original);}}
mutation('Missing Priest repair component invalidates current product','pure-finalization-runtime.json',(j,p)=>{delete j.files['forge-of-heroes/ENGINE/pretre-source-repair.js'];fs.writeFileSync(p,JSON.stringify(j));});
fs.writeFileSync(qa+'/pure-finalization-guard.json',JSON.stringify({schema:'FOH_N1_FINALIZATION_GUARD_V1',at:new Date().toISOString(),status:'PASS',cases},null,2)+'\n');fs.rmSync(temp,{recursive:true,force:true});console.log(JSON.stringify({status:'PASS',cases:cases.length}));
