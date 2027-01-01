import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSyncInvite,parseSyncInvite,sealSync,openSync,syncTokenHash,mergeSyncStates,callSync} from '../src/sync.js';
test('SYNC-01 invitation et chiffrement indépendant, authentification de la révision',async()=>{
 const {context,link}=await makeSyncInvite(),other=await parseSyncInvite(link),data={events:[{id:'one',title:'Fictif privé'}]};
 const box=await sealSync(context,data,1);assert.deepEqual(await openSync(other,box),data);assert.ok(!JSON.stringify(box).includes('Fictif privé'));assert.equal(context.key.extractable,false);
 await assert.rejects(openSync((await makeSyncInvite()).context,box));await assert.rejects(openSync(context,{...box,revision:2}));assert.equal((await syncTokenHash(context.token)).length,64);
});
test('SYNC-02 ajouts simultanés et modifications de champs distincts',()=>{
 const base={events:[{id:'a',title:'A',time:'10:00'}]};
 const local={events:[{id:'a',title:'B',time:'10:00'},{id:'b',title:'L'}]};
 const remote={events:[{id:'a',title:'A',time:'11:00'},{id:'c',title:'R'}]};
 const result=mergeSyncStates(base,local,remote);assert.deepEqual(result.conflicts,[]);assert.deepEqual(result.state.events,[{id:'a',title:'B',time:'11:00'},{id:'b',title:'L'},{id:'c',title:'R'}]);
});
test('SYNC-03 conflit explicite même champ et suppression concurrente',()=>{
 const base={tasks:[{id:'a',title:'A',done:false}]},local={tasks:[]},remote={tasks:[{id:'a',title:'B',done:true}]};
 assert.equal(mergeSyncStates(base,local,remote).conflicts.length,1);assert.deepEqual(mergeSyncStates(base,local,remote,'remote').state,remote);assert.deepEqual(mergeSyncStates(base,local,remote,'local').state,local);
 const b={title:'A',count:1},l={title:'L',count:1},r={title:'R',count:2};
 assert.deepEqual(mergeSyncStates(b,l,r,'local').state,{title:'L',count:2});assert.deepEqual(mergeSyncStates(b,l,r,'remote').state,r);
});
test('SYNC-04 réseau transmet seulement enveloppe, clé accès distincte, CAS obsolète',async()=>{
 const {context,link}=await makeSyncInvite(),box=await sealSync(context,{secret:'Donnée fictive'},2);
 const result=await callSync(context,'write',box,async(url,request)=>{
 const body=JSON.parse(request.body);assert.equal(body.revision,1);assert.equal(body.id,context.id);assert.equal(request.headers['x-qg-key'],context.token);assert.ok(!request.body.includes('Donnée fictive'));assert.ok(!JSON.stringify(request).includes(link.split('.')[3]));return new Response('{}',{status:409});
 });assert.deepEqual(result,{stale:true});
});
test('SYNC-05 contrôle relais réel avec fixture exclusivement fictive (CI)',{skip:!process.env.CI,timeout:25000},async t=>{
 const context={id:'11111111-1111-4111-8111-111111111111',token:'A'.repeat(43)};
 let row;try{row=await callSync(context,'read')}catch(e){if(e.message==='Accès familial refusé.'){t.skip('Fixture temporaire retirée');return}throw e}
 assert.equal(row.initial_ciphertext,'A'.repeat(32));
 await assert.rejects(callSync({...context,token:'B'.repeat(43)},'read'),/refusé/);
 const envelope={revision:row.revision+1,iv:'B'.repeat(16),ciphertext:'B'.repeat(32)};
 const written=await callSync(context,'write',envelope);assert.equal(written.revision,envelope.revision);
 assert.deepEqual(await callSync(context,'write',envelope),{stale:true});
 const final=await callSync(context,'read');assert.equal(final.ciphertext,envelope.ciphertext);assert.equal(final.initial_ciphertext,'A'.repeat(32));
});
