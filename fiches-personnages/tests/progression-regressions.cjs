'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {standardState}=require('../../forge-of-heroes/FINAL_FREEZE_TESTS/forge_product_runner');
const {db,fixture,U,S,memory,nextPicks}=require('./chain-levels.cjs');
const {complete}=require('./universal-paths.cjs'),L=require('../library'),clone=x=>JSON.parse(JSON.stringify(x));
const wind='classpath:voie-du-vent:class-moine:cof2-lb-2024',mastery='classpath:voie-de-la-maitrise:class-moine:cof2-lb-2024',wolfPath='classpath:voie-du-compagnon-animal:class-rodeur:cof2-lb-2024';
function start(profile,focus,name){const state=standardState(db,'class:'+profile+':cof2-lb-2024',focus),c=fixture(state,name),storage=memory(),entry=L.upsert(c,{heroId:name,storage});return{state,c,storage,entry,rec:S.begin(entry,storage)};}
const picks=rec=>complete(rec,[{pathId:wind,rank:2},{pathId:rec.base.universalCreationInput.voies.profilePathIds.find(id=>id!==wind),rank:2}]);
// The two versions intentionally differ only in the corrected movement transfer.
const old=start('moine',wind,'Ancien carnet du vent'),oldPicks=picks(old.rec),oldHead=U.preview(old.rec,oldPicks,true,1).character;
assert.equal(oldHead.combat.speedMeters,10);assert.equal(oldHead.forgeSnapshot.movement,15);
const legacy={...clone(old.rec),head:oldHead,levels:[{level:2,picks:oldPicks,validatedAt:'2026-12-02T12:00:00.000Z'}]};
S.validate(legacy);let e=L.upsert({...oldHead,universalProgression:legacy},{heroId:old.entry.id.slice(6),storage:old.storage});
// keyFor() uses the explicitly supplied hero ID; keep the exact saved identity.
assert.equal(e.id,legacy.heroId);const resumed=S.begin(e,old.storage);assert.equal(resumed.levels[0].rulesVersion,undefined);
const advanced=S.commit(resumed,nextPicks(resumed,wind),old.storage,e.revision);assert.equal(advanced.entry.character.combat.speedMeters,15);assert.equal(advanced.record.levels[1].rulesVersion,2);S.validate(advanced.record);
const fresh=start('moine',wind,'Nouveau carnet du vent'),r=S.commit(fresh.rec,picks(fresh.rec),fresh.storage,fresh.entry.revision);assert.equal(r.entry.character.combat.speedMeters,15);assert.equal(r.entry.character.combat.pvMax-fresh.c.combat.pvMax,4+fresh.c.stats.CON);assert.equal(r.entry.character.combat.def-fresh.c.combat.def,1);
// Check the actual sheet, including a save made before the engine correction.
const {JSDOM}=require('jsdom'),dir=path.resolve(__dirname,'../fiche'),html=fs.readFileSync(dir+'/index.html','utf8'),js=fs.readFileSync(dir+'/fiche.js','utf8');
async function open(c,play){const w=new JSDOM(html,{url:'http://localhost/fiches-personnages/fiche/',runScripts:'outside-only'}).window;w.BASTIDE_CHARACTER=clone(c);w.SOLO_PLAY_STATE=play&&clone(play);w.saveSoloSheet=()=>{};w.confirm=()=>true;w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.HTMLElement.prototype.scrollIntoView=function(){};w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};w.HTMLDialogElement.prototype.close=function(){this.open=false;};await w.eval(js);return w;}
(async()=>{let w=await open(oldHead);const speed=[...w.document.querySelectorAll('#resources .resource')].find(x=>x.textContent.includes('Vitesse'));assert.match(speed.textContent,/15 m/);w.close();
const a=start('rodeur',wolfPath,'Loup alpha'),st=a.storage;let entry=L.savePlay(a.entry.id,{hp:a.c.combat.pvMax-2,notes:'Mon carnet',inventory:[{name:'Trophée'}],companion:{name:'Cendre',hp:2}},st),rec=S.begin(entry,st);
for(let level=2;level<=7;level++){const before=rec.head,oldRank=U.rank(before,wolfPath),oldMax=before.level*(oldRank>=4?5:4),missing=oldMax-entry.play.companion.hp,result=S.commit(rec,nextPicks(rec,wolfPath),st,entry.revision);entry=result.entry;rec=S.begin(entry,st);const newRank=U.rank(rec.head,wolfPath),newMax=level*(newRank>=4?5:4);assert.equal(newMax-entry.play.companion.hp,missing);assert.equal(entry.play.companion.name,'Cendre');assert.equal(entry.play.notes,'Mon carnet');assert.equal(rec.head.combat.pvMax-entry.play.hp,2);}
assert.equal(U.rank(rec.head,wolfPath),5);w=await open(entry.character,entry.play);const pet=w.document.querySelector('#companion');assert.match(pet.textContent,/Loup alpha/);assert.match(pet.textContent,/DEF19/);assert.match(pet.textContent,/Morsure : 1d6\+5 DM/);assert.match(pet.textContent,/soigne 2 PV/);assert.match(pet.textContent,/Tactiques de meute : \+1d6 DM/);assert.match(pet.textContent,/Cendre/);w.close();
const mutation=db.tables.paths_class.find(p=>p.id.includes('voie-des-mutations'));const inv=fixture(standardState(db,mutation.classId,mutation.id),'Invocateur sans doublon');w=await open(inv);w.document.querySelector('[data-view=complete]').click();assert.equal(w.document.querySelectorAll('#play [data-mutation-action=cast]').length,1);w.document.querySelector('#play [data-mutation-action=cast]').click();assert.equal(w.document.querySelectorAll('#play [data-mutation-minutes]').length,1);w.close();console.log('PASS un seul panneau de mutation dans la vue complète, avec un seul contrôle de durée');
console.log('PASS vitesse du moine 10 → 15 m, ancien carnet rejoué sans perte, nouvelle validation versionnée ; loup alpha N7 : DEF 19, morsure 1d6+5, tactiques 1d6, blessures et nom conservés');
})().catch(e=>{console.error(e);process.exitCode=1;});
