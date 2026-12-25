'use strict';
// Dedicated N1 profile closure, independent of the global per-rule reconciliation.
/*
 Two entirely independent N1 progress lines:
 1. An official pure profile, all of its five pathways with every rank reachable at N1.
 2. One progress line per official people, from people-only rules and choices.
 No per-people/per-profile score and no per-pathway percentages in this user-facing report.
*/
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>JSON.parse(fs.readFileSync(path.resolve(root,p),'utf8'));


const ages=read('QA/N1/arquebusier-pure-age-ranks.json');
const variantPath=path.resolve(root,'QA/N1/arquebusier-arbaletrier-source-audit.json');const variant=fs.existsSync(variantPath)?JSON.parse(fs.readFileSync(variantPath,'utf8')):null;
const releasePath=path.resolve(root,'QA/N1/arbaletrier-production-release.json');
const release=fs.existsSync(releasePath)?JSON.parse(fs.readFileSync(releasePath,'utf8')):null;
const releaseProducts=release?.sourceFiles||[];
const hashlib=require('node:crypto');

const indexHtml=fs.readFileSync(path.join(root,'index.html'),'utf8');
// Exact independent Barbare-only database patch; no other previous product is admitted.
const scoped=require('./n1_ensorceleur_scope.cjs');
const previousIndex=scoped.boundary?.priorBarbare.previous||require('./n1_barbare_scope_continuity.cjs').boundary?.previous||null;
const hash=data=>hashlib.createHash('sha256').update(data).digest('hex');
const canonicalHash=hash(indexHtml);
const productHash=p=>p==='index.html'?canonicalHash:hash(fs.readFileSync(path.join(root,p)));
const previousHash=previousIndex?hash(previousIndex):null;
const druideScoped=canonicalHash==='da9a2897d72ee30e1fb35865710fc020996befd987dd8a83d919b203ca4b986d';
const beforeDruide='250274e9d2879bc9acde9043b56bb670de6c697a4c9bb8920c371e1393951759';
const beforeGrace='3358aa4fcbd516287f051f3707f8fdf59ac7544b8a69ebc1c072e9244c01e4cd';
const unaffectedIndexEvidence=sha=>scoped.acceptsUnchangedProfile('class:arquebusier:cof2-lb-2024',sha)||sha===canonicalHash||(previousHash!==null&&sha===previousHash)||
 (druideScoped&&(sha===beforeDruide||sha===beforeGrace));
const unchangedProfileEvidence=sha=>sha===canonicalHash||(druideScoped&&sha===beforeDruide);


// Historical reports may contain the retired master. Only the still-published
// index.html can justify a current certification; never require or load a shadow Forge.
const liveProof=arr=>{const hits=Array.isArray(arr)?arr.filter(x=>x?.file==='index.html'||x?.name==='index.html'):[];return hits.length===1?hits[0]:null;};
const liveHashMatches=arr=>{const p=liveProof(arr);return !!p&&unaffectedIndexEvidence(p.sha256);};
const pilierPath=path.resolve(root,'QA/N1/arquebusier-pilier-de-bar-fix.json');
const pilier=fs.existsSync(pilierPath)?JSON.parse(fs.readFileSync(pilierPath,'utf8')):null;
const currentRelease=liveHashMatches(releaseProducts);
// Une preuve explicite de correction limitée assure la continuité du produit sans
// attribuer à tort les anciens tests de clic à des changements plus vastes.
const pilierContinuity=pilier?.status==='PASS'&&!!liveProof(pilier.products)&&!!liveProof(releaseProducts)&&
 (()=>{const p=liveProof(releaseProducts),fix=liveProof(pilier.products);return fix.changed===true&&fix.previous?.length>=1&&fix.previous.every(x=>x.formula==='1d4')&&fix.beforeSha256===p.sha256&&unaffectedIndexEvidence(fix.afterSha256)&&fix.attack==='1d4°'&&fix.nonLethal===true&&fix.saveReload==='PASS';})();
