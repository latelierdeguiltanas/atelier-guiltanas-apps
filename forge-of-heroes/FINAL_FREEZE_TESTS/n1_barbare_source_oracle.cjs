'use strict';
// Oracle indépendant : COF2 Livre de base pp.79–82, armures p.188 ; âge, règles avancées p.153.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),F=require('./forge_product_runner');
const {db,engine:E,html}=F.load(),T=db.tables,clone=x=>JSON.parse(JSON.stringify(x)),profile='class:barbare:cof2-lb-2024',paths=T.paths_class.filter(p=>p.classId===profile);
assert.equal(paths.length,5);
const ages=[['young',null],['very-young','PC'],['very-young','DR'],['mature',null],['venerable',null]],series=[{for:3,agi:2,con:1,per:1,int:0,vol:0,cha:-1},{for:2,agi:1,con:3,per:1,int:0,vol:0,cha:-1},{for:2,agi:3,con:1,per:1,int:0,vol:0,cha:-1}];
const report={schema:'FOH_N1_BARBARIAN_SOURCE_ORACLE_V1',at:new Date().toISOString(),indexSha256:crypto.createHash('sha256').update(html).digest('hex'),source:'COF2 Livre de base pp.79–82 et188 ; âge, règles avancées p.153',scope:'Humain pur N1, 20 paires ordonnées, cinq modalités d’âge, trois séries valides, armures 0/2/3/4. Calculs indépendants PV/DEF/INIT/PC/DR/caractéristiques, quinze rangs accessibles, sauvegarde/reprise, refus des mailles sans maîtrise. Les actions de combat et les autres peuples sont vérifiés séparément.',attempts:0,passed:0,expectedRejected:0,failures:[],rows:[],status:'PENDING'};
for(const first of paths)for(const second of paths.filter(p=>p.id!==first.id))for(const [age,resource]of ages)for(const base of series)for(const armorDef of [0,2,3,4]){
 report.attempts++;const tag=[first.label,second.label,age,resource,base.agi,base.con,armorDef].join('|');
 try{
  const s=F.standardState(db,profile,first.id);s.baseCaracs=clone(base);s.peupleChoices={humainStat:'cha'};s.voies.profilePathIds=[first.id,second.id];s.advancedRules.age=true;s.age={categoryId:age,choice:resource,spending:age==='mature'?[{pathId:first.id,rank:2},{pathId:second.id,rank:2}]:age==='venerable'?[{pathId:first.id,rank:2},{pathId:first.id,rank:3},{pathId:second.id,rank:2}]:[]};
  s.equip.gmApprovedSwap=true;s.equip.armorId=armorDef?T.armors.find(a=>a.defBonus===armorDef&&a.id!=='armor:os-sorcier:cof2-lb-2024').id:'';
  const stats={...base,cha:base.cha+1};if(['mature','venerable'].includes(age))stats.agi--;if(age==='venerable')stats.con--;
  for(let n=0;n<3;n++)for(const a of E.previewAcquiredAbilities(s))for(const c of E.getPersistentChoicesForAbility(s,a.id)){const bag=s.abilityChoices[a.id]||(s.abilityChoices[a.id]={});if(c.id==='defenseStat')bag[c.id]=stats.con>stats.agi?'CON':'AGI';else if(c.id==='tattooStat')bag[c.id]='FOR';else if(c.options?.length)bag[c.id]=c.options[0].id;}
  const rank=slug=>[first,second].find(p=>p.id.includes(':'+slug+':'))?.id===first.id?(age==='venerable'?3:age==='mature'?2:1):second.id.includes(':'+slug+':')?(['mature','venerable'].includes(age)?2:1):0;
  const r={brute:rank('voie-de-la-brute'),pagne:rank('voie-du-pagne'),pour:rank('voie-du-pourfendeur'),primitif:rank('voie-du-primitif')};
  const before=JSON.stringify(s),out=E.computeCharacterN1(s);assert.equal(JSON.stringify(s),before,'Entrée modifiée');
  if(armorDef===4&&r.brute<2){assert(out.errors.some(e=>/armure|maîtrise/i.test(e)),out.errors.join('; '));report.expectedRejected++;continue;}
  assert.equal(out.errors.length,0,out.errors.join('; '));const k=out.sticky;
  assert.deepEqual(clone(k.caracs),stats,'Caractéristiques');assert.equal(k.PV,10+stats.con+(r.brute?stats.for:0)+r.pagne+(r.primitif?1:0),'PV');
  const defenseStat=r.pagne>=2&&stats.con>stats.agi?stats.con:stats.agi,cap=armorDef?8-armorDef:Infinity;
  const def=10+Math.min(defenseStat,cap)+armorDef+(r.pagne>=2&&stats.agi>=stats.con?1:0)+(r.pour?1:0)+(r.primitif>=2?(armorDef?1:2):0);
  assert.equal(k.DEF,def,'DEF');assert.equal(k.INIT,10+stats.per+(r.pour?3:0)-(age==='very-young'?1:0),'INIT');assert.equal(k.PC,3+(resource==='PC'?1:0),'PC — Diversité humaine incluse');assert.equal(k.DR.count,2+stats.con+(resource==='DR'?1:0),'DR');
  for(const p of [first,second]){const want=p===first?(['mature','venerable'].includes(age)?age==='venerable'?3:2:1):(['mature','venerable'].includes(age)?2:1);assert.equal(k.characterState.paths.find(x=>x.pathId===p.id)?.rank,want);for(let n=1;n<=want;n++)assert(k.acquiredAbilities.some(a=>a.pathId===p.id&&a.rank===n));}
  const saved=E.createHeroSavePayload(s,k.characterState,{id:'barbare-source'}),back=E.computeCharacterN1(E.restoreHeroSavePayload(clone(saved)).draft);assert.equal(back.errors.length,0);assert.deepEqual(clone(back.sticky.characterState.derived),clone(k.characterState.derived));assert.deepEqual(clone(back.sticky.attacks),clone(k.attacks));
  report.passed++;
 }catch(e){report.failures.push({tag,error:String(e.stack||e)});}
}
report.status=report.attempts===1200&&!report.failures.length&&report.passed+report.expectedRejected===1200?'PASS':'FAIL';fs.writeFileSync(path.resolve(__dirname,'../QA/N1/barbare-source-oracle.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({status:report.status,attempts:report.attempts,passed:report.passed,expectedRejected:report.expectedRejected,failures:report.failures.slice(0,5)}));if(report.status!=='PASS')process.exitCode=1;
