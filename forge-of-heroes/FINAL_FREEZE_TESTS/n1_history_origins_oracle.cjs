'use strict';
const H=require('./n1_history_profile_config.cjs');

const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const fs=require('node:fs');
const path=require('node:path');
const F=require('./forge_product_runner');
const API=require('../ENGINE/history_context_n1');
const root=path.resolve(__dirname,'..');
const {html,db,engine:E}=F.load(root+'/index.html');
const expected={
 campaigns:[{skillBonus:5},{attackBonus:1},{extraTravelKm:2,armorPenaltyDivisor:2},{extraDamage:'1d4°'}],
 cities:[{skillBonus:3},{ignoreCrowdSlowdown:true},{skillBonus:5},{extraTemporaryDamage:'1d4°'}],
 deserts:[{perceptionDifficulty:10},{damageReduction:3},{automaticShelter:true},{extraDamage:'1d4°'}],
 forests:[{selfForage:true,forageThreshold:10,forageInterval:5},{extraDamage:'1d4°'},{normalTravelSpeed:true},{movementMultiplier:0.5,ignoreClimbAndBalanceTests:true}],
 caves:[{directWayToSurface:true},{attackBonus:2},{ignoreUnseenMeleePenalty:true},{extraDamage:'1d4°'}],
 marshes:[{skillBonus:3},{effectiveFog:'Aucun brouillard'},{damageReduction:3},{extraDamage:'1d4°'}],
 mountains:[{skillBonus:3},{damageReduction:3},{attackBonus:2,defenseBonus:2},{defenseBonus:2,extraDamage:'1d4°'}],
 plains:[{attackBonus:1},{skillBonus:5},{freeRangedAttack:true},{extraDamage:'1d4°'}],
 shores:[{selfForage:true,forageThreshold:10,forageInterval:5},{ignoreWaterCombatPenalty:true},{direction:'Terre la plus proche'},{extraDamage:'1d4°'}]
};
// R1 geographical tests, COF2 histories pp.172–175. These are the tests covered by the persistent bonus.
const firstRankTests={
 campaigns:['météo','animaux domestiques'],cities:['discrétion urbaine','commerce'],
 deserts:['discrétion désert','survie désert'],forests:['discrétion forêt','survie forêt'],
 caves:['discrétion souterrain','survie souterrain'],marshes:['discrétion marais','survie marais'],
 mountains:['discrétion montagne','survie montagne'],plains:['équitation','survie plaines'],
 shores:['natation','navigation']
};
const otherScenarios=[
 ['deserts',2,1,{perceptionDifficulty:15}],['deserts',2,2,{perceptionDifficulty:20}],
 ['caves',2,2,{darkvisionMultiplier:2}],['caves',4,1,{torchDamage:'1d6 + AGI'}],
 ['caves',4,2,{enemyMeleePenalty:-1}],['caves',4,3,{enemyMeleePenalty:-2}],
 ['mountains',2,1,{damageDivisor:2}],['plains',3,1,{rangeBonusMeters:10}],
 ['cities',2,1,{skillBonus:3}],['cities',3,1,{attackBonus:2,defenseBonus:2}],['cities',4,1,{skillBonus:5}],
 ['forests',4,1,{defenseBonus:2}],['caves',2,1,{dimLightAsDay:true}],
 ['marshes',3,1,{effectiveFog:'Brouillard léger'}],['marshes',3,2,{automaticEscape:true}],
 ['plains',2,1,{freeAction:true}],['shores',4,1,{direction:'Étendue d’eau la plus proche'}]
];
assert.equal(otherScenarios.length+36,53);
const id=(origin,rank)=>'ability:history:'+origin+':r'+rank;
assert(html.includes(fs.readFileSync(root+'/ENGINE/history_context_n1.js','utf8')));
const abilities={};
const firstRanks=Object.fromEntries(Object.entries(firstRankTests).map(([origin,tests])=>[id(origin,1),{tests,value:3,verified:0}]));

