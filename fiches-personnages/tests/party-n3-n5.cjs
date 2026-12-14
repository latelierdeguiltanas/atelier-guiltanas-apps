'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),L=require('../library');
const {standardState}=require('../../forge-of-heroes/FINAL_FREEZE_TESTS/forge_product_runner'),{db,fixture,S,U,memory,nextPicks}=require('./chain-levels.cjs'),{complete}=require('./universal-paths.cjs');
const clone=x=>JSON.parse(JSON.stringify(x)),pid=(profile,name)=>'classpath:'+name+':class-'+profile+':cof2-lb-2024',soins=pid('pretre','voie-des-soins'),sainte=pid('pretre','voie-de-la-guerre-sainte'),drako='path:voie-du-drakonide:compagnon-cof2';
const specs=[
 {key:'barbare',people:'people:demi-ogre:addon-comp2017-cof2',focus:pid('barbare','voie-du-pagne'),filler:[pid('barbare','voie-du-primitif'),pid('barbare','voie-du-pourfendeur')]},
 {key:'arquebusier',people:'people:halfelin:cof2-lb-2024',focus:pid('arquebusier','voie-du-pistolero'),filler:[pid('arquebusier','voie-du-mercenaire'),pid('arquebusier','voie-des-explosifs')]},
 {key:'sorcier',people:'people:elfe-haut:cof2-lb-2024',focus:pid('sorcier','voie-de-la-mort'),filler:[pid('sorcier','voie-de-la-sombre-magie'),pid('sorcier','voie-du-sang')]},
 {key:'chevalier-pretre',people:'people:drakonide:compagnon-cof2',focus:soins}
];
function commit(rec,picks,storage,entry){return S.commit(rec,complete(rec,clone(picks)),storage,entry.revision);}
function scenarios(){return specs.map(spec=>{
 const hybrid=spec.key==='chevalier-pretre',profile=hybrid?'chevalier':spec.key,state=standardState(db,'class:'+profile+':cof2-lb-2024',hybrid?pid('chevalier','voie-de-la-guerre'):spec.focus,spec.people);
 state.equip.gmApprovedSwap=true;const people=db.tables.peoples.find(p=>p.id===spec.people);for(const[field,rule]of [['bonusStat',people.schema?.bonus],['malusStat',people.schema?.malus]]){if(rule?.mode==='choice')state.peupleChoices[field]=rule.options[0];else delete state.peupleChoices[field];}
 if(hybrid){state.voies.profilePathIds=[pid('chevalier','voie-de-la-guerre'),sainte];state.hybrid={enabled:true,gmApproved:true,primaryProfileId:'class:chevalier:cof2-lb-2024',secondaryProfileId:'class:pretre:cof2-lb-2024',primaryPathId:state.voies.profilePathIds[0],secondaryPathId:sainte};state.advancedRules.age=true;state.age={categoryId:'mature',spending:[{pathId:sainte,rank:2},{pathId:drako,rank:2}]};state.peupleChoices={};}
 const c=fixture(state,'Référence '+spec.key,'check35-'+spec.key);c.profile=hybrid?'Chevalier + Prêtre':db.tables.classes.find(p=>p.id===state.classeId).label;
 const storage=memory();let entry=L.upsert(c,{heroId:'check35-'+spec.key,storage}),rec=S.begin(entry,storage);
 for(const level of [2,3]){const picks=hybrid?(level===2?[{pathId:soins,rank:1},{pathId:soins,rank:2}]:[{pathId:drako,rank:3}]):nextPicks(rec,spec.focus),out=commit(rec,picks,storage,entry);entry=out.entry;rec=S.begin(entry,storage);}
 assert.equal(entry.character.level,3);entry=L.savePlay(entry.id,{hp:entry.character.combat.pvMax-2,pm:Math.max(0,entry.character.combat.pmMax-1),pc:Math.max(0,entry.character.combat.pcMax-1),dr:Math.max(0,entry.character.combat.recoveryMax-1),notes:'Carnet à conserver '+spec.key,inventory:[{id:'souvenir',name:'Souvenir de campagne',quantity:2,equipped:false}],uses:{temoin:1},conditions:['Fatigué'],ammo:Object.fromEntries(entry.character.attacks.map(a=>[a.id,3]))},storage);
 entry=L.saveAppearance(entry.id,{theme:'forest',textSize:'large'},storage,entry.revision);
 const n4=hybrid?[{pathId:soins,rank:3}]:spec.filler.map(pathId=>({pathId,rank:1})),n5=[{pathId:spec.focus,rank:4}];
 return{...spec,entry,plans:{4:n4,5:n5},source:'synthetic reference; exact private character saves are checked separately'};
 });}
