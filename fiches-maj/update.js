(()=>{'use strict';
const status=document.getElementById('status'),retry=document.getElementById('retry'),list=document.getElementById('characters'),library=document.getElementById('library'),U=window.GuiltanasPlayerUpdates;
async function update(){
 retry.disabled=true;retry.textContent='Actualisation en cours…';status.classList.remove('error');status.textContent='Téléchargement de la nouvelle version des fiches…';list.replaceChildren();library.hidden=true;
 try{
  await U.refresh();
  status.textContent='✓ L’application est à jour sur cet appareil. Rouvre ton personnage : le bouton « Niv. + » est disponible en haut de la fiche.';
  let entries;try{entries=Object.values(JSON.parse(localStorage.getItem('guiltanas-player-library-v1')||'{}').entries||{});}catch{throw Error('La mise à jour est installée, mais la liste des personnages ne peut pas être lue. Rouvre ta fiche habituelle.');}
  for(const entry of entries){if(!entry?.id||!entry.character?.name)continue;const a=document.createElement('a'),url=new URL('../fiches-personnages/',location.href);url.searchParams.set('hero',entry.id);a.href=U.reloadUrl(url.href);a.textContent='Revenir à '+entry.character.name+' · niveau '+entry.character.level;list.append(a);}
  library.href=U.reloadUrl(library.href);library.hidden=false;
  if(!entries.length)status.textContent+=' Aucune fiche n’est enregistrée dans ce navigateur. Ouvre cette page dans celui qui contient tes personnages.';
 }catch(e){status.classList.add('error');status.textContent=e.message;}
 finally{retry.disabled=false;retry.textContent='Vérifier de nouveau la mise à jour';}
}
retry.onclick=update;update();
})();

