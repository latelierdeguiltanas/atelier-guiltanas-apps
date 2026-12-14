'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom');
const {standardState}=require('../../forge-of-heroes/FINAL_FREEZE_TESTS/forge_product_runner'),{fixture,db,S,memory,nextPicks}=require('./chain-levels.cjs'),{scenarios}=require('./party-n3-n5.cjs'),{complete}=require('./universal-paths.cjs'),L=require('../library');
const clone=x=>JSON.parse(JSON.stringify(x)),dir=path.resolve(__dirname,'../fiche'),racial='path:voie-du-drakonide:compagnon-cof2',breathId='ability:drakonide-r2:'+racial;
function open(c,play,script=fs.readFileSync(dir+'/fiche.js','utf8')){
 const w=new JSDOM(fs.readFileSync(dir+'/index.html','utf8'),{url:'http://localhost/fiches-personnages/fiche/',runScripts:'outside-only'}).window;
 w.BASTIDE_CHARACTER=clone(c);w.SOLO_PLAY_STATE=clone(play||{hp:c.combat.pvMax,inventory:null});w.saveSoloSheet=()=>{};w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.HTMLElement.prototype.scrollIntoView=function(){};
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false};w.eval(script);return w;
}
function verify(c,play,value,type){
 const original=JSON.stringify({c,play}),w=open(c,play),d=w.document;
 for(const view of ['simple','complete']){d.querySelector('[data-view='+view+']').click();const rows=d.querySelectorAll('#resources [data-rd-value]');assert.equal(rows.length,value?1:0);if(value){assert.equal(Number(rows[0].dataset.rdValue),value);assert.equal(rows[0].dataset.rdTypes,type);assert.match(rows[0].textContent,/Écailles robustes/);assert.equal(Number(d.querySelector('#stats [data-rd-value]').dataset.rdValue),value);}}
 w.close();assert.equal(JSON.stringify({c,play}),original,'Aucune modification de la sauvegarde par le calcul affiché');
}
function creation(rank,element){
 const state=standardState(db,'class:chevalier:cof2-lb-2024',undefined,'people:drakonide:compagnon-cof2');
 if(rank>1){state.advancedRules.age=true;state.age={categoryId:rank===2?'mature':'venerable',spending:[{pathId:racial,rank:2},...(rank===3?[{pathId:racial,rank:3}]:[]),{pathId:state.voies.profilePathIds[0],rank:2}]};state.abilityChoices[breathId]={drakonideBreath:element};}
 return fixture(state,'Personnage '+Math.random(),'rd-nouveau-'+Math.random());
}
function run(){
 for(const type of ['fire','cold','lightning','acid']){for(const r of [1,2,3]){const c=creation(r,type);verify(c,null,r>=3?3:0,type);}console.log('PASS nouvelle création : RD absente avant R3, RD 3 contre '+type+' dès R3, vues simple et complète');}
 const old=creation(3,'lightning');old.level=4;delete old.traitDetails;old.forgeSnapshot.traits.damageReduction[0].value=1;verify(old,null,3,'lightning');delete old.forgeSnapshot;verify(old,null,3,'lightning');old.level=10;verify(old,null,3,'lightning');
 console.log('PASS ancienne fiche : projection absente ou périmée, RD selon le rang racial et non le niveau du personnage');
 const duplicate=creation(3,'cold'),source='ability:drakonide-r3:'+racial;duplicate.forgeSnapshot.traits.damageReduction[0].sourceAbilityId=source;duplicate.forgeSnapshot.passiveFeatures.push({kind:'damage_reduction',sourceAbilityId:source,types:['cold'],value:3});verify(duplicate,null,3,'cold');
 console.log('PASS même capacité enregistrée dans deux formats : une seule ligne de RD');
 duplicate.paths.find(p=>p.pathId===racial).name='Origine draconique';verify(duplicate,null,3,'cold');
 const spec=scenarios()[3],storage=memory();L.restore({format:'GUILTANAS_PLAYER_LIBRARY',version:1,entries:{[spec.entry.id]:clone(spec.entry)}},{storage});let entry=spec.entry,rec=S.begin(entry,storage);
 // This matches the regression: traitDetails was not copied at higher levels,
 // while the fresh projection contains the correct damageReduction trait.
 assert.equal(entry.character.traitDetails?.damageReduction,undefined);verify(entry.character,entry.play,3,'fire');
 for(const level of [4,5,6,7]){const picks=level===4?spec.plans[4]:level===5?[{pathId:racial,rank:4}]:level===7?[{pathId:racial,rank:5}]:nextPicks(rec,'classpath:voie-de-la-guerre:class-chevalier:cof2-lb-2024');
  entry=S.commit(rec,complete(rec,clone(picks)),storage,entry.revision).entry;rec=S.begin(entry,storage);const expected=level<5?3:level<7?4:5;verify(entry.character,entry.play,expected,'fire');const saved=L.read(storage).data.entries[entry.id];verify(saved.character,saved.play,expected,'fire');assert.equal(saved.play.notes,spec.entry.play.notes);
 }
 console.log('PASS progression légale N3 → N7 et relectures : RD 3 → 3 → 4 → 4 → 5 ; carnet et ressources conservés');
 const custom=creation(1);custom.forgeSnapshot.traits={damageReduction:[{value:2,types:['weapon'],exceptMaterial:'cold_iron'}]};custom.forgeSnapshot.passiveFeatures=[{kind:'damage_reduction',value:3,scope:'all',minimumDamage:1}];const w=open(custom),text=w.document.querySelector('#resources').textContent;assert.match(text,/RD 2 · Armes/);assert.match(text,/Sauf les armes en fer froid/);assert.match(text,/RD 3 · Tous les dégâts/);assert.match(text,/Minimum de 1 DM par attaque/);assert.equal(w.document.querySelectorAll('#resources [data-rd-value]').length,2);w.close();
 console.log('PASS autres RD enregistrées : types, exceptions et minimum conservés, aucune addition de protections différentes');
}
if(require.main===module)run();module.exports={open,verify,creation,run};
