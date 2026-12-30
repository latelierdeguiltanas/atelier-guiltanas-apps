(()=>{'use strict';
const $=s=>document.querySelector(s),Owner=window.GuiltanasOwnerAuth;
const ENDPOINT='https://jitatmdbipjkvjstcgdc.supabase.co/functions/v1/guiltanas-business';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stages=['Idée','Périmètre validé','Développé','Tests réussis','Validé pour la vente'];
const priorities=['','Urgent','À faire','À étudier'];let items=[],active='',busy=false,requestSerial=0,session='';
const kind=v=>v==='business'?'company':'micro';
const fmt=d=>d?new Date(d).toLocaleString('fr-FR',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'—';
const pct=(n,total)=>total?Math.round(n/total*100):0;
const metric=(n,label)=>'<div class="business-metric"><strong>'+esc(n)+'</strong><span>'+esc(label)+'</span></div>';
const checked=b=>b?' checked':'';
const disabled=b=>b?' disabled':'';
const options=(a,s)=>a.map(([v,label])=>'<option value="'+esc(v)+'"'+(v===s?' selected':'')+'>'+esc(label)+'</option>').join('');
const status=(v,message,error=false)=>{const el=$('#business-status-'+v);if(!el)return;el.textContent=message;el.classList.toggle('error',error)};
function reset(){requestSerial++;items=[];session='';busy=false;for(const v of ['business','micro']){const el=$('#business-items-'+v),sum=$('#business-summary-'+v);if(el)el.replaceChildren();if(sum)sum.replaceChildren();status(v,'Connecte-toi au Copilote.');}}
async function api(body){
 if(!Owner?.token())throw Error('Connexion propriétaire nécessaire.');
 const r=await fetch(ENDPOINT,{method:body?'POST':'GET',cache:'no-store',headers:{'Content-Type':'application/json',...Owner.headers()},body:body?JSON.stringify(body):undefined});
 const j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.error||'Service momentanément indisponible.');return j;
}
function row(item,compact=false){
 const id=esc(item.id),company=item.section==='company',done=company&&item.done,rem=item.reminder;
 const label=esc(item.title),safeLink=/^https:\/\//.test(item.url||'')?'<a href="'+esc(item.url)+'" target="_blank" rel="noopener noreferrer">Ouvrir ↗</a>':'';
 let controls='';
 if(company){
 controls='<label><input type="checkbox" data-field="reminder"'+checked(rem)+disabled(done)+'> Rappel</label><label>Fréquence <select data-field="interval_days"'+disabled(done)+'>'+options([[2,'2 jours'],[3,'3 jours']],item.interval_days)+'</select></label><span class="business-next">'+(done?'Rappel arrêté':rem?'Prochain rappel à partir du '+esc(fmt(item.next_reminder_at)):'Rappel désactivé')+'</span>'+safeLink;
 }else{
 controls='<label>Étape <select data-field="stage">'+options(stages.map((s,i)=>[i,s]),item.stage)+'</select></label><label>Prix indicatif <input type="number" class="business-price" data-field="price_cents" min="0" max="2" step="0.01" value="'+(item.price_cents/100).toFixed(2)+'"> €</label><label><input type="checkbox" data-field="kofi_live"'+checked(item.kofi_live)+'> Ko-fi publié</label><label><input type="checkbox" data-field="play_live"'+checked(item.play_live)+'> Google Play publié</label>';
 }
 const priority='<label>Priorité <select data-field="priority">'+options([[1,'Urgent'],[2,'À faire'],[3,'À étudier']],item.priority)+'</select></label>';
 return '<article class="business-row '+(company?'':'business-micro ')+(item.priority===1?'urgent ':'')+(done?'complete':'')+(compact?' launch-row':'')+'" data-business-id="'+id+'"><div class="business-item-title"><h3>'+label+'</h3>'+(company?'<label><input data-field="done" type="checkbox"'+checked(done)+'> Fait</label>':'<span class="business-label">'+esc(priorities[item.priority])+'</span>')+'</div><p>'+esc(item.description)+'</p>'+(compact?'':'<div class="business-controls">'+controls+priority+'</div>')+'<details class="business-notes"><summary>'+(compact?'Rappel, priorité et preuves':'Notes et preuves')+(item.notes?' · enregistrées':'')+'</summary>'+(compact?'<div class="business-controls">'+controls+priority+'</div>':'')+'<label class="visually-hidden" for="note-'+id+'">Notes pour '+label+'</label><textarea id="note-'+id+'" rows="2" maxlength="1000" placeholder="Réponse, date, preuve…">'+esc(item.notes)+'</textarea><button type="button" class="smallbutton" data-save-note>Enregistrer la note</button></details></article>';
}

const launchGroups=[["1. Préparer l’entreprise","À démarrer immédiatement : le développement peut avancer en parallèle.",["urssaf-check","pro-bank","paypal-business","kofi-payments","receipts-ledger"]],["2. Finaliser les deux formats","Valider le produit sans ajouter de fonctionnalités.",["launch-product","launch-host","launch-apk","android-pilot"]],["3. Préparer et ouvrir la vente","Le feu vert du propriétaire reste indispensable.",["launch-legal","launch-listing","launch-delivery","launch-publish"]],["4. Après la mise en vente","Les déclarations Urssaf restent dues à leur échéance, même sans vente.",["launch-first-sale","urssaf-report"]]];
const launchIds=new Set(launchGroups.flatMap(g=>g[2]));
function launchPanel(filtered){
 const byId=new Map(filtered.map(x=>[x.id,x]));
 const all=launchGroups.flatMap(g=>g[2].map(id=>byId.get(id)).filter(Boolean));
 if(!all.length)return '';
 const expected=launchIds.size,complete=all.filter(x=>x.done).length,next=all.find(x=>!x.done);
 return '<section class="launch-panel" aria-label="Checklist du premier micro-produit"><div class="launch-heading"><div><h2>Lancement · micro-produit n°1</h2><p>Gestionnaire de butin · nom provisoire</p></div><strong class="launch-count">'+complete+'/'+expected+'</strong></div><progress value="'+complete+'" max="'+expected+'" aria-label="Étapes de lancement terminées"></progress><p class="launch-next">'+(all.length<expected?'Certaines étapes sont indisponibles. Actualise le suivi.':next?'Prochaine priorité : '+esc(next.title):'Parcours de lancement terminé.')+'</p>'+launchGroups.map(([title,sub,ids])=>{const rows=ids.map(id=>byId.get(id)).filter(Boolean);if(!rows.length)return '';const done=rows.filter(x=>x.done).length;return '<section class="launch-phase"><div class="launch-phase-head"><div><h3>'+esc(title)+'</h3><small>'+esc(sub)+'</small></div><span class="launch-phase-count">'+done+'/'+ids.length+'</span></div><div class="launch-phase-rows">'+rows.map(x=>row(x,true)).join('')+'</div></section>'}).join('')+'</section>';
}

function render(v){
 const filtered=items.filter(x=>x.section===kind(v)).sort((a,b)=>a.priority-b.priority||a.title.localeCompare(b.title,'fr'));
 const list=$('#business-items-'+v),sum=$('#business-summary-'+v);if(!list||!sum)return;
 if(v==='business'){
 const n=filtered.filter(x=>x.done).length,total=filtered.length,urgent=filtered.filter(x=>!x.done&&x.priority===1).length,rems=filtered.filter(x=>!x.done&&x.reminder).length;
 sum.innerHTML=metric(n+'/'+total,'Démarches terminées')+metric(urgent,'Urgentes à traiter')+metric(rems,'Rappels actifs')+'<div class="business-progress"><progress value="'+n+'" max="'+Math.max(total,1)+'" aria-label="Démarches terminées"></progress><small>'+pct(n,total)+' % · Le rappel est vérifié chaque matin par une tâche ChatGPT ; coche Fait pour arrêter les relances.</small></div>';
 }else{
 const own=filtered.filter(x=>x.stage===4).length,kofi=filtered.filter(x=>x.kofi_live).length,play=filtered.filter(x=>x.play_live).length;
 sum.innerHTML=metric(own+'/'+filtered.length,'Prêts pour vente')+metric(kofi,'Publiés Ko-fi')+metric(play,'Publiés Google Play')+'<div class="business-progress"><small>Prix et étapes déclarés par le propriétaire ; une idée n’est pas une application prête. Les circuits de vente restent indépendants. Passe un produit en vente seulement après validation réelle.</small></div>';
 }
 const other=v==='business'?filtered.filter(x=>!launchIds.has(x.id)):filtered;
 list.innerHTML=(v==='business'?launchPanel(filtered)+(other.length?'<h2 class="launch-other">Autres démarches de l’Atelier</h2>':''):'')+(other.length?other.map(x=>row(x)).join(''):filtered.length?'':'<p class="business-empty">Aucun élément. Ajoute une démarche ou une idée.</p>');
}
async function load(v){
 if(v!=='business'&&v!=='micro')return;
 active=v;
 if(!Owner?.token()||$('#content')?.hidden){reset();return;}
 const token=Owner.token(),serial=++requestSerial;session=token;
 status(v,'Chargement du suivi privé…');
 try{const j=await api();if(serial!==requestSerial||Owner.token()!==token)return;items=Array.isArray(j.items)?j.items:[];render(v);status(v,'Synchronisé · '+new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}));}
 catch(e){if(serial===requestSerial){status(v,e.message,true);if(!items.length)$('#business-items-'+v).innerHTML='<p class="business-empty">Les données ne sont pas chargées. Actualise pour réessayer.</p>';}}
}
function updateItem(item){const i=items.findIndex(x=>x.id===item.id);if(i<0)items.push(item);else items[i]=item}
async function patch(el,field,value){
 if(busy||!Owner?.token())return;const article=el.closest('[data-business-id]'),item=items.find(x=>x.id===article?.dataset.businessId),v=active;if(!item)return;
 busy=true;article.querySelectorAll('input,select,button,textarea').forEach(x=>x.disabled=true);status(v,'Enregistrement…');
 try{const j=await api({action:'patch',id:item.id,updated_at:item.updated_at,field,value});updateItem(j.item);render(v);status(v,'Enregistré et synchronisé.');}
 catch(e){render(v);status(v,e.message,true);}
 finally{busy=false;}
}
document.addEventListener('change',e=>{
 const el=e.target;if(!el.matches('[data-business-id] [data-field]'))return;
 const f=el.dataset.field,v=el.type==='checkbox'?el.checked:f==='price_cents'?Math.round(Number(el.value)*100):Number(el.value);
 if(f==='price_cents'&&(!el.value||!el.checkValidity())){render(active);status(active,'Prix invalide : 0 à 2 €.',true);return;}void patch(el,f,v);
});
document.addEventListener('click',e=>{
 const refresh=e.target.closest('[data-business-refresh]');if(refresh){void load(refresh.closest('.business-view').id.replace('view-',''));return;}
 const note=e.target.closest('[data-save-note]');if(note)void patch(note,'notes',note.closest('article').querySelector('textarea').value);
});
document.addEventListener('submit',async e=>{
 const form=e.target;if(!form.matches('[data-business-add]'))return;e.preventDefault();if(busy)return;
 const v=form.dataset.businessAdd,fd=new FormData(form),btn=form.querySelector('button');busy=true;btn.disabled=true;status(v,'Ajout…');
 try{const j=await api({action:'add',section:kind(v),title:fd.get('title'),description:fd.get('description'),price_cents:v==='micro'?Math.round(Number(fd.get('price'))*100):99});updateItem(j.item);render(v);form.reset();status(v,'Ajouté au suivi privé.');}
 catch(e){status(v,e.message,true);}finally{busy=false;btn.disabled=false}
});
const content=$('#content');if(content)new MutationObserver(()=>{if(content.hidden)reset()}).observe(content,{attributes:true,attributeFilter:['hidden']});
window.addEventListener('storage',()=>{if(session&&Owner.token()!==session)reset()});
window.addEventListener('focus',()=>{if(active&&Owner?.token()&&!$('#view-'+active)?.hidden&&!busy)void load(active)});
window.GuiltanasBusiness={open:load,clear:reset};
})();