(function(root){'use strict';
const clone=x=>JSON.parse(JSON.stringify(x)),fail=s=>{throw Error(s);},fold=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function create(db,engine){
 const T=db.tables||db,sourceRows=[...(T.abilities_class||[]),...(T.abilities_people||[]),...(T.abilities_r1_people||[]),...(T.history_abilities||[])],byId=new Map(sourceRows.map(a=>[a.id,a]));
 const pathRows=[...(T.paths_class||[]).map(p=>({...p,kind:'profile'})),...(T.paths_people||[]).map(p=>({...p,kind:'people'})),...(T.history_paths||[]).map(p=>({...p,kind:'history'}))];
 const paths=pathRows.map(p=>({id:p.id,name:p.label||p.name,kind:p.kind,classId:p.classId,additionalMagePath:p.additionalMagePath,category:p.category,source:p.source,ranks:[1,2,3,4,5].map(rank=>{const a=sourceRows.find(a=>(a.path_id||a.pathId)===p.id&&a.rank===rank);return a&&{id:a.id,rank,name:a.label||a.r1_title,text:a.desc||a.r1_desc||a.sourceTextOriginal||'',spell:!!a.mechanics?.spell||/\*/.test(a.label||''),source:a.source,mechanics:clone(a.mechanics||{})};}).filter(Boolean)}));
 const profiles=T.classes.map(p=>({...p})),byPath=new Map(paths.map(p=>[p.id,p])),familyGain={aventurier:4,combattant:5,mage:3,mystique:4};
 const supported=rec=>rec?.base?.universalProgressionVersion===1;
 const rank=(c,id)=>Math.max(0,...c.paths.filter(p=>p.pathId===id).flatMap(p=>p.ranks.filter(a=>a.owned).map(a=>a.rank)));
 const nextRank=(c,id)=>rank(c,id)+1;
 const cost=(id,r)=>byPath.get(id)?.kind==='history'?1:r<=2?1:2;
 const minimum=(id,r)=>byPath.get(id)?.kind==='history'?1:[0,1,2,3,5,7][r];
 function validBase(h){return!!h.universalCreationInput&&Number.isSafeInteger(h.recovery?.character?.level)&&h.recovery.character.level>=1;}
 function allowed(rec){const c=rec.head,m=rec.base.recovery.mapping,input=rec.base.universalCreationInput,profileIds=m.profileIds||[m.profileId],owned=new Set(c.paths.map(p=>p.pathId)),noProfile=m.noProfile,basePaths=rec.base.recovery.character.paths.filter(p=>byPath.get(p.pathId)?.kind==='profile').map(p=>p.pathId);return paths.filter(p=>p.kind==='profile'?(noProfile?basePaths.includes(p.id):profileIds.includes(p.classId))&&(!p.additionalMagePath||input.advancedRules?.additionalMagePaths||owned.has(p.id)):owned.has(p.id));}
 function learned(c){return c.paths.flatMap(p=>p.ranks.filter(a=>a.owned).map(a=>({id:a.abilityId||byPath.get(p.pathId)?.ranks.find(b=>b.rank===a.rank)?.id,pathId:p.pathId,rank:a.rank,...(a.grantedByAbilityId?{grantedByAbilityId:a.grantedByAbilityId}:{})})));}
 function choices(rec,c,pick){const a=byPath.get(pick.pathId)?.ranks.find(a=>a.rank===pick.rank);if(!a)return[];const input=clone(c.universalInput||rec.base.universalCreationInput);input.abilityChoices={...(input.abilityChoices||{}),...(pick.abilityChoices?{[a.id]:clone(pick.abilityChoices)}:{})};return clone(engine.getPersistentChoicesForAbility(input,a.id)||[]);}
 function purchaseReason(rec,c,pathId){const p=byPath.get(pathId);if(!p)return'Voie absente des sources';if(p.id.includes('voie-de-la-corruption')&&c.paths.some(x=>x.pathId.includes('voie-des-soins')&&rank(c,x.pathId)>0)||p.id.includes('voie-des-soins')&&c.paths.some(x=>x.pathId.includes('voie-de-la-corruption')&&rank(c,x.pathId)>0))return'La corruption remplace la voie des soins';return'';}
 function project(rec,c,input,level,vigor){const rows=learned(c),r=engine.projectLevel(input,rows,level,vigor,rec.base.recovery.character);if(r.errors?.length)fail(r.errors.join(' · '));return r.sticky;}
 function preview(rec,picks,complete=false){
  if(!Array.isArray(picks)||picks.length>2)fail('Choix de progression invalides.');const from=rec.head,c=clone(from),input=clone(c.universalInput||rec.base.universalCreationInput),allowedIds=new Set(allowed(rec).map(p=>p.id)),acquisitions=[];let spent=0,exact=Number(from.halfPV||0);
  const before=project(rec,from,input,from.level,0);
  for(const pick of picks){const p=byPath.get(pick.pathId),a=p?.ranks.find(a=>a.rank===pick.rank);if(!a||!allowedIds.has(pick.pathId)||pick.rank!==nextRank(c,p.id)||from.level+1<minimum(p.id,pick.rank))fail('Prérequis de voie ou de niveau non respecté.');const reason=purchaseReason(rec,c,p.id);if(reason)fail(reason);spent+=cost(p.id,pick.rank);if(spent>2)fail('Le budget de deux points est dépassé.');let dest=c.paths.find(p=>p.pathId===pick.pathId);if(!dest){dest={pathId:p.id,name:p.name,kind:p.kind,ranks:[]};c.paths.push(dest);}dest.ranks=dest.ranks.filter(r=>r.rank!==a.rank);dest.ranks.push({rank:a.rank,abilityId:a.id,name:a.name,text:a.text,spell:a.spell,source:clone(a.source||null),owned:true,...(pick.abilityChoices?{choices:clone(pick.abilityChoices)}:{})});
   if(pick.updatedAbilityChoices){input.abilityChoices??={};for(const[id,bag]of Object.entries(pick.updatedAbilityChoices)){if(!learned(c).some(a=>a.id===id))fail('Choix d’une capacité non acquise.');input.abilityChoices[id]={...(input.abilityChoices[id]||{}),...clone(bag)};}}
   if(pick.abilityChoices){input.abilityChoices??={};input.abilityChoices[a.id]=clone(pick.abilityChoices);}
   for(const choice of choices(rec,c,pick))if(input.abilityChoices?.[a.id]?.[choice.id]===undefined&&choice.default!==undefined)(input.abilityChoices[a.id]??={})[choice.id]=clone(choice.default);
   const family=profiles.find(x=>x.id===p.classId)?.familleId||rec.base.recovery.mapping.familyId;exact+=familyGain[family]*cost(p.id,pick.rank)/2;acquisitions.push({pathId:p.id,rank:a.rank});
  }
  if(complete&&spent!==2)fail('Dépense exactement les deux points avant validation.');
  if(!picks.length&&!complete)return{character:c,spent,remaining:2,acquisitions,changes:[]};
  const vigor=Math.floor(exact),after=project(rec,c,input,from.level+1,vigor),combatKeys={PV:'pvMax',PM:'pmMax',PC:'pcMax',DEF:'def',INIT:'init',ATK_CONTACT:'contact',ATK_DISTANCE:'distance',ATK_MAGIC:'magic'},changes=[];
  c.level=from.level+1;c.halfPV=exact-vigor;c.universalInput=input;
  for(const[k,dest]of Object.entries(combatKeys)){const delta=Number(after[k]||0)-Number(before[k]||0);c.combat[dest]=Number(from.combat[dest]||0)+delta;if(delta)changes.push({key:dest,value:delta,reason:'Niveau, caractéristiques et capacités acquises'});}
  c.combat.recoveryMax+=after.DR.count-before.DR.count;
  for(const k of ['FOR','AGI','CON','PER','INT','VOL','CHA'])c.stats[k]=from.stats[k]+after.caracs[k.toLowerCase()]-before.caracs[k.toLowerCase()];
  for(const a of after.acquiredAbilities||[]){let p=c.paths.find(p=>p.pathId===a.pathId);if(!p){const source=byPath.get(a.pathId);p={pathId:a.pathId,name:source?.name||a.pathId,kind:a.grantedByAbilityId?'granted':source?.kind,ranks:[]};c.paths.push(p);}if(!p.ranks.some(r=>r.rank===a.rank&&r.owned)){const source=byId.get(a.id);p.ranks=p.ranks.filter(r=>r.rank!==a.rank);p.ranks.push({rank:a.rank,abilityId:a.id,name:source?.label||a.label,text:source?.desc||source?.r1_desc||'',spell:a.spell,owned:true,grantedByAbilityId:a.grantedByAbilityId});}}
  c.skillBonuses=clone(after.skillBonuses||[]);c.passiveFeatures=clone(after.passiveFeatures||[]);c.languages=clone(after.languages||{});c.companions=clone(after.companions||[]);c.forgeSnapshot=clone(after);
  c.attacks=(after.attacks||[]).map((a,i)=>({...clone(a),id:a.id||a.weaponId||'attack-'+i,name:a.label||a.name||'Attaque',attack:a.attackBonus??a.attack??0,damage:a.damage||'',type:a.type||'',range:a.range||((a.rangeMeters!=null)?a.rangeMeters+' m':'')}));
  if(['pvMax','pcMax','pmMax','recoveryMax'].some(k=>!Number.isFinite(c.combat[k])||c.combat[k]<0))fail('Ressource invalide après application des règles.');
  return{character:c,spent,remaining:2-spent,acquisitions,changes};
 }
 return{version:1,paths,profiles,supported,validBase,allowed,rank,nextRank,cost,minimum,choices,purchaseReason,preview,sourceById:id=>byId.get(id)};
}
root.FOHUniversalProgression={create};if(typeof module==='object')module.exports=root.FOHUniversalProgression;
})(typeof window==='undefined'?globalThis:window);
