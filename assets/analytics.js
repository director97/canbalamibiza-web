/* Can Balam: Google Analytics 4 con consentimiento previo. GA solo se carga si el visitante acepta. */
(function () {
  var ID = 'G-TVD0F56Q0F', KEY = 'cb_consent', DAYS = 365;
  var d = document, w = window, lang = (d.documentElement.lang || 'es').slice(0, 2);
  var T = {
    es: ['Usamos cookies de Google Analytics para saber cómo se usa la web y mejorarla. Solo se activan si las aceptas.', 'Rechazar', 'Aceptar', 'Más información', 'Cookies'],
    en: ['We use Google Analytics cookies to understand how the site is used and improve it. They are only enabled if you accept.', 'Reject', 'Accept', 'More information', 'Cookies'],
    de: ['Wir verwenden Cookies von Google Analytics, um die Nutzung der Website zu verstehen und sie zu verbessern. Sie werden nur mit deiner Zustimmung aktiviert.', 'Ablehnen', 'Akzeptieren', 'Mehr erfahren', 'Cookies'],
    it: ['Usiamo i cookie di Google Analytics per capire come viene usato il sito e migliorarlo. Si attivano solo se li accetti.', 'Rifiuta', 'Accetta', 'Maggiori informazioni', 'Cookie'],
    fr: ["Nous utilisons des cookies Google Analytics pour comprendre l'utilisation du site et l'améliorer. Ils ne sont activés que si vous les acceptez.", 'Refuser', 'Accepter', "Plus d'informations", 'Cookies']
  }, t = T[lang] || T.es, on = false, box = null;

  function read() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY));
      if (c && Date.now() - c.t < DAYS * 864e5) return c.v;
    } catch (e) {}
    return null;
  }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify({ v: v, t: Date.now() })); } catch (e) {} }
  function gtag() { w.dataLayer.push(arguments); }

  function start() {
    if (on) return;
    on = true;
    w.dataLayer = w.dataLayer || [];
    w.gtag = gtag;
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 34128000 });
    var s = d.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    d.head.appendChild(s);
  }
  function clearCookies() {
    var h = location.hostname, past = '=; Max-Age=0; path=/';
    d.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (/^_ga/.test(n)) { d.cookie = n + past; d.cookie = n + past + '; domain=' + h; d.cookie = n + past + '; domain=.' + h; }
    });
  }
  function choose(v) {
    save(v);
    if (box) { box.remove(); box = null; }
    if (v === 'yes') { start(); return; }
    var was = on;
    if (was) w['ga-disable-' + ID] = true;
    clearCookies();
    if (was) location.reload();
  }

  var legal = d.querySelector('.ft .bot a[href*="aviso-legal"]');
  function show() {
    if (box) return;
    box = d.createElement('div');
    box.className = 'ck';
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', t[4]);
    var p = d.createElement('p'), a = d.createElement('a'), row = d.createElement('div');
    p.textContent = t[0] + ' ';
    a.textContent = t[3];
    a.href = (legal ? legal.getAttribute('href') : '/aviso-legal.html') + '#cookies';
    p.appendChild(a);
    [['no', t[1]], ['yes', t[2]]].forEach(function (o) {
      var b = d.createElement('button');
      b.type = 'button';
      b.className = 'btn btn-sand';
      b.textContent = o[1];
      b.onclick = function () { choose(o[0]); };
      row.appendChild(b);
    });
    box.appendChild(p);
    box.appendChild(row);
    d.body.appendChild(box);
  }

  var st = d.createElement('style');
  st.textContent = '.ck{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:60;max-width:560px;margin:0 auto;background:var(--ink2);color:var(--txt);border:1px solid rgba(234,185,140,.35);border-radius:16px;padding:18px;box-shadow:0 14px 40px rgba(0,0,0,.55);font-size:14.5px;line-height:1.5}.ck p{margin-bottom:14px}.ck a{color:var(--sand)}.ck div{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ck .btn{min-height:46px;padding:0 10px;font-size:13px;cursor:pointer}.ckb{font:inherit;color:var(--txt);background:none;border:0;padding:0;text-decoration:underline;cursor:pointer}@media (min-width:960px){.ck{left:28px;right:auto;bottom:28px;margin:0;width:460px}}';
  d.head.appendChild(st);

  if (legal) {
    var cb = d.createElement('button');
    cb.type = 'button';
    cb.className = 'ckb';
    cb.textContent = t[4];
    cb.onclick = show;
    legal.insertAdjacentElement('afterend', cb);
  }

  function ev(n, o) {
    if (!on) return;
    o = o || {};
    o.idioma = lang;
    o.transport_type = 'beacon';
    gtag('event', n, o);
  }
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!on || !a) return;
    var h = a.getAttribute('href');
    if (/^tel:/.test(h)) ev('phone_click');
    else if (/wa\.me|whatsapp/.test(h)) ev('whatsapp_click');
    else if (/google\.[^/]+\/maps/.test(h)) ev('directions_click');
    else if (/^mailto:/.test(h)) ev('email_click');
    else if (a.closest('.cats')) ev('menu_section', { seccion: h.replace('#m-', '') });
    else if (a.hreflang && a.hreflang !== lang) ev('menu_language', { idioma_nuevo: a.hreflang });
  }, true);

  /* view_menu: una vez por pagina, cuando la carta entra en pantalla */
  var carta = d.getElementById('carta');
  if (carta && 'IntersectionObserver' in w) {
    var io = new IntersectionObserver(function (es) {
      if (on && es.some(function (x) { return x.isIntersecting; })) { io.disconnect(); ev('view_menu'); }
    }, { rootMargin: '-30% 0px -30% 0px' });
    io.observe(carta);
  }

  var c = read();
  if (c === 'yes') start(); else if (c !== 'no') show();
})();