function preserved(before,after){
 for(const p of before.character.paths)for(const a of p.ranks.filter(a=>a.owned))assert(after.character.paths.find(q=>q.pathId===p.pathId)?.ranks.some(b=>b.owned&&b.rank===a.rank&&b.abilityId===a.abilityId));
 for(const key of ['notes','inventory','uses','conditions'])assert.deepEqual(after.play[key],before.play[key]);
 for(const[k,v]of Object.entries(before.play.ammo||{}))assert.equal(after.play.ammo[k],v);
 assert.deepEqual(after.character.equipment,before.character.equipment);assert.deepEqual(after.appearance,before.appearance);
 for(const[key,max]of [['hp','pvMax'],['pm','pmMax'],['pc','pcMax'],['dr','recoveryMax']])assert.equal(after.play[key],Math.min(after.character.combat[max],before.play[key]+Math.max(0,after.character.combat[max]-before.character.combat[max])));
}
function check(){const results=[];for(const spec of scenarios()){
 const storage=memory();L.restore({format:'GUILTANAS_PLAYER_LIBRARY',version:1,entries:{[spec.entry.id]:clone(spec.entry)}},{storage});let entry=L.read(storage).data.entries[spec.entry.id],rec=S.begin(entry,storage);
 const before4=clone(rec);assert.throws(()=>U.preview(rec,[{pathId:spec.focus,rank:4}],true),/niveau|Prérequis/i);
 for(const level of [4,5]){const before=clone(entry),picks=complete(rec,clone(spec.plans[level])),preview=U.preview(rec,picks,true);assert.equal(preview.spent,2);const out=S.commit(rec,picks,storage,entry.revision);entry=out.entry;rec=S.begin(L.read(storage).data.entries[entry.id],storage);assert.equal(rec.head.level,level);preserved(before,entry);
  // Independent oracles from COF2 pp. 38–42: path-family vigor, CON retroactivity,
  // +1 to the three base attacks, and mana only when acquiring another spell.
  const gains={aventurier:4,combattant:5,mage:3,mystique:4},exact=(before.character.halfPV||0)+picks.reduce((n,p)=>{const source=U.paths.find(q=>q.id===p.pathId),family=db.tables.classes.find(c=>c.id===source.classId)?.familleId||rec.base.recovery.mapping.familyId;return n+gains[family]*(p.rank<=2?1:2)/2;},0),deltaCon=entry.character.stats.CON-before.character.stats.CON,vigueur=spec.key==='barbare'?1:0;
  assert.equal(entry.character.combat.pvMax-before.character.combat.pvMax,Math.floor(exact)+before.character.stats.CON+level*deltaCon+vigueur,'PV selon famille et CON');
  const spells=picks.filter(p=>/\*/.test(U.paths.find(q=>q.id===p.pathId).ranks.find(a=>a.rank===p.rank).name)).length;assert.equal(entry.character.combat.pmMax-before.character.combat.pmMax,spells,'PM par nouveau sort');
  for(const [key,stat]of [['contact','FOR'],['distance','AGI'],['magic','INT']])assert.equal(entry.character.combat[key]-before.character.combat[key],1+entry.character.stats[stat]-before.character.stats[stat]);
  const restored=memory();L.restore(L.read(storage).data,{storage:restored});assert.equal(S.begin(L.read(restored).data.entries[entry.id],restored).head.level,level);
 }
 assert.equal(U.rank(rec.head,spec.focus),4);assert.equal(JSON.stringify(before4.head),JSON.stringify(spec.entry.character.universalProgression.head));assert.equal(S.begin(spec.entry,memory()).head.level,3);assert.throws(()=>S.commit(rec,[],storage,spec.entry.revision),/autre fenêtre/);
 const legacy=clone(spec.entry.character);delete legacy.universalProgression;delete legacy.universalInput;if(legacy.forgeSnapshot?.characterState)delete legacy.forgeSnapshot.characterState.creationInput;
 const migratedStorage=memory();let migrated=L.upsert(legacy,{heroId:'old35-'+spec.key,storage:migratedStorage}),migratedRecord=S.begin(migrated,migratedStorage);
 assert.equal(migratedRecord.head.level,3);for(const n of [4,5]){const next=S.commit(migratedRecord,complete(migratedRecord,clone(spec.plans[n])),migratedStorage,migrated.revision);migrated=next.entry;migratedRecord=S.begin(migrated,migratedStorage);assert.equal(migratedRecord.head.level,n);}
 results.push({configuration:spec.key,source:'synthetic reference',sourceLevel:3,finalLevel:5,rank4At5:true,resourcesAndPlayPreserved:true,legacyN3WithoutLedger:true,status:'PASS'});console.log('PASS N3 → N4 → N5, règles, sauvegarde et reprise sans ancien carnet :',spec.key);
 }
 fs.writeFileSync(path.resolve(__dirname,'../../forge-of-heroes/QA/party-n3-n5.json'),JSON.stringify({schema:'FOH_PARTY_3_5_V1',scope:'Four representative configurations; these are not the three unavailable private player saves.',results},null,2)+'\n');return results;}
if(require.main===module)check();module.exports={scenarios,preserved,check};
