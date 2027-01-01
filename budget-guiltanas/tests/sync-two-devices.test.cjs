const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),E=require("../sync-engine");
const src=fs.readFileSync(__dirname+"/../sync.js","utf8");
const store=new Map();
const copy=x=>x==null?x:JSON.parse(JSON.stringify(x));
class DB{
  constructor(uid){this.uid=uid}
  from(table){assert.equal(table,'budget_sync_states');return new Query(this.uid)}
}
class Query{
  constructor(uid){this.uid=uid;this.action='select';this.where={}}
  select(){return this}eq(k,v){this.where[k]=v;return this}
  insert(x){this.action='insert';this.data=x;return this}
  update(x){this.action='update';this.data=x;return this}
  async maybeSingle(){return this.run()}async single(){return this.run()}
  async run(){
    await Promise.resolve();
    const uid=this.where.user_id||this.data?.user_id;if(uid!==this.uid)return {data:null};
    const row=store.get(uid);
    if(this.action==="select")return {data:copy(row||null)};
    if(this.action==="insert"){
      if(row)return{error:{code:"23505"}};
      const next={revision:1,payload:copy(this.data.payload),updated_at:new Date().toISOString()};store.set(uid,next);return{data:copy(next)};
    }
    if(!row||row.revision!==this.where.revision)return{data:null};
    const next={revision:row.revision+1,payload:copy(this.data.payload),updated_at:new Date().toISOString()};store.set(uid,next);return{data:copy(next)};
  }
}
function create(initial,localStorage){
  const mem=localStorage||new Map();const els=new Map();
  const element=()=>({textContent:"",hidden:false,disabled:false,classList:{toggle(){}}});
  const $=id=>{if(!els.has(id))els.set(id,element());return els.get(id)};
  const ls={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)};
  const context={window:{BudgetSyncEngine:E},document:{querySelector:()=>null},navigator:{onLine:true},localStorage:ls,KEY:"budget",state:copy(initial),
    snapshotActiveAccount(){},ensureMultiAccount:s=>s,recalculateCarryForward(){},monthKeyNow:()=>"2027-01",render(){},$,
    setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},console,alert:()=>{throw Error('unexpected alert')},confirm:()=>true};
  vm.createContext(context);vm.runInContext(src,context);context.currentUser={id:'foyer',email:'test@example.invalid'};context.supa=new DB('foyer');return {c:context,mem};
}
const blank=()=>({currentAccountId:"lcl",currentMonthKey:"2027-01",version:3,currentAccounts:{
lcl:{currentMonthKey:"2027-01",months:{"2027-01":{base:0,bankBalance:null,entries:[],charges:[],incomes:[],budgets:[]}},merchantRules:{},accounting:{anchorBalance:null}},
credit_agricole:{currentMonthKey:"2027-01",months:{"2027-01":{base:0,bankBalance:null,entries:[],charges:[],incomes:[],budgets:[]}},merchantRules:{},accounting:{anchorBalance:null}}},savings:[]});
const entries=c=>c.state.currentAccounts.lcl.months["2027-01"].entries;
(async()=>{
 let initial=blank();initial.currentAccounts.lcl.months["2027-01"].entries.push({id:"old",amount:123});initial.savings=[{id:"s",balance:10,name:"Test"}];
 const A=create(initial),B=create(blank());
 await A.c.syncCycle();assert.equal(store.get("foyer").revision,1);assert.equal(A.c.syncStatus,"synced");
 await B.c.syncCycle();assert.equal(entries(B.c).length,1);assert.equal(B.c.state.savings[0].balance,10);assert.equal(store.get("foyer").revision,1);
 entries(A.c).push({id:"A",amount:20});entries(B.c).push({id:"B",amount:30});
 await Promise.all([A.c.syncCycle(),B.c.syncCycle()]);
 await B.c.syncCycle();await A.c.syncCycle();await B.c.syncCycle();
 assert.equal(entries(A.c).length,3);assert.equal(entries(B.c).length,3);assert.equal(new Set(entries(B.c).map(x=>x.id)).size,3);
 A.c.navigator.onLine=false;entries(A.c).push({id:"offline",amount:1});await A.c.syncCycle();assert.equal(A.c.syncStatus,"offline");assert.equal(entries(A.c).length,4);
 A.c.navigator.onLine=true;await A.c.syncCycle();await B.c.syncCycle();assert.equal(entries(B.c).length,4);
 A.c.state.savings[0].balance=50;B.c.state.savings[0].balance=60;entries(B.c).push({id:"unrelated",amount:5});
 await A.c.syncCycle();await B.c.syncCycle();assert.equal(B.c.syncStatus,"conflict");assert.equal(B.c.state.savings[0].balance,60);B.c.chooseSync("remote");await B.c.syncCycle();assert.equal(B.c.state.savings[0].balance,50);assert.equal(entries(B.c).length,5);assert(B.mem.has(B.c.SYNC_RECOVERY_KEY));
 await A.c.syncCycle();assert.equal(entries(A.c).length,5);
 const thirdLocal=blank();thirdLocal.savings=[{id:"different",balance:999}];const C=create(thirdLocal);await C.c.syncCycle();assert.equal(C.c.syncStatus,"choice");assert.equal(C.c.syncIssue.kind,"join");C.c.chooseSync("remote");await C.c.syncCycle();assert.equal(C.c.state.savings[0].balance,50);assert(C.mem.has(C.c.SYNC_RECOVERY_KEY));
 const restarted=create(A.c.state,A.mem);await restarted.c.syncCycle();assert.equal(restarted.c.syncStatus,"synced");
 console.log("PASS first upload, second device download, simultaneous edits + CAS race, offline reconnection, conflict recovery, initial join protection, restart.");
})().catch(err=>{console.error(err);process.exit(1)});
