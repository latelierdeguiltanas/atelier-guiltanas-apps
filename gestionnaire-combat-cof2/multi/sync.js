// Synchronisation distante optionnelle : activée uniquement avec le lien MJ du hub.
(()=>{
// Le pont de compte MJ synchronise déjà cette campagne avec Supabase.
// Ne jamais lancer simultanément l'ancien mécanisme de synchronisation.
if(new URLSearchParams(location.search).get('portal')==='1')return;
const API='https://jitatmdbipjkvjstcgdc.supabase.co/rest/v1/rpc/hcfg_combat_api';
const BASTIDE_API='https://jitatmdbipjkvjstcgdc.supabase.co/functions/v1/bastide-session?action=combat-library';
const KEY='sb_publishable_XKVr4_kE2qsywCTgurH0CQ_GTXrEFeU';
const source=new URLSearchParams(location.search).get('source')==='bastide'?'bastide':'hub';
const accessKey='guiltanas_cof2_access_'+scope;
const metaKey='guiltanas_cof2_sync_'+source+'_'+scope;
let token='',revision=0,timer=null,sending=false,pending=false,lastSerialized='';
const backupKey='guiltanas_cof2_conflict_copy_'+source+'_'+scope;
function readMeta(){try{return JSON.parse(localStorage.getItem(metaKey)||'{}')}catch{return {}}}
function writeMeta(dirty){localStorage.setItem(metaKey,JSON.stringify({revision,dirty,updatedAt:new Date().toISOString()}));}

function readAccess(){
 const p=new URLSearchParams(location.hash.slice(1)),hashSpace=p.get('space'),hashToken=p.get('key');
 const valid=source==='bastide'?!!hashToken&&hashToken.length<=512:hashSpace===scope&&/^[a-f0-9]{64}$/.test(hashToken||'');
 if(valid){
  token=hashToken;localStorage.setItem(accessKey,token);
  history.replaceState(null,'',location.pathname+location.search);
 }else token=localStorage.getItem(accessKey)||(source==='bastide'?localStorage.getItem('iot_bastide_inventory_key_v1'):'')||'';
 if(token&&source==='bastide')localStorage.setItem(accessKey,token);
 return source==='bastide'?!!token&&token.length<=512:/^[a-f0-9]{64}$/.test(token);
}
function badge(text,bad=false){
 let el=document.getElementById('cloudSyncStatus');
 if(!el){el=document.createElement('button');el.id='cloudSyncStatus';el.type='button';el.style.cssText='position:fixed;right:8px;bottom:8px;z-index:1000;padding:5px 8px;border-radius:999px;font-size:.68rem;box-shadow:0 3px 14px #0008';el.onclick=()=>blocked?recoverConflict():syncNow(true);document.body.append(el);}
 el.textContent=text;el.style.borderColor=bad?'#e66':'#9c7';el.title=blocked?'Cliquer pour exporter puis résoudre le conflit':'Cliquer pour synchroniser maintenant';
}
async function call(action,data={}){
 if(source==='bastide'){
  const r=await fetch(BASTIDE_API,{method:action==='get'?'GET':'POST',headers:{apikey:KEY,'Authorization':'Bearer '+KEY,'Content-Type':'application/json','x-bastide-key':token},body:action==='get'?undefined:JSON.stringify(data),signal:AbortSignal.timeout(25000)});
  const d=await r.json();if(!r.ok)throw Error(d.error||'Synchronisation Bastide indisponible');return d;
 }
 const r=await fetch(API,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({p_action:action,p_space:scope,p_token:token,p_data:data}),signal:AbortSignal.timeout(25000)});
 const d=await r.json();if(!r.ok)throw Error(d.message||'Synchronisation indisponible');return d;
}
function validRemote(x){try{return !!validateLibrary({format:'guiltanas-cof2-campaigns-1',library:x});}catch{return false;}}
function sameData(a,b){try{const canonical=v=>JSON.stringify(v,(_,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);return canonical(a)===canonical(b)}catch{return false}}
function backupLocal(reason){
 const payload={format:'guiltanas-cof2-campaigns-1',library,reason,savedAt:new Date().toISOString()};
 try{localStorage.setItem(backupKey,JSON.stringify(payload));}catch{}
 const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
 const link=document.createElement('a'),url=URL.createObjectURL(blob);
 link.href=url;link.download='secours-combat-'+source+'-'+scope+'-'+new Date().toISOString().slice(0,10)+'.json';
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function recoverConflict(){
 if(!blocked)return syncNow(true);
 if(!confirm('Des modifications locales sont différentes de la version enregistrée sur le serveur.\\n\\nOK : exporter une copie locale de secours, puis recharger la version serveur.\\nAnnuler : ne rien remplacer.'))return;
 try{
  const remote=await call('get');if(!validRemote(remote.library))throw Error('Version serveur invalide : aucune donnée remplacée.');
  // The old local library is retained both as a JSON export and as a local
  // recovery snapshot. Never silently discard unsent player notes.
  backupLocal('Conflit résolu manuellement après sauvegarde');
  library=remote.library;current=library.campaigns.find(c=>c.id===library.selected)||library.campaigns[0];state=current.state;
  revision=remote.revision||0;pending=false;blocked=false;
  lastSerialized=JSON.stringify(library);
  localStorage.setItem(LIBRARY_KEY,lastSerialized);writeMeta(false);
  showCampaignHome();badge('Version du serveur récupérée ✓');
 }catch(error){badge('Récupération impossible · conserver la copie',true);alert('Impossible de récupérer le combat : '+error.message)}
}
function indicateConflict(){
 blocked=true;pending=true;
 badge('Conflit · cliquer pour sauvegarder et reprendre',true);
}
async function initialSync(){
 if(scope==='standalone'||!readAccess()){badge('Local uniquement',true);return;}
 badge('Synchronisation…');
 try{
  const meta=readMeta(),remote=await call('get');revision=meta.dirty?Number(meta.revision)||0:remote.revision||0;
  if(meta.dirty){
   if(validRemote(remote.library)&&sameData(remote.library,library)){
    revision=remote.revision||0;pending=false;lastSerialized=JSON.stringify(library);writeMeta(false);
   }else if(validRemote(remote.library)&&(Number(meta.revision)||0)!==(Number(remote.revision)||0)){
    indicateConflict();
    alert('Cette préparation possède une copie locale non synchronisée. Clique sur le badge « Conflit » pour exporter une sauvegarde et reprendre la version serveur. Aucun contenu n’a été effacé.');
    return;
   }else{lastSerialized='';pending=true;await upload();}
  }
  else if(validRemote(remote.library)){
   library=remote.library;current=library.campaigns.find(c=>c.id===library.selected)||library.campaigns[0];state=current.state;
   localStorage.setItem(LIBRARY_KEY,JSON.stringify(library));lastSerialized=JSON.stringify(library);revision=remote.revision||0;writeMeta(false);showCampaignHome();
  }else{
   lastSerialized='';pending=true;await upload();
  }
  badge(source==='bastide'?'Bastide · synchronisé':'Synchronisé');
 }catch(e){badge('Hors ligne · données locales',true);console.warn(e);}
}
async function upload(){
 if(sending||!token)return;if(blocked){badge('Conflit à résoudre',true);return;}
 const serialized=JSON.stringify(library);if(serialized===lastSerialized&&!pending)return;
 sending=true;pending=false;badge('Enregistrement…');
 try{const d=await call('save',{library,expected:revision});revision=d.revision;lastSerialized=serialized;writeMeta(false);badge(source==='bastide'?'Bastide · synchronisé':'Synchronisé');}
 catch(e){
  pending=true;
  if(String(e.message).includes('CONFLICT')){
   try{
    const remote=await call('get');
    if(validRemote(remote.library)&&sameData(remote.library,library)){
     revision=remote.revision||0;lastSerialized=serialized;pending=false;writeMeta(false);
     badge('Combat déjà synchronisé ✓');return;
    }
   }catch{}
   indicateConflict();
   alert('Deux versions du combat existent. Clique sur « Conflit » pour sauvegarder la copie locale et récupérer la version du serveur. Rien n’est effacé automatiquement.');
  }else badge('Hors ligne · en attente',true);
 }
 finally{sending=false;}
}
function schedule(){pending=true;writeMeta(true);clearTimeout(timer);timer=setTimeout(upload,700);}
async function syncNow(manual=false){
 if(!token)return manual&&alert('Ouvre le gestionnaire depuis ton hub MJ pour activer la synchronisation sur cet appareil.');
 if(pending||JSON.stringify(library)!==lastSerialized)return upload();
 try{const remote=await call('get');if(remote.revision>revision){library=remote.library;revision=remote.revision;current=library.campaigns.find(c=>c.id===library.selected)||library.campaigns[0];state=current.state;localStorage.setItem(LIBRARY_KEY,JSON.stringify(library));lastSerialized=JSON.stringify(library);writeMeta(false);showCampaignHome();}badge(source==='bastide'?'Bastide · synchronisé':'Synchronisé');}catch{badge('Hors ligne · données locales',true);}
}

const localPersist=persistLibrary;
persistLibrary=function(){localPersist();schedule();};
window.addEventListener('online',()=>syncNow());
window.addEventListener('beforeunload',()=>{if(pending)upload();});
setInterval(()=>{if(!document.hidden)syncNow();},30000);
window.BastideLibraryReady=initialSync();
})();
