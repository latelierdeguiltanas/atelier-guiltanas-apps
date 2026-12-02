(function(root){'use strict';
const clone=x=>JSON.parse(JSON.stringify(x));
function prepare(entry,catalog,core,storage=root.localStorage){
 if(!entry?.id?.startsWith('forge:')||!root.FOHPlayerLibrary.validCharacter(entry.character))throw Error('Fiche invalide : aucun personnage modifié.');
 const heroId=entry.id.slice(6),c=clone(entry.character),state=core.read(storage);
 let rec=c.playerProgression||Object.values(state.data.records).find(r=>r.base.nativeHeroId===heroId);
 if(rec){rec=clone(rec);core.validate(rec);if(rec.base.nativeHeroId!==heroId)throw Error('Ce carnet appartient à un autre personnage. Aucune sauvegarde modifiée.');if(rec.head.level<c.level)throw Error('Le carnet est plus ancien que la fiche. Restaure le dernier carnet avant de poursuivre.');}
 else{
  if(c.level!==1)throw Error('Le carnet des niveaux précédents manque sur cet appareil. Restaure la dernière sauvegarde du personnage.');
  const ids=[...new Set([...(c.forgeSnapshot?.equipmentRules?.masteryProfiles||[]),...c.paths.map(p=>catalog.paths.find(ref=>ref.id===p.pathId)?.classId)].filter(Boolean))];
  const supported=['barbare','chevalier','pretre','arquebusier','sorcier','ensorceleur','barde','rodeur','voleur','moine','guerrier'].map(p=>'class:'+p+':cof2-lb-2024');
  if(!ids.length||ids.length>2||ids.some(id=>!supported.includes(id)))throw Error('Les profils de cette fiche nécessitent une récupération dans Forge. Aucun niveau ajouté.');
  const family=({Aventuriers:'aventurier',Combattants:'combattant',Mages:'mage',Mystiques:'mystique'})[c.family]||c.family;
  if(!['aventurier','combattant','mage','mystique'].includes(family))throw Error('La famille de cette fiche manque. Aucun niveau ajouté.');
  const primary=ids.find(id=>catalog.profiles.find(p=>p.id===id)?.familleId===family)||ids[0];
  delete c.playerProgression;
  c.combat.speedMeters??=10;
  const sourceId=root.FOHNativeProgression.sourceId(heroId);
  const base={format:'FOH_CHARACTER_STATE',formatVersion:1,id:heroId,name:c.name,people:c.people,profile:c.profile,nativeHeroId:heroId,nativeProgressionRulesVersion:3,playerSheetVersion:1,recovery:{schema:'foh-bastide-recovery-1',sourceId,reviewed:true,mapping:{familyId:family,profileId:primary,...(ids.length===2?{hybrid:true,profileIds:ids}:{})},character:c}};
  if(!core.validBase(base))throw Error('Une voie de cette fiche est absente du catalogue de progression. Aucun niveau ajouté.');
  rec=core.begin(base);
 }
 const isolated=state.isolated?.[rec.key];if(isolated)throw Error('Ce carnet nécessite une récupération avant le passage de niveau.');
 if(state.data.records[rec.key])rec=core.merge(state.data.records[rec.key],rec);
 core.save(storage,state.raw,{...state.data,records:{...state.data.records,[rec.key]:rec}});
 return rec;
}
async function open(entry){if(!entry?.id||!root.FOHPlayerLibrary.validCharacter(entry.character))throw Error('Fiche invalide.');const c=entry.character,legacy=c.playerProgression,existingWarrior=!c.universalProgression&&(legacy?.base?.warriorProgressionVersion===1&&legacy?.base?.recovery?.mapping?.profileId==='class:guerrier:cof2-lb-2024'||c.paths.some(p=>p.kind==='prestige'));
 if(existingWarrior){for(const path of ['prestige-catalog.js?v=20261123','../ENGINE/familier-fantastique.js?v=20261123-urgence-1','../ENGINE/familier-magic.js?v=20261123-invisibilite-1','../ENGINE/expert-catalog.js?v=20261123-urgence-1','../ENGINE/expert.js?v=20261123-urgence-1','prestige.js?v=20261123-gnome-expert-1','warrior.js?v=20261123-urgence-1'])await import('../forge-of-heroes/progression/'+path);await Promise.all([import('../forge-of-heroes/native-progression.js?v=20261202-level-up-1'),import('../forge-of-heroes/progression/core.js?v=20261202-level-up-1')]);const response=await fetch('../forge-of-heroes/progression/catalog.json',{cache:'no-store'});if(!response.ok)throw Error('Les règles de progression ne sont pas accessibles.');const catalog=await response.json(),core=root.FOHProgression.create(catalog),rec=prepare(entry,catalog,core),url=new URL('../forge-of-heroes/progression/',location.href);url.searchParams.set('hero',rec.key);url.searchParams.set('from','player');location.assign(url.href);return;}
 const url=new URL('../fiches-personnages/progression/',location.href);url.searchParams.set('hero',entry.id);location.assign(url.href);}

root.FOHPlayerLevelUp={prepare,open};
if(typeof module==='object')module.exports=root.FOHPlayerLevelUp;
})(typeof window==='undefined'?globalThis:window);
