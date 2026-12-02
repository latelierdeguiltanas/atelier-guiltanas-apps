'use strict';
const assert=require('node:assert/strict');
const {load,standardState}=require('../../forge-of-heroes/FINAL_FREEZE_TESTS/forge_product_runner');
const N=require('../../forge-of-heroes/native-progression'),L=require('../library'),P=require('../../forge-of-heroes/progression/core'),U=require('../level-up');
const catalog=require('../../forge-of-heroes/progression/catalog.json'),{db,engine}=load();
const memory=()=>{const m=new Map();return{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
const cases=[];
for(const profile of ['barbare','chevalier','pretre','arquebusier','sorcier','chevalier-pretre']){
 const id='class:'+(profile==='chevalier-pretre'?'chevalier':profile)+':cof2-lb-2024',path=db.tables.paths_class.find(p=>p.classId===id&&!p.additionalMagePath),draft=standardState(db,id,path.id);
 if(profile==='chevalier-pretre'){const secondary='classpath:voie-de-la-guerre-sainte:class-pretre:cof2-lb-2024';draft.voies.profilePathIds[1]=secondary;draft.hybrid={enabled:true,gmApproved:true,primaryProfileId:id,secondaryProfileId:'class:pretre:cof2-lb-2024',primaryPathId:path.id,secondaryPathId:secondary};draft.equip.gmApprovedSwap=true;}
 draft.profileChoices.priestMode='generalist';
 for(const a of engine.previewAcquiredAbilities(draft))for(const choice of engine.getPersistentChoicesForAbility(draft,a.id))if(choice.options?.length)(draft.abilityChoices[a.id]??={})[choice.id]=choice.options[0].id;
 const result=engine.computeCharacterN1(draft);assert.equal(result.errors.length,0,profile+JSON.stringify(result.errors));
 const hero={id:'level-test-'+profile,name:'QA '+profile,profile,people:'Humain',draft},c=N.toCharacter(hero,{state:draft,result},{paths:[],profiles:[]},db);c.forgeSnapshot=JSON.parse(JSON.stringify(result.sticky));
 const store=memory(),entry=L.upsert(c,{heroId:hero.id,storage:store}),core=P.create(catalog),rec=U.prepare(entry,catalog,core,store);assert.equal(rec.base.recovery.character.combat.def,c.combat.def);
 let count=0;
 for(const path of core.allowed(rec))for(const a of path.ranks){if(!core.availability(rec,[],path.id,a.rank).enabled)continue;const first={pathId:path.id,rank:a.rank};if(/elfe-sylvain/.test(path.id))continue;
  for(const other of core.allowed(rec))for(const b of other.ranks){if(!core.availability(rec,[first],other.id,b.rank).enabled)continue;const picks=[first,{pathId:other.id,rank:b.rank}];let next;
   try{next=core.commit(rec,picks);}catch(e){if(/choisir|préciser|nécessite/.test(e.message))continue;throw e;}
   core.validate(next);assert.equal(next.head.level,2);const gain=profile==='barbare'||profile==='chevalier'?5:profile==='pretre'||profile==='arquebusier'?4:3;
   if(profile!=='chevalier-pretre')assert(next.head.combat.pvMax>=c.combat.pvMax+gain+c.stats.CON);assert.equal(next.head.combat.contact,c.combat.contact+1);count++;
  }
 }
 assert(count>0,profile);console.log('PASS',profile,count,'plans N2');
 cases.push({profile,entry,rec,c});
}
const sample=cases.find(x=>x.profile==='barbare'),core=P.create(catalog),store=memory();L.restore({format:'GUILTANAS_PLAYER_LIBRARY',version:1,entries:{[sample.entry.id]:sample.entry}},{storage:store});
const rec=U.prepare(sample.entry,catalog,core,store),p=core.allowed(rec).find(p=>p.id.includes('voie-du-pagne')),other=core.allowed(rec).find(p=>p.id.includes('voie-du-primitif'));
const next=core.commit(rec,[{pathId:p.id,rank:2},{pathId:other.id,rank:1}]);assert.equal(next.head.combat.pvMax,sample.c.combat.pvMax+5+sample.c.stats.CON+2);assert.equal(next.head.combat.def,sample.c.combat.def+1);
L.savePlay(sample.entry.id,{hp:sample.c.combat.pvMax-3,pm:0,pc:1,dr:1,notes:'Notes conservées',inventory:[{name:'Objet gagné'}]},store);
const upgraded={...core.exportHub(next).character,playerProgression:next};const e=L.upsert(upgraded,{heroId:sample.entry.id.slice(6),storage:store});assert.equal(e.play.hp,next.head.combat.pvMax-3);assert.equal(e.play.notes,'Notes conservées');assert.equal(e.play.inventory[0].name,'Objet gagné');
const transferred=memory();L.restore({format:'GUILTANAS_PLAYER_LIBRARY',version:1,entries:{[e.id]:e}},{storage:transferred});assert.equal(U.prepare(e,catalog,core,transferred).head.level,2);assert.equal(L.read(transferred).data.entries[e.id].character.level,2);
assert.throws(()=>core.commit(next,[]),/suivants/);console.log('PASS récupération sur nouvel appareil, niveau acquis conservé, N3 non annoncé');
module.exports={cases};
