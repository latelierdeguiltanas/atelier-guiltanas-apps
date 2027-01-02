'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),root=path.resolve(__dirname,'..'),qa=root+'/QA/N1/',modulePath=require.resolve('./n1_moine_effect_checks.cjs'),rawPath=qa+'moine-device-update.json',proofPath=qa+'moine-installed-update.json',raw=fs.readFileSync(rawPath),proof=fs.readFileSync(proofPath),rows=[],hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function check(){delete require.cache[modulePath];return require(modulePath).effects;}
assert(check(),'Matching successful pair must pass');
for(const[name,mutate]of [
 ['Missing raw device report',()=>fs.unlinkSync(rawPath)],
 ['Malformed raw device report',()=>fs.writeFileSync(rawPath,'{')],
 ['Mismatched raw report digest',()=>fs.writeFileSync(rawPath,raw+' ')],
 ['Matching digest cannot hide failed device result',()=>{let r=JSON.parse(raw),p=JSON.parse(proof);r.results[0].status='FAIL';const bytes=Buffer.from(JSON.stringify(r));p.results=r.results;p.deviceReportSha256=hash(bytes);fs.writeFileSync(rawPath,bytes);fs.writeFileSync(proofPath,JSON.stringify(p));}],
 ['Matching digest cannot hide missing device result',()=>{let r=JSON.parse(raw),p=JSON.parse(proof);r.results.pop();const bytes=Buffer.from(JSON.stringify(r));p.results=r.results;p.deviceReportSha256=hash(bytes);fs.writeFileSync(rawPath,bytes);fs.writeFileSync(proofPath,JSON.stringify(p));}],
 ['Proof results cannot diverge from raw report',()=>{let p=JSON.parse(proof);p.results[0].unverified=true;fs.writeFileSync(proofPath,JSON.stringify(p));}]
]){try{mutate();assert.equal(check(),false,name);rows.push({name,status:'PASS'});}finally{fs.writeFileSync(rawPath,raw);fs.writeFileSync(proofPath,proof);}}
assert(check(),'Restored pair must pass');fs.writeFileSync(qa+'moine-update-pair-guard.json',JSON.stringify({schema:'FOH_N1_MOINE_UPDATE_PAIR_GUARD_V1',status:'PASS',at:new Date().toISOString(),rows},null,2)+'\n');console.log('PASS six exclusions for matching Moine installed/device evidence');
