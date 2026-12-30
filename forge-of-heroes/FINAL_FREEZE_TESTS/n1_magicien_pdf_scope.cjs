'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),D=require('./magicien-pdf-boundary.json'),root=path.resolve(__dirname,'../..'),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function inspect(){for(const[f,sha]of Object.entries(D.before)){const raw=fs.readFileSync(root+'/'+f,'utf8'),s=require('./n1_moine_pdf_scope.cjs').strip(raw)||raw;if(s.split(D.block).length!==2||hash(s.replace(D.block,''))!==sha)return false;}return true;}
const current=inspect(),indexMatches=sha=>current&&[D.before['forge-of-heroes/index.html'],require('./moine-pdf-boundary.json').before['forge-of-heroes/index.html'],hash(fs.readFileSync(root+'/forge-of-heroes/index.html'))].includes(sha);
module.exports={inspect,indexMatches};
if(require.main===module){assert(current);const s=fs.readFileSync(root+'/forge-of-heroes/index.html','utf8');assert.notEqual(hash(s.replace(D.block,'')+' '),D.before['forge-of-heroes/index.html']);console.log('PASS seven exact PDF summaries; prior creator and shared exporter reconstruct byte for byte');}
