'use strict';
// Default keeps the two original Arquebusier recipes. Only the next official pure profile is enabled.
const selected=process.env.FOH_HISTORY_PROFILE;
if(selected&&selected!=='Barbare')throw Error('Unsupported history profile: '+selected);
module.exports={selected,variants:selected?['Barbare']:['Arquebusier','Arbalétrier'],slugs:selected?['barbare']:['arquebusier','arbaletrier'],count:selected?1:2,needle:selected?'brute':'artilleur',report:name=>(selected?'barbare':'arquebusier')+'-history-'+name+'.json',describe:r=>{if(selected){r.profile=selected;r.scope='Barbare pur N1, historiques et âge dans les configurations documentées ; choix, acquisition, situations et sauvegarde/reprise. Les matrices de peuples et les parcours au clic ont leurs preuves séparées.';}return r;}};
