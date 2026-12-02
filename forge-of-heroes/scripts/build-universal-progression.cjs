'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),root=path.resolve(__dirname,'..'),html=fs.readFileSync(root+'/index.html','utf8');
const extract=id=>{const m=html.match(new RegExp('<script[^>]*id="'+id+'"[^>]*>([\\s\\S]*?)<\\/script>'));if(!m)throw Error(id+' absent');return m[1];};
const db=JSON.parse(extract('FOH_DB_JSON')),original=extract('FOH_ENGINE_BUNDLE'),method=fs.readFileSync(root+'/progression/universal/project-method.js','utf8');
const engine=original.replace('  function getDataSnapshot(){',method+'\n  function getDataSnapshot(){').replace('    getAbilityCalculationDetails:', '    projectLevel,\n    getAbilityCalculationDetails:');
if(!engine.includes('    projectLevel,'))throw Error('Insertion de projection absente');
const outputs={'creation-db.json':JSON.stringify(db),'creation-engine.js':engine,'source.json':JSON.stringify({schema:'FOH_UNIVERSAL_SOURCE',indexSha256:crypto.createHash('sha256').update(html).digest('hex')},null,2)+'\n'};
for(const[p,s]of Object.entries(outputs)){const dest=root+'/progression/universal/'+p;if(process.argv.includes('--check')){if(!fs.existsSync(dest)||fs.readFileSync(dest,'utf8')!==s)throw Error('Source désynchronisée : '+p);}else fs.writeFileSync(dest,s);}
console.log('PASS sources universelles issues de Forge, création N1 inchangée');
