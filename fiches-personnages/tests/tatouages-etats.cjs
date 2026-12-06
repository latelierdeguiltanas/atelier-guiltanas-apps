'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const jobs=[
 {name:'acquis',owned:true,expected:'Ralenti'},
 {name:'non acquis',owned:false,expected:'Étourdi'},
 {name:'ancien état',owned:true,initial:['Étourdi','Ralenti'],expected:'Ralenti'}
];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox']});
 try{
  for(const job of jobs){
   const page=await browser.newPage({viewport:{width:393,height:852},isMobile:true,hasTouch:true});
   const errors=[];
   page.on('pageerror',error=>errors.push(error.message));
   await page.goto('http://127.0.0.1:4173/fiches-personnages/');
   const id=await page.evaluate(({owned,initial})=>{
    const L=window.FOHPlayerLibrary;
    const entry=L.upsert({
     id:'barbare-test',name:'Barbare QA',profile:'Barbare',people:'Humain',family:'Combattants',level:4,
     stats:{FOR:2,AGI:1,CON:1,PER:0,INT:0,CHA:0,VOL:0},
     combat:{pvMax:12,pcMax:2,pmMax:0,recoveryMax:4,def:11,init:11,contact:6,distance:5,magic:4},
     attacks:[],equipment:[],traits:[],
     paths:[{name:'Voie du pagne',ranks:[{rank:3,name:'Tatouages',owned,text:'Étourdissement remplacé par Ralenti.'}]}]
    });
    if(initial)L.savePlay(entry.id,{conditions:initial});
    return entry.id;
   },job);
   await page.goto('http://127.0.0.1:4173/fiches-personnages/?hero='+encodeURIComponent(id));
   const sheet=page.frameLocator('#sheet');
   const openConditions=()=>sheet.locator('[data-ui-modal="states"]').first().tap();
   const condition=sheet.locator('dialog [data-remove-condition]');
   const checkCondition=async()=>{
    await condition.first().waitFor();
    assert.equal(await condition.count(),1,job.name);
    assert.equal(await condition.first().getAttribute('data-remove-condition'),job.expected,job.name);
   };
   await openConditions();
   if(!job.initial){
    await sheet.locator('#condition-select').selectOption('Étourdi');
    await sheet.locator('#condition-add').tap();
   }
   await checkCondition();
   if(!job.initial){
    const saved=await page.evaluate(id=>window.FOHPlayerLibrary.read().data.entries[id].play,id);
    assert.deepEqual(saved.conditions,[job.expected],job.name);
   }
   await page.reload();
   await openConditions();
   await checkCondition();
   assert.deepEqual(errors,[]);
   console.log('PASS '+job.name+' : '+job.expected);
   await page.close();
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
