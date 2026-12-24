'use strict';
// Default keeps the two original Arquebusier recipes. Only the next official pure profile is enabled.
const selected=process.env.FOH_HISTORY_PROFILE;
if(selected&&!['Barbare','Barde','Chevalier','Druide'].includes(selected))throw Error('Unsupported history profile: '+selected);
module.exports={selected,variants:selected?[selected]:['Arquebusier','Arbalétrier'],slugs:selected?[selected.toLowerCase()]:['arquebusier','arbaletrier'],count:selected?1:2,needle:selected==='Barbare'?'brute':selected==='Barde'?'escrime':selected==='Druide'?'animaux':selected==='Chevalier'?'cavalier':'artilleur',report:name=>(selected?selected.toLowerCase():'arquebusier')+'-history-'+name+'.json',describe:r=>{if(selected){r.profile=selected;r.scope=selected+' pur N1, historiques et âge dans les configurations documentées ; choix, acquisition, situations et sauvegarde/reprise. Les matrices de peuples et les parcours au clic ont leurs preuves séparées.';}return r;}};
