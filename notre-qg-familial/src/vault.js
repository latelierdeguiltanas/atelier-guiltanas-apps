// Local encrypted vault. No network, no analytics, no credentials sent anywhere.
const KEY='qg-private-vault-v1';
const ITERATIONS=600000;
const enc=new TextEncoder(),dec=new TextDecoder();
const bytes=n=>crypto.getRandomValues(new Uint8Array(n));
const b64=b=>btoa(Array.from(new Uint8Array(b),v=>String.fromCharCode(v)).join(''));
const un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function validateEnvelope(e){
 if(!e||e.version!==1||e.iterations!==ITERATIONS||typeof e.salt!=='string'||typeof e.iv!=='string'||typeof e.ciphertext!=='string'||e.ciphertext.length>4_000_000)throw Error('Coffre illisible.');
 if(un64(e.salt).length!==16||un64(e.iv).length!==12||un64(e.ciphertext).length<16)throw Error('Coffre illisible.');
 return e;
}
async function derive(password,salt){
 const material=await crypto.subtle.importKey('raw',enc.encode(password),{name:'PBKDF2'},false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:ITERATIONS,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
async function seal(data,key,salt){
 const iv=bytes(12);
 const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(data)));
 return {version:1,iterations:ITERATIONS,salt:b64(salt),iv:b64(iv),ciphertext:b64(ciphertext)};
}
export function hasVault(storage){return storage.getItem(KEY)!==null}
export async function makeVault(storage,password,data){
 if(!globalThis.crypto?.subtle)throw Error('Ce navigateur ne permet pas le chiffrement local. Ouvrez la page en HTTPS.');
 if(typeof password!=='string'||password.length<12)throw Error('Choisissez une phrase secrète de 12 caractères minimum.');
 if(hasVault(storage))throw Error('Un espace privé existe déjà sur cet appareil.');
 const salt=bytes(16),key=await derive(password,salt),sealed=await seal(data,key,salt);
 if(hasVault(storage))throw Error('Un espace privé a été créé dans un autre onglet.');
 storage.setItem(KEY,JSON.stringify(sealed));
 return {key,salt,revision:JSON.stringify(sealed)};
}
export async function unlockVault(storage,password){
 const raw=storage.getItem(KEY);
 if(!raw)throw Error('Aucun espace privé sur cet appareil.');
 try{
 const e=validateEnvelope(JSON.parse(raw)),salt=un64(e.salt),key=await derive(password,salt);
 const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(e.iv)},key,un64(e.ciphertext));
 return {session:{key,salt,revision:raw},data:JSON.parse(dec.decode(plain))};
 }catch{throw Error('Phrase secrète incorrecte ou coffre endommagé. Aucune donnée n’a été modifiée.')}
}
export async function writeVault(storage,session,data){
 if(storage.getItem(KEY)!==session.revision)throw Error('Le coffre a changé dans un autre onglet. Verrouillez puis rouvrez pour éviter une perte.');
 const sealed=await seal(data,session.key,session.salt);
 if(storage.getItem(KEY)!==session.revision)throw Error('Le coffre a changé dans un autre onglet. Verrouillez puis rouvrez.');
 const raw=JSON.stringify(sealed);storage.setItem(KEY,raw);session.revision=raw;
}
export function encryptedBackup(storage){return validateEnvelope(JSON.parse(storage.getItem(KEY)))}
export async function restoreVault(storage,password,envelope,validate){
 if(hasVault(storage))throw Error('Un espace privé existe déjà sur cet appareil.');
 const e=validateEnvelope(envelope), salt=un64(e.salt);
 let key,data;try{key=await derive(password,salt);data=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(e.iv)},key,un64(e.ciphertext))))}catch{throw Error('Phrase secrète incorrecte ou sauvegarde endommagée.')}
 data=validate(data);const raw=JSON.stringify(e);if(hasVault(storage))throw Error('Un espace privé existe déjà sur cet appareil.');
 storage.setItem(KEY,raw);return {session:{key,salt,revision:raw},data};
}

// Appareil mémorisé : clé WebCrypto non exportable dans IndexedDB, jamais dans
// le lien courant, localStorage ou le code public. Ce mode privilégie l'accès
// immédiat sur un appareil déjà déverrouillé ; « Verrouiller » retire la clé.
const DEVICE_DB='qg-device-v1', DEVICE_STORE='device';
function deviceDB(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open(DEVICE_DB,1);
  req.onupgradeneeded=()=>req.result.createObjectStore(DEVICE_STORE);
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('Stockage de l’appareil indisponible.'));
 });
}
async function deviceOp(mode,operation){
 const db=await deviceDB();
 try{return await new Promise((resolve,reject)=>{
  const tx=db.transaction(DEVICE_STORE,mode),request=operation(tx.objectStore(DEVICE_STORE));
  tx.oncomplete=()=>resolve(request.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Stockage interrompu.'));
 })}finally{db.close()}
}
export async function rememberDevice(session){
 if(session.key.extractable||session.key.algorithm.name!=='AES-GCM')throw Error('Clé d’appareil invalide.');
 await deviceOp('readwrite',store=>store.put({key:session.key,salt:b64(session.salt)},'active'));
}
export async function forgetDevice(){await deviceOp('readwrite',store=>store.delete('active'))}
export async function resumeDevice(storage){
 const raw=storage.getItem(KEY);if(!raw)return null;
 try{
  const e=validateEnvelope(JSON.parse(raw)),device=await deviceOp('readonly',store=>store.get('active'));
  if(!device||device.salt!==e.salt||device.key.extractable)return null;
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(e.iv)},device.key,un64(e.ciphertext));
  return {session:{key:device.key,salt:un64(e.salt),revision:raw},data:JSON.parse(dec.decode(plain))};
 }catch{return null}
}
