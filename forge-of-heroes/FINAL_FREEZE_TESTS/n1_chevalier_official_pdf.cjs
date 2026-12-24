'use strict';
// Private template is supplied as argv[2]; only result metadata belongs in git.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {load,standardState,withRank}=require('./forge_product_runner'),PDFLib=require('../progression/pdf-lib');
const root=path.resolve(__dirname,'..'),template=fs.readFileSync(process.argv[2]),out=process.argv[3]||'/tmp/foh-chevalier-official';fs.mkdirSync(out,{recursive:true});
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function native(html){const box={window:{__FOH_PRODUCT__:{},__FOH_ENGINE__:{}},PDFLib,setTimeout,clearTimeout,Uint8Array,ArrayBuffer,crypto:crypto.webcrypto,document:{querySelector:s=>s==='#FOH_DB_JSON'?{textContent:html.match(/id="FOH_DB_JSON"[^>]*>([\s\S]*?)<\/script>/)[1]}:null},MutationObserver:class{observe(){}},requestAnimationFrame(){},console};vm.createContext(box);vm.runInContext(fs.readFileSync(root+'/progression/pdf-lib.js','utf8'),box);vm.runInContext(html.match(/<script id="FOH_COMPANION_V2">([\s\S]*?)<\/script>/)[1],box);vm.runInContext(html.match(/<script id="FORGE_OFFICIAL_PDF_EXPORT_FIX121">([\s\S]*?)<\/script>/)[1],box);return box.window.__FOH_OFFICIAL_PDF__;}

(async()=>{
 global.PDFLib=PDFLib;require('../progression/official-pdf-engine');
 const {html,db,engine}=load(root+'/index.html'),profile='class:chevalier:cof2-lb-2024';
 const apis={native:native(html),shared:global.FOHOfficialPDF.create({PDFLib,DB:require('../progression/pdf-labels.json')})};
 const exports=[];
 const paths=db.tables.paths_class.filter(p=>p.classId===profile&&p.group==='Base');
 assert.equal(paths.length,5);
 const cases=paths.flatMap(route=>route.id.includes('noblesse')?[{route,armorDef:5},{route,armorDef:7}]:[{route,armorDef:5}]);
 for(const{route,armorDef}of cases){
  const state=withRank(db,standardState(db,profile,route.id),route.id,3);
  for(const ability of engine.previewAcquiredAbilities(state)){
   if(ability.label==='Éduqué'){
    state.abilityChoices[ability.id]={extraLanguage:'celestien'};
    state.profileChoices.extraLanguage='celestien';
   }
  }
  state.equip.gmApprovedSwap=true;state.equip.armorId=db.tables.armors.find(a=>a.defBonus===armorDef&&!a.specialProfileId).id;
  const r=engine.computeCharacterN1(state);
  assert.deepEqual(JSON.parse(JSON.stringify(r.errors)),[]);
  r.sticky.equipment=[...state.equip.weaponIds.map(id=>db.tables.weapons_n1.find(w=>w.id===id).name),db.tables.armors.find(a=>a.id===state.equip.armorId).name,'Grand bouclier'];
  for(const [key,api] of Object.entries(apis)){
   const data=await api.buildOfficialPdf(template,{state,s:{...r.sticky,speedMeters:r.sticky.movement},d:{level:1,name:'QA Chevalier'}});
   const form=(await PDFLib.PDFDocument.load(data)).getForm();
   assert.equal(Number(form.getTextField('DEF').getText()),r.sticky.DEF);
   assert.equal(form.getTextField('PROFIL').getText(),'Chevalier');
   for(const [name,value] of Object.entries({'PV MAX':r.sticky.PV,INIT:r.sticky.INIT,PCmax:r.sticky.PC})){
    assert.equal(Number(form.getTextField(name).getText()),value);
   }
   const column=[1,2,3,4,5].find(i=>form.getTextField('VOIE'+i).getText()===route.label);
   assert(column);
   const annex=api.annexPaths(state,r.sticky,{type:'standard'}).find(p=>p.pathId===route.id);
   for(let rank=1;rank<=3;rank++){
    const source=db.tables.abilities_class.find(a=>a.path_id===route.id&&a.rank===rank);
    assert.equal(form.getTextField('Titre Rang '+rank+'_'+column).getText(),source.label.replace(/[‐‑]/g,'-'));
    assert.equal(annex.rows.find(a=>a.rank===rank).desc,source.desc);
    const checkbox=[[19,22,25],[20,23,26],[21,24,27],[34,37,40],[35,38,41]][column-1][rank-1];
    assert(form.getCheckBox('undefined_'+checkbox).isChecked());
   }
   const file=route.id.split(':')[1]+'-'+armorDef+'-'+key+'.pdf';
   fs.writeFileSync(path.join(out,file),data);
   const extraction=require('node:child_process').spawnSync('pdftotext',[path.join(out,file),'-'],{encoding:'utf8'});
   assert.equal(extraction.status,0,extraction.stderr);assert(!/undefined|NaN/.test(extraction.stdout));if(route.id.includes('noblesse'))assert.match(extraction.stdout,/Langue supplémentaire choisie : celestien/);
   exports.push({path:route.label,armorDef,defense:r.sticky.DEF,exporter:key,status:'PASS'});
  }
 }
 assert.equal(exports.length,12);
 const report={status:'PASS',indexSha256:sha(html),templateSha256:sha(template),exports};
 fs.writeFileSync(root+'/QA/N1/chevalier-official-pdf.json',JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify(report));
})().catch(e=>{console.error(e);process.exitCode=1;});