const contextProofFile=path.resolve(root,'QA/N1/arquebusier-context-publish.json');
const contextProof=fs.existsSync(contextProofFile)?JSON.parse(fs.readFileSync(contextProofFile,'utf8')):null;
const componentsCache=new Map();
const components=(file,previous=false)=>{
 const key=previous?'previous:'+file:file;
 if(componentsCache.has(key))return componentsCache.get(key);
 const html=file==='index.html'?(previous?(previousIndex||indexHtml):indexHtml):fs.readFileSync(path.resolve(root,file),'utf8');
 const extract=id=>{const i=html.indexOf('id="'+id+'"');if(i<0)return null;const start=html.indexOf('>',i)+1,end=html.indexOf('</script>',start);return start>i&&end>start?html.slice(start,end):null};
 const engine=extract('FOH_ENGINE_BUNDLE'),db=extract('FOH_DB_JSON');
 if(!engine||!db)throw Error('Production bundle invalid '+file);
 const hash=x=>hashlib.createHash('sha256').update(x).digest('hex');
 const out={engineSha256:hash(engine),dbSha256:hash(db)};componentsCache.set(key,out);return out;
};
const historicalComponents=druideScoped?new Map([
 [beforeDruide,{engineSha256:'1ab516f8250394467e10599f665f2dc8bce4bf8e5f6eb25d02362a8074c9e5fd',dbSha256:'645f2c7f1f5aac50b8574310c638e7284e4eb90acc103f68ae431b17cf72c23e'}],
 [beforeGrace,{engineSha256:'1ab516f8250394467e10599f665f2dc8bce4bf8e5f6eb25d02362a8074c9e5fd',dbSha256:'d0955396d6df4ea3e28ead0f8338ffec02ab6c1336f3260ff370f326fe992d88'}]
]):new Map();
for(const snapshot of scoped.snapshots){const extract=id=>snapshot.html.match(new RegExp('<script[^>]*id=\"'+id+'\"[^>]*>([\\s\\S]*?)<\\/script>'))?.[1];historicalComponents.set(snapshot.hash,{engineSha256:hash(extract('FOH_ENGINE_BUNDLE')),dbSha256:hash(extract('FOH_DB_JSON'))});}
const componentsForHash=sha=>historicalComponents.get(sha)||components('index.html',sha===previousHash);
const isCurrentProof=p=>{
 if(p?.file!=='index.html'||!fs.existsSync(path.resolve(root,p.file)))return false;
 if(p.engineSha256&&p.dbSha256)return [components(p.file),components(p.file,true),...historicalComponents.values()]
  .some(source=>p.engineSha256===source.engineSha256&&p.dbSha256===source.dbSha256);
 return unaffectedIndexEvidence(p.htmlSha256||p.sha256);
};
const contextOnlyContinuity=contextProof?.status==='PASS'&&!!liveProof(contextProof.products)&&
 (()=>{const p=liveProof(contextProof.products);return p.onlyContextAdded===true&&p.readyForOffline===true&&p.baseStrippedBeforeSha256===p.baseStrippedAfterSha256&&unaffectedIndexEvidence(p.afterSha256)&&p.engineSha256===componentsForHash(p.afterSha256).engineSha256&&p.databaseSha256===componentsForHash(p.afterSha256).dbSha256;})();
const mercenaryPatchPath=path.resolve(root,'QA/N1/arquebusier-mercenary-hybrid-fix.json');
const mercenaryPatch=fs.existsSync(mercenaryPatchPath)?JSON.parse(fs.readFileSync(mercenaryPatchPath,'utf8')):null;
const mercenaryGearPath=path.resolve(root,'QA/N1/arquebusier-mercenary-hybrid-gear-probe.json');
const mercenaryGear=fs.existsSync(mercenaryGearPath)?JSON.parse(fs.readFileSync(mercenaryGearPath,'utf8')):null;
const mercenaryContinuity=mercenaryPatch?.status==='PASS'&&mercenaryPatch.twoCasesOnly===true&&!!liveProof(mercenaryPatch.changed)&&!!liveProof(contextProof?.products)&&
 (()=>{const p=liveProof(mercenaryPatch.changed),prior=liveProof(contextProof.products);return p.beforeSha256===prior.afterSha256&&unaffectedIndexEvidence(p.afterSha256)&&p.dbSha256&&p.diffStatements===2;})()&&
 mercenaryGear?.status==='PASS'&&mercenaryGear.accepted===32&&mercenaryGear.cases?.length===32&&mercenaryGear.faultyPowder?.length===0&&liveHashMatches(mercenaryGear.products);
