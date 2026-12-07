(function(root){'use strict';
const VERSION='20261207-device-update-1';
const base=new URL('./',document.currentScript?.src||new URL('../fiches-personnages/',location.href));
function waitForWorker(reg){
 const worker=reg.installing||reg.waiting;
 if(!worker)return reg.active?Promise.resolve():Promise.reject(Error('La mise à jour n’est pas encore disponible. Réessaie dans un instant.'));
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>finish(Error('Le téléchargement prend trop de temps. Réessaie avec Internet.')),25000);
  function finish(error){clearTimeout(timer);worker.removeEventListener('statechange',check);error?reject(error):resolve();}
  function check(){if(worker.state==='activated')finish();else if(worker.state==='redundant')finish(Error('Le téléchargement a échoué. Les fiches enregistrées sont conservées.'));else if(worker.state==='installed')worker.postMessage({type:'PLAYER_ACTIVATE_UPDATE'});}
  worker.addEventListener('statechange',check);check();
 });
}
async function version(worker){
 if(!worker)throw Error('La nouvelle version n’est pas encore active.');
 const channel=new MessageChannel();
 try{return await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('La version n’a pas pu être confirmée. Réessaie.')),5000);channel.port1.onmessage=e=>{clearTimeout(timer);resolve(e.data);};worker.postMessage({type:'PLAYER_CACHE_STATUS'},[channel.port2]);});}
 finally{channel.port1.close();channel.port2.close();}
}
async function refresh(){
 if(navigator.onLine===false)throw Error('Connecte cet appareil à Internet pour actualiser les fiches.');
 if(!navigator.serviceWorker)throw Error('Ouvre cette page dans le navigateur qui contient tes fiches.');
 const reg=await navigator.serviceWorker.register(new URL('install-sw.js',base).href,{scope:base.pathname,updateViaCache:'none'});
 await reg.update();await waitForWorker(reg);
 const result=await version(reg.active);
 if(result.version!==VERSION||result.ready!==true)throw Error('La nouvelle version n’est pas encore téléchargée entièrement. Réessaie dans un instant.');
 return result;
}
function reloadUrl(address=location.href){const u=new URL(address);u.searchParams.set('appVersion',VERSION);return u.href;}
root.GuiltanasPlayerUpdates={VERSION,refresh,reloadUrl};
})(window);
