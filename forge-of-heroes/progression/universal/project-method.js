  function projectLevel(creation,learned,level,vigor,anchor){
    const clone=x=>JSON.parse(JSON.stringify(x)),input=clone(creation),base=anchor,table=dbObj.tables||dbObj;input.__progression=true;
    if(!Number.isSafeInteger(level)||level<base.level||!Number.isFinite(vigor))throw Error('Niveau ou gains de vigueur invalides.');
    const origins=(input.voies?.profilePathIds||[]).map(id=>table.paths_class.find(p=>p.id===id)).filter(Boolean);
    if(!input.classeId)input.classeId=origins[0]?.classId;
    if(!input.familleId)input.familleId=table.classes.find(p=>p.id===input.classeId)?.familleId;
    // Existing choice schemas use the acquired-rank list through the spending adapter.
    const gifted=new Set();for(const row of learned){const a=allAbilities().find(a=>a.id===row.id);for(const e of a?.mechanics?.effects||[])if(e.type==='grant_ability_choice'){const id=input.abilityChoices?.[row.id]?.[e.choiceId]??input.profileChoices?.[e.choiceId];if(id)gifted.add(id);}}
    input.advancedRules={...(input.advancedRules||{}),age:true};input.age={...(input.age||{}),spending:learned.filter(a=>!a.grantedByAbilityId&&!gifted.has(a.id)).map(a=>({pathId:a.pathId,rank:a.rank}))};
    const result=computeSticky(input);if(result.errors.length)return result;
    const s=result.sticky,baseLedger=[];for(const p of base.paths||[])for(const row of p.ranks||[]){if(!row.owned)continue;const a=allAbilities().find(a=>a.id===row.abilityId)||allAbilities().find(a=>a.path_id===p.pathId&&a.rank===row.rank);if(!a)continue;for(const rule of window.FOHPermanentRules.ruleSet(a)){let values=rule.kind==='stats'?rule.values:null;const bag=input.abilityChoices?.[a.id]||{};if(rule.kind==='stat_choice'){const stat=String(bag[rule.id]||rule.default||'').toLowerCase();if(rule.values.includes(stat))values={[stat]:rule.amount};}if(rule.kind==='lowest_stat'&&bag[rule.id])values={[String(bag[rule.id]).toLowerCase()]:1};if(values)baseLedger.push({abilityId:a.id,values});}}
    s.caracs=Object.fromEntries(['FOR','AGI','CON','PER','INT','VOL','CHA'].map(k=>[k.toLowerCase(),Number(base.stats[k])-baseLedger.reduce((n,r)=>n+Number(r.values?.[k.toLowerCase()]||0),0)]));
    s.niveau=level;
    // The absolute baseline cancels in the before/after projection. CON remains retroactive.
    const families=(base.forgeSnapshot?.noProfile?.families||[input.familleId]).map(id=>Data.getFamille(id)).filter(Boolean);
    s.PV=vigor+level*s.caracs.con;s.PC=2+s.caracs.cha+Math.max(0,...families.map(f=>Number(f.pcBonus||0)));s.PM=0;
    const armor=table.armors.find(a=>a.id===input.equip?.armorId),shield=table.shields.find(a=>a.id===input.equip?.shieldId),agiCap=Number(armor?.agiCap??99);
    s.DEF=10+Math.min(s.caracs.agi,agiCap)+Number(armor?.defBonus||0)+Number(shield?.defBonus||0);s.INIT=10+s.caracs.per;
    s.ATK_CONTACT=Math.min(level,10)+s.caracs.for;s.ATK_DISTANCE=Math.min(level,10)+s.caracs.agi;s.ATK_MAGIC=Math.min(level,10)+s.caracs.vol;
    s.DR={count:s.caracs.con+Math.max(0,...families.map(f=>Number(f.drBaseCount||0))),die:Number(String(base.combat.recoveryDie||'d8').match(/(?:d|D)(\d+)/)?.[1]||8)};
    const byId=new Map(allAbilities().map(a=>[a.id,a]));
    s.acquiredAbilities=learned.map(row=>{const a=byId.get(row.id);if(!a)throw Error('Capacité absente de la source canonique : '+row.id);return{...clone(row),pathId:row.pathId||a.path_id,rank:row.rank||a.rank,label:a.label||a.r1_title,mechanics:clone(a.mechanics||{}),spell:isSpell(a)};});
    input.__progressionGrantCaps={};const granted=new Set();for(const row of s.acquiredAbilities)for(const effect of byId.get(row.id)?.mechanics?.effects||[])if(effect.type==='grant_ability_choice'){const id=input.abilityChoices?.[row.id]?.[effect.choiceId]??input.profileChoices?.[effect.choiceId];if(id){granted.add(id);if(effect.armorRestrictions?.maximum==='cuir_renforce')input.__progressionGrantCaps[id]=3;if(effect.armorRestrictions?.rank2==='no_armor'&&byId.get(id)?.rank===2)input.__progressionGrantCaps[id]=0;}}
    s.acquiredAbilities=s.acquiredAbilities.filter(row=>!granted.has(row.id));
    for(const row of s.acquiredAbilities.filter(a=>a.rank===3&&a.pathId.includes('voie-du-maitre-d-armes'))){const first=s.acquiredAbilities.find(a=>a.pathId===row.pathId&&a.rank===1),preferred=input.abilityChoices?.[first?.id]?.preferredWeaponCategory||input.profileChoices?.preferredWeaponCategory;if(preferred)((input.abilityChoices??={})[row.id]??={}).favoriteWeaponCategory=preferred;}
    s.persistentChoices=clone(input.abilityChoices||{});
    const choiceErrors=validatePersistentAbilityChoices(input,s.acquiredAbilities);if(choiceErrors.length)return{sticky:s,errors:choiceErrors};
    for(const row of s.acquiredAbilities)applyProfileN1Effects(s,byId.get(row.id),input);
    if(s.acquiredAbilities.some(a=>a.pathId==='classpath:voie-de-la-spiritualite:class-pretre:cof2-lb-2024'&&a.rank===1)&&!input.equip?.armorId)s.DEF+=2;
    s.spells=s.acquiredAbilities.filter(a=>a.spell);s.PM=s.spells.length?s.caracs.vol+s.spells.length:0;
    const acquisitions=s.acquiredAbilities.map(a=>({pathId:a.pathId,rank:a.rank,ability:byId.get(a.id)}));
    s.attacks=buildAttacks(s,(input.equip?.weaponIds||[]).map(id=>Data.getWeapon(id)).filter(Boolean),acquisitions,input);
    s.profilePaths=[...new Set(s.acquiredAbilities.map(a=>a.pathId))].map(pathId=>({pathId,rank:Math.max(...s.acquiredAbilities.filter(a=>a.pathId===pathId).map(a=>a.rank))}));
    s.characterState={level,creationInput:clone(creation),characteristics:clone(s.caracs),abilities:clone(s.acquiredAbilities),paths:clone(s.profilePaths),derived:{},resources:{}};
    const expanded=expandGrantedAbilities({sticky:s,errors:[]},input);if(expanded.errors.length)return expanded;
    const projected=window.FOHPathCalculations.apply(finalizeSemanticCharacter(expanded,input),input,dbObj);
    if(projected.errors.length)return projected;
    const langErrors=projectLanguages(s,input);if(langErrors.length)return{sticky:s,errors:langErrors};
    s.PC=Math.max(0,s.PC);s.PM=Math.max(0,s.PM);s.DR.count=Math.max(0,s.DR.count);s.totals.PC=s.PC;s.totals.PM=s.PM;
    for(const[key,value]of [['chance',s.PC],['mana',s.PM]])if(s.resources?.[key])s.resources[key]={...s.resources[key],max:value,current:value};
    s.characterState.derived.PC=s.PC;s.characterState.derived.PM=s.PM;s.characterState.resources=clone(s.resources||{});
    s.characterState.level=level;s.characterState.creationInput=clone(input);
    return projected;
  }
