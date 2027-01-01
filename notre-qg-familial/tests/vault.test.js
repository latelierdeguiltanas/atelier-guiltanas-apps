import test from 'node:test';
import assert from 'node:assert/strict';
import {hasVault,makeVault,unlockVault,writeVault,encryptedBackup,restoreVault} from '../src/vault.js';
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
const password='phrase de test seulement';
test('VAULT-01 sauvegarde chiffrée, authentification, réouverture et modification',async()=>{
 const st=store(),data={label:'Données fictives confidentielles'},session=await makeVault(st,password,data);
 assert(hasVault(st));assert(!JSON.stringify(encryptedBackup(st)).includes(data.label));
 await assert.rejects(unlockVault(st,'autre phrase incorrecte'),/incorrecte/);
 const read=await unlockVault(st,password);assert.deepEqual(read.data,data);
 const old=encryptedBackup(st).iv;await writeVault(st,session,{label:'Nouvelle valeur'});assert.notEqual(encryptedBackup(st).iv,old);
 assert.equal((await unlockVault(st,password)).data.label,'Nouvelle valeur');
 await assert.rejects(writeVault(st,read.session,{label:'Ancien onglet'}),/autre onglet/);
});
test('VAULT-02 exporter et restaurer un coffre vers un stockage neuf',async()=>{
 const a=store(),b=store(),data={title:'Exemple fictif'};
 await makeVault(a,password,data);
 const backup=encryptedBackup(a);
 await assert.rejects(restoreVault(b,'mauvaise phrase',backup,v=>v),/incorrecte/);assert(!hasVault(b));
 const restored=await restoreVault(b,password,backup,v=>v);assert.deepEqual(restored.data,data);
 await assert.rejects(makeVault(b,password,data),/existe déjà/);
 assert.deepEqual((await unlockVault(b,password)).data,data);
});
test('VAULT-03 phrase trop courte et intégrité des données',async()=>{
 const a=store();await assert.rejects(makeVault(a,'court',{}),/12 caractères/);
 assert(!hasVault(a));await makeVault(a,password,{v:1});const backup=encryptedBackup(a);backup.ciphertext=(backup.ciphertext[0]==='A'?'B':'A')+backup.ciphertext.slice(1);
 const b=store();await assert.rejects(restoreVault(b,password,backup,v=>v),/endommagée/);assert(!hasVault(b));
});
