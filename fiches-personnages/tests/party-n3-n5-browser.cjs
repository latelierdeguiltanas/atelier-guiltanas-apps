'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const {scenarios,preserved}=require('./party-n3-n5.cjs'),{S,memory}=require('./chain-levels.cjs'),{complete}=require('./universal-paths.cjs'),L=require('../library'),clone=x=>JSON.parse(JSON.stringify(x));
const base='http://127.0.0.1:4173',out=path.resolve(__dirname,'../../forge-of-heroes/QA/party-n3-n5-browser');
async function choices(root){if(!await root.locator('#choices[open]').count())return;
 for(let pass=0;pass<3;pass++)for(let i=0;i<await root.locator('#choice-fields fieldset').count();i++){
  const field=root.locator('#choice-fields fieldset').nth(i),select=field.locator('select');
  if(await select.count()){const v=await select.evaluate(e=>({multiple:e.multiple,value:e.value,selected:[...e.selectedOptions].map(o=>o.value),options:[...e.options].filter(o=>o.value&&!o.disabled).map(o=>o.value)}));if(v.multiple&&!v.selected.length)await select.selectOption(v.options.slice(0,1));else if(!v.multiple&&!v.value){assert(v.options.length,'Choix sans option');await select.selectOption(v.options[0]);}}
 }
 await root.locator('#choice-form button[type=submit]').click();if(await root.locator('#choices[open]').count())throw Error('Choix refusé : '+await root.locator('#choice-error').innerText());
}
async function pick(root,p){const details=root.locator('details[data-path="'+p.pathId+'"]');if(await details.getAttribute('open')===null)await details.locator(':scope>summary').click();await details.locator('[data-pick][data-rank="'+p.rank+'"]').click();await choices(root);}
async function run(){fs.mkdirSync(out,{recursive:true});const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox']}),results=[];try{
 const references=scenarios();
 for(const theme of ['light','dark'])for(const spec of [...references,{...references[0],direct:true},{...references[3],racial:true,plans:{...references[3].plans,5:[{pathId:'path:voie-du-drakonide:compagnon-cof2',rank:4}]}}]){
  const caseName=spec.key+(spec.racial?'-racial':'')+(spec.direct?'-direct':'')+'-'+theme;
  const context=await browser.newContext({viewport:{width:393,height:852},colorScheme:theme,serviceWorkers:'allow'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.goto(base+'/fiches-personnages/');await page.evaluate(e=>FOHPlayerLibrary.restore({format:'GUILTANAS_PLAYER_LIBRARY',version:1,entries:{[e.id]:e}}),spec.entry);
   const individual=!spec.direct&&['barbare','chevalier-pretre'].includes(spec.key),url=individual?base+'/fiches-installations/01/?hero='+encodeURIComponent(spec.entry.id):base+'/fiches-personnages/?hero='+encodeURIComponent(spec.entry.id);
   await page.goto(url);const root=individual?page.frameLocator('#sheet'):page,content=()=>individual?page.frames().find(f=>f.parentFrame()===page.mainFrame()):page;
   const storage=memory();L.restore({format:'GUILTANAS_PLAYER_LIBRARY',version:1,entries:{[spec.entry.id]:clone(spec.entry)}},{storage});let expected=clone(spec.entry),rec=S.begin(expected,storage);
   await root.frameLocator('#sheet').locator('.identity h1').waitFor();assert.equal(await root.frameLocator('#sheet').locator('.level b').innerText(),'3');
   if(spec.key==='barbare')assert.equal(await root.frameLocator('#sheet').locator('#resources .resource').filter({hasText:'Défense'}).locator('b').innerText(),'10');
   if(spec.key==='chevalier-pretre'){const rd=root.frameLocator('#sheet').locator('#resources [data-rd-value]');assert.equal(await rd.getAttribute('data-rd-value'),'3');assert.equal(await rd.getAttribute('data-rd-types'),'fire');}
   for(const level of [4,5]){
    await root.locator('#play-level-up').click();await root.locator('#workspace:not([hidden])').waitFor();assert.equal(new URL(content().url()).searchParams.get('hero'),spec.entry.id);assert.match(await root.locator('#level-label').innerText(),new RegExp('Niveau '+(level-1)+' acquis'));
    if(level===4)assert.equal(await root.locator('[data-pick="'+spec.focus+'"][data-rank="4"]').isEnabled(),false);
    for(const p of spec.plans[level])await pick(root,p);assert.equal(await root.locator('#validate-level').isEnabled(),true);
    if(level===5)await page.screenshot({path:path.join(out,caseName+'-niveau5.png'),fullPage:true});
    const outcome=S.commit(rec,complete(rec,clone(spec.plans[level])),storage,expected.revision);expected=outcome.entry;rec=S.begin(expected,storage);
    await root.locator('#validate-level').click();await root.frameLocator('#sheet').locator('.level b').waitFor();assert.equal(await root.frameLocator('#sheet').locator('.level b').innerText(),String(level));
    await page.reload();await root.frameLocator('#sheet').locator('.level b').waitFor();assert.equal(await root.frameLocator('#sheet').locator('.level b').innerText(),String(level));
    const saved=await content().evaluate(id=>FOHPlayerLibrary.read().data.entries[id],spec.entry.id);assert.equal(saved.character.level,level);assert.deepEqual(saved.character.stats,expected.character.stats);assert.deepEqual(saved.character.combat,expected.character.combat);preserved(spec.entry,saved);
    const hp=(await root.frameLocator('#sheet').locator('#resources').innerText()).replace(/\s/g,'');assert(hp.includes(saved.play.hp+'/'+saved.character.combat.pvMax),'PV acquis visibles après rechargement');
    if(spec.key==='chevalier-pretre'){const rd=root.frameLocator('#sheet').locator('#resources [data-rd-value]');assert.equal(await rd.getAttribute('data-rd-value'),spec.racial&&level===5?'4':'3');assert.equal(await rd.getAttribute('data-rd-types'),'fire');assert.match(await rd.innerText(),/Écailles robustes/);if(level===5)await page.screenshot({path:path.join(out,caseName+'-fiche.png'),fullPage:true});}
    if(spec.key==='barbare'){const f=root.frameLocator('#sheet'),def=f.locator('#resources .resource').filter({hasText:'Défense'});assert.equal(await def.locator('b').innerText(),'11');assert.match(await def.locator('em').innerText(),/Réflexes éclair \+1/);await f.locator('[data-view=complete]').click();const init=f.locator('#resources .resource').filter({hasText:'Initiative'});assert.equal(await init.locator('b').innerText(),'14');assert.match(await init.locator('em').innerText(),/Réflexes éclair \+3/);await f.locator('[data-view=simple]').click();}
   }
   assert.deepEqual(errors,[]);results.push({configuration:spec.key,theme,individual,source:'synthetic reference',racialProgression:!!spec.racial,sourceLevel:3,finalLevel:5,reloads:2,resourcesAndPlayPreserved:true,status:'PASS'});console.log('PASS clics mobile N3 → N4 → N5 :',caseName);
  }finally{await context.close();}
 }
 }finally{await browser.close();fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({schema:'FOH_PARTY_3_5_BROWSER_V1',scope:'Synthetic N3 copies, mobile light/dark, direct and individual installation, two level-ups and two reloads.',results},null,2)+'\n');}}
run().catch(e=>{console.error(e);process.exitCode=1;});
