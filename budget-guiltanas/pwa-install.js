(()=> {
  'use strict';
  if (window.self !== window.top) return;
  let deferred = null, installed = false, button, bar, dialog, help;
  const mode = window.matchMedia('(display-mode: standalone)');
  const standalone = () => mode.matches || navigator.standalone === true || installed;
  function refresh() {
    if (!button) return;
    bar.hidden = standalone();
    button.hidden = standalone();
    button.textContent = 'Installer l’application';
  }
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferred = event;
    refresh();
  });
  window.addEventListener('appinstalled', () => {
    installed = true; deferred = null;
    if (dialog?.open) dialog.close();
    refresh();
  });
  mode.addEventListener?.('change', refresh);
  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('./install-sw.js', {scope:'./', updateViaCache:'none'})
      .catch(error => console.warn('Budget : installation indisponible', error));
  }
  function guide() {
    if (!window.isSecureContext || !('serviceWorker' in navigator)) {
      return 'Ouvre Budget Guiltanas avec son adresse HTTPS dans un navigateur compatible, par exemple Chrome.';
    }
    const ua = navigator.userAgent;
    if (/iPad|iPhone|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
      return 'Dans Safari, touche Partager, puis Sur l’écran d’accueil. Active « Ouvrir comme app web » si cette option est proposée.';
    }
    if (/SamsungBrowser/i.test(ua)) {
      return 'Dans Samsung Internet, utilise l’option d’installation de l’application web si elle apparaît. Sinon, ouvre cette même adresse dans Chrome pour installer Budget Guiltanas.';
    }
    if (/Android/i.test(ua)) {
      return 'Dans Chrome, ouvre le menu ⋮ et choisis « Installer l’application » (ou « Ajouter à l’écran d’accueil », puis « Installer »). Si seule la création d’un raccourci est proposée, attends quelques secondes et recharge la page. Vérifie que tu es dans Chrome, et non dans le navigateur intégré d’une autre application.';
    }
    return 'Dans Chrome ou Edge, utilise l’icône d’installation dans la barre d’adresse ou l’option Installer l’application dans le menu. Si elle n’est pas encore proposée, recharge la page après quelques secondes.';
  }
  async function install() {
    if (standalone()) { refresh(); return; }
    if (deferred) {
      const event = deferred; deferred = null;
      button.disabled = true;
      try {
        await event.prompt();
        const choice = await event.userChoice;
        if (choice?.outcome === 'accepted') installed = true;
      } catch (error) {
        help.textContent = guide();
        if (!dialog.open) dialog.showModal();
      } finally { button.disabled = false; refresh(); }
      return;
    }
    help.textContent = guide();
    if (!dialog.open) dialog.showModal();
  }
  function mount() {
    if (document.getElementById('guiltanas-install-bar')) return;
    bar = document.createElement('div'); bar.id = 'guiltanas-install-bar';
    button = document.createElement('button'); button.type = 'button';
    button.setAttribute('aria-label','Installer Budget Guiltanas comme application');
    button.onclick = install;
    bar.append(button); document.body.prepend(bar);
    dialog = document.createElement('dialog'); dialog.id = 'guiltanas-install-dialog';
    dialog.setAttribute('aria-labelledby','budget-install-title');
    const title = document.createElement('h2'); title.id = 'budget-install-title';
    title.textContent = 'Installer Budget Guiltanas';
    help = document.createElement('p');
    const note = document.createElement('p');
    note.textContent = 'L’application s’ouvre dans sa propre fenêtre, sans barre d’adresse. L’installation ne modifie pas les données déjà enregistrées.';
    const close = document.createElement('button'); close.type = 'button'; close.textContent = 'Fermer';
    close.onclick = () => { dialog.close(); button.focus(); };
    dialog.append(title,help,note,close); document.body.append(dialog);
    refresh();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',mount,{once:true});
  else mount();
})();