for(const [origin,rankEffects] of Object.entries(expected))for(let index=0;index<rankEffects.length;index++){
 const rank=index+2,abilityId=id(origin,rank);
 const situations=[{situation:0,modifiers:rankEffects[index]},...otherScenarios
  .filter(([key,r])=>key===origin&&r===rank)
  .map(([, ,situation,modifiers])=>({situation,modifiers}))];
 assert.deepEqual(situations.map(x=>x.situation).sort((a,b)=>a-b),API.rules[abilityId].situations.map((_,i)=>i),abilityId);
 abilities[abilityId]={situations,verified:0};
}
const report={status:'PASS',source:'Voies d’historique COF2 pp.172–175',indexSha256:createHash('sha256').update(html).digest('hex'),runnerSha256:createHash('sha256').update(fs.readFileSync(__filename)).digest('hex'),firstRanks,contextSha256:createHash('sha256').update(fs.readFileSync(root+'/ENGINE/history_context_n1.js')).digest('hex'),abilities,cases:0,positive:0,additionalSituations:0,negative:0,reopened:0,matrix:{}};
for(const variant of H.slugs){
 const cls=db.tables.classes.find(c=>c.id.includes('class:'+variant+':'));
 const profilePath=db.tables.paths_class.find(p=>p.classId===cls.id&&p.id.includes(H.needle));
 for(const [origin,rankEffects] of Object.entries(expected))for(let rank=1;rank<=5;rank++){
  const draft=F.standardState(db,cls.id,profilePath.id);
  draft.voies.profilePathIds=[profilePath.id];
  draft.advancedRules.histories=true;
  draft.history={geographicPathId:'history:'+origin,professionalPathId:'history:nomad',humanProfession:'Charpentier'};
  if(rank>1){
   draft.advancedRules.age=true;
   draft.age={categoryId:'venerable',spending:[...Array.from({length:rank-1},(_,i)=>({pathId:'history:'+origin,rank:i+2})),...Array.from({length:5-rank},(_,i)=>({pathId:'history:nomad',rank:i+2}))]};
  }
  const computed=E.computeCharacterN1(draft);
  assert.equal(computed.errors.length,0,variant+' '+origin+' R'+rank+' '+computed.errors.join(' | '));
  const character=computed.sticky.characterState,before=JSON.stringify(character);
  const saved=E.createHeroSavePayload(draft,character,{id:'origin-'+origin});
  const reopened=E.computeCharacterN1(E.restoreHeroSavePayload(JSON.parse(JSON.stringify(saved))).draft);
  assert.equal(reopened.errors.length,0);
  const firstId=id(origin,1),first=firstRanks[firstId];
  const matching=sheet=>JSON.parse(JSON.stringify(sheet.skillBonuses.filter(b=>b.sourceAbilityId===firstId)));
  const expectedSkill=[{sourceAbilityId:firstId,tests:first.tests,value:first.value,scope:'self'}];
  assert.deepEqual(matching(computed.sticky),expectedSkill);
  assert.deepEqual(matching(reopened.sticky),expectedSkill);
  first.verified++;
  for(const [index,modifiers] of rankEffects.entries()){
   const abilityRank=index+2,key=id(origin,abilityRank);
   const source=db.tables.history_abilities.find(a=>a.id===key);
   assert.equal(API.rules[key].page,source.source.printedPage);
   assert.equal(API.available(character).includes(key),abilityRank<=rank);
   if(abilityRank<=rank){
    const resolved=API.resolve(character,key,{situation:0});
    assert(resolved.applies);
    assert.deepEqual(resolved.modifiers,modifiers);
    assert.deepEqual(API.resolve(reopened.sticky.characterState,key,{situation:0}),resolved);
    abilities[key].verified++;
    report.positive++;
   }else assert.deepEqual(API.resolve(character,key,{situation:0}).modifiers,{});
   for(const context of [{},{situation:-1},{situation:99},{situation:'0'}]){
    assert(!API.resolve(character,key,context).applies);
    report.negative++;
   }
  }
  for(const [key,abilityRank,situation,modifiers] of otherScenarios){
   if(key===origin&&abilityRank<=rank){
    const resolved=API.resolve(character,id(key,abilityRank),{situation});
    assert(resolved.applies);
    assert.deepEqual(resolved.modifiers,modifiers);
    assert.deepEqual(API.resolve(reopened.sticky.characterState,id(key,abilityRank),{situation}),resolved);
    abilities[id(key,abilityRank)].verified++;
    report.additionalSituations++;
   }
  }
  assert.equal(JSON.stringify(character),before);
  report.matrix[variant]??={};
  report.matrix[variant][origin]=(report.matrix[variant][origin]||0)+1;
  report.cases++;
  report.reopened++;
 }
}
assert.equal(report.cases,45*H.count);
assert.equal(report.additionalSituations,H.count*otherScenarios.reduce((sum,[,rank])=>sum+6-rank,0));
for(const first of Object.values(firstRanks)){
 assert.equal(first.verified,5*H.count);
 first.status='PASS';
}
for(const [key,entry] of Object.entries(abilities)){
 const rank=Number(key.slice(-1));
 assert.equal(entry.verified,H.count*(6-rank)*entry.situations.length,key);
 entry.status='PASS';
}
H.describe(report);fs.writeFileSync(process.env.FOH_N1_HISTORY_ORIGINS_REPORT||root+'/QA/N1/'+H.report('origins'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({status:report.status,cases:report.cases,abilities:Object.keys(abilities).length,positive:report.positive,additionalSituations:report.additionalSituations,negative:report.negative}));