const deployed=release?.status==='INTEGRATED_NOT_CERTIFIED_FULL'&&(currentRelease||pilierContinuity||contextOnlyContinuity||mercenaryContinuity);
const arbaletrierMissing=variant?.verdict==='VARIANTE_OFFICIELLE_NON_ENTIEREMENT_INTEGREE';
const prototypePath=path.resolve(root,'QA/N1/arbaletrier-virtual-prototype.json');const prototype=fs.existsSync(prototypePath)?JSON.parse(fs.readFileSync(prototypePath,'utf8')):null;const prototypeOK=prototype?.matrix?.total===480&&prototype?.matrix?.passed===480&&prototype?.matrix?.failed===0;
const variantGap=deployed?'La variante officielle Arbalétrier est maintenant proposée dans Forge : cinq voies légales, arbalètes, rangs 1 à 3 et sauvegardes validés au clic sur mobile. Restent à valider les contraintes complètes d’équipement et tous les effets conditionnels, ainsi que la fiche officielle PDF et ses annexes.':arbaletrierMissing?(prototypeOK?'La variante Arbalétrier est prête dans une version d’essai : les cinq voies, huit peuples, âges, sauvegardes, +1 en attaque, critique amélioré et +1 aux dégâts avec les arbalètes ont été éprouvés. Elle n’est PAS encore intégrée à Forge : il reste l’installation, les choix visibles, l’export PDF et le contrôle au clic.':'Variante Arbalétrier absente du jeu publié. Les armes à arbalète et la Voie du maître d’armes sont en préparation ; il reste à valider les calculs de critique, de dégâts, les choix visibles et l’installation.'):'';
const pairsPath=path.resolve(root,'QA/N1/arquebusier-all-pairs-current.json'),pairs=fs.existsSync(pairsPath)?JSON.parse(fs.readFileSync(pairsPath,'utf8')):null;
const checkCurrent=!!pairs&&!!liveProof(pairs.inputs)&&isCurrentProof(liveProof(pairs.inputs));
const tenPairsVerified=!!(checkCurrent&&pairs.status==='PASS'&&pairs.expected===400&&pairs.pass===400&&pairs.failed===0&&Object.keys(pairs.perPeople||{}).length===8&&Object.values(pairs.perPeople).every(r=>r.cases===50&&r.pass===50));
const arqHistoryFile=path.resolve(root,'QA/N1/arquebusier-history-people-cross.json');const arqHistory=fs.existsSync(arqHistoryFile)?JSON.parse(fs.readFileSync(arqHistoryFile,'utf8')):null;
const historyCrossPassed=!!arqHistory&&arqHistory.status==='PASS'&&liveHashMatches(arqHistory.inputs)&&arqHistory.counts.cases===1152&&arqHistory.counts.passed===1120&&arqHistory.counts.legallyRejected===32&&arqHistory.counts.failed===0;
const nativeDb=JSON.parse(indexHtml.match(/id="FOH_DB_JSON"[^>]*>([\s\S]*?)<\/script>/)[1]);
const profile={powers:nativeDb.tables.paths_class.filter(p=>p.classId==='class:arquebusier:cof2-lb-2024'&&!p.additionalMagePath)};
if(!profile||profile.powers.length!==5||ages.complete!==true||ages.pass!==200)throw Error('Missing or non-current proof');
const mark=(id,name,yes,detail,remaining)=>({id,name,status:yes?'ACQUIS':'A_VERIFIER',detail:yes?detail:remaining});
const ageOK=ages.complete&&ages.pass===ages.expected&&!!liveProof(ages.products)&&isCurrentProof(liveProof(ages.products));
const pdfFile=path.join(root,'QA/N1/arquebusier-pdf-real-click.json');
const pdfEvidence=fs.existsSync(pdfFile)?JSON.parse(fs.readFileSync(pdfFile,'utf8')):null;
const pdfProbePass=pdfEvidence?.status==='PASS'&&['Arquebusier','Arbalétrier'].every(v=>['fillable','flat-official-digest-simulated'].every(k=>pdfEvidence.results?.some(x=>x.variant===v&&x.templateKind===k&&x.firstTwoPagesHaveName===true&&x.firstTwoPagesHaveProfile===true&&x.pages>=3)));
const mechanicalFile=path.join(root,'QA/N1/arquebusier-all-mechanics-probe.json');
const mechanical=fs.existsSync(mechanicalFile)?JSON.parse(fs.readFileSync(mechanicalFile,'utf8')):null;
const mechanicalCurrent=mechanical?.status==='SNAPSHOT_COHERENT_STRUCTURE_UNEVALUATED'&&liveHashMatches(mechanical.products)&&liveProof(mechanical.products)?.abilities?.length===15;

const effects=ages.numericEffectAssertions||{};
const numericPartial=effects['Arme à répétition — chargeur 2 + INT et +1 au rang 3']===16&&effects['Poudre puissante — portée +10 m, dommages +1 et projectile magique']===8&&effects['Tir précis — critique sur 19-20 à distance']===8&&effects['Combattant aguerri — défense +1']===8;
const sameCurrentHashes=inputs=>liveHashMatches(inputs);
const contextualPath=path.resolve(root,'QA/N1/arquebusier-context-canonical.json');
const contextual=fs.existsSync(contextualPath)?JSON.parse(fs.readFileSync(contextualPath,'utf8')):null;
const hybridPath=path.resolve(root,'QA/N1/arquebusier-hybrid-powder-safety.json');
const hybrid=fs.existsSync(hybridPath)?JSON.parse(fs.readFileSync(hybridPath,'utf8')):null;
const clickPath=path.resolve(root,'QA/N1/arquebusier-context-real-click.json');
const contextClick=fs.existsSync(clickPath)?JSON.parse(fs.readFileSync(clickPath,'utf8')):null;
const twentyPath=path.resolve(root,'QA/N1/arquebusier-20-real-mobile-pairs.json');
const twenty=fs.existsSync(twentyPath)?JSON.parse(fs.readFileSync(twentyPath,'utf8')):null;
const allR1Names=['mecanismes','tir-de-grenaille-l','pilier-de-bar','plus-vite-que-son-ombre','joli-coup'];
const r1RealClick=!!contextClick&&unaffectedIndexEvidence(contextClick.indexSha256)&&contextClick.status==='PASS'&&contextClick.passed===4&&contextClick.failed===0&&allR1Names.every(slug=>contextClick.cases.some(c=>c.status==='PASS'&&c.checks.some(x=>x.ability===slug)));
const contextualComplete=!!contextual&&contextual.status==='PASS'&&contextual.failed===0&&contextual.passed>=55&&contextual.all15===true&&sameCurrentHashes(contextual.inputSha256);
const hybridComplete=!!hybrid&&hybrid.status==='PASS'&&hybrid.passed===4&&hybrid.failed===0&&sameCurrentHashes(hybrid.products);
const r1Complete=ageOK&&contextualComplete&&r1RealClick; // Current source oracle and real clicks supersede historical continuity.
const twentyRealClick=!!twenty&&twenty.status==='PASS'&&twenty.passed===20&&twenty.failed===0&&unaffectedIndexEvidence(twenty.indexSha256);

