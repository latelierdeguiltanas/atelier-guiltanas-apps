'use strict';
const {standardState}=require('../../forge-of-heroes/FINAL_FREEZE_TESTS/forge_product_runner'),{db,fixture,S,memory,nextPicks}=require('./chain-levels.cjs'),L=require('../library');
function careers(){return db.tables.paths_class.filter(p=>p.classId==='class:arquebusier:cof2-lb-2024').map(focus=>{const initial=fixture(standardState(db,focus.classId,focus.id),'QA '+focus.label),storage=memory();let e=L.upsert(initial,{heroId:focus.id,storage}),rec=S.begin(e,storage);for(let n=2;n<=7;n++){const r=S.commit(rec,nextPicks(rec,focus.id),storage,e.revision);e=r.entry;rec=S.begin(e,storage);}return{focus,initial,entry:e,rec};});}
module.exports={careers};
