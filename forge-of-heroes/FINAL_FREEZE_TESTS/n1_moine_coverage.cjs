'use strict';
const paths={energy:'voie-de-l-energie-vitale',master:'voie-de-la-maitrise',meditation:'voie-de-la-meditation',fist:'voie-du-poing',wind:'voie-du-vent'},keys=Object.keys(paths),peoples=['humain','nain','demi-elfe','demi-orc','elfe-haut','elfe-sylvain','gnome','halfelin'],ages=['young','very-young','mature','venerable'],expandedJobs=peoples.flatMap((people,i)=>ages.map((age,j)=>({people,age,first:keys[(i+j)%5],second:keys[(i+j+1)%5],...(age==='very-young'?{resource:i%2?'DR':'PC'}:{})})));
module.exports={paths,keys,peoples,ages,expandedJobs};
