'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom');
const {standardState}=require('../../forge-of-heroes/FINAL_FREEZE_TESTS/forge_product_runner'),{fixture,db,S,memory}=require('./chain-levels.cjs'),{scenarios}=require('./party-n3-n5.cjs'),{complete}=require('./universal-paths.cjs'),L=require('../library');
const clone=x=>JSON.parse(JSON.stringify(x)),dir=path.resolve(__dirname,'../fiche');
function open(c,play){
 const w=new JSDOM(fs.readFileSync(dir+'/index.html','utf8'),{url:'http://localhost/fiches-personnages/fiche/',runScripts:'outside-only'}).window;
 w.BASTIDE_CHARACTER=clone(c);w.SOLO_PLAY_STATE=clone(play||{hp:c.combat.pvMax,inventory:null});w.saveSoloSheet=()=>{};w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.HTMLElement.prototype.scrollIntoView=function(){};
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false};
 for(const p of ['../../forge-of-heroes/ENGINE/barbare-combat.js','barbare.js','fiche.js'])w.eval(fs.readFileSync(path.resolve(dir,p),'utf8'));
 return w;
}
function resource(w,label){return [...w.document.querySelectorAll('#resources .resource')].find(x=>x.querySelector('small')?.textContent===label);}
function check(c,play,def,init,bonus){
 const before=JSON.stringify({c,play}),w=open(c,play),d=w.document;
 assert.equal(Number(resource(w,'Défense').querySelector('b').textContent),def);
 const detail=resource(w,'Défense').querySelector('em').textContent;
 if(bonus)assert.match(detail,new RegExp('Réflexes éclair \\+'+bonus));else assert.doesNotMatch(detail,/Réflexes éclair/);
 d.querySelector('[data-view=complete]').click();assert.equal(Number(resource(w,'Défense').querySelector('b').textContent),def);
 assert.equal(Number(resource(w,'Initiative').querySelector('b').textContent),init);
 if(bonus)assert.match(resource(w,'Initiative').querySelector('em').textContent,/Réflexes éclair \+3/);
 assert.equal(Number(d.querySelector('#stats .value b').textContent),def);
 assert.equal(JSON.stringify({c,play}),before,'Le détail ne modifie ni les données ni les ressources');w.close();
 return detail;
}
const fresh=fixture(standardState(db,'class:barbare:cof2-lb-2024','classpath:voie-du-pourfendeur:class-barbare:cof2-lb-2024'),'Héroïne '+Math.random(),'nouvelle-'+Math.random());
check(fresh,null,10+fresh.stats.AGI+2+1,10+fresh.stats.PER+3,1);
console.log('PASS nouvelle création Forge : +1 DEF et +3 INIT, détails dans les deux vues, sans double bonus');

// Legacy runtime contract matching the reported numbers. This is not the private save.
const legacy=clone(fresh);legacy.id='ancien-'+Math.random();legacy.name='Ancienne fiche';legacy.level=3;legacy.stats.AGI=0;legacy.stats.CON=3;legacy.stats.PER=0;legacy.combat.def=16;legacy.combat.init=13;
legacy.equipment=[{id:'maille',name:'Cotte de mailles',quantity:1,equipped:true,equipment:{slot:'armor',bonuses:{armorDef:5}}}];
legacy.forgeSnapshot={ruleCompletionLedger:clone(fresh.forgeSnapshot.ruleCompletionLedger)};
const play={hp:7,notes:'Carnet conservé',inventory:clone(legacy.equipment),conditions:[],uses:{temoin:1}};
assert.equal(check(legacy,play,16,13,1),'Base 10 · Réflexes éclair +1 · Armure +5 · Bouclier +0');
check(legacy,play,16,13,1);
const untraced=clone(legacy);delete untraced.forgeSnapshot;for(const p of untraced.paths)for(const a of p.ranks){delete a.abilityId;delete a.mechanics;}
assert.equal(check(untraced,play,16,13,1),'Base 10 · Réflexes éclair +1 · Armure +5 · Bouclier +0');
const unarmored=clone(play);unarmored.inventory[0].equipped=false;check(legacy,unarmored,11,13,1);
console.log('PASS anciennes structures avec et sans carnet : DEF 16 = 10 + 1 + 5, relecture et retrait de l’armure, ressources intactes');

const spec=scenarios()[0],storage=memory();L.restore({format:'GUILTANAS_PLAYER_LIBRARY',version:1,entries:{[spec.entry.id]:clone(spec.entry)}},{storage});let entry=spec.entry,rec=S.begin(entry,storage),initial=clone(entry);
check(entry.character,entry.play,10,11,0);
for(const n of [4,5]){entry=S.commit(rec,complete(rec,clone(spec.plans[n])),storage,entry.revision).entry;rec=S.begin(entry,storage);check(entry.character,entry.play,11,14,1);const saved=L.read(storage).data.entries[entry.id];check(saved.character,saved.play,11,14,1);}
assert.equal(entry.character.combat.def-initial.character.combat.def,1);assert.equal(entry.character.combat.init-initial.character.combat.init,3);
console.log('PASS acquisition N3 → N4 → N5 : DEF +1, INIT +3, relectures sans cumul');

// The rank-5 threshold has a zero initial legacy part plus the authored increment.
const fifth=clone(fresh);fifth.level=7;const p=fifth.paths.find(p=>p.name==='Voie du pourfendeur');for(let r=2;r<=5;r++)p.ranks.push({rank:r,owned:true,name:'Capacité '+r});fifth.combat.def++;fifth.forgeSnapshot.ruleCompletionLedger.find(x=>x.key==='DEF').value=1;
check(fifth,null,10+fifth.stats.AGI+2+2,10+fifth.stats.PER+3,2);
const fifthLegacy=clone(fifth);delete fifthLegacy.forgeSnapshot;check(fifthLegacy,null,10+fifth.stats.AGI+2+2,10+fifth.stats.PER+3,2);
console.log('PASS seuil R5 : Réflexes éclair +2 DEF, INIT +3');
