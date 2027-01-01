// Public directory only; no personal itinerary, health profile, or medical tracking.
export const verifiedOn='1er janvier 2027';
export const SOURCE={
 ameli:'https://www.ameli.fr/assure/droits-demarches/europe-international/protection-sociale-etranger/dialyse-etranger',
 transport:'https://www.ameli.fr/assure/remboursements/rembourse/frais-transport',
 cpam:'https://www.ameli.fr/assure/adresses-et-contacts/un-autre-sujet',
 spain:'https://cleiss.fr/particuliers/partir/vacances/espagne.html',
 fresenius:'https://nephrocare.com/en-gb/patients-home/holiday-dialysis/booking-request/',
 diaverum:'https://www.diaverum.com/en/clinic-finder/',
};
const europe=['ES','IT','PT','BE','DE','NL','LU','AT','DK','SE','FI','IE','PL','CZ','SK','SI','HR','GR','CY','MT','EE','LV','LT','HU','RO','BG','IS','LI','NO','CH','GB'];
const others=['MA','TN','DZ','TR','US','CA','MC','AD','AU','JP','TH','MX','BR','EG','AE'];
const display=new Intl.DisplayNames(['fr'],{type:'region'});
export const countries=[['FR','France'],['ES','Espagne'],...europe.filter(x=>x!=='ES').concat(others).map(x=>[x,display.of(x)]).sort((a,b)=>a[1].localeCompare(b[1],'fr')),['OTHER','Autre pays']];
const norm=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
export function destinationFor(location=''){
 const value=norm(location);
 for(const [code,label] of countries)if(code!=='OTHER'&&value.includes(norm(label)))return {country:code,city:String(location)};
 if(/\bmontblanc\b|tarrag[oa]n|\breus\b|spain|catal(o|u)g?n/.test(value))return {country:'ES',city:String(location)};
 return {country:value?'OTHER':'FR',city:String(location)};
}
const catalog=[
 {id:'es-tarragona-dialysis',type:'dialysis',name:'NephroCare — Centro de Diálisis Tarragona',city:'Tarragone',country:'ES',address:'Carrer Joan Fuster i Ortells, s/n, 43007 Tarragona, Espagne',phone:'+34 977 29 15 01',site:'https://nephrocare.com/fr-fr/clinic/tarragona/',detail:'Le centre publie une procédure de demande de place pour les vacances.',booking:'https://fme-travel.com/'},
 {id:'es-reus-dialysis',type:'dialysis',name:'NephroCare — Centro de Diálisis Reus',city:'Reus',country:'ES',address:'Av. Països Catalans 112, 43205 Reus, Espagne',phone:'+34 977 33 02 26',site:'https://nephrocare.com/fr-fr/clinic/reus/',detail:'Le centre publie une procédure de demande de place pour les vacances.',booking:'https://fme-travel.com/'},
 {id:'es-montblanc-taxi',type:'taxi',name:'Taxi Joan Valls',city:'Montblanc',country:'ES',address:'Muralla de Santa Tecla, s/n, 43400 Montblanc, Espagne',phone:'+34 629 30 30 21',site:'https://www.taxijoanvalls.es/es/contacto',detail:'Taxi ordinaire ; véhicule adapté annoncé sur son site. Demander le prix et la disponibilité aller-retour.'},
 {id:'es-montblanc-taxi2',type:'taxi',name:'Taxi Joan Ramon Farré',city:'Montblanc',country:'ES',address:'Montblanc, Espagne',phone:'+34 609 87 47 47',site:'https://www.montblanc.cat/la-vila/telefons-dinteres',detail:'Contact publié par la mairie ; conditions et capacité à confirmer.'},
 {id:'es-tarragona-taxi',type:'taxi',name:'Agrupación Radio Taxi Tarragona',city:'Tarragone',country:'ES',address:'Muntanya de l’Oliva, s/n, Tarragona, Espagne',phone:'+34 977 22 14 14',email:'taxi1414@infonegocio.com',site:'https://www.tarragona.cat/mobilitat/transport/taxis',detail:'Coordonnées publiées par la mairie ; véhicules adaptés à réserver à l’avance.'},
];
export function regionalContacts(country,city=''){
 // Do not suggest these contacts for unrelated cities merely because they are in Spain.
 if(country!=='ES'||!(/mont.?blanc|tarrag[oa]n|reus|catal(o|u)g?n/.test(norm(city))))return [];
 const town=norm(city);return [...catalog].sort((a,b)=>Number(town.includes(norm(b.city)))-Number(town.includes(norm(a.city))));
}
export function localSearch(city,country,kind){
 const countryName=countries.find(c=>c[0]===country)?.[1]||'';
 const terms=kind==='dialysis'?(country==='ES'?'centro diálisis vacaciones':'holiday dialysis centre'):country==='ES'?'taxi transporte sanitario':'taxi transport';
 return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([terms,city,countryName==='Autre pays'?'':countryName].filter(Boolean).join(' '));
}
export function mapLink(address){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(address)}
export function travelPolicy(country){
 if(country==='FR')return {title:'France',info:'Demandez au centre de destination ses conditions d’accueil. Pour trouver un taxi conventionné, consultez votre caisse ou appelez le 36 46. Un taxi ordinaire n’est pas automatiquement remboursé.',phone:'3646',phoneLabel:'36 46',link:SOURCE.transport,linkLabel:'Transport conventionné — Ameli'};
 if(europe.includes(country))return {title:'Europe et pays associés',info:'Demandez la CEAM avant le départ (Ameli recommande au moins 15 jours) et une confirmation du centre. Le centre doit préciser les conditions de facturation. La prise en charge du taxi ou du transport sanitaire ne découle pas automatiquement de la CEAM : vérifiez auprès du centre et de votre CPAM.',phone:'+33184903646',phoneLabel:'+33 1 84 90 36 46',link:country==='ES'?SOURCE.spain:SOURCE.ameli,linkLabel:country==='ES'?'Couverture en Espagne — CLEISS':'Dialyse hors de France — Ameli'};
 return {title:'Hors zone CEAM / autre destination',info:'Les règles dépendent du pays et de l’éventuel accord avec la France. Vérifiez avec votre CPAM, le centre et l’assureur avant tout engagement ; demandez un devis de transport et de prise en charge.',phone:'+33184903646',phoneLabel:'+33 1 84 90 36 46',link:SOURCE.ameli,linkLabel:'Vérifier la prise en charge — Ameli'};
}
