'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const {standardState}=require('../../forge-of-heroes/FINAL_FREEZE_TESTS/forge_product_runner'),{db,fixture,S,memory,nextPicks}=require('./chain-levels.cjs'),L=require('../library');
const root=path.resolve(__dirname,'../..'),legacy=require('./fixtures/legacy-player-update.json'),version=fs.readFileSync(path.resolve(__dirname,'../updates.js'),'utf8').match(/const VERSION='([^']+)'/)[1],base='http://127.0.0.1:4174',results=[];
let published=false,workerEdition=0;const missingRequests=[];
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{
 const url=new URL(req.url,base);let file=decodeURIComponent(url.pathname);if(file.endsWith('/'))file+='index.html';const full=path.resolve(root,'.'+file);if(!full.startsWith(root+path.sep))throw Error('Chemin interdit');
 let body;if(!published&&file==='/fiches-personnages/index.html')body=legacy.html;else if(!published&&file==='/fiches-personnages/app.js')body=legacy.app;else if(!published&&file==='/fiches-personnages/install-sw.js')body=legacy.worker;else body=fs.readFileSync(full);
 if(!published&&file==='/fiches-personnages/fiche/fiche.js')body=String(body).replace(/<button class="pill" id="solo-level-up"[^>]*>Niveau \+<\/button>/,'').replace(/document\.getElementById\('solo-level-up'\)[^\n]*/,'');
 if(published&&file==='/fiches-personnages/install-sw.js')body=String(body)+'\n// QA worker edition '+workerEdition;
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(body);
 }catch(e){missingRequests.push(req.url);res.writeHead(404,{'Content-Type':'text/plain'});res.end('Introuvable');}});
