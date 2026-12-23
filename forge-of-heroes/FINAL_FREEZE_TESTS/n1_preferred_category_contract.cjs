'use strict';
// COF2 p.88 + correction officielle du maître d’armes : ajouter mains nues. Arbalétrier p.62 : arbalètes.
// https://black-book-editions.fr/forums.php?topic_id=80411
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),F=require('./forge_product_runner');
const {db,engine:E,html}=F.load(),T=db.tables,clone=x=>JSON.parse(JSON.stringify(x));
const expected=['swords','axes','maces','spears','thrown','unarmed'],rows=[];
for(const kind of ['guerrier','arquebusier','arbaletrier']){
 const cls=T.classes.find(c=>c.id.startsWith('class:'+kind+':')),merc=T.paths_class.find(p=>p.classId===cls.id&&p.id.includes('mercenaire')),master=T.paths_class.find(p=>p.classId===cls.id&&p.id.includes('maitre-d-armes')),pistol=T.paths_class.find(p=>p.classId===cls.id&&p.id.includes('pistolero'));
 for(const borrowed of kind==='arbaletrier'?[false,true]:[kind==='arquebusier']){
  const first=borrowed?merc:master,s=F.standardState(db,cls.id,first.id);let ability;
  if(borrowed){s.voies.profilePathIds=[merc.id,pistol.id];F.withRank(db,s,merc.id,3);const grant=E.previewAcquiredAbilities(s).find(a=>a.label==='Combattant aguerri');ability=T.abilities_class.find(a=>a.id.startsWith('ability:armes-de-predilection:')&&a.path_id.includes(':class-guerrier:'));s.abilityChoices[grant.id]={combattantAguerriAbility:ability.id};}
  else ability=T.abilities_class.find(a=>a.path_id===master.id&&a.rank===1);
  const options=E.getPersistentChoicesForAbility(s,ability.id).find(c=>c.id==='preferredWeaponCategory').options.map(o=>o.id),want=kind==='arbaletrier'&&!borrowed?['crossbows']:expected;
  assert.deepEqual(Array.from(options),want);
  for(const category of want){const input=clone(s);input.abilityChoices[ability.id]={preferredWeaponCategory:category};input.profileChoices.preferredWeaponCategory=category;const result=E.computeCharacterN1(input);assert.equal(result.errors.length,0,result.errors.join('; '));const save=E.createHeroSavePayload(input,result.sticky.characterState,{id:'predilection'}),restored=E.restoreHeroSavePayload(clone(save));assert.equal(restored.draft.abilityChoices[ability.id].preferredWeaponCategory,category);rows.push({kind,borrowed,category,status:'PASS'});}
  for(const category of (want.includes('crossbows')?['swords','unarmed']:['crossbows','invalid-category'])){const input=clone(s);input.abilityChoices[ability.id]={preferredWeaponCategory:category};input.profileChoices.preferredWeaponCategory=category;const before=JSON.stringify(input);assert(E.computeCharacterN1(input).errors.some(e=>/option illégale|choisir une catégorie autorisée/.test(e)),category);assert.equal(JSON.stringify(input),before);rows.push({kind,borrowed,category,status:'EXPECTED_REJECTED'});}
 }
}
const report={schema:'FOH_N1_PREFERRED_CATEGORY_CONTRACT_V1',at:new Date().toISOString(),status:'PASS',source:'COF2 Livre de base pp.62 et88',officialCorrection:'https://black-book-editions.fr/forums.php?topic_id=80411',indexSha256:crypto.createHash('sha256').update(html).digest('hex'),rows};fs.writeFileSync(path.resolve(__dirname,'../QA/N1/preferred-category-contract.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({status:report.status,cases:rows.length}));
