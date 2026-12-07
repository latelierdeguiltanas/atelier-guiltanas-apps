'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'../..'),{standardState}=require('../../forge-of-heroes/FINAL_FREEZE_TESTS/forge_product_runner'),{db,fixture}=require('./chain-levels.cjs');
const clone=x=>JSON.parse(JSON.stringify(x));
async function main(){
 const w=new JSDOM(fs.readFileSync(root+'/fiches-personnages/index.html','utf8'),{url:'https://example.test/fiches-personnages/?hero=forge:maman',runScripts:'outside-only'}).window;
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};w.HTMLDialogElement.prototype.close=function(){this.open=false;};w.confirm=()=>true;
 w.eval(fs.readFileSync(root+'/fiches-personnages/library.js','utf8'));
 for(const [id,name]of [['maman','Maman'],['pilousse','Pilousse']])w.FOHPlayerLibrary.upsert(fixture(standardState(db,'class:barbare:cof2-lb-2024'),name),{heroId:id});
 let server=null,revision=1;const requests=[];
 w.fetch=async(url,options)=>{const action=new URL(url).searchParams.get('action'),body=JSON.parse(options.body);requests.push(action);if(action==='create'){server=clone(body.payload);return{ok:true,json:async()=>({revision})};}if(action==='pull')return{ok:true,json:async()=>({revision,payload:clone(server)})};if(action==='push'){assert.equal(body.expectedRevision,revision);server=clone(body.payload);revision++;return{ok:true,json:async()=>({revision})};}throw Error('Action inattendue '+action);};
 w.eval(fs.readFileSync(root+'/fiches-personnages/cloud.js','utf8'));w.GuiltanasPlayerCloud.setup();
 assert.deepEqual(requests,[],'Aucun coffre créé sans action du joueur');
 w.document.getElementById('play-sync').click();assert.equal(w.document.getElementById('cloud-detail-dialog').open,true);assert.match(w.document.getElementById('cloud-detail-content').textContent,/Aucun coffre en ligne/);
 assert(w.document.getElementById('cloud-detail-create'));assert(w.document.getElementById('cloud-detail-link'));
 await w.document.getElementById('cloud-detail-create').onclick();assert.deepEqual(requests,['create']);assert.equal(Object.keys(server.entries).length,2);assert.equal(server.entries['forge:maman'].character.name,'Maman');assert.equal(server.entries['forge:pilousse'].character.name,'Pilousse');assert(w.document.getElementById('cloud-detail-copy'));
 w.FOHPlayerLibrary.savePlay('forge:maman',{hp:11,notes:'Carnet et blessures conservés'});await w.document.getElementById('cloud-detail-sync').onclick();assert.deepEqual(requests,['create','pull','push']);assert.equal(server.entries['forge:maman'].play.notes,'Carnet et blessures conservés');assert.equal(server.entries['forge:maman'].play.hp,11);
 w.localStorage.removeItem('guiltanas_player_cloud_v1');w.prompt=()=> 'a'.repeat(64);w.document.getElementById('play-sync').click();await w.document.getElementById('cloud-detail-link').onclick();assert.equal(w.GuiltanasPlayerCloud.config().key,'a'.repeat(64));assert.equal(w.FOHPlayerLibrary.read().data.entries['forge:maman'].play.hp,11);
 w.close();console.log('PASS accès cloud depuis la fiche : aucune action silencieuse, création de toutes les fiches, sync des ressources et liaison existante');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
