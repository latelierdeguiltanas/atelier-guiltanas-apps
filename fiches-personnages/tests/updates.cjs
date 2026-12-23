'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require('node:path').resolve(__dirname,'../updates.js'),'utf8'),version=source.match(/const VERSION='([^']+)'/)[1];
const folder=require('node:path').resolve(__dirname,'..'),workerSource=fs.readFileSync(folder+'/install-sw.js','utf8'),shellSource=fs.readFileSync(folder+'/index.html','utf8');
assert.equal(version,workerSource.match(/VERSION='([^']+)'/)[1],'Gestionnaire et worker doivent annoncer la même version');
assert.equal(version,shellSource.match(/data-player-version="([^"]+)"/)[1],'La fiche doit annoncer la même version');
assert(shellSource.includes('updates.js?v='+version),'Le gestionnaire doit contourner les anciens caches');
class Worker extends EventTarget{
 constructor(reg,state){super();this.reg=reg;this.state=state;}
 set(state){this.state=state;this.dispatchEvent(new Event('statechange'));}
 postMessage(message,ports){if(message.type==='PLAYER_ACTIVATE_UPDATE')queueMicrotask(()=>{this.reg.active=this;this.reg.installing=this.reg.waiting=null;this.set('activated');});if(message.type==='PLAYER_CACHE_STATUS')ports[0].postMessage({version,ready:true});}
}
class Registration extends EventTarget{
 constructor(state){super();this.updateCalls=0;this.active=state==='active'?new Worker(this,'activated'):null;this.installing=state==='installing'?new Worker(this,'installing'):null;this.waiting=state==='waiting'?new Worker(this,'installed'):null;}
 async update(){this.updateCalls++;assert(!this.installing&&!this.waiting,'Ne pas lancer une mise à jour concurrente');this.installing=new Worker(this,'installing');this.dispatchEvent(new Event('updatefound'));queueMicrotask(()=>{const w=this.installing;this.waiting=w;this.installing=null;w.set('installed');});}
}
function open(reg){const window={},url='https://example.test/atelier-guiltanas-apps/fiches-personnages/';vm.runInNewContext(source,{window,URL,document:{currentScript:{src:url+'updates.js'}},location:new URL(url+'?hero=forge%3Ainconnu#vault=conserve'),navigator:{onLine:true,serviceWorker:{register:async()=>reg}},WeakSet,MessageChannel,setTimeout,clearTimeout,Promise,Error});return window.GuiltanasPlayerUpdates;}
(async()=>{
 for(const state of ['installing','waiting','active']){
  const reg=new Registration(state),updates=open(reg),ready=updates.refresh();
  if(state==='installing')queueMicrotask(()=>{const worker=reg.installing;reg.waiting=worker;reg.installing=null;worker.set('installed');});
  const result=await ready;assert.equal(result.ready,true);assert.equal(reg.active.state,'activated');assert.equal(reg.updateCalls,state==='active'?1:0);const url=new URL(updates.reloadUrl());assert.equal(url.searchParams.get('hero'),'forge:inconnu');assert.equal(url.hash,'#vault=conserve');console.log('PASS mise à jour sans course :',state);
 }
 const reg=new Registration('active'),updates=open(reg);updates.watch(reg);await reg.update();await new Promise(resolve=>setImmediate(resolve));assert.equal(reg.active.state,'activated');assert.equal(reg.waiting,null);console.log('PASS activation des futures mises à jour sans passage par un personnage particulier');
})().catch(e=>{console.error(e);process.exitCode=1;});
