/* COF2, Livre de base fourni, p.79–82 et tests opposés p.212.
   Dés physiques ; adversaires et économie des actions gérés à la table. */
(function(root){'use strict';
const clone=x=>JSON.parse(JSON.stringify(x)),fail=s=>{throw Error(s);};
const paths={brute:'voie-de-la-brute',pagne:'voie-du-pagne',pourfendeur:'voie-du-pourfendeur',primitif:'voie-du-primitif',rage:'voie-de-la-rage'};
const path=(c,k)=>(c.paths||[]).find(p=>p.pathId==='classpath:'+paths[k]+':class-barbare:cof2-lb-2024');
const rank=(c,k)=>Math.max(0,...(path(c,k)?.ranks||[]).filter(a=>a.owned).map(a=>a.rank));
const slug=v=>String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function ability(c,k,r){const p=path(c,k),a=p?.ranks?.find(a=>a.owned&&a.rank===r);return a?{id:slug(p.name+'-'+a.rank+'-'+a.name),...a,pathId:p.pathId,path:p.name}:null;}
const owns=(c,k,r)=>!!ability(c,k,r);
function code(a){const k=Object.keys(paths).find(k=>a?.pathId==='classpath:'+paths[k]+':class-barbare:cof2-lb-2024');return k?k+':'+a.rank:null;}
const active=c=>Object.keys(paths).some(k=>rank(c,k))&&!c.universalInput?.hybrid?.enabled&&(c.paths||[]).filter(p=>(p.ranks||[]).some(a=>a.owned&&!a.grantedByAbilityId)&&/:class-/.test(p.pathId||'')).every(p=>/:class-barbare:/.test(p.pathId));
const die=c=>c.level>=15?12:c.level>=12?10:c.level>=9?8:c.level>=6?6:4;
const state=p=>({round:1,...clone(p?.barbare||{})});
function number(v,min,max,label){if(v==null||v===''||!Number.isFinite(Number(v))||Number(v)<min||Number(v)>max)fail('Renseigne '+label+' ('+min+' à '+max+').');return Number(v);}
function integer(v,min,max,label){const n=number(v,min,max,label);if(!Number.isInteger(n))fail(label+' doit être entier.');return n;}
const maxArmor=c=>owns(c,'brute',5)?5:owns(c,'brute',2)?4:3;
const rageMax=c=>1+Object.keys(paths).filter(k=>owns(c,k,4)).length;
const rageActive=(c,p)=>!!p.berserk&&Number(p.hp)>0&&!(p.conditions||[]).includes('Inconscient')&&p.berserk.id===ability(c,'rage',3)?.id;
const rageDice=(c,p)=>rageActive(c,p)?p.berserk.mode==='fury'?2:1:0;
const ragePenalty=(c,p)=>rageDice(c,p)*2;
const choices=(c,k,r)=>{const a=ability(c,k,r),bags=c.universalInput?.abilityChoices||{},saved=c.forgeSnapshot?.persistentChoices||{};return{...(saved[a?.abilityId||a?.id]||{}),...(a?.choices||{}),...(bags[a?.id]||{}),...(bags[a?.abilityId||a?.id]||{})};};
const tattooStat=c=>choices(c,'pagne',3).tattooStat||'FOR';
function condition(c,p,name,armor=0){return(p.conditions||[]).includes(name)&&!(name==='Étourdi'&&owns(c,'pagne',3)&&armor<=maxArmor(c));}
function testRoll(c,p,input,{bonus=false,malus=false}={}){const mode=bonus===malus?'normal':bonus?'bonus':'malus',a=integer(input.roll,1,20,'le d20'),b=mode==='normal'?a:integer(input.roll2,1,20,'le second d20');return{roll:mode==='bonus'?Math.max(a,b):mode==='malus'?Math.min(a,b):a,diceMode:mode};}
function damage(base,critical,extra,c){
 let text=String(base).replace(/d4°/g,'d'+die(c));
 if(critical){const m=text.match(/^(\d*)d(\d+)((?:\s*[+-]\s*(?:\d*d\d+|\d+))*)$/);if(m){const terms=m[3].replace(/\s/g,'').match(/[+-](?:\d*d\d+|\d+)/g)||[],flat=terms.filter(t=>!t.includes('d')).reduce((n,t)=>n+Number(t),0)*2;text=(Number(m[1]||1)*2)+'d'+m[2]+(flat?(flat>0?'+':'')+flat:'')+terms.filter(t=>t.includes('d')).join('');}else text='('+text+') × 2 (hors dés bonus)';}
 return text+(extra?(extra>0?' + ':' − ')+Math.abs(extra)+'d'+die(c):'');
}
function weapons(c,context={}){return(context.weapons||c.attacks||[]).filter(w=>w.type==='contact').map(w=>{const out=clone(w),original=(c.attacks||[]).find(a=>a.id===w.id);if(owns(c,'brute',5)&&!original)out.criticalThreshold=Math.max(1,(out.criticalThreshold||20)-1);return out;});}
function reset(c,p,period){const out=clone(p),s=state(p);if(['round','combat','rapid','day'].includes(period)){s.round++;delete s.magicUsed;if(out.berserk)out.berserk.attempted=false;}if(['combat','rapid','day'].includes(period)){delete out.berserk;delete s.chain;delete s.lastAttack;delete s.kills;delete out.warCryTargets;out.uses??={};for(const [k,r]of [['rage',1],['rage',2],['rage',4],['pourfendeur',5]]){const id=ability(c,k,r)?.id;if(id)out.uses[id]=0;}}if(period==='day'){const id=ability(c,'rage',3)?.id;if(id)out.uses[id]=0;}out.barbare=s;return out;}
function resolve(c,p,key,action,input={},context={}){
 if(!active(c))fail('Ces actions concernent le profil barbare pur.');
 const out=clone(p),s=state(p),result={key,action,message:''},[k,rt]=String(key).split(':'),r=Number(rt),armor=Number(context.armor)||0;
 out.uses??={};
 const need=(pk=k,pr=r)=>{if(!owns(c,pk,pr))fail('Capacité non acquise.');if(armor>maxArmor(c))fail('Armure incompatible : DEF d’armure '+maxArmor(c)+' au maximum pour ces capacités.');};
 const alive=()=>{if(Number(out.hp)<=0||condition(c,out,'Inconscient',armor)||condition(c,out,'Étourdi',armor)||condition(c,out,'Surpris',armor))fail('Personnage incapable d’agir.');const limited=(action==='attack'&&['brute:3','pourfendeur:2'].includes(key))||['steel','whirlwind'].includes(action)||action==='rage';if(limited&&(condition(c,out,'Ralenti',armor)||(out.conditions||[]).includes('Étourdi')&&owns(c,'pagne',3)&&armor<=maxArmor(c)))fail('Ralenti : une action limitée est impossible ce tour.');};
 const quota=(pk,pr)=>{const a=ability(c,pk,pr);if(!a)fail('Capacité non acquise.');if(out.uses[a.id])fail('Capacité déjà utilisée dans ce combat.');out.uses[a.id]=1;};
 const startRage=(fury=false)=>{need('rage',fury?5:3);alive();if(rageActive(c,out))fail('La rage ou la furie est déjà active.');const id=ability(c,'rage',3)?.id,cost=fury?2:1,used=Number(out.uses[id])||0;if(used+cost>rageMax(c))fail('Réserve quotidienne de rage insuffisante.');out.uses[id]=used+cost;out.berserk={id,mode:fury?'fury':'rage',attempted:false};};
 const hit=(row=input,{penalty=0,bonus=false,extra=0,remember=true}={})=>{
  alive();if(armor>maxArmor(c))fail('Armure incompatible avec ces actions de barbare.');
  const w=weapons(c,context).find(w=>w.id===input.weaponId);if(!w)fail('Choisis une arme de contact possédée.');if(w.hands===2&&context.shield)fail('Arme à deux mains incompatible avec le bouclier.');
  const name=String(row.target||'').trim();if(!name)fail('Indique le nom de la cible.');
  const t=testRoll(c,out,row,{bonus,malus:condition(c,out,'Affaibli',armor)||condition(c,out,'Immobilisé',armor)}),def=number(row.defense,0,1000,'la DEF adverse'),total=t.roll+Number(w.attack??w.attackBonus??context.contact??c.combat.contact)+penalty,critical=t.roll>=(w.criticalThreshold||20),success=t.roll!==1&&(critical||total>=def),res={target:name,...t,total,hit:success,critical:success&&critical,extraDice:extra+rageDice(c,out),damage:success?damage(w.damage,critical,extra+rageDice(c,out),c):'aucun'};
  if(res.critical&&owns(c,'brute',5))res.stunnedRounds=1;
  if(remember){s.serial=(s.serial||0)+1;s.lastAttack={id:String(s.round)+'-'+s.serial,target:name,action,hit:success};}
  res.message='Attaque '+total+' contre DEF '+def+' : '+(success?'touché':'manqué')+' ; DM '+res.damage+'.'+(res.stunnedRounds?' Cible étourdie 1 round.':'');return res;
 };
 if(action==='normalAttack'){Object.assign(result,hit());}
 else if(action==='receiveDamage'){
  const amount=number(input.damage,0,100000,'les DM avant Peau d’acier, après les autres réductions'),steel=owns(c,'pagne',5)&&armor<=maxArmor(c),taken=amount>0?Math.max(1,amount-(steel?3:0)):0;
  if(input.ignoreCritical){need('rage',4);if(!input.critical)fail('Même pas mal exige un coup critique.');quota('rage',4);if(input.freeRage)startRage();result.damageTaken=0;result.message='Coup critique ignoré : aucun PV perdu.'+(input.freeRage?' Entrée en rage par action gratuite ; 1 utilisation quotidienne dépensée.':'');}
  else{let hp=Math.max(0,Number(out.hp)-taken);if(input.defy){need('rage',2);if(out.hp<=0||!input.attack||hp!==0||taken===0)fail('Défier la mort exige une attaque devant amener à 0 PV.');quota('rage',2);const automatic=rageActive(c,out);let success=automatic;if(!automatic){const roll=testRoll(c,out,input,{bonus:owns(c,'pagne',4),malus:condition(c,out,'Affaibli',armor)});const tattoo=owns(c,'pagne',3)&&tattooStat(c)==='CON'?3:0;result.constitutionTotal=roll.roll+c.stats.CON+Math.max(tattoo,number(input.magicBonus??0,0,100,'le bonus d’objet magique au test'));success=result.constitutionTotal>=10;}if(success)hp=1;result.defied=success;result.automatic=automatic;}out.hp=hp;result.damageTaken=taken;result.message=taken+' DM après '+(steel?'RD 3':'réductions renseignées')+' ; '+hp+' PV restants.'+(result.defied?' Défier la mort réussi'+(result.automatic?' automatiquement en rage.':'.'):'');}
  if(out.hp<=0)delete out.berserk;
 }
 else if(action==='round'){const next=reset(c,out,'round'),message={message:'Tour suivant : test de sortie de rage et résistance à la magie réactivés.'};next.barbare.lastResult=message;return{play:next,result:message};}
 else{
  need();alive();
  if(action==='skill'){
   if(!input.contextConfirmed)fail('Confirme le contexte décrit par la capacité.');let stat=String(input.stat||'').toUpperCase(),bonus=rank(c,k)+2;
   if(k==='brute'&&r===1){stat='CHA';bonus=c.stats.FOR;}
   else if(k==='pourfendeur'&&r===1)stat='AGI';else if(k==='rage'&&r===1)stat='VOL';
   else if(k==='pagne'&&r===3){stat=tattooStat(c);bonus=Math.max(3,number(input.magicBonus??0,0,100,'le bonus d’objet magique au test'));}
   else if(!(k==='pagne'&&r===1||k==='primitif'&&[1,3].includes(r)))fail('Aucun bonus de compétence pour cette capacité.');
   if(!Object.hasOwn(c.stats,stat))fail('Choisis la caractéristique du test.');
   const heroic=stat==='FOR'&&owns(c,'brute',4)||stat==='CON'&&owns(c,'pagne',4),roll=testRoll(c,out,input,{bonus:heroic||stat==='VOL'&&rageActive(c,out),malus:condition(c,out,'Affaibli',armor)&&['FOR','AGI','CON'].includes(stat)});
   const magic=k==='pagne'&&r===3?0:Math.max(owns(c,'pagne',3)&&tattooStat(c)===stat?3:0,number(input.magicBonus??0,0,100,'le bonus d’objet magique au test'));
   result.bonus=bonus;result.magicBonus=magic;result.total=roll.roll+c.stats[stat]+bonus+magic;result.diceMode=roll.diceMode;result.message='Test de '+stat+' : '+roll.roll+' + '+c.stats[stat]+' + '+bonus+(magic?' + '+magic+' (magie)':'')+' = '+result.total+' ('+roll.diceMode+').'+(k==='pagne'&&r===3?' Le tatouage et un objet magique ne se cumulent pas.':'');
  }
  else if(k==='brute'&&r===2&&action==='feat'){
   if(!input.beforeRoll)fail('Annonce le tour de force avant de lancer les dés.');const cost=integer(input.damageRoll,1,die(c),'le dé de PV sacrifiés');if(out.hp<cost)fail('PV insuffisants.');out.hp-=cost;if(out.hp===0)delete out.berserk;result.bonus=10;result.message='+10 au test de FOR, sans bonus à une attaque ni aux DM ; '+cost+' PV sacrifiés.';
  }
  else if(k==='brute'&&r===3&&action==='attack'){
   const sacrifice=integer(input.sacrificeDice??0,0,2,'les dés de dommages sacrifiés');if(sacrifice&&number(input.targetNC,0,1000,'le NC adverse')>=rank(c,'brute'))fail('L’effet requiert un NC inférieur au rang de la voie.');Object.assign(result,hit(input,{penalty:input.extraBrutal?-3:0,extra:(input.extraBrutal?2:1)-sacrifice}));if(result.hit&&sacrifice){result.pushMeters=sacrifice===1?3:0;result.knockdown=sacrifice===2;result.message+=sacrifice===1?' Cible repoussée de 3 m.':' Cible renversée.';}
  }
  else if(k==='pourfendeur'&&r===2&&action==='attack'){
   if(condition(c,out,'Immobilisé',armor)||input.inContact||!input.straightLine)fail('Charge : ligne droite, hors contact et déplacement possible requis.');number(input.distance,5,10,'les mètres de charge');Object.assign(result,hit(input,{bonus:true,extra:1}));
  }
  else if(k==='pourfendeur'&&r===3&&action==='chain'){
   const last=s.lastAttack;if(!last?.hit||['steel','whirlwind'].includes(last.action)||!input.killed||!input.otherContact)fail('Confirme le précédent adversaire réduit à 0 PV et une autre cible au contact, hors acier/tourbillon.');if(String(input.target||'').trim()===last.target)fail('Enchaînement exige un autre adversaire.');s.kills??=[];if(s.kills.includes(last.id))fail('Cette élimination a déjà accordé son attaque.');s.kills.push(last.id);Object.assign(result,hit());
  }
  else if(k==='pourfendeur'&&r===4&&action==='steel'){
   if(condition(c,out,'Immobilisé',armor)||!input.straightLine||!input.endClear)fail('Déplacement de 10 m en ligne droite, arrivée libre et déplacement possible requis.');number(input.distance,10,10,'les mètres parcourus');if(!Array.isArray(input.targets)||!input.targets.length)fail('Ajoute les adversaires traversés.');result.attacks=input.targets.map(row=>{if(!row.crossed)fail('Traverse l’espace de chaque adversaire attaqué.');return hit(row,{penalty:-2,remember:false});});s.lastAttack={action:'steel'};result.message=result.attacks.map(a=>a.target+' : '+a.message).join(' ');
  }
  else if(k==='pourfendeur'&&r===5&&action==='whirlwind'){
   const w=weapons(c,context).find(w=>w.id===input.weaponId);if(!w||w.hands===2&&context.shield)fail('Arme de contact compatible requise.');if(!Array.isArray(input.targets)||!input.targets.length)fail('Ajoute toutes les cibles dans le rayon de 5 m.');for(const row of input.targets){if(!String(row.target||'').trim())fail('Nomme chaque cible.');number(row.distance,0,5,'la distance de chaque cible');}quota('pourfendeur',5);result.targets=input.targets.map(t=>t.target);result.damage=damage(w.damage,false,rageDice(c,out),c);result.critical=false;s.lastAttack={action:'whirlwind'};result.message='DM automatiques '+result.damage+' à chaque cible : '+result.targets.join(', ')+'. Aucun test d’attaque ni critique ; pas d’Enchaînement.';
  }
  else if(k==='primitif'&&r===3&&action==='sneak'){
   result.immune=number(input.enemyLevel,0,1000,'le niveau adverse')<c.level;result.message=result.immune?'Immunisé à cette attaque sournoise ou capacité similaire.':'Niveau adverse trop élevé pour cette immunité.';
  }
  else if(k==='primitif'&&r===4&&action==='resistMagic'){
   if(!input.spellTarget)fail('Confirme être la cible d’un sort.');if(s.magicUsed)fail('Résistance à la magie déjà utilisée ce round.');const roll=testRoll(c,out,input),enemy=number(input.enemyMagicTotal,-100,1000,'le total d’attaque magique du sort'),total=roll.roll+Number(context.magic??c.combat.magic);result.total=total;result.tie=total===enemy;result.resisted=total>enemy;if(!result.tie)s.magicUsed=true;result.message=result.tie?'Égalité : relancez les deux tests d’attaque magique.':result.resisted?'Sort résisté : aucun effet.':'Échec : effets du sort à appliquer.';
  }
  else if(k==='primitif'&&r===5&&action==='vitality'){
   const max=Number(c.combat.pvMax),roll=integer(input.healingRoll,1,die(c),'le dé de soin');if(out.hp<1||out.hp>max/3)fail('Vitalité exige entre 1 PV et un tiers du maximum.');if(!input.hourElapsed)fail('Une nouvelle heure doit être écoulée pour ce soin.');out.hp=Math.min(max,Number(out.hp)+roll);result.healing=roll;result.message='Une heure écoulée : +'+roll+' PV, total '+out.hp+'. Chaque nouvelle heure exige encore au plus un tiers des PV.';
  }
  else if(k==='rage'&&r===1&&action==='warCry'){
   if(!Array.isArray(input.targets)||!input.targets.length)fail('Ajoute les adversaires présents à 10 m.');const targets=input.targets.map(t=>({name:String(t.target||'').trim(),distance:number(t.distance,0,1000,'la distance'),strength:number(t.strength,-20,100,'la FOR adverse')}));if(targets.some(t=>!t.name))fail('Nomme chaque adversaire.');quota('rage',1);out.warCryTargets=targets.filter(t=>t.distance<=10&&t.strength<c.stats.FOR).map(t=>t.name);result.message='Cri de guerre : dé malus aux attaques au contact durant leur prochain tour pour '+(out.warCryTargets.join(', ')||'aucune cible éligible')+'.';
  }
  else if(k==='rage'&&[3,5].includes(r)&&action==='rage'){
   startRage(r===5);result.message=(r===5?'Furie':'Rage')+' active : +'+rageDice(c,out)+'d'+die(c)+' DM au contact, −'+ragePenalty(c,out)+' DEF, dé bonus aux tests de VOL. Aucun sort, fuite volontaire ni attaque à distance.';
  }
  else if(k==='rage'&&[3,5].includes(r)&&action==='stopRage'){
   if(!rageActive(c,out))fail('Aucune rage active.');if(input.enemiesGone){delete out.berserk;result.message='Tous les ennemis sont éliminés : rage terminée.';}
   else{if(!input.endTurn)fail('Ce test se tente en fin de tour.');if(out.berserk.attempted)fail('Test de sortie de rage déjà tenté ce tour.');const roll=testRoll(c,out,input,{bonus:true}),difficulty=out.berserk.mode==='fury'?20:15;out.berserk.attempted=true;result.total=roll.roll+c.stats.VOL+(owns(c,'pagne',3)&&tattooStat(c)==='VOL'?Math.max(3,number(input.magicBonus??0,0,100,'le bonus d’objet magique au test')):number(input.magicBonus??0,0,100,'le bonus d’objet magique au test'));result.difficulty=difficulty;if(result.total>=difficulty)delete out.berserk;result.message='VOL '+result.total+' contre '+difficulty+' : '+(out.berserk?'la rage continue.':'rage terminée.');}
  }
  else if(action==='passive'){
   const messages={'brute:4':'FOR +1 et dé bonus aux tests de FOR déjà intégrés.','brute:5':'Critique au contact amélioré de 1 ; critique : étourdi 1 round. Cotte de mailles (DEF 5) autorisée.','pagne:2':'DEF calculée avec le choix AGI/CON conservé et le plafond de l’armure ; bonus alternatif selon les conditions de Peau de pierre.','pagne:4':'CON +1, dé bonus aux tests de CON et PV rétroactifs déjà intégrés.','pagne:5':'RD 3 contre tous les DM ; minimum 1 DM par attaque. Utilise Recevoir des dégâts pour l’appliquer.','primitif:2':'Sans armure : +'+(rank(c,'primitif')>=5?3:2)+' DEF et se relever en mouvement. Avec armure : +1 DEF. Calcul déjà intégré.','pourfendeur:1':'INIT +3 ; DEF +'+(rank(c,'pourfendeur')>=5?2:1)+' ; bonus de compétence d’esquive = rang +2.','rage:2':'Une fois par combat : une attaque devant te réduire à 0 PV permet un test de CON 10 ; automatique en rage. Utilise Recevoir des dégâts.','rage:4':'Une fois par combat : ignorer tous les DM d’un critique, avec entrée en rage facultative par action gratuite. Utilise Recevoir des dégâts.'};result.message=messages[key]||'Lis les conditions de la capacité ; les bonus permanents sont intégrés à la fiche.';
  }
  else fail('Cette action ne correspond pas à la capacité.');
 }
 s.lastResult=result;out.barbare=s;return{play:out,result};
}
const api={version:1,paths,path,rank,owns,ability,code,active,die,state,maxArmor,rageMax,rageActive,rageDice,ragePenalty,tattooStat,damage,weapons,resolve,reset};root.FOHBarbareCombat=api;if(typeof module==='object')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
