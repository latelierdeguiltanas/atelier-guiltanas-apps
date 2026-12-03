(() => {
  'use strict';
  const drawer=document.getElementById('drawer-content');
  if(!drawer)return;
  function insertN1PureBoard(){
    const head=drawer.querySelector('.project-drawer-head');
    if(!head||!/forge/i.test(head.textContent||''))return;
    if(drawer.querySelector('#foh-pure-certification'))return;
    const section=document.createElement('section');
    section.id='foh-pure-certification';
    section.className='project-milestone-box';
    section.style.margin='14px 0';
    section.innerHTML=[
      '<h3>Profils purs · fiches et passages N1 à N7</h3>',
      '<p class="minihelp">Les créations et montées sont distinguées de la vérification des 25 capacités de chaque profil. Le profil suivant est indiqué dans ce suivi.</p>',
      '<iframe title="Profils purs : capacités et progression N1 à N7" src="./forge-n1/progression.html" loading="eager" style="display:block;width:100%;height:79vh;min-height:560px;border:1px solid #605344;border-radius:12px;background:#161410" referrerpolicy="no-referrer"></iframe>',
      '<p class="minihelp"><a href="./forge-n1/progression.html" target="_blank" rel="noopener noreferrer">Afficher le suivi des profils purs en plein écran</a></p>'
    ].join('');
    const lead=drawer.querySelector('.project-hero-summary')||head;
    lead.insertAdjacentElement('afterend',section);

  }
  new MutationObserver(insertN1PureBoard).observe(drawer,{childList:true,subtree:false});
  insertN1PureBoard();
})();