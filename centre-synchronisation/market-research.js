(()=>{'use strict';
const $=s=>document.querySelector(s),Owner=window.GuiltanasOwnerAuth;
const E='https://jitatmdbipjkvjstcgdc.supabase.co/functions/v1/guiltanas-market-research';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=v=>{try{const u=new URL(String(v));return u.protocol==='https:'?u.href:''}catch{return ''}};
const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const panel=$('#research-panel'),view=$('#view-micro'),content=$('#content');
if(!panel||!view||!content)return;
let records=[],token='',serial=0,loading=false,mode='need',page=1;
const state={query:'',category:'',scope:'',candidate:false,independent:false};
const limit=12;
const q=s=>panel.querySelector(s);
const sourceLink=(url,title)=>safeUrl(url)?'<a href="'+esc(safeUrl(url))+'" target="_blank" rel="noopener noreferrer">'+esc(title)+' ↗</a>':esc(title);
function getRows(t){return records.filter(x=>x.record_type===t).map(x=>({...x.payload,checked_on:x.checked_on}));}
function status(s,bad=false){q('[data-research-status]').textContent=s;q('[data-research-status]').classList.toggle('error',bad);}
function clear(){serial++;records=[];token='';loading=false;mode='need';page=1;state.query='';state.category='';state.scope='';state.candidate=false;state.independent=false;q('[data-research-query]').value='';q('[data-research-category]').value='';q('[data-research-scope]').value='';q('[data-research-candidate]').checked=false;q('[data-research-independent]').checked=false;q('[data-research-metrics]').replaceChildren();q('[data-research-list]').replaceChildren();status('Connecte-toi au Copilote pour consulter cette veille.');}
function filtered(){
 return getRows(mode).filter(r=>(!state.category||r.category===state.category)&&(mode!=='need'||((!state.scope||r.scope===state.scope)&&(!state.candidate||r.shortlist)&&(!state.independent||String(r.overlap).startsWith('Aucun doublon évident'))))&&(!state.query||norm(JSON.stringify(r)).includes(norm(state.query))));
}
function metric(n,label){return '<div><strong>'+esc(n)+'</strong><span>'+esc(label)+'</span></div>'}
function renderMetrics(){const needs=getRows('need'),market=getRows('market'),sources=new Set(needs.flatMap(n=>(n.evidence||[]).map(e=>e.url)));q('[data-research-metrics]').innerHTML=metric(needs.length,'Besoins répertoriés')+metric(sources.size,'Pages sources distinctes')+metric(market.length,'Observations commerciales');}
function renderCategories(){const old=state.category;const options=[...new Set(getRows(mode).map(x=>x.category))].sort((a,b)=>a.localeCompare(b,'fr'));q('[data-research-category]').innerHTML='<option value="">Tous les domaines</option>'+options.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join('');if(!options.includes(old))state.category='';q('[data-research-category]').value=state.category}
function needCard(r){
 const evid=r.evidence||[];
 return '<article class="research-card"><div class="research-card-top"><span class="research-tag">'+esc(r.category)+'</span><span class="research-scope">'+esc(r.scope)+' · périmètre non mesuré</span></div><h4>'+esc(r.title)+'</h4><p class="research-meta">'+esc(r.audience)+' · '+esc(r.phase)+'</p><div class="research-fact"><strong>Constats documentés</strong><ul>'+evid.map(e=>'<li>'+esc(e.observation)+'<small>'+sourceLink(e.url,e.title)+' · '+esc(e.kind)+(e.source_date?' · '+esc(e.source_date):'')+'</small></li>').join('')+'</ul></div><p class="research-overlap"><strong>Recoupement :</strong> '+esc(r.overlap)+'</p><p class="research-idea"><strong>Piste de réponse à valider :</strong> '+esc(r.idea)+'</p>'+(r.shortlist?'<span class="research-tag research-candidate">Retenu pour étude</span>':'')+'</article>';
}
function marketCard(r){return '<article class="research-card"><div class="research-card-top"><span class="research-tag">'+esc(r.category)+'</span><span class="research-scope">'+esc(r.platform)+'</span></div><h4>'+esc(r.title)+'</h4><p class="research-market-observed">'+esc(r.observed)+'</p><p>'+esc(r.limitations)+'</p><p>'+sourceLink(r.url,'Voir la source originale')+'</p><small>Relevé : '+esc(r.checked_on)+'</small></article>'}
function render(){
 panel.querySelectorAll('[data-research-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.researchMode===mode)));
 q('[data-research-need-only]').hidden=mode!=='need';
 const rows=filtered(),pages=Math.max(1,Math.ceil(rows.length/limit));page=Math.min(page,pages);
 q('[data-research-result]').textContent=rows.length+' '+(mode==='need'?'besoins':'observations')+' · page '+page+'/'+pages;
 q('[data-research-list]').innerHTML=rows.length?rows.slice((page-1)*limit,page*limit).map(mode==='need'?needCard:marketCard).join(''):'<p class="research-empty">Aucun résultat avec ces filtres.</p>';
 q('[data-research-prev]').disabled=page===1;q('[data-research-next]').disabled=page>=pages;
 q('[data-research-export]').disabled=!rows.length;
}
async function load(force=false){
 if(view.hidden||content.hidden||!Owner?.token()){if(content.hidden||!Owner?.token())clear();return;}
 if(loading&&!force)return;
 if(records.length&&token===Owner.token()&&!force)return;
 const t=Owner.token(),id=++serial;loading=true;token=t;status('Lecture du corpus privé…');
 try{
  const res=await fetch(E,{cache:'no-store',headers:Owner.headers()}),data=await res.json();
  if(!res.ok)throw Error(data.error||'Service indisponible');
  if(id!==serial||t!==Owner.token()||content.hidden)return;
  records=Array.isArray(data.records)?data.records:[];renderMetrics();renderCategories();render();
  status('Veille chargée · dernier relevé '+(records.map(r=>r.checked_on).sort().at(-1)||'non daté'));
 }catch(e){if(id===serial){status(e.message,true);if(!records.length)q('[data-research-list]').replaceChildren()}}
 finally{if(id===serial)loading=false}
}
function csvCell(v){let s=String(v??'');if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
function exportCsv(){
 const rows=filtered();
 const head=mode==='need'?['Identifiant','Domaine','Besoin','Public','Moment','Périmètre envisagé non mesuré','Recoupement à vérifier','Piste à valider','Observation','Titre de la source','Lien','Type de source','Date du témoignage','Date du relevé']:['Identifiant','Domaine','Produit','Plateforme','Observation','Limites','Lien','Date du relevé'];
 const data=mode==='need'?rows.flatMap(r=>(r.evidence||[]).map(e=>[r.id,r.category,r.title,r.audience,r.phase,r.scope,r.overlap,r.idea,e.observation,e.title,e.url,e.kind,e.source_date,r.checked_on])):rows.map(r=>[r.id,r.category,r.title,r.platform,r.observed,r.limitations,r.url,r.checked_on]);
 const blob=new Blob(['\ufeff'+[head,...data].map(line=>line.map(csvCell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob);
 const a=document.createElement('a');a.href=url;a.download=mode==='need'?'guiltanas-besoins-jdr.csv':'guiltanas-observations-commerciales.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
panel.addEventListener('click',e=>{
 const m=e.target.closest('[data-research-mode]');if(m){mode=m.dataset.researchMode;page=1;renderCategories();render();return;}
 if(e.target.closest('[data-research-refresh]')){void load(true);return;}
 if(e.target.closest('[data-research-prev]')){page=Math.max(1,page-1);render();return;}
 if(e.target.closest('[data-research-next]')){page++;render();return;}
 if(e.target.closest('[data-research-export]'))exportCsv();
});
q('[data-research-query]').addEventListener('input',e=>{state.query=e.target.value;page=1;render()});
q('[data-research-category]').addEventListener('change',e=>{state.category=e.target.value;page=1;render()});
q('[data-research-scope]').addEventListener('change',e=>{state.scope=e.target.value;page=1;render()});
q('[data-research-candidate]').addEventListener('change',e=>{state.candidate=e.target.checked;page=1;render()});
q('[data-research-independent]').addEventListener('change',e=>{state.independent=e.target.checked;page=1;render()});
new MutationObserver(()=>{if(content.hidden)clear();else if(!view.hidden)void load()}).observe(content,{attributes:true,attributeFilter:['hidden']});
new MutationObserver(()=>{if(!view.hidden)void load()}).observe(view,{attributes:true,attributeFilter:['hidden']});
window.addEventListener('storage',()=>{if(token&&Owner.token()!==token){clear();if(!view.hidden&&!content.hidden)void load()}});
window.addEventListener('focus',()=>{if(token&&Owner.token()!==token)clear();if(!view.hidden&&!content.hidden)void load()});
if(!view.hidden&&!content.hidden)void load();
})();