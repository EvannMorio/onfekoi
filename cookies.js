/* ONFÉKOI? – gestion des cookies (bandeau + préférences), conforme aux recommandations CNIL.
   - Rien n'est déposé (hors cookie de choix) avant ton accord.
   - « Tout refuser » est aussi visible que « Tout accepter ».
   - Choix gardé 6 mois, puis redemandé. Modifiable à tout moment (lien « Gérer mes cookies »).
   Pour brancher un outil plus tard : <script type="text/plain" data-cookie="mesure" data-src="https://..."></script>
   (catégories : mesure, social). Il ne se lancera qu'après accord. */
(function () {
  'use strict';
  var NAME = 'onfekoi_consent';
  var VERSION = 1;
  var MAX_AGE = 60 * 60 * 24 * 182; // environ 6 mois
  var CATS = [
    { id: 'essentiels', title: 'Essentiels', locked: true,
      text: 'Indispensables au site : retenir ton choix sur les cookies et, quand tu te connectes, garder ta session ouverte. Ils ne servent pas à te suivre.' },
    { id: 'mesure', title: "Mesure d'audience",
      text: "Compter les visites et les pages vues, de façon anonyme, pour savoir ce qui t'intéresse et améliorer le site." },
    { id: 'social', title: 'Réseaux sociaux',
      text: "Afficher dans les pages les vidéos et posts Instagram et TikTok. Ces réseaux peuvent alors déposer leurs propres cookies." }
  ];

  function read() {
    var m = document.cookie.match(new RegExp('(?:^|; )' + NAME + '=([^;]*)'));
    if (!m) return null;
    try { var c = JSON.parse(decodeURIComponent(m[1])); return c && c.v === VERSION ? c : null; } catch (e) { return null; }
  }
  function write(choices) {
    var c = { v: VERSION, date: new Date().toISOString(), mesure: !!choices.mesure, social: !!choices.social };
    document.cookie = NAME + '=' + encodeURIComponent(JSON.stringify(c)) + '; Max-Age=' + MAX_AGE + '; Path=/; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
    return c;
  }

  function apply(c) {
    document.querySelectorAll('script[type="text/plain"][data-cookie]').forEach(function (s) {
      if (!c[s.getAttribute('data-cookie')] || s.__ofkDone) return;
      s.__ofkDone = true;
      var n = document.createElement('script');
      if (s.getAttribute('data-src')) n.src = s.getAttribute('data-src'); else n.textContent = s.textContent;
      s.after(n);
    });
    document.dispatchEvent(new CustomEvent('onfekoi:consent', { detail: c }));
  }

  var css = '' +
    '#ofk-ck{position:fixed;left:0;right:0;bottom:0;z-index:60;padding:16px;pointer-events:none;font-family:Inter,system-ui,sans-serif;color:#2B2522}' +
    '#ofk-ck .ck-card{pointer-events:auto;max-width:980px;margin:0 auto;box-sizing:border-box;background:#FFFFFF;border:2px solid #2B2522;border-radius:28px;padding:22px 24px;display:flex;flex-wrap:wrap;gap:16px 28px;align-items:center;box-shadow:0 14px 34px rgba(43,37,34,.28), inset 0 -6px 0 rgba(43,37,34,.06)}' +
    '#ofk-ck .ck-txt{flex:1 1 100%}' +
    '.ofk-ck-h{margin:0 0 6px;font:700 20px/1.25 Montserrat,"DM Sans",sans-serif;color:#2B2522}' +
    '#ofk-ck p,#ofk-ckd p{margin:0;font-size:15px;line-height:1.55}' +
    '#ofk-ck a,#ofk-ckd a{color:#2B2522;text-decoration:underline;text-underline-offset:3px}' +
    '#ofk-ck a:hover,#ofk-ckd a:hover{color:#CF1D29}' +
    '.ofk-ck-btns{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;flex:1 1 100%}' +
    '.ofk-ck-b{min-height:48px;padding:6px 14px;border-radius:999px;border:2px solid #2B2522;font:700 15px/1.2 "DM Sans",sans-serif;cursor:pointer}' +
    '.ofk-ck-b.main{background:#2B2522;color:#FFFFFF;box-shadow:inset 0 -4px 0 rgba(0,0,0,.25)}' +
    '.ofk-ck-b.main:hover{background:#CF1D29;border-color:#CF1D29}' +
    '.ofk-ck-b.alt{background:#FFFFFF;color:#2B2522}' +
    '.ofk-ck-b.alt:hover{background:#F0EEE9}' +
    '.ofk-ck-b:focus-visible,.ofk-ck-sw:focus-visible,.ofk-ck-x:focus-visible,#ofk-ck a:focus-visible,#ofk-ckd a:focus-visible{outline:3px solid #CF1D29;outline-offset:3px}' +
    '#ofk-ckd{width:min(620px,calc(100vw - 32px));max-height:calc(100vh - 32px);box-sizing:border-box;padding:0;border:2px solid #2B2522;border-radius:28px;background:#F0EEE9;color:#2B2522;font-family:Inter,system-ui,sans-serif;box-shadow:0 18px 44px rgba(43,37,34,.35)}' +
    '#ofk-ckd::backdrop{background:rgba(43,37,34,.55)}' +
    '#ofk-ckd .ck-in{padding:26px 26px 22px;position:relative}' +
    '.ofk-ck-x{position:absolute;top:16px;right:16px;width:44px;height:44px;border-radius:50%;border:2px solid #2B2522;background:#FFFFFF;color:#2B2522;font:700 22px/1 "DM Sans",sans-serif;cursor:pointer}' +
    '.ofk-ck-row{margin-top:14px;background:#FFFFFF;border-radius:20px;padding:16px 18px;display:flex;gap:16px;align-items:flex-start;box-shadow:inset 0 -4px 0 rgba(43,37,34,.06)}' +
    '.ofk-ck-row h3{margin:0 0 4px;font:700 17px "DM Sans",sans-serif}' +
    '.ofk-ck-row > div{flex:1 1 auto}' +
    '.ofk-ck-tag{flex:0 0 auto;font:700 13px "DM Sans",sans-serif;color:#017A5F;padding-top:4px}' +
    '.ofk-ck-sw{flex:0 0 auto;position:relative;width:60px;height:34px;border-radius:999px;border:2px solid #2B2522;background:#FFFFFF;cursor:pointer;padding:0;margin-top:2px}' +
    '.ofk-ck-sw::after{content:"";position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#2B2522;transition:left .15s}' +
    '.ofk-ck-sw[aria-checked="true"]{background:#017A5F;border-color:#017A5F}' +
    '.ofk-ck-sw[aria-checked="true"]::after{left:29px;background:#FFFFFF}' +
    '.ofk-ck-sw .st{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}' +
    '#ofk-ckd .ofk-ck-btns{margin-top:20px}' +
    '@media (prefers-reduced-motion:reduce){.ofk-ck-sw::after{transition:none}}' +
    '@media (max-width:560px){#ofk-ck{padding:10px}#ofk-ck .ck-card{padding:18px;border-radius:22px}.ofk-ck-btns{grid-template-columns:1fr}}';

  var banner, dialog;

  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; }

  function showBanner() {
    if (banner) { banner.hidden = false; return; }
    banner = el(
      '<div id="ofk-ck" role="region" aria-label="Cookies">' +
      '<div class="ck-card">' +
      '<div class="ck-txt"><h2 class="ofk-ck-h" id="ofk-ck-t">On parle cookies ?</h2>' +
      '<p>On utilise des cookies essentiels pour faire marcher le site. Avec ton accord, on aimerait aussi mesurer l\'audience et afficher les contenus Instagram et TikTok. Tu peux tout refuser, tout accepter ou choisir, et changer d\'avis quand tu veux. <a href="cookies.html">En savoir plus</a></p></div>' +
      '<div class="ofk-ck-btns">' +
      '<button type="button" class="ofk-ck-b main" data-ck="refuse">Tout refuser</button>' +
      '<button type="button" class="ofk-ck-b alt" data-ck="custom">Personnaliser</button>' +
      '<button type="button" class="ofk-ck-b main" data-ck="accept">Tout accepter</button>' +
      '</div></div></div>');
    document.body.appendChild(banner);
  }
  function hideBanner() { if (banner) banner.hidden = true; }

  function openPrefs() {
    var cur = read() || { mesure: false, social: false };
    if (!dialog) {
      var rows = CATS.map(function (c) {
        var ctl = c.locked
          ? '<span class="ofk-ck-tag">Toujours actifs</span>'
          : '<button type="button" class="ofk-ck-sw" role="switch" data-cat="' + c.id + '" aria-labelledby="ofk-ck-' + c.id + '" aria-describedby="ofk-ck-' + c.id + '-d"></button>';
        return '<div class="ofk-ck-row"><div><h3 id="ofk-ck-' + c.id + '">' + c.title + '</h3><p id="ofk-ck-' + c.id + '-d">' + c.text + '</p></div>' + ctl + '</div>';
      }).join('');
      dialog = el(
        '<dialog id="ofk-ckd" aria-labelledby="ofk-ckd-t"><div class="ck-in">' +
        '<button type="button" class="ofk-ck-x" data-ck="close" aria-label="Fermer sans enregistrer">×</button>' +
        '<h2 class="ofk-ck-h" id="ofk-ckd-t" style="font-size:24px;padding-right:52px">Tes choix de cookies</h2>' +
        '<p>Active ou désactive chaque catégorie. Rien n\'est activé sans ton accord. <a href="cookies.html">Lire la politique cookies</a></p>' +
        rows +
        '<div class="ofk-ck-btns">' +
        '<button type="button" class="ofk-ck-b main" data-ck="refuse">Tout refuser</button>' +
        '<button type="button" class="ofk-ck-b alt" data-ck="save">Enregistrer mes choix</button>' +
        '<button type="button" class="ofk-ck-b main" data-ck="accept">Tout accepter</button>' +
        '</div></div></dialog>');
      document.body.appendChild(dialog);
      dialog.addEventListener('cancel', function () { afterClose(); });
    }
    dialog.querySelectorAll('.ofk-ck-sw').forEach(function (s) { setSw(s, !!cur[s.getAttribute('data-cat')]); });
    if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open', '');
    dialog.querySelector('.ofk-ck-x').focus();
  }
  function setSw(s, on) {
    s.setAttribute('aria-checked', String(on));
    s.innerHTML = '<span class="st">' + (on ? 'activé' : 'désactivé') + '</span>';
  }
  var opener = null;
  function closePrefs() { if (dialog && dialog.open) { dialog.close(); } afterClose(); }
  function afterClose() {
    if (!read()) { showBanner(); var b = banner.querySelector('[data-ck="custom"]'); if (b) b.focus(); }
    else if (opener && document.contains(opener)) opener.focus();
    opener = null;
  }

  function decide(choices) {
    var c = write(choices);
    hideBanner();
    if (dialog && dialog.open) dialog.close();
    if (opener && document.contains(opener)) opener.focus();
    opener = null;
    apply(c);
    var live = document.getElementById('ofk-ck-live');
    if (live) live.textContent = 'Tes choix de cookies sont enregistrés.';
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-ck],[data-cookie-settings],.ofk-ck-sw');
    if (!t) return;
    if (t.hasAttribute('data-cookie-settings')) { e.preventDefault(); opener = t; hideBanner(); openPrefs(); return; }
    if (t.classList.contains('ofk-ck-sw')) { setSw(t, t.getAttribute('aria-checked') !== 'true'); return; }
    var a = t.getAttribute('data-ck');
    if (a === 'accept') decide({ mesure: true, social: true });
    else if (a === 'refuse') decide({ mesure: false, social: false });
    else if (a === 'custom') { hideBanner(); openPrefs(); }
    else if (a === 'close') closePrefs();
    else if (a === 'save') {
      var ch = {};
      dialog.querySelectorAll('.ofk-ck-sw').forEach(function (s) { ch[s.getAttribute('data-cat')] = s.getAttribute('aria-checked') === 'true'; });
      decide(ch);
    }
  });

  window.OnfekoiCookies = { open: function () { hideBanner(); openPrefs(); }, get: read };

  function init() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var live = document.createElement('div');
    live.id = 'ofk-ck-live'; live.setAttribute('role', 'status');
    live.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)';
    document.body.appendChild(live);
    var c = read();
    if (c) apply(c); else showBanner();
    if (location.hash === '#gerer') openPrefs();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
