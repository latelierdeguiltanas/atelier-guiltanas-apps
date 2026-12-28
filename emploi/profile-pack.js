/* Inventaires privés enrichis : seuls les champs génériques sont distribués avec l’application. */
const PACK_ASSESSMENTS={observed:'Acquis observé',practising:'En cours / à consolider',gap:'À développer',unknown:'Niveau non évalué'};
const PACK_CATALOG=[['creative','Imaginer des usages et combiner des idées'],['listening','Prendre en compte différents utilisateurs'],['assertive','Exprimer un désaccord argumenté'],['adapt','Adapter une approche'],['compare','Comparer des solutions selon des critères'],['group','Animer une activité de groupe'],['admin','Préparer et suivre des démarches'],['record','Tracer une activité'],['learning','Apprendre par essais et retours'],['reuse','Repérer des possibilités de réutilisation'],['visual','Définir un brief visuel'],['risk','Identifier les vérifications préalables'],['aicheck','Vérifier les résultats d’une IA'],['resinsafety','Sécuriser le travail avec la résine'],['languages','Utiliser une langue étrangère'],['office','Utiliser les outils bureautiques'],['coding','Programmer et administrer une application'],['acquisition','Faire connaître une offre'],['businessadmin','Gérer les obligations d’une activité'],['management','Encadrer des salariés'],['painting','Peindre et préparer des objets']];
for(const [id,title] of PACK_CATALOG)if(!V3_SKILLS.some(s=>s.id===id))V3_SKILLS.push({id,title,phrases:[],related:[],definition:title});
const packOldImport=v3Import,packOldModal=v3SkillModal,packOldView=v3SkillsView,packOldList=v3List,packOldBind=pBind;
let packLastImport={added:0,updated:0};
v3Import=async function(pack){
 if(pack.format!=='emploi-skills-pack'||!Array.isArray(pack.skills)||pack.skills.length>300||typeof pack.id!=='string'||!pack.id.trim())throw Error('Choisis un inventaire de compétences compatible.');
 const d=v3Data(),safe=pack.skills.filter(s=>s&&typeof s.id==='string'&&V3_SKILLS.some(c=>c.id===s.skillId)&&typeof s.title==='string'&&typeof s.evidence==='string');
 let updated=0;
 for(const raw of safe){const previous=d.skills.find(s=>s.id==='import-'+pack.id+'-'+raw.id);if(!previous)continue;
  // Enrichir les preuves sans remplacer l’avis, les notes et les choix CV de la personne.
  for(const key of ['title','evidence','source','origin','recommendation','next','contribution'])if(typeof raw[key]==='string'&&previous[key]!==raw[key]){previous[key]=raw[key];updated++}
 }
 const added=await packOldImport({...pack,skills:safe});
 for(const raw of safe){const s=d.skills.find(s=>s.id==='import-'+pack.id+'-'+raw.id);if(!s)continue;
  for(const key of ['level','utility','cvWording','limits'])if(typeof raw[key]==='string')s[key]=raw[key];
  if(PACK_ASSESSMENTS[raw.assessment])s.assessment=raw.assessment;
  if(Array.isArray(raw.uses))s.uses=raw.uses.filter(x=>typeof x==='string').slice(0,4);
 }
 await save();packLastImport={added,updated};return added;
};

v3List=function(filter=v3Filter){return filter.startsWith('assessment:')?v3Data().skills.filter(s=>s.assessment===filter.slice(11)):packOldList(filter)};
v3SkillsView=function(){let html=packOldView();const d=v3Data().skills,assessed=d.filter(s=>s.assessment);if(!assessed.length)return html;const options=Object.entries(PACK_ASSESSMENTS).map(([id,title])=>`<option value="assessment:${id}" ${v3Filter==='assessment:'+id?'selected':''}>${title} (${d.filter(s=>s.assessment===id).length})</option>`).join('');return html.replace('</select>',options+'</select>').replace('Ouvre une compétence pour voir l’exemple, ses limites et décider de son niveau de maîtrise déclaré.','Ton inventaire est déjà rempli. Ouvre une fiche pour lire les exemples, puis indique ton avis. « Acquis observé » décrit la pratique repérée ; ton choix pour le CV reste distinct.')};
v3SkillModal=function(id){packOldModal(id);const s=v3Data().skills.find(s=>s.id===id),body=document.querySelector('#v3-dialog .v3-dialog-body');if(!s||!body)return;const intro=document.createElement('section');intro.className='card pack-assessment';intro.innerHTML=`${s.assessment?`<span class="tag">${esc(PACK_ASSESSMENTS[s.assessment]||'À examiner')}</span>`:''}${s.level?`<p><strong>Repère de pratique :</strong> ${esc(s.level)}</p>`:''}${s.utility?`<p><strong>Utilité concrète :</strong> ${esc(s.utility)}</p>`:''}${s.uses?.length?`<p><strong>Pour :</strong> ${s.uses.map(esc).join(' · ')}</p>`:''}${s.limits?`<p><strong>Ce que l’exemple ne prouve pas :</strong> ${esc(s.limits)}</p>`:''}${s.cvWording?`<details><summary>Formulation possible pour mon CV</summary><p>${esc(s.cvWording)}</p><small>À retenir si elle décrit bien ton action personnelle.</small></details>`:''}`;body.prepend(intro)};
pBind=function(){packOldBind();const input=$('#v3-pack');if(input)input.onchange=async e=>{try{const file=e.target.files[0];if(!file)return;if(file.size>2e6)throw Error('Fichier trop volumineux.');await v3Import(JSON.parse(await file.text()));personalPage='skills';v3Filter='all';v3Page=0;render();toast(packLastImport.added+' nouvelles fiches. Les fiches déjà présentes sont enrichies ; tes avis et notes sont conservés.')}catch(err){toast(err.message)}}};
if(account)render();
