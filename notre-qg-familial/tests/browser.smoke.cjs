/* Tests de parcours sur Chromium. Exécuter avec Playwright installé. */
const {chromium}=require('playwright');
const {createServer}=require('node:http');
const {readFile}=require('node:fs/promises');
const {resolve,extname,sep}=require('node:path');
const assert=require('node:assert/strict');
const root=resolve(__dirname,'..');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.wasm':'application/wasm','.gz':'application/gzip'};
(async()=>{
 const server=createServer(async(req,res)=>{try{const pathname=new URL(req.url,'http://localhost').pathname;const file=resolve(root,'.'+(pathname==='/'?'/index.html':pathname));if(!file.startsWith(root+sep)){res.writeHead(403).end();return}const bytes=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'}).end(bytes)}catch{res.writeHead(404).end()}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser,ctx;
 const passed=[];
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox']});
 ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'fr-FR'});
 const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const url='http://127.0.0.1:'+server.address().port;
 const waitHeading=async name=>page.getByRole('heading',{name,exact:true}).waitFor();
 const nav=async name=>{await page.locator('.mobile-nav').getByRole('button',{name,exact:true}).click()};
 const click=async name=>{await page.getByRole('button',{name,exact:true}).click()};
 const save=async()=>{await click('Enregistrer');await page.locator('#dialog').waitFor({state:'hidden'})};
 const field=async(name,value)=>{await page.locator('#editor').locator('[name="'+name+'"]').fill(value)};
 const select=async(name,value)=>page.locator('#editor').locator('[name="'+name+'"]').selectOption(value);
 const check=(id)=>{passed.push(id);console.log('PASS '+id)};
 const evidence=async(label)=>{if(!process.env.CI)return;const data=(await page.screenshot({type:'jpeg',quality:45,fullPage:false})).toString('base64');for(let i=0;i<data.length;i+=850)console.log('QG_VISUAL_'+label+' '+data.slice(i,i+850));};
 await page.goto(url);await waitHeading('Notre QG familial');
 await page.getByRole('heading',{name:'Mon espace familial',exact:true}).waitFor();assert.equal(await page.getByText('Camille',{exact:true}).count(),0);
 await click('Importer ma famille →');await page.locator('input[name=seed]').waitFor();await click('Fermer');
 await click('Voir la démonstration');await page.locator('.notice').waitFor();assert.equal(await page.locator('.notice').innerText().then(x=>x.includes('Démo publique')),true);check('UI-21 choix explicite espace privé ou démo');
 const deep=await ctx.newPage();await deep.goto(url+'/?setup=1');await deep.locator('input[name=seed]').waitFor();assert.equal(new URL(deep.url()).search,'');await deep.close();check('UI-22 lien direct vers import privé');
 await page.emulateMedia({colorScheme:'dark'});assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).colorScheme),'light dark');
 const cdp=await ctx.newCDPSession(page);await cdp.send('Emulation.setAutoDarkModeOverride',{enabled:true});await nav('Famille');await evidence('ANDROID_DARK');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await cdp.send('Emulation.setAutoDarkModeOverride',{enabled:false});await page.emulateMedia({colorScheme:'light'});await nav('Accueil');check('UI-23 mode sombre simulé, aucun débordement');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.locator('.member-chip').filter({hasText:'Camille'}).waitFor();
 await page.locator('.today-card').getByRole('button',{name:/Activité des enfants/}).waitFor();assert.match(await page.locator('.trip-caption').innerText(),/Dans 12 jours/);
 await nav('Sorties');assert.equal(await page.locator('.booking').count(),2);await nav('Accueil');
 if(process.env.SCREENSHOT)await page.screenshot({path:process.env.SCREENSHOT,fullPage:true});
 check('UI-01 démo préremplie / largeur mobile 390px');
 assert.match(await page.locator('.member-chip').filter({hasText:'Camille'}).innerText(),/Papa/);
 assert.match(await page.locator('.member-chip').filter({hasText:'Nina'}).innerText(),/Grande sœur · 9 ans/);
 await evidence('HOME');
 await page.getByRole('button',{name:/Voir avec les enfants/}).click();await waitHeading('Qu’est-ce qu’on fait ?');await page.getByRole('heading',{name:'Aujourd’hui',exact:true}).waitFor();await page.getByRole('heading',{name:'Demain',exact:true}).waitFor();await page.getByText('Dans 12 jours',{exact:true}).waitFor();assert.equal(await page.locator('.together-screen [data-action]').count(),0);assert.equal(await page.getByText('Déjà payé',{exact:true}).count(),0);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await evidence('TOGETHER');await page.getByRole('button',{name:'← Retour à l’accueil',exact:true}).click();
 check('UI-18 rôles, âges et vue famille en lecture seule');
 await page.setViewportSize({width:320,height:740});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.equal(await page.locator('.member-chip').count(),4);await page.setViewportSize({width:390,height:844});check('UI-19 largeur 320 et 390 px, profils lisibles sans débordement');
 // Pièces fictives : une catégorie, plusieurs personnes, sans duplication.
 await nav('Calendrier');await click('＋ Événement');await field('title','Rendez-vous partagé fictif');
 const checks=page.locator('#editor input[name=participantIds]');
 assert.equal(await checks.count(),4);await click('Toute la famille');assert.equal(await page.locator('#editor input[name=participantIds]:checked').count(),4);
 await click('Tout décocher');assert.equal(await page.locator('#editor input[name=participantIds]:checked').count(),0);
 await page.locator('#editor input[value=m-adult2]').check();await page.locator('#editor input[value=m-child1]').check();await select('calendarId','appointments');await evidence('PEOPLE_FORM');await save();
 const shared=()=>page.locator('.day-summary .event-row').filter({hasText:'Rendez-vous partagé fictif'});
 await shared().waitFor();assert.equal(await shared().locator('.person-badge').count(),2);assert.match(await shared().innerText(),/Maman/);assert.match(await shared().innerText(),/Nina/);
 const mark=page.locator('.month-event').filter({hasText:'Rendez-vous partagé fictif'});assert.equal(await mark.locator('.mini-person').count(),2);assert.deepEqual(await mark.locator('.mini-person').allTextContents(),['M','N']);assert.equal(await page.locator('.people-filter').evaluateAll(nodes=>new Set(nodes.map(x=>Math.round(x.getBoundingClientRect().top))).size),1);await evidence('PEOPLE_MONTH');
 check('UI-28 sélection multiple, toute la famille et badges dans le mois et le détail');
 await page.reload();await nav('Calendrier');await shared().waitFor();await shared().click();assert.equal(await page.locator('#editor input[value=m-adult2]').isChecked(),true);assert.equal(await page.locator('#editor input[value=m-child1]').isChecked(),true);assert.equal(await page.locator('#editor input:checked[name=participantIds]').count(),2);await click('Annuler');
 await page.locator('.people-filters [data-id=m-adult2]').click();await shared().waitFor();assert.equal(await shared().count(),1);
 await page.locator('.people-filters [data-id=m-child1]').click();await shared().waitFor();
 await page.locator('.people-filters [data-id=m-adult1]').click();assert.equal(await shared().count(),0);
 await click('Tout afficher');await shared().waitFor();
 check('UI-29 réouverture et filtres individuels toutes catégories sans doublon');
 await page.setViewportSize({width:320,height:740});await shared().click();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('#dialog').scrollWidth<=document.querySelector('#dialog').clientWidth+1),true);await click('Annuler');
 await page.setViewportSize({width:390,height:844});await shared().click();await select('repeat','weekly');await save();
 await shared().click();await page.locator('#editor input[value=m-child1]').uncheck();await save();assert.equal(await shared().locator('.person-badge').count(),1);
 await click('Semaine');await page.getByRole('button',{name:'Période suivante'}).click();const nextWeek=page.locator('.week .event-row').filter({hasText:'Rendez-vous partagé fictif'});await nextWeek.waitFor();assert.equal(await nextWeek.locator('.person-badge').count(),2);
 check('UI-30 participants d’une occurrence modifiables sans affecter la série, écran 320 px');
 await page.getByRole('button',{name:"Aujourd'hui",exact:true}).click();await click('Mois');await nav('Famille');page.once('dialog',d=>d.accept());await click('Vider le prototype');await nav('Accueil');
 await page.locator('.topbar').getByRole('button',{name:'＋ Événement',exact:true}).click();await field('title','Événement test');await field('time','11:00');await field('endTime','12:00');await save();
 await page.locator('.today-card').getByRole('button',{name:/Événement test/}).waitFor();
 await page.reload();await page.locator('.today-card').getByRole('button',{name:/Événement test/}).waitFor();await nav('Calendrier');await page.locator('.day-summary').getByRole('button',{name:/Événement test/}).waitFor();check('UI-02 création et persistance après rechargement');
 await page.locator('.day-summary').getByRole('button',{name:/Événement test/}).click();await field('title','Événement récurrent');await select('repeat','weekly');await save();
 await page.locator('.day-summary').getByRole('button',{name:/Événement récurrent/}).click();await field('title','Exception modifiée');await save();
 await page.locator('.day-summary').getByRole('button',{name:/Exception modifiée/}).waitFor();
 await page.getByRole('button',{name:'Semaine',exact:true}).click();await page.getByRole('button',{name:'Période suivante'}).click();await page.getByRole('button',{name:/Événement récurrent/}).first().waitFor();
 check('UI-03 série hebdomadaire, modification isolée, semaine suivante');
 await page.getByRole('button',{name:'Aujourd’hui',exact:false}).count().catch(()=>0);
 await page.getByRole('button',{name:"Aujourd'hui",exact:true}).click();
 await nav('Sorties');await waitHeading('Vacances & sorties');await click('＋ Réservation');await field('title','Séjour test');await field('total','300');await field('paid','50');await save();
 assert.match(await page.locator('.metrics').innerText(),/250,00/);await nav('Calendrier');await page.locator('.day-summary').getByRole('button',{name:/Séjour test/}).waitFor();
 check('UI-04 réservation, solde exact et agenda lié');
 await nav('À faire');await click('＋ Tâche');await field('title','Tâche test');await save();await page.getByRole('checkbox',{name:'Terminer Tâche test'}).check();await waitHeading('À faire ensemble');await click('Terminées');await page.getByRole('checkbox',{name:'Terminer Tâche test'}).waitFor();assert.equal(await page.getByRole('checkbox',{name:'Terminer Tâche test'}).isChecked(),true);check('UI-05 tâche cochée et filtrée');
 await nav('Accueil');await page.locator('.quick-grid').getByRole('button',{name:'Ouvrir les notes',exact:true}).click();await click('＋ Note');await field('title','Idée test');await field('text','<img src=x onerror=alert(1)>');await save();assert.equal(await page.locator('.note-text').innerText(),'<img src=x onerror=alert(1)>');assert.equal(await page.locator('.note-text img').count(),0);check('UI-06 note et échappement HTML');
 await nav('Famille');await page.locator('.settings section').filter({has:page.getByRole('heading',{name:'Mes agendas',exact:true})}).getByRole('button',{name:'＋ Ajouter',exact:true}).click();await field('name','Agenda test');await field('color','#304e95');await save();await page.getByText('Agenda test',{exact:true}).waitFor();await nav('Calendrier');await page.locator('.filter-toggle').click();await page.getByLabel('Agenda test',{exact:true}).uncheck();check('UI-07 agenda personnalisé et filtre');
 await nav('Famille');const dlPromise=page.waitForEvent('download');await click('Exporter JSON');const dl=await dlPromise;assert.match(dl.suggestedFilename(),/^qg-demo-.*\.json$/);check('UI-08 export JSON');
 await nav('Calendrier');await page.getByRole('button',{name:'Mois',exact:true}).click();await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);await ctx.setOffline(true);await page.reload();await waitHeading('Notre QG familial');await nav('Calendrier');await page.locator('.day-summary').getByRole('button',{name:/Exception modifiée/}).waitFor();await ctx.setOffline(false);check('UI-09 rechargement hors connexion, données locales intactes');
 await nav('Famille');await page.locator('.profile-card').filter({hasText:'Parent 1'}).click();await field('name','Profil fictif');await field('birthYear','1990');await save();await page.locator('.profile-card').filter({hasText:'Profil fictif'}).waitFor();await page.reload();await nav('Famille');await page.locator('.profile-card').filter({hasText:'Profil fictif'}).waitFor();check('UI-11 profil du foyer modifié et persistant');
 await nav('Accueil');await page.locator('.member-chip').filter({hasText:'Profil fictif'}).click();await waitHeading('Notre calendrier');assert.equal(await page.getByLabel('Profil fictif',{exact:true}).isChecked(),true);assert.equal(await page.getByLabel('Famille',{exact:true}).isChecked(),false);await page.getByRole('button',{name:'Tout afficher',exact:true}).click();assert.equal(await page.getByLabel('Famille',{exact:true}).isChecked(),true);check('UI-12 raccourci agenda individuel et retour tous les agendas');
 await nav('Sorties');await click('＋ Réservation');await field('title','Séjour budget inconnu');await select('status','planned');await save();const unknown=page.locator('.booking').filter({hasText:'Séjour budget inconnu'});await unknown.getByText('Budget et paiements à renseigner',{exact:true}).waitFor();await unknown.getByText('Prévu',{exact:true}).waitFor();assert.match(await page.locator('.metrics').innerText(),/250,00/);check('UI-13 budget inconnu sans inventer zéro');
 // Budgets de voyage fictifs pour valider la somme des étapes.
 const addExpense=async(label,category,planned,paid)=>{await click('＋ Ajouter une dépense');const line=page.locator('#editor .budget-line-editor').last();await line.locator('[data-budget-field=category]').selectOption(category);await line.locator('[data-budget-field=label]').fill(label);await line.locator('[data-budget-field=planned]').fill(planned);await line.locator('[data-budget-field=paid]').fill(paid);return line};
 const createStay=async(title,start,end,total,paid)=>{await click('＋ Réservation');await field('title',title);await field('start',start);await field('end',end);await field('total',total);await field('paid',paid)};
 // Dates inédites, éloignées des exemples et des réservations de test.
 await createStay('Camping fictif budget','2027-07-03','2027-07-10','700','200');await addExpense('Carburant fictif','transport','120','0');await save();
 await createStay('Hôtel fictif budget','2027-07-10','2027-07-20','1000','500');await save();
 const trip=()=>page.locator('.budget-overview').filter({has:page.getByRole('button',{name:/Camping fictif budget/})});
 await trip().waitFor();assert.match(await trip().innerText(),/1[\s ]820,00/);assert.match(await trip().innerText(),/700,00/);assert.match(await trip().innerText(),/1[\s ]120,00/);
 assert.equal(await trip().locator('.budget-stage').count(),2);check('UI-31 budget groupé des réservations contiguës, transport et reste à payer');
 const hotelId=await page.locator('.booking').filter({hasText:'Hôtel fictif budget'}).locator('[data-action=edit-booking]').getAttribute('data-id');
 await nav('Calendrier');await click('＋ Événement');await field('title','Excursion fictive budget');await field('start','2027-07-11');await field('end','2027-07-11');await select('linkedBookingId',hotelId);await addExpense('Billets fictifs','activities','80','30');await evidence('BUDGET_FORM');await save();
 await nav('Sorties');await trip().waitFor();assert.match(await trip().innerText(),/1[\s ]900,00/);assert.match(await trip().innerText(),/730,00/);assert.match(await trip().innerText(),/1[\s ]170,00/);assert.equal(await page.locator('.booking').filter({hasText:'Hôtel fictif budget'}).locator('.budget-detail-line').filter({hasText:'Billets fictifs'}).count(),1);
 await trip().scrollIntoViewIfNeeded();await evidence('BUDGET_TRIP');check('UI-32 événement lié au séjour, budget global exact sans doublon');
 await nav('Calendrier');await click('Année');await page.locator('[data-action=open-month][data-date="2027-07-01"]').click();await page.locator('.day[data-date="2027-07-11"]').click();const expenseEvent=page.locator('.day-summary .event-row').filter({hasText:'Excursion fictive budget'});await expenseEvent.waitFor();assert.match(await expenseEvent.locator('.event-budget').innerText(),/80,00/);
 await expenseEvent.click();await addExpense('Montant à compléter','food','','');assert.match(await page.locator('.budget-live').innerText(),/à compléter/);await page.locator('#editor .budget-line-editor').last().getByRole('button',{name:'Retirer la dépense'}).click();await page.locator('#editor .budget-line-editor [data-budget-field=paid]').fill('80');await save();
 await nav('Sorties');await trip().waitFor();assert.match(await trip().innerText(),/780,00/);assert.match(await trip().innerText(),/1[\s ]120,00/);await page.reload();await nav('Sorties');await trip().waitFor();assert.match(await trip().innerText(),/780,00/);
 check('UI-33 ajout, suppression, paiement, persistance et aperçu budget dans le calendrier');
 await nav('Calendrier');await page.getByRole('button',{name:"Aujourd'hui",exact:true}).click();

 await nav('Accueil');await waitHeading('Notre QG familial');assert.equal(await page.locator('.member-chip').count(),4);await page.locator('.week-tile.current').click();await waitHeading('Notre calendrier');await page.getByRole('button',{name:'Jour',exact:true}).waitFor();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await nav('Accueil');check('UI-14 tableau de bord, raccourci jour et largeur mobile');
 await nav('Famille');await click('＋ Membre');await field('name','Membre ajouté');await select('role','other');await save();await page.locator('.profile-card').filter({hasText:'Membre ajouté'}).waitFor();check('UI-15 création profil et agenda');
 // Use a completely fictitious seed, not any real family information.
 const seed=await page.evaluate(()=>JSON.parse(localStorage.getItem('qg-family-v1')));seed.members[0].name='Compte fictif privé';seed.calendars.find(c=>c.id===seed.members[0].calendarId).name='Compte fictif privé';seed.demo=false;
 await nav('Accueil');await page.locator('.mode-action').click();
 await page.locator('input[name=seed]').setInputFiles({name:'seed-fictif.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(seed))});
 await field('password','phrase de test locale');await field('confirmation','phrase de test locale');await click('Créer mon espace');await page.locator('.member-chip').filter({hasText:'Compte fictif privé'}).waitFor();
 assert.equal(await page.evaluate(()=>JSON.stringify(localStorage).includes('Compte fictif privé')),false);
 await page.locator('.topbar').getByRole('button',{name:'＋ Événement',exact:true}).click();await field('title','Événement privé fictif');await save();await page.locator('.today-card').getByRole('button',{name:/Événement privé fictif/}).waitFor();
 await page.reload();await waitHeading('Votre QG familial');assert.equal(await page.getByText('Compte fictif privé',{exact:true}).count(),0);
 await click('Déverrouiller mon espace');await field('password','phrase incorrecte test');await click('Déverrouiller');await page.locator('#form-error').filter({hasText:'incorrecte'}).waitFor();
 await field('password','phrase de test locale');await click('Déverrouiller');await page.locator('.member-chip').filter({hasText:'Compte fictif privé'}).waitFor();
 await page.locator('.today-card').getByRole('button',{name:/Événement privé fictif/}).waitFor();assert.equal(await page.evaluate(()=>JSON.stringify(localStorage).includes('Événement privé fictif')),false);
 check('UI-16 import local chiffré, persistance, verrouillage et déverrouillage');
 await nav('Famille');const patched=structuredClone(seed);patched.members[0].name='Nouveau nom fictif';patched.members[0].familyRole='papa';patched.events=[];patched.bookings=[];patched.tasks=[];patched.notes=[];
 page.once('dialog',d=>d.accept());await page.locator('#profiles-file').setInputFiles({name:'profils-fictifs.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(patched))});
 await page.locator('.profile-card').filter({hasText:'Nouveau nom fictif'}).waitFor();
 await nav('Accueil');await page.locator('.today-card').getByRole('button',{name:/Événement privé fictif/}).waitFor();assert.equal(await page.evaluate(()=>JSON.stringify(localStorage).includes('Nouveau nom fictif')),false);check('UI-20 mise à jour des profils sans perte des événements du coffre');
 await nav('Famille');const backupP=page.waitForEvent('download');await click('Sauvegarde chiffrée');const backup=await backupP;assert.match(backup.suggestedFilename(),/^qg-coffre-.*\.json$/);const backupText=await readFile(await backup.path(),'utf8');assert(!backupText.includes('Nouveau nom fictif'));assert(JSON.parse(backupText).ciphertext);
 await page.locator('.mode-action').click();await click('Voir la démonstration');assert.equal(await page.getByText('Nouveau nom fictif',{exact:true}).count(),0);
 check('UI-17 sauvegarde chiffrée et cloisonnement de la démo');
 // Invite with exclusively fictitious data. Independent browser, no import or password.
 const {makeInvite}=await import('../src/invite.js');
 const linkSeed=structuredClone(seed);linkSeed.members[0].name='Foyer invité fictif';linkSeed.calendars.find(c=>c.id===linkSeed.members[0].calendarId).name='Foyer invité fictif';
 const token=await makeInvite(linkSeed),link=url+'/#qg='+token;
 const invited=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'fr-FR'});
 try{
  const ip=await invited.newPage();ip.on('pageerror',e=>errors.push(e.message));
  await ip.goto(link);await ip.locator('.member-chip').filter({hasText:'Foyer invité fictif'}).waitFor();
  assert.equal(new URL(ip.url()).hash,'');assert.equal(await ip.locator('#dialog').isVisible(),false);
  assert.match(await ip.locator('.notice').innerText(),/Appareil mémorisé/);
  assert.equal(await ip.evaluate(()=>JSON.stringify(localStorage).includes('Foyer invité fictif')),false);
  assert.equal(await ip.evaluate(p=>JSON.stringify(localStorage).includes(p),token.split('.')[1]),false);
  check('UI-24 lien familial : ouverture directe sans import, fragment supprimé');
  await ip.locator('.topbar [data-action=add-event]').click();await ip.locator('#editor [name=title]').fill('Événement créé après invitation');await ip.locator('#editor input[value=m-adult2]').check();await ip.locator('#editor input[value=m-child1]').check();await ip.getByRole('button',{name:'＋ Ajouter une dépense',exact:true}).click();await ip.locator('#editor [data-budget-field=label]').fill('Budget privé fictif');await ip.locator('#editor [data-budget-field=planned]').fill('42');await ip.locator('#editor [data-budget-field=paid]').fill('12');
  await ip.getByRole('button',{name:'Enregistrer',exact:true}).click();
  await ip.locator('.today-card').getByRole('button',{name:/Événement créé après invitation/}).waitFor();
  await ip.close();const ip2=await invited.newPage();await ip2.goto(url);
  await ip2.locator('.member-chip').filter({hasText:'Foyer invité fictif'}).waitFor();
  await ip2.locator('.today-card').getByRole('button',{name:/Événement créé après invitation/}).waitFor();assert.equal(await ip2.locator('.today-card .event-row').filter({hasText:'Événement créé après invitation'}).locator('.person-badge').count(),2);assert.match(await ip2.locator('.today-card .event-row').filter({hasText:'Événement créé après invitation'}).locator('.event-budget').innerText(),/42,00/);assert.equal(await ip2.evaluate(()=>JSON.stringify(localStorage).includes('Budget privé fictif')),false);
  check('UI-25 ouverture de l’adresse normale et modifications conservées après fermeture');
  await ip2.locator('.mode-action').click();await ip2.getByRole('heading',{name:'Votre QG familial',exact:true}).waitFor();
  await ip2.reload();await ip2.getByRole('heading',{name:'Votre QG familial',exact:true}).waitFor();assert.equal(await ip2.getByText('Foyer invité fictif',{exact:true}).count(),0);
  await ip2.goto(link);await ip2.locator('.today-card').getByRole('button',{name:/Événement créé après invitation/}).waitFor();
  check('UI-26 verrouillage réel puis réouverture avec le même lien sans écraser');
  const unrelated=await makeInvite(linkSeed);await ip2.goto(url+'/#qg='+unrelated);await ip2.locator('#toast').filter({hasText:'Rien n’a été écrasé'}).waitFor();await ip2.reload();await ip2.locator('.member-chip').filter({hasText:'Foyer invité fictif'}).waitFor();
  await ip2.locator('.today-card').getByRole('button',{name:/Événement créé après invitation/}).waitFor();
  check('UI-27 autre invitation ne remplace pas un coffre existant');
 }finally{await invited.close()}
 // Two independent devices: encrypted network relay simulated with CAS.
 const {makeSyncInvite,sealSync,openSync,SYNC_ENDPOINT}=await import('../src/sync.js');
 const {context:share,link:shareLink}=await makeSyncInvite();
 const initial=await sealSync(share,linkSeed,1);let row={...initial,initial_iv:initial.iv,initial_ciphertext:initial.ciphertext};let offlineB=false;
 const a=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'fr-FR'}),b=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'fr-FR'});
 const routeRelay=async(route,isB)=>{if(isB&&offlineB)return route.abort();const req=route.request(),headers={'access-control-allow-origin':'*','access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'apikey, content-type, x-qg-key','content-type':'application/json'};const reply=(status,data)=>route.fulfill({status,headers,body:JSON.stringify(data)});if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});const data=req.postDataJSON();assert.equal(req.headers()['x-qg-key'],share.token);assert.equal(data.id,share.id);if(data.op==='read')return reply(200,row);assert(!JSON.stringify(data).includes('Course de test'));if(data.revision!==row.revision)return reply(409,{});row={...row,revision:row.revision+1,iv:data.iv,ciphertext:data.ciphertext};return reply(200,{revision:row.revision})};
 try{
  await a.route(SYNC_ENDPOINT,r=>routeRelay(r,false));await b.route(SYNC_ENDPOINT,r=>routeRelay(r,true));
  const pa=await a.newPage(),pb=await b.newPage();for(const p of [pa,pb])p.on('pageerror',e=>errors.push(e.message));
  // Existing local invited vault is upgraded without resetting a local event.
  await pa.goto(link);await pa.locator('.member-chip').filter({hasText:'Foyer invité fictif'}).waitFor();
  await pa.locator('.topbar [data-action=add-event]').click();await pa.locator('[name=title]').fill('Événement avant partage');await pa.getByRole('button',{name:'Enregistrer',exact:true}).click();await pa.locator('#dialog').waitFor({state:'hidden'});
  await pa.goto(url+'/#sync='+shareLink);await pa.locator('.sync-synced').waitFor();await pb.goto(url+'/#sync='+shareLink);await pb.locator('.sync-synced').waitFor();assert.equal(new URL(pb.url()).hash,'');await pb.locator('.today-card').getByText('Événement avant partage',{exact:true}).waitFor();check('UI-34 migration et deux appareils, lien direct');
  async function course(p,title){await p.locator('.express-grid [data-action=add-course]').click();assert.equal(await p.locator('[name=list]').inputValue(),'Courses');await p.locator('[name=title]').fill(title);await p.getByRole('button',{name:'Enregistrer',exact:true}).click();await p.locator('#dialog').waitFor({state:'hidden'})}
  await course(pa,'Course de test A');await pa.locator('.sync-synced').waitFor();await pb.locator('[data-action=sync-now]').click();await pb.locator('.sync-synced').waitFor();await pb.locator('.mobile-nav [data-page=tasks]').click();await pb.getByText('Course de test A',{exact:true}).waitFor();check('UI-35 ajout express course partagé');
  await pb.locator('.mobile-nav [data-page=home]').click();offlineB=true;await course(pb,'Course de test hors ligne');await pb.locator('.sync-offline').waitFor();await course(pa,'Course de test A bis');await pa.locator('.sync-synced').waitFor();offlineB=false;await pb.locator('[data-action=sync-now]').click();await pb.locator('.sync-synced').waitFor();const result=await openSync(share,row);assert(result.tasks.some(t=>t.title==='Course de test A bis'));assert(result.tasks.some(t=>t.title==='Course de test hors ligne'));await pb.reload();await pb.locator('.sync-synced').waitFor();await pb.locator('.mobile-nav [data-page=tasks]').click();await pb.getByText('Course de test hors ligne',{exact:true}).waitFor();assert.equal(await pb.evaluate(()=>JSON.stringify(localStorage).includes('Course de test hors ligne')),false);check('UI-36 changement hors ligne, fusion et restauration automatique');
 }finally{await a.close();await b.close()}
 // Photo fictive générée dans le navigateur, aucun document personnel.
 const scanner=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'fr-FR'});
 try{
  const sp=await scanner.newPage();sp.on('pageerror',e=>errors.push(e.message));const outside=[];sp.on('request',req=>{if(!req.url().startsWith(url)&&!req.url().startsWith('blob:')&&!req.url().startsWith('data:'))outside.push(req.url())});
  await sp.goto(url);await sp.getByRole('button',{name:'Voir la démonstration',exact:true}).click();
  await sp.locator('.mobile-nav [data-page=tasks]').click();await sp.getByRole('button',{name:'Scanner',exact:true}).click();
  const synthetic=await sp.evaluate(()=>{const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=600;const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,1000,600);ctx.fillStyle='black';ctx.font='54px Arial';['LISTE DE COURSES','2 bouteilles de lait','6 œufs','Pain','Beurre'].forEach((line,i)=>ctx.fillText(line,55,90+i*105));return canvas.toDataURL('image/png').split(',')[1]});
  await sp.locator('#course-gallery').setInputFiles({name:'liste-fictive.png',mimeType:'image/png',buffer:Buffer.from(synthetic,'base64')});
  await sp.locator('#course-progress').waitFor({state:'hidden',timeout:95000});
  const read=await sp.locator('[name=courseText]').inputValue();assert.match(read,/bouteilles de lait/i);assert.match(read,/Pain/i);assert.match(read,/Beurre/i);assert.deepEqual(outside,[]);check('UI-37 reconnaissance OCR réelle d’une photo fictive, sans requête externe');
  await sp.locator('[name=courseText]').fill('2 bouteilles de lait\nPain fictif\nPain fictif\n6 œufs');assert.match(await sp.locator('#course-summary').innerText(),/3 articles.*1 doublon/);
  await sp.getByRole('button',{name:'Ajouter 3 articles',exact:true}).click();await sp.locator('#dialog').waitFor({state:'hidden'});await sp.getByRole('checkbox',{name:'Terminer Pain fictif',exact:true}).click();await sp.getByRole('checkbox',{name:'Terminer Pain fictif',exact:true}).waitFor({state:'hidden'});await sp.getByRole('button',{name:'Terminées',exact:true}).click();await sp.getByRole('checkbox',{name:'Terminer Pain fictif',exact:true}).waitFor();assert.equal(await sp.getByRole('checkbox',{name:'Terminer Pain fictif',exact:true}).isChecked(),true);check('UI-38 correction, import en lot, dédoublonnage et pointage');
  await sp.getByRole('button',{name:'Scanner',exact:true}).click();await sp.locator('[name=courseText]').fill('Ne pas ajouter');await sp.getByRole('button',{name:'Annuler',exact:true}).click();assert.equal(await sp.getByText('Ne pas ajouter',{exact:true}).count(),0);check('UI-39 annulation sans modification');
 }finally{await scanner.close()}
 // Travel logistics and calendar import, no personal data.
 const travel=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'fr-FR'});
 try{
  const tp=await travel.newPage();tp.on('pageerror',e=>errors.push(e.message));await tp.goto(url);await tp.getByRole('button',{name:'Voir la démonstration',exact:true}).click();
  // Verify the visible install option and the fallback instructions (not a physical installation).
  await tp.evaluate(()=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=()=>Promise.resolve();e.userChoice=Promise.resolve({outcome:'dismissed'});window.dispatchEvent(e)});
  await tp.getByRole('button',{name:'Installer',exact:true}).click();await tp.getByRole('heading',{name:'Installer notre QG',exact:true}).waitFor();await tp.getByRole('button',{name:'Compris',exact:true}).click();check('UI-40 option installation et aide après refus');
  await tp.locator('.mobile-nav [data-page=bookings]').click();await tp.locator('.travel-launch [data-action=travel-directory]').click();await tp.locator('[name=travelCountry]').selectOption('ES');await tp.locator('[name=travelCity]').fill('Montblanc, Espagne');assert.equal(await tp.locator('.travel-contact.dialysis').count(),2);assert.equal(await tp.locator('.travel-contact.taxi').count(),3);assert.equal(await tp.locator('a[href="tel:+34977291501"]').count(),1);await tp.locator('[name=travelCity]').fill('Madrid');assert.equal(await tp.locator('.travel-contact').count(),0);await tp.getByRole('button',{name:'Fermer',exact:true}).last().click();check('UI-41 annuaire voyage, pays, appels directs et pas de résultat inventé');
  await tp.locator('.mobile-nav [data-page=agenda]').click();await tp.getByRole('button',{name:'📥 Importer un agenda',exact:true}).click();
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','BEGIN:VEVENT','UID:fic-a','SUMMARY:Sortie importée fictive','DTSTART;VALUE=DATE:20270103','DTEND;VALUE=DATE:20270104','END:VEVENT','BEGIN:VEVENT','UID:fic-b','SUMMARY:Événement non choisi','DTSTART;VALUE=DATE:20270103','END:VEVENT','END:VCALENDAR'].join('\r\n');
  await tp.locator('#calendar-file').setInputFiles({name:'calendrier-fictif.ics',mimeType:'text/calendar',buffer:Buffer.from(ics)});await tp.locator('input[name=icalRow]').first().waitFor();await tp.locator('[name=importCalendar]').selectOption('parent1');await tp.locator('input[name=icalRow]').last().uncheck();await tp.getByRole('button',{name:'Importer 1 événement(s)',exact:true}).click();await tp.locator('#dialog').waitFor({state:'hidden'});await tp.locator('.day-summary').getByText('Sortie importée fictive',{exact:true}).waitFor();assert.equal(await tp.evaluate(()=>JSON.parse(localStorage.getItem('qg-family-v1')).events.some(e=>e.title==='Événement non choisi')),false);assert.equal(await tp.getByText('Événement non choisi',{exact:true}).count(),0);check('UI-42 import ICS prévisualisé et choisi par agenda');
 }finally{await travel.close()}
 assert.deepEqual(errors,[]);check('UI-10 aucune erreur JavaScript non gérée');
 console.log('RESULTAT '+passed.length+'/42 scénarios navigateur');
 }finally{if(ctx)await ctx.close();if(browser)await browser.close();server.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
