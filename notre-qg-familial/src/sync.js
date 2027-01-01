// QG sync v1: only encrypted snapshots cross the network. A capability and a
// separate 256-bit encryption key are delivered together in a PRIVATE URL fragment.
export const SYNC_ENDPOINT='https://bsmhxfwckuqwnkodigow.supabase.co/functions/v1/qg-sync';
const PUBLIC_KEY='sb_publishable_OjNEjdJgcqiuQKxh_zmN6A_BNewaX6q';
const enc=new TextEncoder(),dec=new TextDecoder(),MAX_CIPHER=4000000;
const bytes=n=>crypto.getRandomValues(new Uint8Array(n));
export function toUrl64(input){const a=new Uint8Array(input);let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')}
const from64=s=>{if(typeof s!=='string'||!s.length||!/^[A-Za-z0-9_-]+$/.test(s)||s.length%4===1)throw Error('Clé ou sauvegarde invalide.');return Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),x=>x.charCodeAt(0))};
const importKey=raw=>crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['encrypt','decrypt']);
const aad=(id,rev)=>enc.encode('qg-sync-v1|'+id+'|'+rev);
const validId=s=>typeof s==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
export async function makeSyncInvite(){
 const id=crypto.randomUUID(),token=toUrl64(bytes(32)),raw=bytes(32);
 return {link:['v1',id,token,toUrl64(raw)].join('.'),context:{id,token,key:await importKey(raw)}};
}
export async function parseSyncInvite(link){
 const p=link.split('.');if(p.length!==4||p[0]!=='v1'||!validId(p[1])||from64(p[2]).length!==32||from64(p[3]).length!==32)throw Error('Lien de synchronisation invalide.');
 return {id:p[1],token:p[2],key:await importKey(from64(p[3]))};
}
export async function syncTokenHash(token){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(token))),n=>n.toString(16).padStart(2,'0')).join('')}
export async function sealSync(context,state,revision){
 if(!Number.isSafeInteger(revision)||revision<1)throw Error('Révision invalide.');
 const iv=bytes(12),box=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(context.id,revision)},context.key,enc.encode(JSON.stringify(state)));
 const ciphertext=toUrl64(box);if(ciphertext.length>MAX_CIPHER)throw Error('Le foyer dépasse la taille maximale de synchronisation.');
 return {revision,iv:toUrl64(iv),ciphertext};
}
export async function openSync(context,envelope){
 try{
  if(!Number.isSafeInteger(envelope?.revision)||envelope.revision<1||typeof envelope.ciphertext!=='string'||envelope.ciphertext.length>MAX_CIPHER||from64(envelope.iv).length!==12)throw Error();
  return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:from64(envelope.iv),additionalData:aad(context.id,envelope.revision)},context.key,from64(envelope.ciphertext))));
 }catch{throw Error('Les données partagées ne peuvent pas être déchiffrées avec ce lien.')}
}
export async function callSync(context,op,envelope=null,fetcher=fetch){
 const res=await fetcher(SYNC_ENDPOINT,{method:'POST',headers:{apikey:PUBLIC_KEY,'Content-Type':'application/json','x-qg-key':context.token},body:JSON.stringify({id:context.id,op,...(envelope?{revision:envelope.revision-1,iv:envelope.iv,ciphertext:envelope.ciphertext}:{})}),cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)});
 if(res.status===409)return {stale:true};
 if(res.status===403)throw Error('Accès familial refusé.');
 if(!res.ok)throw Error('Le partage est momentanément indisponible.');
 return res.json();
}
export const initialEnvelope=row=>({revision:1,iv:row.initial_iv,ciphertext:row.initial_ciphertext});
export const remoteEnvelope=row=>({revision:row.revision,iv:row.iv,ciphertext:row.ciphertext});
// Three-way merge: IDs, not labels, identify records. Divergent changes to the
// same scalar/ordered array are surfaced; there is no silent last-writer-wins.
const ABSENT=Symbol('absent');
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const recordArray=x=>Array.isArray(x)&&x.every(e=>object(e)&&typeof e.id==='string')&&new Set(x.map(e=>e.id)).size===x.length;
const own=(x,k)=>x!==ABSENT&&Object.hasOwn(x,k)?x[k]:ABSENT;
export function sameSync(a,b){
 if(a===b)return true;if(a===ABSENT||b===ABSENT||a===null||b===null||typeof a!==typeof b)return false;
 if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every((e,i)=>sameSync(e,b[i]));
 if(object(a)&&object(b)){const ka=Object.keys(a),kb=Object.keys(b);return ka.length===kb.length&&ka.every(k=>Object.hasOwn(b,k)&&sameSync(a[k],b[k]))}
 return false;
}
export function mergeSyncStates(base,local,remote,preference=null){
 const conflicts=[];
 function merge(b,l,r,path){
  if(sameSync(l,r))return l;if(sameSync(b,l))return r;if(sameSync(b,r))return l;
  if(recordArray(b)&&recordArray(l)&&recordArray(r)){
   const maps=[b,l,r].map(xs=>new Map(xs.map(x=>[x.id,x]))),ids=[...new Set([...l,...r,...b].map(x=>x.id))],out=[];
   for(const id of ids){const val=merge(...maps.map(m=>m.has(id)?m.get(id):ABSENT),path+'/'+id);if(val!==ABSENT)out.push(val)}
   return out;
  }
  if(object(b)&&object(l)&&object(r)){
   const keys=[...new Set([...Object.keys(l),...Object.keys(r),...Object.keys(b)])],out=[];
   for(const k of keys){const val=merge(own(b,k),own(l,k),own(r,k),path+'/'+k);if(val!==ABSENT)out.push([k,val])}
   return Object.fromEntries(out);
  }
  conflicts.push(path);return preference==='remote'?r:l;
 }
 return {state:merge(base,local,remote,'foyer'),conflicts};
}
// The browser stores a non-exportable AES key and the access capability in IndexedDB,
// plus the encrypted last-common snapshot. Lock removes credentials, never the vault.
const DB='qg-sharing-v1',STORE='sharing';
function db(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Stockage partagé indisponible.'))})}
async function tx(mode,act){
 const d=await db();try{return await new Promise((resolve,reject)=>{const t=d.transaction(STORE,mode),r=act(t.objectStore(STORE));t.oncomplete=()=>resolve(r?.result);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error||Error('Stockage interrompu.'))})}finally{d.close()}
}
export const readSharing=()=>tx('readonly',s=>s.get('active'));
export const readBaseline=id=>tx('readonly',s=>s.get('base-'+id));
export function rememberSharing(context,envelope,vaultSalt){
 return tx('readwrite',s=>{s.put({id:context.id,token:context.token,key:context.key,vaultSalt},'active');return s.put({envelope,vaultSalt},'base-'+context.id)});
}
export const forgetSharing=()=>tx('readwrite',s=>s.delete('active'));
