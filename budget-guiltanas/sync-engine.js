(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.BudgetSyncEngine=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const safe=k=>k!=='__proto__'&&k!=='prototype'&&k!=='constructor';
  const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  function stable(v){
    if(Array.isArray(v))return '['+v.map(stable).join(',')+']';
    if(object(v))return '{'+Object.keys(v).filter(safe).sort().map(k=>JSON.stringify(k)+':'+stable(v[k])).join(',')+'}';
    return v===undefined?'undefined':JSON.stringify(v);
  }
  function same(a,b){return stable(a)===stable(b)}
  function clone(v){return v===undefined?undefined:JSON.parse(JSON.stringify(v))}
  // Reconcile independent changes by field and unique array item, not by entire document.
  function merge(base,local,remote,preference){
    const conflicts=[];
    function conflict(b,l,r,path){
      conflicts.push(path.join(' / ')||'budget');
      return clone(preference==='local'?l:r);
    }
    function key(v){return object(v)&&(typeof v.sourceKey==='string'&&v.sourceKey?'source:'+v.sourceKey:typeof v.id==='string'&&v.id?'id:'+v.id:null)}
    function indexed(a){if(!Array.isArray(a))return null;const m=new Map();for(const v of a){const k=key(v);if(!k||m.has(k))return null;m.set(k,v)}return m}
    function walk(b,l,r,path){
      if(same(l,r))return clone(l);
      if(same(b,l))return clone(r);
      if(same(b,r))return clone(l);
      // A deletion on one phone and an edit on the other requires a conscious choice.
      if(l===undefined||r===undefined)return conflict(b,l,r,path);
      if(object(l)&&object(r)&&(b===undefined||object(b))){
        const out={}; const keys=new Set([...Object.keys(b||{}),...Object.keys(l),...Object.keys(r)]);
        for(const k of keys){if(!safe(k))continue;const v=walk(b?.[k],l[k],r[k],path.concat(k));if(v!==undefined)out[k]=v}
        return out;
      }
      if(Array.isArray(l)&&Array.isArray(r)&&(b===undefined||Array.isArray(b))){
        const bm=indexed(b||[]),lm=indexed(l),rm=indexed(r);
        if(bm&&lm&&rm){
          const out=[];const keys=new Set([...rm.keys(),...lm.keys()]);
          for(const k of keys){const v=walk(bm.get(k),lm.get(k),rm.get(k),path.concat(k));if(v!==undefined)out.push(v)}
          return out;
        }
      }
      return conflict(b,l,r,path);
    }
    return {value:walk(base,local,remote,[]),conflicts};
  }
  function snapshot(st){
    const accounts=clone(st.currentAccounts||{});
    for(const a of Object.values(accounts)){
      delete a.currentMonthKey;
      // Carried-forward bases are derived, not independent edits.
      const keys=Object.keys(a.months||{}).sort();
      keys.slice(1).forEach(k=>{delete a.months[k].base;delete a.months[k].baseAuto});
    }
    return {version:3,currentAccounts:accounts,savings:clone(st.savings||[])};
  }
  function valid(p){return object(p)&&object(p.currentAccounts)&&object(p.currentAccounts.lcl)&&object(p.currentAccounts.credit_agricole)&&Array.isArray(p.savings)}
  function meaningful(p){
    if(!valid(p))return false;
    if(p.savings.length)return true;
    const defaults=['Courses','Divers / Joker','Enfants','Travaux','Notes de frais','Essence'];
    return Object.values(p.currentAccounts).some(a=>{
      const ms=Object.values(a.months||{}),acc=a.accounting||{};
      return !!a.archiveMeta||!!acc.checkedThrough||acc.anchorBalance!=null||Object.keys(a.merchantRules||{}).length>0||ms.length>1||ms.some(m=>{
        const budgets=m.budgets||[];
        return Number(m.base||0)!==0||m.bankBalance!=null||!!m.excelReference||m.closed===true||(m.entries||[]).length||(m.charges||[]).length||(m.incomes||[]).length||budgets.some(b=>Number(b.planned||0)!==0||!defaults.includes(b.name))||(budgets.length>0&&budgets.length!==defaults.length);
      })
    })
  }
  return {same,clone,merge,snapshot,valid,meaningful};
});
