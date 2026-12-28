/* Parcours compétences : règles locales explicites, propositions à relire, aucune certification automatique. */
const V3_SKILLS=[
  {
    "id": "need",
    "title": "Analyser un besoin utilisateur",
    "phrases": [
      "analyser un besoin",
      "besoin utilisateur",
      "comprendre le besoin",
      "reformuler une demande",
      "ce que le client veut",
      "ce que les utilisateurs veulent"
    ],
    "related": [
      "need",
      "spec"
    ],
    "definition": "Transformer une demande en besoin clair et vérifiable."
  },
  {
    "id": "spec",
    "title": "Décrire des fonctions et critères de réussite",
    "phrases": [
      "cahier des charges",
      "critère de réussite",
      "critères de réussite",
      "fonctionnalités attendues",
      "résultat attendu",
      "doit permettre"
    ],
    "related": [
      "spec",
      "coord"
    ],
    "definition": "Décrire ce qui doit fonctionner et comment le vérifier."
  },
  {
    "id": "ux",
    "title": "Évaluer la facilité d’utilisation",
    "phrases": [
      "ergonom",
      "facile à utiliser",
      "pas intuitif",
      "trop compliqué",
      "interface",
      "lisibilité",
      "questions incompréhensibles"
    ],
    "related": [
      "ux",
      "feedback"
    ],
    "definition": "Repérer ce qui empêche une personne d’utiliser un outil."
  },
  {
    "id": "test",
    "title": "Tester un parcours de bout en bout",
    "phrases": [
      "scénario de test",
      "scénarios de test",
      "tester",
      "je teste",
      "testais",
      "vérifier le fonctionnement",
      "sauvegarde et rechargement"
    ],
    "related": [
      "test",
      "quality"
    ],
    "definition": "Vérifier des étapes et comparer le résultat à ce qui est attendu."
  },
  {
    "id": "bug",
    "title": "Signaler une anomalie de façon exploitable",
    "phrases": [
      "anomalie",
      "bug",
      "résultat obtenu",
      "reproduire",
      "ne fonctionne pas",
      "erreur affichée"
    ],
    "related": [
      "test",
      "quality"
    ],
    "definition": "Décrire une erreur avec les étapes et les éléments observés."
  },
  {
    "id": "priority",
    "title": "Prioriser les améliorations",
    "phrases": [
      "prioriser",
      "priorité",
      "priorités",
      "plus urgent",
      "ordre des tâches",
      "avant de passer"
    ],
    "related": [
      "coord",
      "priority"
    ],
    "definition": "Choisir ce qui apporte le plus de valeur maintenant."
  },
  {
    "id": "coord",
    "title": "Coordonner la réalisation d’un outil",
    "phrases": [
      "coordonner",
      "coordon",
      "suivre les corrections",
      "suivi de projet",
      "planning",
      "organiser les étapes"
    ],
    "related": [
      "coord",
      "info"
    ],
    "definition": "Faire avancer des étapes et suivre les décisions."
  },
  {
    "id": "info",
    "title": "Organiser l’information pour la retrouver",
    "phrases": [
      "classer",
      "ranger les documents",
      "organiser les documents",
      "index",
      "source de vérité",
      "retrouver les informations"
    ],
    "related": [
      "info",
      "comm"
    ],
    "definition": "Structurer des informations pour les rendre utilisables."
  },
  {
    "id": "ai",
    "title": "Piloter une tâche avec une IA",
    "phrases": [
      "avec chatgpt",
      "avec l’ia",
      "avec l'ia",
      "intelligence artificielle",
      "consignes à l’ia",
      "faire travailler l’ia"
    ],
    "related": [
      "ai",
      "quality"
    ],
    "definition": "Déléguer une production à l’IA, puis contrôler ce qui est obtenu."
  },
  {
    "id": "comm",
    "title": "Expliquer un problème et reformuler une demande",
    "phrases": [
      "expliquer",
      "reformuler",
      "clarifier",
      "j’explique",
      "j'explique",
      "faire comprendre"
    ],
    "related": [
      "comm",
      "teach"
    ],
    "definition": "Adapter une explication pour être compris."
  },
  {
    "id": "feedback",
    "title": "Exploiter des retours d’utilisateurs",
    "phrases": [
      "retour utilisateur",
      "retours utilisateurs",
      "avis des utilisateurs",
      "retours des joueurs",
      "faire essayer",
      "remarques des clients"
    ],
    "related": [
      "feedback",
      "ux"
    ],
    "definition": "Transformer les difficultés observées en améliorations à tester."
  },
  {
    "id": "scope",
    "title": "Définir le périmètre d’un projet",
    "phrases": [
      "périmètre",
      "hors du projet",
      "hors périmètre",
      "sans modifier",
      "séparer les projets",
      "version suivante"
    ],
    "related": [
      "coord",
      "spec"
    ],
    "definition": "Distinguer ce qui est livré maintenant et ce qui viendra ensuite."
  },
  {
    "id": "quality",
    "title": "Contrôler la qualité d’un livrable",
    "phrases": [
      "preuve",
      "preuves",
      "contrôle qualité",
      "conformité",
      "valider le résultat",
      "vérifier les résultats"
    ],
    "related": [
      "quality",
      "test"
    ],
    "definition": "Appliquer des critères concrets avant d’accepter une livraison."
  },
  {
    "id": "prototype",
    "title": "Concevoir un prototype avec assistance",
    "phrases": [
      "prototype",
      "maquette",
      "outil testable",
      "première version",
      "créer une application",
      "concevoir une application"
    ],
    "related": [
      "spec",
      "ux"
    ],
    "definition": "Faire produire une première solution pour vérifier l’usage."
  },
  {
    "id": "client",
    "title": "Échanger avec une clientèle professionnelle",
    "phrases": [
      "client",
      "clientèle",
      "interlocuteur",
      "intervention chez",
      "chez les professionnels"
    ],
    "related": [
      "client",
      "comm"
    ],
    "definition": "Comprendre une demande et expliquer l’intervention ou la réponse."
  },
  {
    "id": "diagnosis",
    "title": "Rechercher la cause d’un problème",
    "phrases": [
      "diagnostic",
      "diagnostiquer",
      "rechercher la panne",
      "cause du problème",
      "chercher pourquoi"
    ],
    "related": [
      "diagnosis",
      "quality"
    ],
    "definition": "Examiner des indices et tester des causes possibles."
  },
  {
    "id": "autonomy",
    "title": "Organiser une intervention en autonomie",
    "phrases": [
      "itinérant",
      "itinérante",
      "autonomie",
      "autonome",
      "organisais ma tournée",
      "organiser mon intervention"
    ],
    "related": [
      "coord",
      "autonomy"
    ],
    "definition": "Préparer et conduire son intervention dans son périmètre."
  },
  {
    "id": "teach",
    "title": "Accompagner la prise en main d’un outil",
    "phrases": [
      "former",
      "formation des clients",
      "montrer comment",
      "apprendre à quelqu’un",
      "expliquer comment",
      "accompagner un débutant"
    ],
    "related": [
      "teach",
      "comm"
    ],
    "definition": "Aider une personne à comprendre et à refaire une action."
  },
  {
    "id": "resin",
    "title": "Préparer une impression 3D résine",
    "phrases": [
      "résine",
      "lychee",
      "chitubox",
      "supports d’impression",
      "post-traitement"
    ],
    "related": [
      "resin",
      "model3d"
    ],
    "definition": "Préparer une pièce, contrôler sa fabrication et son post-traitement."
  },
  {
    "id": "editorial",
    "title": "Structurer un contenu pour un public",
    "phrases": [
      "support pédagogique",
      "cartes",
      "deck",
      "contenu pour",
      "rédiger un guide",
      "organiser les règles"
    ],
    "related": [
      "editorial",
      "comm"
    ],
    "definition": "Construire un support cohérent pour un usage et un public."
  },
  {
    "id": "rights",
    "title": "Identifier les droits à vérifier",
    "phrases": [
      "licence",
      "droits de vente",
      "droits commerciaux",
      "autorisation de diffusion",
      "droits d’auteur"
    ],
    "related": [
      "rights",
      "distribution"
    ],
    "definition": "Repérer les autorisations nécessaires avant une diffusion."
  },
  {
    "id": "market",
    "title": "Vérifier une demande solvable",
    "phrases": [
      "étude de marché",
      "tester la demande",
      "besoin client",
      "acheteurs potentiels",
      "interroger des clients"
    ],
    "related": [
      "market",
      "sales"
    ],
    "definition": "Vérifier que des personnes ont un besoin et sont prêtes à payer."
  },
  {
    "id": "pricing",
    "title": "Calculer un prix et un seuil de rentabilité",
    "phrases": [
      "marge",
      "prix de revient",
      "seuil de rentabilité",
      "coût de production",
      "coûts",
      "rentabilité"
    ],
    "related": [
      "pricing",
      "finance"
    ],
    "definition": "Relier le prix, les coûts, le temps et le nombre de ventes nécessaire."
  },
  {
    "id": "sales",
    "title": "Présenter une offre et obtenir des ventes",
    "phrases": [
      "vendre",
      "vente",
      "prospect",
      "commercialiser",
      "argumentaire",
      "client payant"
    ],
    "related": [
      "sales",
      "market"
    ],
    "definition": "Présenter une valeur utile et conduire une démarche de vente."
  },
  {
    "id": "distribution",
    "title": "Choisir un canal de vente adapté",
    "phrases": [
      "google play",
      "boutique",
      "ko-fi",
      "kofi",
      "canal de vente",
      "distribution"
    ],
    "related": [
      "distribution",
      "sales"
    ],
    "definition": "Comparer où vendre et les conditions du canal retenu."
  },
  {
    "id": "finance",
    "title": "Suivre la trésorerie et les coûts",
    "phrases": [
      "trésorerie",
      "budget",
      "chiffre d’affaires",
      "charges",
      "prévisionnel",
      "recettes"
    ],
    "related": [
      "finance",
      "pricing"
    ],
    "definition": "Distinguer recettes, dépenses, marge et argent disponible."
  },
  {
    "id": "fdm",
    "title": "Préparer et contrôler une impression FDM",
    "phrases": [
      "fdm",
      "filament",
      "orca slicer",
      "prusaslicer",
      "bambu studio",
      "cura"
    ],
    "related": [
      "fdm",
      "model3d"
    ],
    "definition": "Préparer le tranchage puis contrôler une impression à filament."
  },
  {
    "id": "model3d",
    "title": "Modéliser un objet 3D original",
    "phrases": [
      "fusion 360",
      "blender",
      "modéliser",
      "modélisation",
      "conception 3d",
      "dessiner en 3d"
    ],
    "related": [
      "model3d",
      "prototype"
    ],
    "definition": "Concevoir un modèle adapté à son usage et à sa fabrication."
  }
]
;
const V3_JOBS=[
  {
    "id": "projet",
    "title": "Assistant / coordinateur de projet",
    "skills": [
      "coord",
      "info",
      "comm",
      "priority",
      "scope"
    ],
    "description": "Suivre les étapes, les informations et les actions d’un projet.",
    "limits": "Intitulé et autonomie très variables ; vérifier secteur, outils et responsabilité.",
    "courses": [
      "cegos-projet-bases",
      "cci-ia-7232"
    ],
    "url": "https://candidat.francetravail.fr/metierscope/"
  },
  {
    "id": "recette",
    "title": "Chargé de recette / testeur fonctionnel",
    "skills": [
      "test",
      "bug",
      "quality",
      "spec",
      "comm"
    ],
    "description": "Vérifier qu’un outil répond au besoin et décrire les anomalies.",
    "limits": "Distinguer tests fonctionnels et automatisation de tests, qui peut demander du code.",
    "courses": [
      "cegos-projet-bases"
    ],
    "url": "https://candidat.francetravail.fr/metierscope/"
  },
  {
    "id": "produit",
    "title": "Assistant chef de produit numérique / Product Owner junior",
    "skills": [
      "need",
      "spec",
      "priority",
      "feedback",
      "ux"
    ],
    "description": "Faire le lien entre le besoin utilisateur et les équipes de réalisation.",
    "limits": "Une expérience produit, la méthode agile et des exigences de diplôme sont souvent demandées ; poste à explorer, pas accès garanti.",
    "courses": [
      "cegos-projet-bases",
      "livementor-creation"
    ],
    "url": "https://kiosque.onisep.fr/ressources/univers-metier/metiers/product-owner-responsable-de-produit-numerique"
  },
  {
    "id": "deploiement",
    "title": "Chargé de déploiement / accompagnement utilisateurs",
    "skills": [
      "teach",
      "client",
      "comm",
      "info",
      "feedback"
    ],
    "description": "Préparer la prise en main d’un outil et aider les utilisateurs.",
    "limits": "Vérifier la part de déplacements, de support technique et d’animation.",
    "courses": [
      "cci-ia-7232",
      "cegos-projet-bases"
    ],
    "url": "https://candidat.francetravail.fr/metierscope/"
  },
  {
    "id": "service",
    "title": "Coordinateur de service / assistant d’exploitation",
    "skills": [
      "coord",
      "client",
      "autonomy",
      "info",
      "quality"
    ],
    "description": "Organiser le suivi d’une activité et fluidifier les échanges.",
    "limits": "Ne pas confondre autonomie d’intervention et management déjà exercé.",
    "courses": [
      "cegos-projet-bases"
    ],
    "url": "https://candidat.francetravail.fr/metierscope/"
  },
  {
    "id": "digital",
    "title": "Assistant chef de projet digital",
    "skills": [
      "scope",
      "coord",
      "spec",
      "ux",
      "comm"
    ],
    "description": "Aider à cadrer et faire avancer un projet numérique.",
    "limits": "Vérifier la place du développement : privilégier les fonctions de coordination et de recette.",
    "courses": [
      "cegos-projet-bases",
      "cci-ia-7232"
    ],
    "url": "https://www.francetravail.fr/actualites/le-dossier/numerique-telecoms/informatique---web/le-chef-de-projet-web-la-pepite.html"
  },
  {
    "id": "clients",
    "title": "Chargé de relation clients / accompagnement client",
    "skills": [
      "client",
      "comm",
      "diagnosis",
      "teach",
      "feedback"
    ],
    "description": "Comprendre les demandes et accompagner la résolution ou l’usage.",
    "limits": "Vérifier objectifs commerciaux, niveau de rémunération, horaires et part de prospection.",
    "courses": [
      "livementor-vente"
    ],
    "url": "https://candidat.francetravail.fr/metierscope/"
  }
]
;
let v3Filter='all',v3Page=0,v3DialogKey='',v3Recorder=null,v3Speech=null,v3SpeechText='',v3AudioChunks=[],v3MicStream=null;
const v3OldCv=pCvView,v3OldJob=pJobView,v3OldAtelier=pAtelierView,v3OldBind=pBind,v3OldCvBody=cvBody,v3OldCourseDetail=pCourseDetail;
function v3Data(){const p=personalData();p.discovery??={version:3,skills:[],stories:[],jobChoices:{},draft:{context:'Emploi actuel',text:''},imports:[],trainingFilter:'all',trainingSort:'pertinence'};p.discovery.skills??=[];p.discovery.stories??=[];p.discovery.jobChoices??={};p.discovery.imports??=[];return p.discovery}
function v3Accepted(s){return s.status==='Je sais le faire'&&s.confirmed===true}
function v3List(filter=v3Filter){return v3Data().skills.filter(s=>filter==='all'||filter==='confirmed'&&v3Accepted(s)||filter==='liked'&&s.enjoy==='J’aime'||filter==='review'&&s.status==='À confirmer'||filter==='grow'&&s.status==='À développer')}
function v3SmallPager(list){const pages=Math.max(1,Math.ceil(list.length/4));v3Page=Math.min(v3Page,pages-1);return `<div class="pager"><button data-v3-page="-1" ${v3Page===0?'disabled':''} aria-label="Page précédente">←</button><span>Page ${v3Page+1} sur ${pages}</span><button data-v3-page="1" ${v3Page>=pages-1?'disabled':''} aria-label="Page suivante">→</button></div>`}
function v3PackImport(){return `<label class="v3-import">Charger le fichier privé préparé avec mon assistant<input type="file" id="v3-pack" accept=".json,application/json"></label><p class="muted">Ce fichier enrichit tes fiches sans remplacer ton CV ni tes choix. Les données restent sur cet appareil.</p>`}
function v3SkillRows(list){const pager=v3SmallPager(list);return list.slice(v3Page*4,v3Page*4+4).map(s=>`<button class="v3-row" data-v3-skill="${esc(s.id)}"><span><strong>${esc(s.title)}</strong><small>${esc(s.status)} · ${esc(s.enjoy||'Envie à choisir')}</small></span><span aria-hidden="true">›</span></button>`).join('')+pager}
pCvView=function(){const d=v3Data();if(personalPage==='home')return `<section class="hero"><h2>Mon CV commence par ce que je fais</h2><p>Je raconte, j’examine les compétences proposées, puis je choisis ce que je veux mettre en avant.</p><button class="primary" data-go="cv/story">Raconter une expérience à l’oral</button></section>${pTiles([['cv/skills','Mes compétences et mes exemples',`${d.skills.filter(v3Accepted).length} confirmées · ${d.skills.filter(s=>s.status==='À confirmer').length} à examiner`],['cv/compose','Construire mon CV','Choisir mes compétences et générer un brouillon fidèle.'],['cv/import','Reprendre un ancien CV','Récupérer ses informations utiles, puis les relire.'],['cv/versions','Mes CV prêts à partager','Ouvrir mon PDF et l’envoyer depuis le téléphone.']])}<details class="card"><summary>Ajouter les propositions préparées pour moi</summary>${v3PackImport()}</details>`;
if(personalPage==='story')return v3StoryView();if(personalPage==='skills')return v3SkillsView();if(personalPage==='compose')return v3ComposeView();return v3OldCv()};
function v3StoryView(){const d=v3Data(),can=!!(window.SpeechRecognition||window.webkitSpeechRecognition);return `<button class="back" data-go="cv/home">← Mon CV</button><h2>Je raconte ce que j’ai fait</h2><p>Une expérience à la fois, au travail, dans un projet ou au quotidien.</p><form id="v3-story-form" class="card">${field('v3-context','De quoi je parle','text',d.draft.context,['Emploi actuel','Emploi précédent','Projet Atelier','Vie personnelle / bénévolat'])}<p class="v3-prompt">Parle d’une situation : ce qu’il fallait faire, ce que tu as fait personnellement, l’aide reçue et ce qui s’est passé ensuite.</p><div class="actions"><button type="button" id="v3-dictate" ${can?'':'disabled'}>Dicter mon récit</button><button type="button" id="v3-stop" disabled>Arrêter</button></div><p id="v3-mic-status" role="status">${can?'Le micro démarre seulement quand tu appuies. Le service vocal du navigateur peut traiter la voix en ligne.':'Dictée intégrée indisponible ici : touche le champ puis le micro du clavier de ton téléphone.'}</p><label for="v3-story-text">Mon récit dicté, à relire</label><textarea id="v3-story-text" name="text" placeholder="Tu peux utiliser le micro de ton clavier pour parler sans écrire.">${esc(d.draft.text)}</textarea><button class="primary">Repérer les compétences possibles</button><p class="muted">Analyse locale par repères linguistiques, sans IA générative connectée. Chaque proposition cite ton récit ; une mention ne suffit pas à prouver une compétence. Tu confirmes toi-même ce qui est juste.</p></form><details class="card"><summary>Garder aussi ma voix</summary><p>Tu peux conserver un enregistrement privé sur cet appareil. Il n’est pas automatiquement transcrit. Utilise la dictée ci-dessus pour obtenir le texte.</p><div class="actions"><button id="v3-record">Enregistrer ma voix</button><button id="v3-record-stop" disabled>Terminer l’enregistrement</button></div><p id="v3-record-status" role="status"></p></details><details class="card"><summary>Mes récits conservés (${d.stories.length})</summary>${d.stories.slice(-5).reverse().map(s=>`<button class="v3-row" data-v3-story="${esc(s.id)}"><span>${esc(s.context)} · ${esc(s.date.slice(0,10))}<small>${esc(s.text.slice(0,90))}</small></span><span>›</span></button>`).join('')||'<p>Aucun récit conservé.</p>'}</details><div class="actions"><button data-go="cv/skills">Voir mes compétences</button></div>`}
function v3SkillsView(){const list=v3List(),d=v3Data();return `<button class="back" data-go="cv/home">← Mon CV</button><h2>Mes compétences, une fiche à la fois</h2><p>Ouvre une compétence pour voir l’exemple, ses limites et décider de son niveau de maîtrise déclaré.</p><label for="v3-skill-filter">Afficher</label><select id="v3-skill-filter">${[['all','Toutes mes fiches'],['review','À confirmer'],['confirmed','Je sais le faire'],['liked','J’aime utiliser'],['grow','À développer']].map(([v,t])=>`<option value="${v}" ${v===v3Filter?'selected':''}>${t}</option>`).join('')}</select><div class="v3-list">${list.length?v3SkillRows(list):'<p class="empty">Aucune fiche dans ce filtre. Raconte une expérience ou charge les propositions préparées pour toi.</p>'}</div><div class="actions"><button data-go="cv/story">Raconter une autre expérience</button><button data-go="cv/compose">Utiliser mes choix dans le CV</button></div><details class="card"><summary>Charger mes propositions préparées</summary>${v3PackImport()}</details>`}
function v3ComposeView(){const list=v3Data().skills.filter(v3Accepted);return `<button class="back" data-go="cv/home">← Mon CV</button><h2>Construire un CV avec mes exemples</h2><form id="v3-compose" class="card">${field('cv-target','Titre du CV / piste visée','text',state.cv.title)}<p>Seules les compétences que tu as confirmées apparaissent ici. Coche celles utiles à ce CV.</p>${list.map(s=>`<label class="v3-check"><input type="checkbox" name="skills" value="${esc(s.id)}" ${(state.cv.discoveryIds||[]).includes(s.id)?'checked':''}><span><strong>${esc(s.title)}</strong><small>${esc(s.source||s.evidence.slice(0,100))}</small></span></label>`).join('')||'<p class="empty">Confirme d’abord quelques compétences dans leurs fiches.</p>'}<button class="primary" ${list.length?'':'disabled'}>Préparer le texte de mon CV</button><p class="muted">Le brouillon reprend les compétences choisies et leurs exemples. Il ne crée ni diplôme, ni résultat, ni expérience.</p></form>${pTiles([['cv/edit','Compléter mes coordonnées et mon parcours','Les informations déjà enregistrées sont conservées.'],['cv/preview','Relire puis créer le PDF','Le CV reste modifiable avant partage.']])}`}
cvBody=function(){const body=v3OldCvBody(),text=state.cv.skillEvidence;if(!text)return body;const block=`<h2>Compétences illustrées</h2><ul>${text.split('\n').filter(Boolean).map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`;return body.includes('<h2>Expérience professionnelle</h2>')?body.replace('<h2>Expérience professionnelle</h2>',block+'<h2>Expérience professionnelle</h2>'):body.replace('</article>',block+'</article>')};
function v3Norm(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’]/g,"'").toLowerCase()}
function v3Extract(text,context){const sentences=text.split(/(?<=[.!?;])\s+|\n+/).map(s=>s.trim()).filter(Boolean),out=[];for(const c of V3_SKILLS){const evidence=sentences.find(s=>{const n=v3Norm(s);return c.phrases.some(p=>n.includes(v3Norm(p)))&&!/\b(je veux|j'aimerais|je souhaite|je voudrais|j'ai besoin d'apprendre|je ne sais pas|je ne sais ni|je n'ai jamais|je ne fais pas|je n'ai pas|je n'utilise pas|je ne maitrise pas|je ne maîtrise pas|je ne vends pas|je ne teste pas)\b/i.test(n)});if(!evidence)continue;const delegated=/\b(l'ia|chatgpt|un collegue|mon collegue|le prestataire)\s+(fait|faisait|a fait|realise|realisait|a realise|ecrit|a ecrit|cree|a cree|code|a code)\b/.test(v3Norm(evidence))&&!/\b(je teste|je verifie|je controle|je pilote|je decris|je formule)\b/.test(v3Norm(evidence));if(delegated&&c.id!=='ai')continue;if(/(ma cheffe|mon chef|mon responsable|ma responsable|la hierarchie)\s+(gere|gerait|attribue|attribuait|planifie|planifiait|organise|organisait)/.test(v3Norm(evidence))&&!/\b(je gere|je planifie|j'organise|je coordonne)\b/.test(v3Norm(evidence)))continue;out.push({id:crypto.randomUUID(),skillId:c.id,title:c.title,evidence,source:context,origin:'Repérage local dans mon récit',status:'À confirmer',enjoy:'À choisir',recommendation:'À préciser',next:'Préciser ton action personnelle, le résultat et l’aide reçue.',contribution:/chatgpt|\bia\b|intelligence artificielle/i.test(evidence)?'Assistance IA mentionnée : distinguer ton apport du travail délégué.':'Réalisation personnelle à confirmer.',confirmed:false})}return out}
function v3RoleMatch(job){const skills=v3Data().skills;const confirmed=job.skills.filter(id=>skills.some(s=>s.skillId===id&&v3Accepted(s))),liked=confirmed.filter(id=>skills.some(s=>s.skillId===id&&v3Accepted(s)&&s.enjoy==='J’aime')),unreviewed=job.skills.filter(id=>!confirmed.includes(id)&&skills.some(s=>s.skillId===id&&s.status==='À confirmer'));return {confirmed,liked,unreviewed,gaps:job.skills.filter(id=>!confirmed.includes(id))}}
pJobView=function(){if(['offers','sources','applications'].includes(personalPage))return `<p class="personal-note">Les recherches d’annonces restent de côté tant que le projet n’est pas précisé.</p>`+v3OldJob();if(personalPage==='training')return v3TrainingView('job');if(personalPage==='skills')return v3SkillsView();const d=v3Data(),jobs=V3_JOBS.map(j=>({...j,match:v3RoleMatch(j)})).sort((a,b)=>b.match.liked.length-a.match.liked.length||b.match.confirmed.length-a.match.confirmed.length);const pager=v3SmallPager(jobs);return `<section class="hero"><h2>Quel travail me correspond ?</h2><p>Mettre des intitulés en face de ce que je sais faire et de ce que j’aime utiliser. Aucun retour imposé à mon ancien métier.</p></section><div class="actions"><button data-go="cv/skills">Choisir mes compétences et mes envies</button><button data-go="job/training">Formations pour le salarié</button></div><h3>Des pistes à explorer, pas un verdict</h3>${jobs.slice(v3Page*4,v3Page*4+4).map(j=>`<button class="v3-row" data-v3-job="${esc(j.id)}"><span><strong>${esc(j.title)}</strong><small>${j.match.confirmed.length} point(s) d’appui confirmé(s) · ${j.match.liked.length} que j’aime utiliser</small><small>${j.match.unreviewed.length} proposition(s) à examiner</small></span><span>›</span></button>`).join('')}${pager}<p class="muted">Ces rapprochements sont expliqués dans chaque fiche. Ce ne sont ni des scores d’employabilité, ni une garantie d’accès au poste. Vérifie les conditions et le quotidien du métier.</p><details class="card"><summary>Préparer mes recherches d’annonces plus tard</summary><p>Les sources et offres déjà gardées sont conservées. On affinera les recherches après avoir choisi des pistes.</p><div class="actions"><button data-go="job/sources">Sources employeurs</button><button data-go="job/applications">Candidatures conservées</button><button data-go="job/offers">Dernière collecte disponible</button></div></details>`};
const V3_NEEDS=[{id:'market',title:'Vérifier qui achèterait le produit',why:'Éviter de développer longtemps une idée sans demande.',result:'Des échanges avec des acheteurs potentiels et une offre testée.',courses:['livementor-creation','livementor-vente']},{id:'pricing',title:'Calculer un prix qui rémunère le travail',why:'Une vente n’est pas forcément rentable.',result:'Un prix justifié, les coûts et le nombre de ventes minimum.',courses:['livementor-creation','cnam-rentabilite']},{id:'sales',title:'Présenter l’offre et trouver des clients',why:'Passer d’une création publiée à une démarche commerciale.',result:'Une fiche produit, un canal de vente et un premier test commercial.',courses:['livementor-vente','livementor-ecommerce']},{id:'ai',title:'Faire produire l’IA et contrôler le résultat',why:'Gagner du temps sans perdre le contrôle du produit.',result:'Une méthode de délégation et des vérifications réutilisables.',courses:['cci-ia-7232','cegos-ia-6776']},{id:'distribution',title:'Choisir comment distribuer et maintenir',why:'Google Play, vente web et téléchargement ont des contraintes différentes.',result:'Un canal choisi après comparaison des frais, accès, règles et support.',courses:['livementor-ecommerce','cnil-rgpd']},{id:'finance',title:'Piloter l’activité et préparer sa croissance',why:'Séparer chiffre d’affaires, marge, trésorerie et revenu.',result:'Un suivi mensuel ; un point juridique et social avant changement de statut ou embauche.',courses:['livementor-creation','cnam-entrepreneur']}];
pAtelierView=function(){if(personalPage==='training')return v3TrainingView('atelier');if(personalPage==='passion')return v3TrainingView('3d');if(personalPage==='common')return v3TrainingView('common');if(personalPage==='ideas')return v3OldAtelier();if(personalPage==='skills')return v3SkillsView();return `<section class="hero"><h2>Faire de l’Atelier une activité rentable</h2><p>Mes compétences, les preuves de mon parcours, puis les apprentissages qui permettent de vendre et de durer. Sans apprendre à coder.</p></section>${pTiles([['atelier/skills','Ce que je sais déjà faire','Examiner mes exemples et décider de ce que je garde.'],['atelier/training','Les apprentissages nécessaires','Demande client, prix, vente, IA et pilotage de l’activité.'],['atelier/passion','Mes formations 3D coup de cœur','Comparer modélisation, FDM et résine.'],['atelier/common','Ce qui sert aussi au salarié','Voir les bénéfices croisés sans financer deux fois.']])}<h3>Mes priorités pour vendre</h3><div class="v3-list">${V3_NEEDS.slice(0,3).map(n=>`<button class="v3-row" data-v3-need="${n.id}"><span><strong>${esc(n.title)}</strong><small>${esc(n.why)}</small></span><span>›</span></button>`).join('')}</div><div class="actions"><button data-v3-action="roadmap">Voir toutes les étapes</button><button data-v3-action="margin">Tester la rentabilité d’une idée</button></div>`};
function v3CourseMeta(c){if(c.track)return c.track;if(c.category.startsWith('3D'))return '3d';if(['Vente','Entrepreneuriat'].includes(c.category))return 'business';if(c.category==='Gestion de projet')return 'job';return 'common'}
function v3CourseBenefits(c){return c.dualBenefit||(['IA','Gestion de projet','Complément'].includes(c.category)?'Usage partagé possible : organisation, documents, coordination et vérification. À adapter à une situation concrète.':c.category.startsWith('3D')?'Atelier : conception/fabrication. Emploi salarié : seulement pour un poste qui utilise réellement ces procédés.':'Atelier : offre, clients et gestion. Emploi salarié : pertinent surtout pour des fonctions commerciales ou de coordination.');}
function v3TrainingView(scope){let list=VERIFIED_COURSES.filter(c=>scope==='3d'?v3CourseMeta(c)==='3d':scope==='job'?['job','common'].includes(v3CourseMeta(c)):scope==='common'?v3CourseMeta(c)==='common':v3CourseMeta(c)!=='3d');const d=v3Data(),filter=d.trainingFilter||'all';list=list.filter(c=>filter==='all'||filter==='distance'&&c.distanceConfirmed===true||filter==='cert'&&c.qualificationType==='Certification RS'||filter==='diploma'&&c.qualificationType.includes('RNCP')||filter==='fdm'&&c.technology?.includes('FDM')||filter==='resin'&&c.technology?.includes('Résine')||filter==='kept'&&pPlan(c).kept);if(d.trainingSort==='price')list.sort((a,b)=>(a.price??Infinity)-(b.price??Infinity));else if(d.trainingSort==='rating')list.sort((a,b)=>(b.review?.value??-1)-(a.review?.value??-1));else list.sort((a,b)=>(a.priority||9)-(b.priority||9));const pager=v3SmallPager(list);return `<button class="back" data-go="${scope==='job'?'job':'atelier'}/home">← ${scope==='job'?'Mon emploi salarié':'Mes compétences Atelier'}</button><h2>${scope==='3d'?'Comparer mes formations 3D':scope==='job'?'Apprendre pour mon futur emploi':scope==='common'?'Des acquis pour mes deux projets':'Les apprentissages utiles à la rentabilité'}</h2><p>Distanciel privilégié. Présentiel limité à Aix–Pertuis–Manosque ; Avignon seulement si cela vaut le déplacement. Marseille n’est pas retenue. Les parcours similaires sont des alternatives : ne les cumule pas automatiquement.</p><div class="v3-filters"><label>Afficher<select id="v3-training-filter">${[['all','Toutes'],['distance','À distance'],['cert','Certifications RS'],['diploma','Titres / diplômes RNCP'],['fdm','FDM'],['resin','Résine'],['kept','Mes choix']].map(([v,t])=>`<option value="${v}" ${v===filter?'selected':''}>${t}</option>`).join('')}</select></label><label>Trier<select id="v3-training-sort">${[['pertinence','Utilité pour le projet'],['price','Prix connu croissant'],['rating','Notes publiées des organismes']].map(([v,t])=>`<option value="${v}" ${v===d.trainingSort?'selected':''}>${t}</option>`).join('')}</select></label></div>${list.slice(v3Page*4,v3Page*4+4).map(c=>`<button class="v3-row" data-v3-course="${esc(c.id)}"><span><strong>${esc(c.shortTitle)}</strong><small>${esc(c.provider)} · ${esc(c.priceLabel)}</small><small>${esc(c.qualificationType)} · ${esc(c.locationLabel||c.format)}</small><small>${c.review?`${c.review.value}/5 · ${esc(c.review.scope)}`:'Avis comparables non vérifiés'} · PSE : ${esc(pPlan(c).pse)}</small></span><span>›</span></button>`).join('')||'<p class="empty">Aucune formation vérifiée pour ce filtre. Les notes non disponibles ne sont pas assimilées à zéro.</p>'}${pager}<p class="muted">Les prix HT et TTC restent à comparer au devis final. Le tri par avis compare des notes d’organismes publiées à des dates et sur des volumes différents ; ce n’est pas un classement indépendant de la qualité des formations. Les avis n’indiquent pas ton taux personnel de réussite.</p><button data-v3-action="pse">Démarche PSE et CPF : quoi demander ?</button>`}
function v3Modal(title,body){let dialog=$('#v3-dialog');if(!dialog){dialog=document.createElement('dialog');dialog.id='v3-dialog';dialog.className='v3-dialog';dialog.setAttribute('aria-labelledby','v3-dialog-title');document.body.appendChild(dialog)}dialog.innerHTML=`<div class="v3-dialog-head"><h2 id="v3-dialog-title">${esc(title)}</h2><button id="v3-close" aria-label="Fermer la fiche">✕</button></div><div class="v3-dialog-body">${body}</div>`;if(!dialog.open){if(dialog.showModal)dialog.showModal();else dialog.setAttribute('open','')}$('#v3-close').onclick=()=>{if(dialog.close)dialog.close();else dialog.removeAttribute('open')};dialog.addEventListener('click',e=>{if(e.target===dialog){if(dialog.close)dialog.close();else dialog.removeAttribute('open')}},{once:true});v3BindDialog();}
function v3SkillModal(id){const s=v3Data().skills.find(s=>s.id===id);if(!s)return;v3DialogKey=id;v3Modal(s.title,`<p class="tag">${esc(s.origin)}</p><h3>La situation qui l’illustre</h3><p class="v3-evidence">${esc(s.evidence)}</p><p><strong>Contexte :</strong> ${esc(s.source)}</p><p><strong>Ton apport / l’aide reçue :</strong> ${esc(s.contribution||'À préciser')}</p><h3>À quoi cela peut servir</h3><p>${esc(V3_SKILLS.find(x=>x.id===s.skillId)?.definition||s.title)}</p><p><strong>Piste de progression :</strong> ${esc(s.recommendation||'À préciser')} — ${esc(s.next||'')}</p><form id="v3-skill-form">${field('v3-status','Ce que j’en pense','text',s.status,['À confirmer','Je sais le faire','À développer','À écarter'])}${field('v3-enjoy','Est-ce que j’aime l’utiliser ?','text',s.enjoy||'À choisir',['À choisir','J’aime','Neutre','Je n’aime pas'])}${field('v3-note','Précision personnelle (facultative)','textarea',s.note||'')}<p class="muted">Ton choix reste une autoévaluation. Aucun diplôme ni niveau expert n’est attribué.</p><button class="primary">Enregistrer mon avis</button></form><div class="actions"><button data-v3-related="${esc(s.skillId)}">Voir des métiers et apprentissages liés</button></div>`)}
function v3JobModal(id){const j=V3_JOBS.find(x=>x.id===id),m=v3RoleMatch(j),name=i=>V3_SKILLS.find(s=>s.id===i)?.title||i;v3Modal(j.title,`<p>${esc(j.description)}</p><h3>Mes points d’appui confirmés</h3>${m.confirmed.length?m.confirmed.map(i=>`<p>✓ ${esc(name(i))}${m.liked.includes(i)?' — j’aime l’utiliser':''}</p>`).join(''):'<p>Aucun point d’appui confirmé pour le moment. Cela ne veut pas dire que tu n’en as pas : commence par relire tes fiches.</p>'}<h3>Ce qui reste à examiner ou développer</h3>${m.gaps.map(i=>`<p>• ${esc(name(i))}</p>`).join('')||'<p>Les compétences de cette grille sont confirmées ; les conditions d’accès restent à vérifier.</p>'}<p class="form-alert">${esc(j.limits)}</p><h3>Formations à examiner</h3>${j.courses.filter(id=>VERIFIED_COURSES.some(c=>c.id===id)).map(id=>{const c=VERIFIED_COURSES.find(c=>c.id===id);return `<button class="v3-row" data-v3-course="${id}"><span>${esc(c.shortTitle)}<small>${esc(c.priceLabel)} · ${esc(v3CourseBenefits(c))}</small></span><span>›</span></button>`}).join('')}<label>Mon intérêt pour cette piste<select id="v3-job-interest" data-job="${id}">${['À explorer','M’intéresse','À écarter'].map(v=>`<option ${v3Data().jobChoices[id]===v?'selected':''}>${v}</option>`).join('')}</select></label><a href="${esc(j.url)}" target="_blank" rel="noopener noreferrer">Explorer les conditions d’accès et le quotidien</a><p class="muted">Grille éditoriale de rapprochement, non équivalence officielle ROME. Les critères réels varient selon le poste.</p>`)}
function v3CourseModal(id){const c=VERIFIED_COURSES.find(c=>c.id===id);if(!c)return;personalCourse=id;let body=v3OldCourseDetail(c).replace(/<button id="p-course-back"[\s\S]*?<\/button>/,'').replace('<h2>'+esc(c.shortTitle)+'</h2>','');v3Modal(c.shortTitle,`<div class="v3-dual"><strong>Utile aussi pour l’autre activité ?</strong><p>${esc(v3CourseBenefits(c))}</p></div><p><strong>PSE :</strong> ${c.qualificationType==='Certification RS'||c.qualificationType.includes('RNCP')?'Candidature au financement à présenter avec le programme et le projet ; la nature de l’enveloppe doit être validée par le cabinet.':'Faire qualifier le parcours par le cabinet ; une attestation ou une page commerciale ne suffit pas à déterminer l’enveloppe.'}</p><p><strong>CPF :</strong> ${c.registry?'Certification identifiée ; vérifier l’offre et la session exactes sur Mon Compte Formation.':'Éligibilité de cette offre non établie ici.'}</p>${c.review?`<p class="muted">Avis : ${c.review.value}/5 — ${esc(c.review.scope)}. ${esc(c.review.note)} <a href="${esc(c.review.url)}" target="_blank" rel="noopener noreferrer">Source des avis</a></p>`:''}${body}<button data-v3-action="pse">Comprendre la démarche de financement</button>`);const f=$('#p-course-form');if(f){const g=fn=>async e=>{try{await fn(e);if($('#v3-dialog')?.open)v3CourseModal(id)}catch(err){toast(err.message)}};pBindDetail(g)}}
function v3PseModal(){const p=v3Data().policy;v3Modal('Préparer ma demande PSE / CPF',`${p?`<div class="v3-dual"><strong>Repères de ton document privé</strong><p>Adaptation/VAE : ${Number(p.adaptationHT)||0} € HT. Qualifiante/diplômante : ${Number(p.qualifyingHT)||0} € HT. Situation sensible : montants majorés seulement si ce statut est reconnu.</p><p>${esc(p.note)}</p><p class="muted">${esc(p.source)}</p></div>`:'<p>Charge ton fichier privé pour retrouver les repères de la synthèse PSE. Aucun budget individuel n’est présumé.</p>'}<ol><li><strong>Talent Solutions :</strong> présenter le projet salarié ou entrepreneurial et la compétence à acquérir. Faire préciser le type de formation et l’enveloppe applicable.</li><li><strong>Organisme :</strong> demander programme, devis détaillé HT/TTC, durée, dates, modalité, prérequis, certification, heures de pratique et Qualiopi.</li><li><strong>Validation :</strong> transmettre le dossier au conseiller. Demander qui donne l’accord final côté Nespresso, le délai de décision, les règles de règlement et les frais couverts.</li><li><strong>Accord écrit avant engagement :</strong> conserver le montant autorisé, la référence et les dates. Le présent outil ne décide pas de la prise en charge.</li><li><strong>Si refus ou dépassement :</strong> obtenir le motif, demander les possibilités de complément, puis vérifier l’offre exacte sur Mon Compte Formation avant de mobiliser le CPF. Éviter de financer deux fois les mêmes heures.</li></ol><p class="form-alert">À faire confirmer : cumul des enveloppes, développement d’une microentreprise déjà existante, règles pour une certification RS, formation diplômante et budget mutualisé. On ne peut pas classer une formation « acceptée PSE » à partir de sa seule page commerciale.</p><div class="actions"><button id="v3-pse-request">Préparer le message au conseiller</button><button data-go="funds/home">Mon suivi des accords</button></div>`)}
function v3NeedModal(id){const n=V3_NEEDS.find(n=>n.id===id);if(!n)return;v3Modal(n.title,`<p>${esc(n.why)}</p><h3>Le résultat à obtenir</h3><p>${esc(n.result)}</p>${id==='distribution'?'<p><a href="https://support.google.com/googleplay/android-developer/answer/6112435?hl=fr" target="_blank" rel="noopener noreferrer">Conditions officielles pour publier sur Google Play</a></p>':''}<h3>Les exemples déjà dans mon parcours</h3>${v3Data().skills.filter(s=>s.skillId===id).map(s=>`<button class="v3-row" data-v3-skill="${esc(s.id)}"><span>${esc(s.title)}<small>${esc(s.status)}</small></span><span>›</span></button>`).join('')||'<p>Pas encore de fiche : raconte une situation ou considère cette compétence comme un besoin à travailler.</p>'}<h3>Apprentissages à comparer</h3>${n.courses.filter(id=>VERIFIED_COURSES.some(c=>c.id===id)).map(id=>{const c=VERIFIED_COURSES.find(c=>c.id===id);return `<button class="v3-row" data-v3-course="${id}"><span>${esc(c.shortTitle)}<small>${esc(c.priceLabel)}</small></span><span>›</span></button>`}).join('')}`)}
function v3MarginCalc(input){const price=Number(input.price),unit=Number(input.unit),fees=Number(input.fees)/100,fixed=Number(input.fixed),hours=Number(input.hours),hourly=Number(input.hourly);if([price,unit,fees,fixed,hours,hourly].some(x=>!Number.isFinite(x)||x<0)||fees>=1)return null;const margin=price*(1-fees)-unit;return {margin,breakEven:margin>0?Math.ceil((fixed+hours*hourly)/margin):null}}
function v3MarginModal(){v3Modal('Mon idée peut-elle rémunérer mon travail ?',`<p>Un calcul exploratoire, pas un prévisionnel fiscal. Utilise la même base HT/TTC pour les montants. Saisis les prélèvements adaptés à ton activité.</p><form id="v3-margin-form">${field('price','Prix d’une vente (€)','number','')}${field('unit','Coût variable par vente (€)','number','')}${field('fees','Commissions et prélèvements proportionnels estimés (%)','number','')}${field('fixed','Coûts fixes à couvrir (€)','number','')}${field('hours','Temps de création et de support à couvrir (heures)','number','')}${field('hourly','Valeur souhaitée d’une heure de travail (€)','number','')}<button>Calculer un ordre de grandeur</button></form><div id="v3-margin-result" role="status"></div><p class="muted">Exclus sauf saisie : TVA, impôt, charges fixes oubliées, publicité, remboursement et maintenance future. Compléter avec un conseiller avant de décider d’un investissement.</p>`)}
function v3Close(){const d=$('#v3-dialog');if(d?.open){if(d.close)d.close();else d.removeAttribute('open')}}
function v3BindDialog(){v3BindCommon($('#v3-dialog'));const form=$('#v3-skill-form');if(form)form.onsubmit=async e=>{e.preventDefault();const s=v3Data().skills.find(s=>s.id===v3DialogKey),f=new FormData(e.target);s.status=f.get('v3-status');s.enjoy=f.get('v3-enjoy');s.note=f.get('v3-note');s.confirmed=s.status==='Je sais le faire';await save();v3Close();render();toast('Ton avis est enregistré.')};const ji=$('#v3-job-interest');if(ji)ji.onchange=async()=>{v3Data().jobChoices[ji.dataset.job]=ji.value;await save()};const margin=$('#v3-margin-form');if(margin)margin.onsubmit=e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));if(Object.values(data).some(x=>x==='')){$('#v3-margin-result').textContent='Renseigne tous les montants, même zéro si nécessaire.';return}const result=v3MarginCalc(data);$('#v3-margin-result').textContent=!result?'Vérifie les montants : valeurs positives et taux inférieur à 100 %.':result.breakEven===null?'Chaque vente ne couvre pas ses coûts variables : revoir le prix ou les coûts.':`Marge estimée par vente : ${futureMoney(result.margin)}. Environ ${result.breakEven} ventes pour couvrir ces coûts et la valeur du temps saisie.`};const msg=$('#v3-pse-request');if(msg)msg.onclick=()=>download(new Blob([`Bonjour,\nJe souhaite faire examiner un parcours de formation pour mon projet de reconversion et le développement de mon activité existante.\nPouvez-vous me confirmer :\n- la qualification du parcours (adaptation, qualifiant/diplômant ou entrepreneurial) et l’enveloppe applicable ;\n- l’éligibilité du développement d’une microentreprise déjà existante ;\n- les possibilités de cumul ou de complément et le traitement HT/TTC ;\n- les pièces à fournir, le circuit d’accord côté Nespresso et les délais ;\n- les frais annexes couverts et les modalités de règlement ;\n- la place du CPF si un complément est nécessaire.\nJe fournirai programmes, devis, dates et compétences visées. Je souhaite obtenir l’accord écrit avant de m’engager.\nBien cordialement.`],{type:'text/plain;charset=utf-8'}),'Demande_parcours_Talent_Solutions.txt')}
function v3BindCommon(root=document){root.querySelectorAll('[data-v3-skill]').forEach(b=>b.onclick=()=>v3SkillModal(b.dataset.v3Skill));root.querySelectorAll('[data-v3-job]').forEach(b=>b.onclick=()=>v3JobModal(b.dataset.v3Job));root.querySelectorAll('[data-v3-course]').forEach(b=>b.onclick=()=>v3CourseModal(b.dataset.v3Course));root.querySelectorAll('[data-v3-need]').forEach(b=>b.onclick=()=>v3NeedModal(b.dataset.v3Need));root.querySelectorAll('[data-v3-related]').forEach(b=>b.onclick=()=>{const id=b.dataset.v3Related;v3Modal('Où cette compétence peut servir',`<h3>Des pistes de métiers</h3>${V3_JOBS.filter(j=>j.skills.includes(id)).map(j=>`<button class="v3-row" data-v3-job="${j.id}">${esc(j.title)} ›</button>`).join('')||'<p>Pas de métier associé dans cette première sélection. Cela ne limite pas les possibilités.</p>'}<h3>Pour l’Atelier</h3>${V3_NEEDS.filter(n=>n.id===id).map(n=>`<button data-v3-need="${n.id}">${esc(n.title)}</button>`).join('')||'<p>À relier à un besoin concret de conception, de production ou d’organisation.</p>'}`)});root.querySelectorAll('[data-v3-action]').forEach(b=>b.onclick=()=>{if(b.dataset.v3Action==='pse')v3PseModal();if(b.dataset.v3Action==='margin')v3MarginModal();if(b.dataset.v3Action==='roadmap')v3Modal('Les étapes pour une activité durable',V3_NEEDS.map((n,i)=>`<button class="v3-row" data-v3-need="${n.id}"><span><strong>${i+1}. ${esc(n.title)}</strong><small>${esc(n.result)}</small></span><span>›</span></button>`).join(''))});root.querySelectorAll('[data-go]').forEach(b=>{if(root===document)return;b.onclick=async()=>{v3Close();await save();pNavigate(b.dataset.go)}})}
async function v3Import(pack){if(pack.format!=='emploi-skills-pack'||!Array.isArray(pack.skills)||pack.skills.length>300)throw Error('Choisis le fichier de compétences préparé pour cet outil.');const d=v3Data();let count=0;for(const raw of pack.skills){if(!V3_SKILLS.some(c=>c.id===raw.skillId)||typeof raw.evidence!=='string'||typeof raw.title!=='string')continue;const id='import-'+pack.id+'-'+raw.id;if(d.skills.some(s=>s.id===id))continue;d.skills.push({id,skillId:raw.skillId,title:raw.title,evidence:raw.evidence,source:String(raw.source||''),origin:String(raw.origin||'Proposition importée'),status:raw.status==='À développer'?'À développer':'À confirmer',enjoy:'À choisir',recommendation:String(raw.recommendation||'À préciser'),next:String(raw.next||''),contribution:String(raw.contribution||'À préciser'),confirmed:false});count++}if(pack.policy&&typeof pack.policy==='object'){const p=pack.policy;d.policy={source:String(p.source||''),note:String(p.note||''),adaptationHT:Number(p.adaptationHT)||0,qualifyingHT:Number(p.qualifyingHT)||0,sensitiveAdaptationHT:Number(p.sensitiveAdaptationHT)||0,sensitiveQualifyingHT:Number(p.sensitiveQualifyingHT)||0,sharedAdditionalHT:Number(p.sharedAdditionalHT)||0};}if(!d.imports.includes(pack.id))d.imports.push(pack.id);await save();return count}
function v3StopSpeech(){if(v3Speech){v3Speech.stop();v3Speech=null}const start=$('#v3-dictate'),stop=$('#v3-stop');if(start)start.disabled=false;if(stop)stop.disabled=true}
function v3StartSpeech(){const C=window.SpeechRecognition||window.webkitSpeechRecognition;if(!C){toast('Utilise le micro du clavier de ton téléphone.');return}if(v3Speech)return;const input=$('#v3-story-text'),prefix=input.value.trim();let completed='';const rec=new C();v3Speech=rec;rec.lang='fr-FR';rec.continuous=true;rec.interimResults=true;rec.onresult=e=>{let interim='';for(let i=e.resultIndex;i<e.results.length;i++){if(e.results[i].isFinal)completed+=e.results[i][0].transcript+' ';else interim+=e.results[i][0].transcript}input.value=[prefix,completed.trim(),interim].filter(Boolean).join(' ');v3Data().draft.text=[prefix,completed.trim()].filter(Boolean).join(' ');save().catch(()=>toast('Garde cet écran ouvert et sauvegarde ton récit.'))};rec.onerror=e=>{$('#v3-mic-status').textContent=e.error==='not-allowed'?'Micro refusé : autorise-le dans le navigateur ou utilise le micro du clavier.':'Dictée interrompue : '+e.error+'. Le texte déjà reçu reste conservé.';v3StopSpeech()};rec.onend=()=>{v3Speech=null;if($('#v3-dictate'))$('#v3-dictate').disabled=false;if($('#v3-stop'))$('#v3-stop').disabled=true;if($('#v3-mic-status'))$('#v3-mic-status').textContent='Dictée terminée. Relis le texte, puis repère les compétences.'};try{rec.start();$('#v3-dictate').disabled=true;$('#v3-stop').disabled=false;$('#v3-mic-status').textContent='Je t’écoute… Tu peux faire une pause et reprendre.'}catch{v3Speech=null;toast('Micro indisponible. Utilise la dictée du clavier.')}}
pBind=function(){v3OldBind();v3BindCommon();document.querySelectorAll('[data-go],[data-page]').forEach(b=>b.addEventListener('click',()=>{v3StopSpeech();if(v3Recorder?.state==='recording')v3Recorder.stop();v3Page=0},{once:true}));document.querySelectorAll('[data-v3-page]').forEach(b=>b.onclick=()=>{v3Page+=Number(b.dataset.v3Page);render();window.scrollTo(0,0)});const filter=$('#v3-skill-filter');if(filter)filter.onchange=()=>{v3Filter=filter.value;v3Page=0;render()};for(const [id,key] of [['v3-training-filter','trainingFilter'],['v3-training-sort','trainingSort']])if($('#'+id))$('#'+id).onchange=async e=>{v3Data()[key]=e.target.value;v3Page=0;await save();render()};const pack=$('#v3-pack');if(pack)pack.onchange=async e=>{try{const file=e.target.files[0];if(!file)return;if(file.size>2e6)throw Error('Fichier trop volumineux.');const count=await v3Import(JSON.parse(await file.text()));toast(count+' fiches ajoutées ; tes choix précédents sont conservés.');personalPage='skills';v3Filter='review';v3Page=0;render()}catch(err){toast(err.message)}};const story=$('#v3-story-form');if(story){story.oninput=async()=>{v3Data().draft={text:$('#v3-story-text').value,context:$('#v3-context').value};await save()};story.onsubmit=async e=>{e.preventDefault();v3StopSpeech();const text=$('#v3-story-text').value.trim(),context=$('#v3-context').value;if(text.length<20){toast('Raconte une situation un peu plus précise.');return}const results=v3Extract(text,context),d=v3Data();d.stories.push({id:crypto.randomUUID(),context,text,date:new Date().toISOString()});for(const s of results)if(!d.skills.some(x=>x.skillId===s.skillId&&x.evidence===s.evidence))d.skills.push(s);d.draft={text:'',context};await save();if(results.length){personalPage='skills';v3Filter='review';v3Page=0;render();toast(results.length+' propositions à relire, pas des compétences validées automatiquement.')}else{render();toast('Récit conservé. Aucun repère assez clair : précise une action personnelle et son résultat.')}}}if($('#v3-dictate'))$('#v3-dictate').onclick=v3StartSpeech;if($('#v3-stop'))$('#v3-stop').onclick=v3StopSpeech;document.querySelectorAll('[data-v3-story]').forEach(b=>b.onclick=()=>{const s=v3Data().stories.find(x=>x.id===b.dataset.v3Story);v3Modal('Mon récit conservé',`<p>${esc(s.context)}</p><p class="v3-evidence">${esc(s.text)}</p>`)});const compose=$('#v3-compose');if(compose)compose.onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),selected=v3Data().skills.filter(s=>v3Accepted(s)&&f.getAll('skills').includes(s.id));if(!selected.length){toast('Choisis au moins une compétence confirmée.');return}state.cv.discoveryIds=selected.map(s=>s.id);state.cv.skillEvidence=selected.map(s=>s.title+' — '+s.evidence).join('\n');if(String(f.get('cv-target')||'').trim())state.cv.title=f.get('cv-target').trim();if(!state.cv.summary?.trim())state.cv.summary='Je mobilise '+selected.slice(0,3).map(s=>s.title.charAt(0).toLowerCase()+s.title.slice(1)).join(', ')+'. Mes réalisations et le périmètre de mon intervention sont illustrés ci-dessous.';await save();personalPage='preview';render();toast('Brouillon préparé. Relis les exemples et complète les dates si nécessaire.')};if($('#v3-record'))$('#v3-record').onclick=async()=>{try{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error('Enregistrement indisponible dans ce navigateur.');v3MicStream=await navigator.mediaDevices.getUserMedia({audio:true});v3AudioChunks=[];const recorder=new MediaRecorder(v3MicStream);v3Recorder=recorder;recorder.ondataavailable=e=>{if(e.data.size)v3AudioChunks.push(e.data)};recorder.onstop=async()=>{const blob=new Blob(v3AudioChunks,{type:recorder.mimeType||'audio/webm'});v3MicStream?.getTracks().forEach(t=>t.stop());v3MicStream=null;v3Recorder=null;try{await pAddFile(new File([blob],'Recit_'+Date.now()+'.webm',{type:blob.type}),'Récit audio');if($('#v3-record-status'))$('#v3-record-status').textContent='Enregistrement conservé dans Mes fichiers. Il n’est pas transcrit automatiquement.'}catch(err){toast(err.message)}if($('#v3-record'))$('#v3-record').disabled=false;if($('#v3-record-stop'))$('#v3-record-stop').disabled=true};recorder.start(1000);$('#v3-record').disabled=true;$('#v3-record-stop').disabled=false;$('#v3-record-status').textContent='Enregistrement en cours — arrêt automatique après 5 minutes.';setTimeout(()=>{if(recorder.state==='recording')recorder.stop()},300000)}catch(err){v3MicStream?.getTracks().forEach(t=>t.stop());toast(err.message)}};if($('#v3-record-stop'))$('#v3-record-stop').onclick=()=>{if(v3Recorder?.state==='recording')v3Recorder.stop()};};
window.addEventListener('pagehide',()=>{v3StopSpeech();if(v3Recorder?.state==='recording')v3Recorder.stop();v3MicStream?.getTracks().forEach(t=>t.stop())});
if(account)render();