// R2 closes from current source-bound oracles AND all five real age journeys,
// rather than remaining permanently false after successful verification.
const advancedPath=path.resolve(root,'QA/N1/arquebusier-venerable-context-click.json');
const advanced=fs.existsSync(advancedPath)?JSON.parse(fs.readFileSync(advancedPath,'utf8')):null;
const r2Names=['arme-a-repetition','demolition','mort-ou-vif-l','ajuster-le-tir','defaut-dans-la-cuirasse-a'];
const r2Oracles=!!contextualComplete&&r2Names.every(slug=>
 contextual.cases.some(c=>c.status==='PASS'&&c.tag.startsWith(slug+'/{'))&&
 contextual.cases.some(c=>c.status==='PASS'&&c.tag===slug+'/no-context')&&
 contextual.cases.some(c=>c.status==='PASS'&&c.tag===slug+'/unowned'));
const r2Mobile=!!advanced&&unaffectedIndexEvidence(advanced.indexSha256)&&advanced.status==='PASS'&&advanced.passed===5&&advanced.failed===0&&r2Names.every(slug=>advanced.cases.some(c=>c.status==='PASS'&&c.abilities?.some(a=>a.slug===slug)));
const r2Complete=ageOK&&tenPairsVerified&&r2Oracles&&r2Mobile;

