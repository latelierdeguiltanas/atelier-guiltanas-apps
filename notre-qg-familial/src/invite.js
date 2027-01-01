// Invitations privées autoportantes : uniquement dans le fragment URL, jamais
// dans une requête HTTP. Un lien est une clé d'accès ; ne pas le rendre public.
const enc=new TextEncoder(),dec=new TextDecoder();
const MAX_COMPRESSED=200_000,MAX_PLAIN=2_000_000;
const b64url=bytes=>btoa(Array.from(new Uint8Array(bytes),b=>String.fromCharCode(b)).join('')).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
const decode=s=>{
 if(typeof s!=='string'||!s.length||!/^[A-Za-z0-9_-]+$/.test(s)||s.length%4===1)throw Error('Lien familial incomplet.');
 return Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
};
async function transform(bytes,stream,limit){
 const reader=new Blob([bytes]).stream().pipeThrough(stream).getReader();let size=0;const chunks=[];
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>limit)throw Error('Lien familial trop volumineux.');chunks.push(value)}}
 finally{await reader.cancel().catch(()=>{})}
 const out=new Uint8Array(size);let offset=0;for(const c of chunks){out.set(c,offset);offset+=c.length}return out;
}
async function rawKey(raw){return crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['encrypt','decrypt'])}
export async function makeInvite(data){
 const raw=crypto.getRandomValues(new Uint8Array(32)),iv=crypto.getRandomValues(new Uint8Array(12));
 const plain=enc.encode(JSON.stringify(data));if(plain.length>MAX_PLAIN)throw Error('Données trop volumineuses.');
 const compressed=await transform(plain,new CompressionStream('gzip'),MAX_COMPRESSED);
 const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv},await rawKey(raw),compressed);
 return ['v1',b64url(raw),b64url(iv),b64url(ciphertext)].join('.');
}
export async function readInvite(token){
 try{
  if(typeof token!=='string'||token.length>MAX_COMPRESSED*2)throw Error();
  const parts=token.split('.');if(parts.length!==4||parts[0]!=='v1')throw Error();
  const [,password,nonce,box]=parts,raw=decode(password),iv=decode(nonce),cipher=decode(box);
  if(raw.length!==32||iv.length!==12||cipher.length<16||cipher.length>MAX_COMPRESSED+16)throw Error();
  const compressed=await crypto.subtle.decrypt({name:'AES-GCM',iv},await rawKey(raw),cipher);
  const bytes=await transform(new Uint8Array(compressed),new DecompressionStream('gzip'),MAX_PLAIN);
  return {password,data:JSON.parse(dec.decode(bytes))};
 }catch{throw Error('Le lien familial est incomplet, invalide ou incompatible avec ce navigateur. Aucune donnée n’a été modifiée.')}
}
