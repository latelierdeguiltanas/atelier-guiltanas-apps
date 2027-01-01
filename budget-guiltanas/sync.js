"use strict";
var supa=null,syncTimer=null,syncPoll=null,syncChannel=null,syncApplying=false,currentUser=null;
var syncEpoch=0,syncBusy=false,syncAgain=false,syncStatus="local",syncIssue=null,syncDecision=null,syncLastError="",syncLastAt=null;
var SYNC_META_KEY="guiltanas-budget-sync-v1",SYNC_RECOVERY_KEY="guiltanas-budget-sync-recovery-v1";
var SYNC_TABLE="budget_sync_states",SE=window.BudgetSyncEngine;
function readSyncMeta(){try{return JSON.parse(localStorage.getItem(SYNC_META_KEY)||"null")}catch(e){return null}}
var syncMeta=readSyncMeta();
function syncAvailable(){return !!(SYNC_CONFIG.url&&SYNC_CONFIG.publishableKey&&window.supabase&&SE)}
function matchingMeta(){return currentUser&&syncMeta&&syncMeta.owner===currentUser.id&&SE.valid(syncMeta.base)&&Number.isSafeInteger(syncMeta.revision)?syncMeta:null}
function syncSnapshot(){snapshotActiveAccount(state);return SE.snapshot(state)}
function syncDirty(){var m=matchingMeta();return !m||!SE.same(m.base,syncSnapshot())}
function setSyncStatus(status,error){syncStatus=status;syncLastError=error||"";renderSync()}
function syncBlockedByDialog(){return !!document.querySelector("dialog[open]:not(#authDialog)")}
function wakeSync(delay){
  if(!supa||!currentUser)return;
  clearTimeout(syncTimer);
  syncTimer=setTimeout(syncCycle,delay===undefined?350:delay);
}
function scheduleSync(){
  if(!supa||!currentUser||syncApplying)return;
  if(syncStatus!=="choice"&&syncStatus!=="conflict")setSyncStatus(navigator.onLine===false?"offline":"pending");
  wakeSync(450)
}
function archiveLocalForSync(){
  var backup={format:"guiltanas-budget-backup-v2",exportedAt:new Date().toISOString(),state:SE.clone(state)};
  try{localStorage.setItem(SYNC_RECOVERY_KEY,JSON.stringify(backup));return true}
  catch(e){alert("Impossible de conserver une copie de sécurité sur cet appareil. Exporte d’abord une sauvegarde JSON dans Données.");return false}
}
function exportSyncRecovery(){
  var raw=localStorage.getItem(SYNC_RECOVERY_KEY);
  if(!raw){exportBackup();return}
  var a=document.createElement("a"),url=URL.createObjectURL(new Blob([raw],{type:"application/json"}));
  a.href=url;a.download="budget-guiltanas-copie-avant-synchronisation.json";a.click();setTimeout(function(){URL.revokeObjectURL(url)},1000)
}
function applySyncPayload(payload){
  if(!SE.valid(payload))throw Error("Le budget en ligne a un format non reconnu.");
  var current=state.currentAccountId||"lcl",previous=state.currentAccounts||{},accounts=SE.clone(payload.currentAccounts);
  Object.keys(accounts).forEach(function(id){
    var a=accounts[id],old=previous[id];
    var keys=Object.keys(a.months||{}).sort(),selected=(id===current?state.currentMonthKey:old&&old.currentMonthKey);
    a.currentMonthKey=selected&&a.months[selected]?selected:keys[keys.length-1]||monthKeyNow();
    recalculateCarryForward({months:a.months||{}})
  });
  syncApplying=true;
  try{
    state=ensureMultiAccount({version:3,currentAccountId:accounts[current]?current:"lcl",currentAccounts:accounts,savings:SE.clone(payload.savings),lastSyncAt:syncLastAt});
    if(typeof lastBankCheck!=="undefined")lastBankCheck=null;
    localStorage.setItem(KEY,JSON.stringify(state));
    render();
  }finally{syncApplying=false}
}
function persistSyncBase(row){
  syncMeta={owner:currentUser.id,revision:Number(row.revision),base:SE.clone(row.payload),updatedAt:row.updated_at};
  syncLastAt=row.updated_at;
  try{localStorage.setItem(SYNC_META_KEY,JSON.stringify(syncMeta))}
  catch(e){throw Error("Espace local insuffisant pour enregistrer le suivi de synchronisation. Les données restent disponibles.")}
}
function acceptSyncRow(row,localAtRequest){
  if(!SE.valid(row.payload)||!Number.isSafeInteger(Number(row.revision)))throw Error("Version de budget invalide.");
  if(syncBlockedByDialog()){syncAgain=true;return}
  var latest=syncSnapshot(),merged=SE.same(latest,localAtRequest)?{value:row.payload,conflicts:[]}:SE.merge(localAtRequest,latest,row.payload);
  if(merged.conflicts.length){syncAgain=true;return}
  syncLastAt=row.updated_at;
  if(!SE.same(latest,merged.value))applySyncPayload(merged.value);
  persistSyncBase(row);
  syncIssue=null;syncDecision=null;
  var pending=!SE.same(syncSnapshot(),syncMeta.base);
  setSyncStatus(pending?"pending":"synced");
  if(pending)syncAgain=true;
}
function setSyncIssue(kind,row,local,count){
  syncIssue={kind:kind,row:row,local:SE.clone(local),count:count||0};
  syncDecision=null;
  setSyncStatus(kind==="conflict"?"conflict":"choice");
}
function syncDecisionFor(kind,row,local){
  if(!syncDecision||syncDecision.kind!==kind||syncDecision.revision!==(row?Number(row.revision):null)||!SE.same(syncDecision.local,local))return null;
  return syncDecision.choice
}
function chooseSync(choice){
  if(!syncIssue)return;
  if(!archiveLocalForSync())return;
  syncDecision={kind:syncIssue.kind,revision:syncIssue.row?Number(syncIssue.row.revision):null,local:SE.clone(syncIssue.local),choice:choice};
  setSyncStatus("pending");wakeSync(0)
}
async function fetchSyncRow(uid){
  var r=await supa.from(SYNC_TABLE).select("payload,revision,updated_at").eq("user_id",uid).maybeSingle();
  if(r.error)throw r.error;
  return r.data
}
async function insertSyncRow(uid,payload){
  var r=await supa.from(SYNC_TABLE).insert({user_id:uid,payload:payload}).select("payload,revision,updated_at").single();
  if(r.error&&r.error.code==="23505")return null;
  if(r.error)throw r.error;
  return r.data
}
async function updateSyncRow(uid,revision,payload){
  var r=await supa.from(SYNC_TABLE).update({payload:payload}).eq("user_id",uid).eq("revision",revision).select("payload,revision,updated_at").maybeSingle();
  if(r.error)throw r.error;
  return r.data
}
async function syncCycle(){
  if(!supa||!currentUser)return;
  if(syncBusy){syncAgain=true;return}
  if(navigator.onLine===false){setSyncStatus("offline");return}
  if(syncBlockedByDialog()){wakeSync(1500);return}
  syncBusy=true;syncAgain=false;
  var epoch=syncEpoch,uid=currentUser.id;
  var stillCurrent=()=>currentUser&&currentUser.id===uid&&syncEpoch===epoch;
  try{
    var row=await fetchSyncRow(uid);
    if(!stillCurrent())return;
    if(syncBlockedByDialog()){syncAgain=true;return}
    var local=syncSnapshot(),base=matchingMeta();
    if(!row){
      if(base||(syncMeta&&syncMeta.owner!==uid&&SE.meaningful(local))){
        if(syncDecisionFor("create",null,local)!=="local"){setSyncIssue("create",null,local);return}
      }
      setSyncStatus("pending");
      var created=await insertSyncRow(uid,local);
      if(!stillCurrent())return;
      if(!created){syncAgain=true;return}
      acceptSyncRow(created,local);return
    }
    if(!SE.valid(row.payload))throw Error("Le budget enregistré en ligne ne peut pas être lu.");
    var merged;
    if(!base){
      // A new/empty device receives the shared data without publishing its own empty budget.
      if(SE.same(local,row.payload)||!SE.meaningful(local)){acceptSyncRow(row,local);return}
      var kind=SE.meaningful(row.payload)?"join":"initialize";
      var choice=syncDecisionFor(kind,row,local);
      if(!choice){setSyncIssue(kind,row,local);return}
      if(choice==="remote"){acceptSyncRow(row,local);return}
      if(kind!=="initialize"){setSyncIssue(kind,row,local);return}
      merged={value:local,conflicts:[]}
    }else{
      var preference=syncDecisionFor("conflict",row,local);
      merged=SE.merge(base.base,local,row.payload,preference);
      if(merged.conflicts.length&&!preference){setSyncIssue("conflict",row,local,merged.conflicts.length);return}
    }
    if(SE.same(merged.value,row.payload)){acceptSyncRow(row,local);return}
    setSyncStatus("pending");
    var saved=await updateSyncRow(uid,Number(row.revision),merged.value);
    if(!stillCurrent())return;
    if(!saved){syncDecision=null;syncAgain=true;return}
    acceptSyncRow(saved,local)
  }catch(e){
    if(stillCurrent())setSyncStatus(navigator.onLine===false?"offline":"error",String(e.message||"Connexion impossible"))
  }finally{
    syncBusy=false;
    if(syncAgain&&currentUser)wakeSync(800)
  }
}
function connectRemote(){
  if(!supa||!currentUser)return;
  var uid=currentUser.id;
  if(syncChannel)supa.removeChannel(syncChannel).catch(()=>{});
  syncChannel=supa.channel("budget-sync-"+uid).on("postgres_changes",{event:"*",schema:"public",table:SYNC_TABLE,filter:"user_id=eq."+uid},function(){wakeSync(100)})
   .subscribe(function(status){if(status==="SUBSCRIBED")wakeSync(200)});
  clearInterval(syncPoll);
  syncPoll=setInterval(function(){if(!document.hidden)wakeSync(0)},12000);
  setSyncStatus(navigator.onLine===false?"offline":"connecting");
  wakeSync(0)
}
function setSyncUser(user){
  var old=currentUser&&currentUser.id,newId=user&&user.id;
  if(old===newId){currentUser=user;renderSync();return}
  syncEpoch++;currentUser=user||null;syncIssue=null;syncDecision=null;syncLastError="";
  clearTimeout(syncTimer);clearInterval(syncPoll);
  if(syncChannel){supa.removeChannel(syncChannel).catch(()=>{});syncChannel=null}
  if(currentUser)connectRemote();else setSyncStatus("local")
}
var sdkRetryTimer=null,sdkLoading=false,sdkOnlineListening=false;
function reloadBudgetSDK(){
  sdkRetryTimer=null;
  if(supa)return;
  if(window.supabase){initSync();return}
  if(sdkLoading||navigator.onLine===false)return;
  sdkLoading=true;
  var script=document.createElement("script");script.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.117.1/dist/umd/supabase.min.js";script.async=true;
  script.onload=function(){sdkLoading=false;if(window.supabase)initSync();else sdkRetryTimer=setTimeout(reloadBudgetSDK,30000)};
  script.onerror=function(){sdkLoading=false;script.remove();sdkRetryTimer=setTimeout(reloadBudgetSDK,30000)};
  document.head.appendChild(script)
}
function initSync(){
  if(supa)return;
  if(!syncAvailable()){
    renderSync();
    if(SYNC_CONFIG.url&&SYNC_CONFIG.publishableKey&&SE&&!window.supabase){
      if(!sdkOnlineListening){window.addEventListener("online",reloadBudgetSDK);sdkOnlineListening=true}
      if(!sdkRetryTimer)sdkRetryTimer=setTimeout(reloadBudgetSDK,5000)
    }
    return
  }
  clearTimeout(sdkRetryTimer);sdkRetryTimer=null;
  try{
    supa=window.supabase.createClient(SYNC_CONFIG.url,SYNC_CONFIG.publishableKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:"guiltanas-budget-auth-v1"}});
    supa.auth.onAuthStateChange(function(evt,session){setTimeout(function(){setSyncUser(session&&session.user?session.user:null)},0)});
    supa.auth.getSession().then(function(r){if(r.error)throw r.error;setSyncUser(r.data&&r.data.session?r.data.session.user:null)}).catch(()=>setSyncStatus("error","Session impossible à lire."));
    window.addEventListener("online",()=>{if(currentUser){setSyncStatus("connecting");wakeSync(0)}});
    window.addEventListener("offline",()=>{if(currentUser)setSyncStatus("offline")});
    window.addEventListener("focus",()=>wakeSync(0));
    window.addEventListener("pageshow",()=>wakeSync(0));
    document.addEventListener("visibilitychange",()=>{if(!document.hidden)wakeSync(0)});
    document.addEventListener("close",()=>wakeSync(0),true);
  }catch(e){supa=null;setSyncStatus("error","Connexion indisponible.")}
}
function renderSync(){
  if(!$("syncLabel"))return;
  var ready=!!supa,logged=!!currentUser,status=logged?syncStatus:"local";
  var info={
    local:[ready?"Connexion au foyer":"Mode local",ready?"Connecte le compte partagé":"Connexion indisponible",ready?"Connecte-toi avec le même compte sur vos deux téléphones.":"Les données restent sur cet appareil."],
    connecting:["Connexion…","Connexion au budget partagé","Récupération du budget partagé…"],
    pending:["Enregistrement…","Synchronisation en cours","Les modifications sont conservées sur cet appareil et envoyées dès que possible."],
    synced:["Synchronisé","Budget partagé synchronisé","Les deux téléphones utilisent le même budget. Dernière mise à jour : "+(syncLastAt?new Date(syncLastAt).toLocaleString("fr-FR"):"maintenant")+"."],
    offline:["Hors connexion","Travail hors connexion","Les modifications locales sont conservées et seront synchronisées au retour du réseau."],
    error:["À resynchroniser","Synchronisation momentanément indisponible","Les données locales sont conservées. Nouvelle tentative automatique."],
    choice:["Choix requis","Choisis le budget de départ","Des données existent déjà : ouvre la connexion au foyer pour choisir sans perdre de données."],
    conflict:["Conflit à résoudre","Modifications simultanées","Deux changements concernent la même donnée. Ouvre la connexion au foyer pour choisir."]
  }[status]||["Connexion…","Synchronisation",""];
  $("syncDot").classList.toggle("ok",status==="synced");
  $("syncLabel").textContent=info[0];$("syncStateTitle").textContent=info[1];$("syncStateText").textContent=info[2]+(status==="error"&&syncLastError?" ("+syncLastError.slice(0,200)+")":"");
  $("authBtn").disabled=!ready;$("authBtn").textContent=logged?"Gérer la synchronisation":"Connexion au foyer";
  if($("syncQuickBtn"))$("syncQuickBtn").disabled=!ready;
  if($("authFields"))$("authFields").hidden=logged;
  if($("authConnected"))$("authConnected").hidden=!logged;
  if($("authConnectedStatus"))$("authConnectedStatus").textContent=logged?currentUser.email+" — "+info[1]+". "+info[2]+(status==="error"&&syncLastError?" ("+syncLastError.slice(0,200)+")":""):"";
  if($("signOutBtn"))$("signOutBtn").classList.toggle("hidden",!logged);
  if($("syncIssuePanel")){
    var issue=logged&&syncIssue&&((status==="choice"||status==="conflict")||!!syncDecision);
    $("syncIssuePanel").hidden=!issue;
    if(issue){
      var kind=syncIssue.kind;
      $("syncIssueText").textContent=kind==="conflict"?syncIssue.count+" différence(s) simultanée(s). Les modifications indépendantes sont fusionnées. Choisis la version à retenir uniquement pour les différences en conflit.":kind==="join"?"Un budget est déjà enregistré en ligne et celui de cet appareil contient aussi des données. Tu peux conserver une sauvegarde locale puis récupérer le budget partagé.":kind==="initialize"?"Le budget en ligne est vide. Envoie les données de cet appareil ou récupère le budget en ligne.": "Il faut confirmer l’envoi des données de cet appareil sur ce compte.";
      $("syncKeepLocal").hidden=kind==="join";
      $("syncKeepLocal").textContent=kind==="conflict"?"Garder mes modifications":"Envoyer le budget local";
      $("syncKeepRemote").hidden=kind==="create";
      $("syncKeepRemote").textContent=kind==="conflict"?"Garder les modifications partagées":"Récupérer le budget partagé";
    }
  }
  if($("syncRecoveryBtn"))$("syncRecoveryBtn").hidden=!localStorage.getItem(SYNC_RECOVERY_KEY)
}
function openAuth(){
  if(!supa)return;
  $("authEmail").value=currentUser&&currentUser.email?currentUser.email:"";
  $("authPassword").value="";$("authMessage").textContent="";
  renderSync();if(!$("authDialog").open)$("authDialog").showModal()
}
async function authAction(kind){
  var email=$("authEmail").value.trim(),password=$("authPassword").value;
  if(!email||password.length<8){$("authMessage").textContent="Renseigne un email et un mot de passe d’au moins 8 caractères.";return}
  $("authMessage").textContent="Connexion…";$("signUpBtn").disabled=true;$("signInBtn").disabled=true;
  try{
    var r=kind==="signup"?await supa.auth.signUp({email:email,password:password,options:{emailRedirectTo:location.origin+location.pathname}}):await supa.auth.signInWithPassword({email:email,password:password});
    if(r.error)throw r.error;
    $("authPassword").value="";
    $("authMessage").textContent=kind==="signup"&&!r.data.session?"Compte créé. Confirme l’email, puis ouvre de nouveau Budget Guiltanas et connecte-toi.":"Connecté. Le budget partagé est en cours de récupération.";
    if(r.data.session)setSyncUser(r.data.session.user);
  }catch(e){$("authMessage").textContent="Connexion impossible : "+e.message}
  finally{$("signUpBtn").disabled=false;$("signInBtn").disabled=false;renderSync()}
}
async function signOutBudget(){
  if(!supa)return;
  if(currentUser&&syncDirty()&&!confirm("Des modifications locales ne sont peut-être pas encore synchronisées. Elles restent sur cet appareil. Se déconnecter quand même ?"))return;
  try{
    var r=await supa.auth.signOut({scope:"local"});if(r.error)throw r.error;
    setSyncUser(null);$("authDialog").close()
  }catch(e){$("authMessage").textContent="Déconnexion impossible. Réessaie."}
}
function resetLocalBudget(){
  if(currentUser){alert("Déconnecte d’abord le compte partagé. La remise à zéro locale ne doit pas effacer le budget de votre foyer.");return}
  if(!confirm("Effacer uniquement les données locales de ce gestionnaire ? Le budget partagé sera récupéré à la prochaine connexion."))return;
  localStorage.removeItem(KEY);localStorage.removeItem(SYNC_META_KEY);syncMeta=null;
  state=ensureMultiAccount(defaultState());localStorage.setItem(KEY,JSON.stringify(state));
  $("settingsDialog").close();render()
}