function library(){const storage=memory(),c=fixture(standardState(db,'class:barbare:cof2-lb-2024'),'Maman');let entry=L.upsert(c,{heroId:'maman',storage}),rec=S.begin(entry,storage);entry=S.commit(rec,nextPicks(rec),storage,entry.revision).entry;L.savePlay(entry.id,{hp:11,notes:'Carnet conservé pendant la mise à jour',inventory:[{id:'souvenir',name:'Souvenir de campagne',quantity:1}],conditions:['Fatigué']},storage);for(const[id,profile]of [['pilousse','guerrier'],['autre-mage','magicien']])L.upsert(fixture(standardState(db,'class:'+profile+':cof2-lb-2024'),id),{heroId:id,storage});return L.read(storage).data;}
async function scenario(browser,individual){
 published=false;workerEdition=0;const context=await browser.newContext({viewport:{width:393,height:852},serviceWorkers:'allow'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.text().startsWith('QA '))console.log(m.text());});const snapshot=library();let createCalls=0,remote=null,revision=1,content=()=>page;
 await context.route('https://jitatmdbipjkvjstcgdc.supabase.co/functions/v1/guiltanas-player-vault*',async route=>{const action=new URL(route.request().url()).searchParams.get('action'),body=route.request().postDataJSON();if(action==='create'){createCalls++;remote=body.payload;}else if(action==='push'){assert.equal(body.expectedRevision,revision);remote=body.payload;revision++;}const answer=action==='pull'?{revision,payload:remote}:{revision};await route.fulfill({status:200,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify(answer)});});
 try{
  await page.goto(base+'/fiches-personnages/');await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await page.evaluate(snapshot=>{localStorage.setItem('guiltanas-player-library-v1',JSON.stringify(snapshot));localStorage.setItem('qa-private-marker','Conserver');},snapshot);
  const url=individual?base+'/fiches-installations/01/?hero=forge%3Amaman':base+'/fiches-personnages/?hero=forge%3Amaman';await page.goto(url);const shell=individual?page.frameLocator('#sheet'):page;content=()=>individual?page.frames().find(f=>f.parentFrame()===page.mainFrame()):page;
  await shell.locator('#cloud-play-status').waitFor();await shell.frameLocator('#sheet').locator('.identity h1').waitFor();assert.equal(await shell.locator('#play-level-up').count(),0,'Ancien écran sans bouton');assert.match(await shell.locator('#cloud-play-status').innerText(),/appareil uniquement/);assert.equal(createCalls,0);
  // The recovery link must update a real old installation while its sheet stays open.
  published=true;const firstRecovery=await context.newPage();await firstRecovery.goto(base+'/fiches-maj/');
  await firstRecovery.locator('#status').getByText(/L’application est à jour/).waitFor({timeout:45000});
  await shell.locator('#play-level-up').waitFor({timeout:45000});await shell.frameLocator('#sheet').locator('#solo-level-up').waitFor();assert.equal(await shell.frameLocator('#sheet').locator('.identity h1').innerText(),'Maman');assert.equal(await shell.locator('html').getAttribute('data-player-version'),version);
  assert.deepEqual(await content().evaluate(()=>JSON.parse(localStorage.getItem('guiltanas-player-library-v1'))),snapshot,'Tous les personnages et ressources conservés');assert.equal(await content().evaluate(()=>localStorage.getItem('qa-private-marker')),'Conserver');
  await shell.locator('#play-sync').click();await shell.locator('#cloud-detail-create').waitFor();assert.equal(createCalls,0);await shell.locator('#cloud-detail-create').click();await shell.locator('#cloud-detail-copy').waitFor();assert.equal(createCalls,1);assert.deepEqual(remote,snapshot);await shell.locator('#cloud-detail-close').click();
  await shell.locator('#play-level-up').click();await shell.locator('#workspace:not([hidden])').waitFor();assert.match(await shell.locator('#level-label').innerText(),/Niveau 2 acquis/);assert.equal(new URL(content().url()).searchParams.get('hero'),'forge:maman');
  // Activating a later worker must leave a level-up preparation open.
  const sameDocument=await content().evaluate(()=>{window.__qaDocumentMarker='Préparation conservée';return location.href;});workerEdition++;await content().evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update();await new Promise((resolve,reject)=>{const w=r.installing;if(!w)return resolve();const t=setTimeout(()=>reject(Error('Activation lente')),30000);w.addEventListener('statechange',()=>{if(w.state==='activated'){clearTimeout(t);resolve();}else if(w.state==='redundant'){clearTimeout(t);reject(Error('Worker abandonné'));}});});});assert.equal(await content().evaluate(()=>window.__qaDocumentMarker),'Préparation conservée');assert.equal(content().url(),sameDocument);
  // Recovery is outside the cached shell, and offers the same saved characters.
  const recovery=await context.newPage();await recovery.goto(base+'/fiches-maj/');await recovery.locator('#status').getByText(/L’application est à jour/).waitFor({timeout:45000});assert.equal(await recovery.locator('#characters a').count(),3);await recovery.locator('#characters a').filter({hasText:'Maman'}).click();await recovery.locator('#play-level-up').waitFor();assert.equal(new URL(recovery.url()).searchParams.get('hero'),'forge:maman');assert.equal(await recovery.evaluate(()=>JSON.parse(localStorage.getItem('guiltanas-player-library-v1')).entries['forge:maman'].play.hp),11);
  assert.deepEqual(errors,[]);results.push({individual,characters:3,oldShellUpgraded:true,playPreserved:true,cloudOptIn:true,recovery:true,oldShellUpgradedThroughRecoveryLink:true,draftKeptOpen:true,status:'PASS'});console.log('PASS ancienne fiche → mise à jour',individual?'installation individuelle imbriquée':'fiche directe');
 }catch(e){console.error('RECOVERY',await Promise.all(context.pages().filter(p=>p.url().includes('/fiches-maj/')).map(p=>p.locator('#status').innerText().catch(()=>''))));console.error('MISSING REQUESTS',missingRequests);console.error('WORKER STATE',await content().evaluate(async()=>({controller:navigator.serviceWorker.controller?.state,registrations:(await navigator.serviceWorker.getRegistrations()).map(r=>({scope:r.scope,active:r.active?.state,waiting:r.waiting?.state,installing:r.installing?.state})),caches:await caches.keys()})).catch(()=>null));console.error('DIAGNOSTIC',individual,page.url(),errors);for(const f of page.frames())console.error('FRAME',f.url(),await f.locator('body').innerText().then(s=>s.slice(0,600)).catch(()=>''));throw e;}finally{await context.close();}
}
async function futureProfiles(browser){
 published=true;workerEdition=0;
 const context=await browser.newContext({viewport:{width:393,height:852},serviceWorkers:'allow'}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto(base+'/fiches-personnages/');await page.evaluate(()=>navigator.serviceWorker.ready);
  for(const [index,profile]of db.tables.classes.entries()){
   const identity=require('node:crypto').randomUUID(),name='QA création future '+identity,c=fixture(standardState(db,profile.id),name,identity);c.profile=profile.label;
   await page.goto(base+'/fiches-personnages/');
   // Use the same transfer bridge as Forge, with an identity unknown to production code.
   await page.addScriptTag({url:base+'/fiches-personnages/forge-link.js'});
   const target=await page.evaluate(async({character,identity,individual})=>{
    const e=await FOHPlayerBridge.openCharacter(character,identity,{redirect:false});
    FOHPlayerLibrary.savePlay(e.id,{hp:character.combat.pvMax-1,notes:'Carnet futur '+identity,inventory:[],conditions:[]});
    if(individual)return GuiltanasInstallSlots.urlFor(e.id,e.character.name,new URL('../fiches-installations/',location.href),localStorage);
    const url=new URL('./',location.href);url.searchParams.set('hero',e.id);return url.href;
   },{character:c,identity,individual:index%2===1});
   await page.goto(target);const individual=index%2===1,shell=individual?page.frameLocator('#sheet'):page,content=()=>individual?page.frames().find(f=>f.parentFrame()===page.mainFrame()):page;
   await shell.frameLocator('#sheet').locator('#solo-level-up').waitFor();
   assert.equal(await shell.frameLocator('#sheet').locator('.identity h1').innerText(),name);
   if(profile.id==='class:magicien:cof2-lb-2024'){await shell.frameLocator('#sheet').locator('#wizard-tools').waitFor();assert.equal(await shell.frameLocator('#sheet').locator('[data-wizard-ability] option').count(),3);}
   await shell.locator('#play-sync').click();await shell.locator('#cloud-detail-create').waitFor();await shell.locator('#cloud-detail-close').click();
   await shell.locator('#play-level-up').click();await shell.locator('#workspace:not([hidden])').waitFor();
   assert.equal(new URL(content().url()).searchParams.get('hero'),'forge:'+identity);
   assert.match(await shell.locator('#level-label').innerText(),/Niveau 1 acquis/);
   const saved=await content().evaluate(id=>FOHPlayerLibrary.read().data.entries[id],'forge:'+identity);
   assert.equal(saved.character.level,1);assert.equal(saved.play.notes,'Carnet futur '+identity);assert.equal(saved.play.hp,c.combat.pvMax-1);
   results.push({future:true,profile:profile.id,individual,creation:'Forge transfer bridge',unknownIdentity:true,directLevelUp:true,cloudSetup:true,playPreserved:true,status:'PASS'});
   console.log('PASS nouvelle fiche après mise à jour',profile.id,individual?'installation individuelle':'fiche directe');
  }
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
}
async function main(){await new Promise(resolve=>server.listen(4174,'127.0.0.1',resolve));const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox']});try{await scenario(browser,false);await scenario(browser,true);await futureProfiles(browser);}finally{await browser.close();await new Promise(resolve=>server.close(resolve));fs.writeFileSync(root+'/forge-of-heroes/QA/device-update.json',JSON.stringify({schema:'FOH_DEVICE_UPDATE_V2',at:new Date().toISOString(),results},null,2)+'\n');}}
main().catch(e=>{console.error(e);process.exitCode=1;server.close();});
