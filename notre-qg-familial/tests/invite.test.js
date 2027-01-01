import test from 'node:test';
import assert from 'node:assert/strict';
import {makeInvite,readInvite} from '../src/invite.js';
import {demoState,validateState} from '../src/core.js';
test('invite autoportante : aucun prénom clair dans le fragment et données restituées',async()=>{
 const data=demoState();data.demo=false;const token=await makeInvite(data);
 assert.match(token,/^v1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
 assert(!token.includes(data.members[0].name));
 const decoded=await readInvite(token);assert.deepEqual(decoded.data,data);assert.equal(decoded.password.length,43);
 validateState(decoded.data);
});
test('deux invitations utilisent des clés aléatoires indépendantes',async()=>{
 const data=demoState();const a=await makeInvite(data),b=await makeInvite(data);
 assert.notEqual(a,b);assert.notEqual((await readInvite(a)).password,(await readInvite(b)).password);
});
test('lien altéré, clé incorrecte et fragment malformé rejetés',async()=>{
 const token=await makeInvite(demoState()),parts=token.split('.');const forged=[...parts];forged[1]=(parts[1][0]==='A'?'B':'A')+parts[1].slice(1);
 await assert.rejects(readInvite(forged.join('.')),/invalide/);await assert.rejects(readInvite('abc'),/invalide/);
 const changed=[...parts];changed[3]=(parts[3][0]==='A'?'B':'A')+parts[3].slice(1);
 await assert.rejects(readInvite(changed.join('.')),/invalide/);
});