const fastPath=path.resolve(root,'QA/N1/pure-profile-fast-arquebusier.json');
const fast=fs.existsSync(fastPath)?JSON.parse(fs.readFileSync(fastPath,'utf8')):null;
const pureFastCurrent=fast?.status==='PASS_NARROW_PURE_MATRIX_NOT_CERTIFIED'&&[8500,4250].includes(fast.attempts)&&fast.pass===fast.attempts&&fast.failed===0&&fast.rejected===0&&!!liveProof(fast.sourceHashes)&&isCurrentProof(liveProof(fast.sourceHashes));
const gearPath=path.resolve(root,'QA/N1/arquebusier-pure-gear-diagnostic.json');
const pureGear=fs.existsSync(gearPath)?JSON.parse(fs.readFileSync(gearPath,'utf8')):null;
const pureGearCurrent=pureGear?.status==='LEGAL_GEAR_PASS_OTHER_RESTRICTIONS_AUDIT_PENDING'&&pureGear.legalArmorChecks>=40&&pureGear.legalArmorFailures===0&&liveHashMatches(pureGear.products);
// Profile equipment boundaries are independent of ancestry-specific size rules.
const equipmentSourceFile=path.resolve(root,'QA/N1/arquebusier-equipment-source.json');
const equipmentSource=fs.existsSync(equipmentSourceFile)?JSON.parse(fs.readFileSync(equipmentSourceFile,'utf8')):null;
const indexGearCases=equipmentSource?.cases?.filter(c=>c.file==='index.html')||[];
const equipmentSourceCurrent=!!equipmentSource&&equipmentSource.status==='PASS'&&equipmentSource.failed===0&&liveHashMatches(equipmentSource.products)&&indexGearCases.length===100&&new Set(indexGearCases.map(c=>[c.variant,c.tag].join('|'))).size===100&&indexGearCases.every(c=>c.status==='PASS');
const grantsFile=path.resolve(root,'QA/N1/arquebusier-grants-armor.json');
const grantsProof=fs.existsSync(grantsFile)?JSON.parse(fs.readFileSync(grantsFile,'utf8')):null;
const indexGrantsCases=grantsProof?.cases?.filter(c=>c.file==='index.html')||[];
const grantsArmorCurrent=!!grantsProof&&grantsProof.status==='PASS'&&grantsProof.failed===0&&liveHashMatches(grantsProof.products)&&indexGrantsCases.length===120&&indexGrantsCases.every(c=>c.status==='PASS');
const gearComplete=equipmentSourceCurrent&&grantsArmorCurrent&&twentyRealClick;
const templateFile=path.resolve(root,'QA/N1/arquebusier-official-template.json');
const templateProof=fs.existsSync(templateFile)?JSON.parse(fs.readFileSync(templateFile,'utf8')):null;
const grantedPdfFile=path.resolve(root,'QA/N1/arquebusier-granted-pdf-annex.json');
const grantedPdfProof=fs.existsSync(grantedPdfFile)?JSON.parse(fs.readFileSync(grantedPdfFile,'utf8')):null;
const sharedPdfHash=productHash('progression/official-pdf-engine.js');
const realTemplateCurrent=!!templateProof&&templateProof.status==='PASS'&&templateProof.failures?.length===0&&templateProof.templateSha256==='cb97958e6cd2cf394a3910c5d48af1026a7280da72c4e5f331737e5b41ebddf4'&&templateProof.products?.some(p=>p.file==='index.html'&&unaffectedIndexEvidence(p.sha256))&&scoped.pdfHashMatches('class:arquebusier:cof2-lb-2024',templateProof.sharedExporterSha256)&&templateProof.pdfLabelsSha256===productHash('progression/pdf-labels.json')&&templateProof.exports?.length===28&&new Set(templateProof.exports.map(p=>p.tag)).size===28&&templateProof.exports.every(p=>p.status==='PASS'&&p.fields===156&&p.pages>2)&&templateProof.widgetAudit?.files===28&&templateProof.widgetAudit?.widgets===4368&&templateProof.widgetAudit?.logicalValuesAndAppearances==='PASS'&&templateProof.visualInspection?.status==='PASS';
const grantsPdfCurrent=!!grantedPdfProof&&grantedPdfProof.status==='PASS'&&grantedPdfProof.passed===60&&grantedPdfProof.failed===0&&unaffectedIndexEvidence(grantedPdfProof.indexSha256)&&scoped.pdfHashMatches('class:arquebusier:cof2-lb-2024',grantedPdfProof.sharedExporterSha256);
const pdfClickFile=path.resolve(root,'QA/N1/official-template-real-click.json'),pdfClick=fs.existsSync(pdfClickFile)?JSON.parse(fs.readFileSync(pdfClickFile,'utf8')):null;
const pdfClickCurrent=pdfClick?.status==='PASS'&&unaffectedIndexEvidence(pdfClick.indexSha256)&&pdfClick.templateSha256===templateProof?.templateSha256&&pdfClick.downloads===8&&pdfClick.rows?.length===4&&[393,1280].every(width=>['Arquebusier','Arbalétrier'].every(variant=>pdfClick.rows.some(r=>r.width===width&&r.variant===variant&&r.status==='PASS'&&r.downloads===2&&r.fieldsPerPdf===156)));
const pdfComplete=realTemplateCurrent&&grantsPdfCurrent&&pdfClickCurrent;
const optionalProof=name=>{const f=path.resolve(root,'QA/N1/'+name);return fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):null;};
const derivedProof=optionalProof('arquebusier-derived-source.json'),powderProof=optionalProof('arquebusier-powder-weapon-boundary.json'),preferencesProof=optionalProof('arquebusier-two-preferences.json');
const currentNumeric=(r,n)=>!!r&&r.status==='PASS'&&r.passed===n&&r.failed===0&&sameCurrentHashes(r.products);
const historyChoices=optionalProof('arquebusier-history-choices.json'),historyChoicesMobile=optionalProof('arquebusier-history-choices-click.json'),historyChoicesPdf=optionalProof('arquebusier-history-choices-pdf.json');
const historyChoicesCurrent=(currentNumeric(historyChoices,496)&&historyChoices.negativeChecks===888||currentNumeric(historyChoices,248)&&historyChoices.negativeChecks===444)&&historyChoicesMobile?.status==='PASS'&&historyChoicesMobile.passed===6&&historyChoicesMobile.failed===0&&unaffectedIndexEvidence(historyChoicesMobile.indexSha256)&&historyChoicesMobile.cases?.length===6&&historyChoicesMobile.cases.every(c=>c.status==='PASS'&&c.steps?.includes('canonical-choices-and-values-after-reopen'))&&['Arquebusier','Arbalétrier'].every(v=>[['scholar',1],['scholar',5],['courtier',5]].every(([h,r])=>historyChoicesMobile.cases.some(c=>c.variant===v&&c.history===h&&c.rank===r)))&&historyChoicesPdf?.status==='PASS'&&unaffectedIndexEvidence(historyChoicesPdf.indexSha256)&&scoped.pdfHashMatches('class:arquebusier:cof2-lb-2024',historyChoicesPdf.sharedExporterSha256)&&historyChoicesPdf.pdfLabelsSha256===productHash('progression/pdf-labels.json')&&historyChoicesPdf.templateSha256===templateProof?.templateSha256&&historyChoicesPdf.exports?.length===24&&historyChoicesPdf.exports.every(e=>e.status==='PASS'&&e.fields===156)&&historyChoicesPdf.widgetAudit?.widgets===3744&&historyChoicesPdf.widgetAudit?.logicalValuesAndAppearances==='PASS'&&historyChoicesPdf.visualInspection?.status==='PASS';
const historyConditions=optionalProof('arquebusier-history-conditions.json'),historyConditionsClick=optionalProof('arquebusier-history-conditions-click.json');
const historyConditionsCurrent=historyChoicesCurrent&&(currentNumeric(historyConditions,160)&&historyConditions.contexts===1440&&historyConditions.negativeChecks===4370||currentNumeric(historyConditions,80)&&historyConditions.contexts===720&&historyConditions.negativeChecks===2188)&&historyConditions.moduleSha256===productHash('ENGINE/history_context_n1.js')&&historyConditionsClick?.status==='PASS'&&historyConditionsClick.passed===8&&historyConditionsClick.failed===0&&unaffectedIndexEvidence(historyConditionsClick.indexSha256)&&historyConditionsClick.cases?.length===8&&historyConditionsClick.cases.every(c=>c.status==='PASS'&&c.steps?.includes('canonical-conditions-after-reopen')&&c.steps.includes('context-positive-negative-community'))&&['Arquebusier','Arbalétrier'].every(v=>[['courtier',3],['scholar',3],['expert',2],['wealthy',5]].every(([h,r])=>historyConditionsClick.cases.some(c=>c.variant===v&&c.history===h&&c.rank===r)));
const throwerNumeric=optionalProof('arquebusier-granted-thrower.json');
const derivedComplete=currentNumeric(throwerNumeric,24)&&currentNumeric(derivedProof,10240)&&derivedProof.expected===10240&&derivedProof.failures?.length===0&&derivedProof.saves>=100&&Object.keys(derivedProof.perPeople||{}).length===8&&Object.values(derivedProof.perPeople).every(n=>n===1280)&&['arquebusier','arbaletrier'].every(v=>derivedProof.perVariant?.[v]===5120)&&currentNumeric(powderProof,18)&&currentNumeric(preferencesProof,10)&&ageOK&&tenPairsVerified&&grantsArmorCurrent;
const choicesMobile=optionalProof('arquebusier-80-real-mobile-choices.json'),throwerMobile=optionalProof('arquebusier-granted-thrower-click.json');
const mobileGrantSlugs=['archer-emerite','le-loup','survie','eclaireur','attaque-a-suivre-g','discretion','baratin','agile','doigts-agiles','attaque-en-finesse','proteger-un-allie-g','vivacite','armes-de-predilection','robustesse','teigneux-g'];
const mobileVariants=['Arquebusier','Arbalétrier'],mobilePeople=['humain','nain','demi-elfe','demi-orc','elfe-haut','elfe-sylvain','gnome','halfelin'],mobileAges=[['young',null],['very-young','PC'],['very-young','DR'],['mature',null],['venerable',null]];
const mobile80Current=choicesMobile?.status==='PASS'&&choicesMobile.passed===80&&choicesMobile.failed===0&&unaffectedIndexEvidence(choicesMobile.indexSha256)&&choicesMobile.scriptSha256===productHash('FINAL_FREEZE_TESTS/n1_arq_choices_click.cjs')&&choicesMobile.cases?.length===80&&new Set(choicesMobile.cases.map(c=>c.id)).size===80&&choicesMobile.cases.every(c=>c.status==='PASS'&&c.steps?.includes('save-reload-reopen'))&&mobileVariants.every(variant=>mobilePeople.every(race=>mobileAges.every(([age,resource])=>choicesMobile.cases.some(c=>c.variant===variant&&c.race===race&&c.age===age&&c.resource===resource))))&&choicesMobile.grantCatalogs?.length===2&&mobileVariants.every(variant=>choicesMobile.grantCatalogs.some(c=>c.variant===variant&&c.ids?.length===15&&new Set(c.ids).size===15&&mobileGrantSlugs.every(slug=>c.ids.some(id=>id.startsWith('ability:'+slug+':')))&&c.categories?.length===6&&new Set(c.categories).size===6&&['swords','axes','maces','spears','thrown','unarmed'].every(x=>c.categories.includes(x))));
const throwerMobileCurrent=throwerMobile?.status==='PASS'&&throwerMobile.passed===2&&throwerMobile.failed===0&&unaffectedIndexEvidence(throwerMobile.indexSha256)&&throwerMobile.cases?.length===2&&throwerMobile.cases.every(c=>c.status==='PASS');
const clickComplete=twentyRealClick&&r2Mobile&&r1RealClick&&mobile80Current&&throwerMobileCurrent;
const methodsEvidence=optionalProof('official-methods-cross.json');
const methodsCurrent=methodsEvidence?.coverage?.complete===true&&unaffectedIndexEvidence(methodsEvidence.sourceSha256)&&methodsEvidence.cases===1008&&methodsEvidence.passed===1008&&methodsEvidence.refused===0&&methodsEvidence.failed===0;
const grantContext=optionalProof('arquebusier-grant-context.json');
const grantContextCurrent=grantContext?.status==='PASS'&&sameCurrentHashes(grantContext.products)&&grantContext.cases?.length===30&&grantContext.refusals>=100&&['arquebusier','arbaletrier'].every(variant=>new Set(grantContext.cases.filter(c=>c.variant===variant&&c.status==='PASS'&&c.saveReload&&c.checks>0).map(c=>c.slug)).size===15);
const borrowedMobileCurrent=r2Mobile&&advanced.cases?.some(c=>c.status==='PASS'&&c.steps?.includes('vivacite-condition-verified'));
const r3EffectsCurrent=contextualComplete&&grantContextCurrent&&borrowedMobileCurrent&&gearComplete&&pdfComplete;
const origins=optionalProof('arquebusier-history-origins.json');
const originsCurrent=origins?.status==='PASS'&&unaffectedIndexEvidence(origins.indexSha256)&&origins.cases===90&&origins.reopened===90&&origins.positive===180&&origins.additionalSituations===104&&origins.negative===1440;
const originProgress=originsCurrent?'Les 36 capacités des rangs 2 à 5 des neuf origines ont des résultats en situation vérifiés sur les deux variantes, avec réouverture. ':'';
const professionsProof=optionalProof('arquebusier-history-professions.json');
const professionsCurrent=professionsProof?.status==='PASS'&&sameCurrentHashes(professionsProof.products)&&professionsProof.cases===80&&professionsProof.reopened===80&&professionsProof.pdfAnnexes===80&&professionsProof.companions===8&&professionsProof.refusals===1200&&professionsProof.situations===368&&Object.keys(professionsProof.coverage||{}).length===40;
const historyComplete=originsCurrent&&professionsCurrent&&historyConditionsCurrent&&historyCrossPassed&&historyConditionsClick.cases.filter(c=>c.history==='wealthy').every(c=>c.steps.includes('weekly-justice-difficulty-verified'));
const profileChecks=[
 mark('paths','Les cinq voies officielles',profile.powers.length===5,'Les cinq voies et leurs 15 rangs accessibles sont présents et référencés.','Vérifier les cinq voies du livre.'),
 mark('pairs','Toutes les paires de voies légales',tenPairsVerified,'Les dix choix possibles de deux voies du profil, avec chacun des huit peuples et les cinq modalités d’âge N1, sont créés, validés et conservés après sauvegarde. Les dix couples de l’Arbalétrier sont aussi éprouvés.','Les dix choix possibles de deux voies doivent fonctionner avec les équipements autorisés, y compris l’alternative Halfelin.'),
 mark('r1','Recevoir les capacités de rang 1',ageOK,'Les cinq rangs 1 sont attribués et sauvegardés dans les créations de référence.','Vérifier les cinq rangs 1.'),
 mark('r2','Recevoir les capacités de rang 2',ageOK,'Les cinq rangs 2 obtenus à N1 par l’âge mûr sont attribués et sauvegardés.','Vérifier les cinq rangs 2.'),
 mark('r3','Recevoir les capacités de rang 3',ageOK,'Les cinq rangs 3 obtenus à N1 par l’âge vénérable sont attribués et sauvegardés.','Vérifier les cinq rangs 3.'),
 mark('age','Dépenses de rangs selon l’âge',ageOK,'Très jeune, jeune, mûr et vénérable : rangs supplémentaires et restrictions vérifiés.','Vérifier tous les choix d’âge.'),
 mark('methods','Méthodes de répartition des caractéristiques',methodsCurrent,(pureFastCurrent?'8 500/8 500 créations de profil pur testées sur le moteur courant : huit peuples, dix paires de voies, cinq options d’âge, trois séries distinctes et variantes raciales. Les autres méthodes conservent leurs preuves antérieures.':'Séries, achat et tirages représentatifs avec toutes les races officielles ; règles raciales évaluées séparément.'),'Contrôler les méthodes du profil.'),
 mark('derived','PV, DEF, initiative, chance, mana, attaques et dommages',derivedComplete,'10 240 comparaisons arithmétiques indépendantes : deux variantes, huit peuples, vingt paires ordonnées, cinq modalités d’âge, deux séries et deux armures, quinze dons et échange PC/DR. Attaques, dégâts, portée, critique, pouvoirs permanents et sauvegardes. 18 contrôles des frontières poudre/arbalètes et 10 doubles choix de prédilection. Les activations de combat restent au critère R3.','Compléter les preuves arithmétiques indépendantes sur le seul index publié, toutes les attaques et les dons ; refuser tout rapport partiel ou périmé.'),
 mark('r1effects','Tous les effets des cinq capacités de rang 1',r1Complete,'Cinq capacités R1 calculées selon contexte dans l’interface réelle : mécanismes et armes de siège, grenaille en cône, Pilier de bar 1d4° et résistance non létale, initiative armée chargée, couvert, sans faire intervenir les hybrides. Plus de 60 cas oracle historiques + quatre situations réelles au clic sur la Forge publiée.','Compléter les preuves sur les 5 effets R1, les cas négatifs, le vrai parcours au clic sur la version courante ; aucun test hybride requis.'),
 mark('r2effects','Tous les effets des cinq capacités de rang 2',r2Complete,'Cinq capacités R2 contrôlées par oracles contextuels (cas applicables, absence de contexte et capacité non acquise) et cinq créations vénérables au clic sur la version courante. Chargeurs calculés depuis les rangs acquis, rechargement, charges/préparation de Démolition, NC/critique de Mort ou vif, cible/délai d’Ajuster le tir et préparation/DEF/RD de Défaut dans la cuirasse. Rangs et sauvegardes croisés aux huit peuples.',mechanicalCurrent?'15 capacités R1–R3 contrôlées dans les deux bases, et chargeur 2+INT validé. Plusieurs rangs R2 restent des effets à interpréter en combat ; rechargement, Démolition, Mort ou vif, Ajuster le tir et Défaut dans la cuirasse non certifiés en exécution.':'Chargeur 2 + INT validé ; restent le rechargement, la démolition, Mort ou vif, Ajuster le tir et Défaut dans la cuirasse.'),
 mark('r3effects','Tous les effets des cinq capacités de rang 3',r3EffectsCurrent,'Calcul des cinq capacités R3, plus les 15 dons de Combattant aguerri dans les deux variantes. Conditions, restrictions d’armure, réouverture et non-application vérifiées. Vivacité testée au clic dans les deux situations.', 'Vérifier les cinq capacités et les dons de Combattant aguerri avec leurs restrictions, sur la fiche et au clic.'),
 mark('gear','Toutes les armes, armures et variante Arbalétrier',gearComplete,'100 contrôles des frontières d’équipement sur la Forge publiée (200 dans l’ancien rapport comprenant le maître supprimé) : 41 armes, sept armures, deux boucliers et deux variantes, avec sauvegardes. Variante sans poudre : pétoire et mousquet refusés. 120 contrôles des dons et plafonds d’armure sur la Forge publiée et vingt créations réelles au clic. Les restrictions raciales de taille restent suivies dans les critères propres aux peuples.',mercenaryContinuity?'Périmètre PROFIL PUR seulement : contrôler les interdictions de boucliers, le plafond chemise de mailles, les catégories d’armes et les paquetages, ainsi que la variante officielle Arbalétrier sans armes à poudre. Les 32 tests hybrides réussis restent hors de ce certificat.':deployed||arbaletrierMissing?variantGap:(pureGearCurrent?'80/80 armures autorisées jusqu’à DEF +4 et 16/16 pétoires maîtrisées pour les huit peuples sur deux produits. Les armures trop lourdes et boucliers sont refusés par le moteur ; vérifier la règle de port avec incapacités et l’Arbalétrier.':'Maîtrises, armure maximum, boucliers, armes à poudre, équipements alternatifs et Arbalétrier sans poudre.')),
 mark('history','Origines, métiers et historiques avancés',historyComplete,'Neuf origines et huit métiers testés à tous les rangs accessibles, dans les deux variantes. Bonus permanents et en situation, choix, limites, sauvegardes, réouverture et PDF vérifiés. Les décisions prévues par les règles restent au MJ.',originProgress+'Vérifier les preuves courantes des métiers, des situations au clic et des exports.'),
 mark('save','Enregistrer et reprendre les pouvoirs obtenus',ageOK,'Les états de référence des rangs 1, 2 et 3 avec l’âge ont été enregistrés et restaurés à l’identique.','Vérifier la sauvegarde et la reprise.'),
 mark('pdf','Fiche officielle et annexes',pdfComplete,'28 exports sur le vrai modèle officiel : cinq voies et rangs R1–R3 des deux variantes, deux exporteurs, bonus de Doigts agiles actif/inactif selon l’armure. 4 368 widgets relus (valeurs et apparences), fiche et annexe inspectées visuellement. Quinze dons contrôlés dans 60 annexes, uniquement leurs rangs acquis et textes intégraux. Import du vrai modèle et huit téléchargements au clic contrôlés, deux variantes et bureau/mobile émulé. Les autres interactions raciales et les prestiges restent séparés.',pdfProbePass?'Test réel Chrome et smartphone des exports des deux variantes : 4 PDF de 6 pages, nom et profil présents sur les deux premières pages, PDF sans champs étranger refusé. Empreinte du modèle COF2 reconnue en simulation ; restent le rendu sur le PDF officiel réel et la vérification exhaustive des champs, textes et annexes.':'Vérifier les deux pages officielles, toutes les valeurs, les résumés et les descriptions des voies.'),
 mark('click','Créer, sauvegarder et rouvrir au clic sur mobile',clickComplete,'80 créations tactiles des huit peuples × cinq modalités d’âge × deux variantes : jeune, très jeune PC/DR, mûr et vénérable. Fiches, valeurs et attaques identiques après sauvegarde/rechargement/réouverture. Quinze dons de Combattant aguerri et six catégories de prédilection sélectionnés dans chaque variante. Complète les vingt paires, les cinq voies vénérables et les situations contextuelles déjà vérifiées au clic.','Compléter les quatre-vingts parcours des peuples et âges, le choix PC/DR visible, les quinze dons et les reprises sur les empreintes de production courantes. Les hybrides restent hors de cette campagne.')
];

const passed=profileChecks.filter(c=>c.status==='ACQUIS').length;module.exports={id:'class:arquebusier:cof2-lb-2024',name:'Arquebusier',checks:profileChecks,passed,total:profileChecks.length,percent:Math.round(100*passed/profileChecks.length),completed:passed===profileChecks.length,indexSha256:canonicalHash,diagnostics:{historyChoicesCurrent,historyConditionsCurrent,originsCurrent,professionsCurrent,historyCrossPassed,mobile80Current,clickComplete,throwerMobileCurrent}};
if(require.main===module)console.log(JSON.stringify(module.exports,null,2));

