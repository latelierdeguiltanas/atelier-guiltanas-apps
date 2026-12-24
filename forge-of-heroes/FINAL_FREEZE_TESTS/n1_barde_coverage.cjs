'use strict';
const paths={escrime:'voie-de-l-escrime',musicien:'voie-du-musicien',saltimbanque:'voie-du-saltimbanque',seduction:'voie-de-la-seduction',vagabond:'voie-du-vagabond'},keys=Object.keys(paths),peoples=['humain','nain','demi-elfe','demi-orc','elfe-haut','elfe-sylvain','gnome','halfelin'],ages=['young','very-young','mature','venerable'],expandedJobs=peoples.flatMap((people,i)=>ages.map((age,j)=>({people,age,first:keys[(i+j)%5],second:keys[(i+j+1)%5],...(age==='very-young'?{resource:i%2?'DR':'PC'}:{})})));
module.exports={paths,keys,peoples,ages,expandedJobs};
