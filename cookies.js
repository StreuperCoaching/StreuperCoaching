/* ===================================================================
   STREUPER COACHING: cookiemelding met keuzes
   Werkt los van Tailwind en andere scripts. Zet op elke pagina, vlak voor </body>:
       <script src="cookies.js" defer></script>
   Er worden pas cookies van Google geplaatst nadat een bezoeker toestemming geeft.
   =================================================================== */
(function () {
  'use strict';

  /* ---------- 1. INSTELLINGEN ---------- */
  var CONFIG = {
    GA_ID: '',            // Google Analytics 4, bijv. 'G-XXXXXXXXXX'. Leeg laten = nog niet actief.
    ADS_ID: '',           // Google Ads, bijv. 'AW-123456789'. Leeg laten = nog niet actief.
    SHOW_BANNER: true,    // false = melding niet tonen (alleen zinvol zolang GA_ID en ADS_ID leeg zijn)
    PRIVACY_URL: 'privacy.html',
    VERSION: 1,           // verhoog dit getal om bij iedereen opnieuw toestemming te vragen
    MONTHS: 12            // na hoeveel maanden de keuze opnieuw gevraagd wordt
  };

  var KEY = 'cookie_voorkeur';
  var COLORS = { sage: '#2F4F4F', sageDark: '#233B3B', soft: '#E6ECE8', ink: '#2D2D2D', cream: '#FAF8F5' };

  /* ---------- 2. OPSLAAN VAN DE KEUZE ---------- */
  function read() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (!s || s.v !== CONFIG.VERSION) return null;
      if (Date.now() - s.t > CONFIG.MONTHS * 30.4 * 864e5) return null;
      return s;
    } catch (e) { return null; }
  }
  function write(a, m) {
    var s = { v: CONFIG.VERSION, t: Date.now(), analytics: !!a, marketing: !!m };
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* opslag geblokkeerd: dan vragen we het de volgende keer weer */ }
    return s;
  }

  /* ---------- 3. GOOGLE (alleen na toestemming) ---------- */
  var googleOn = !!(CONFIG.GA_ID || CONFIG.ADS_ID);
  var loaded = false, configured = {};
  if (googleOn) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    // standaard alles geweigerd (Google Consent Mode v2)
    gtag('consent', 'default', {
      analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', wait_for_update: 500
    });
  }

  function clearGoogleCookies() {
    var names = document.cookie.split(';').map(function (c) { return c.split('=')[0].trim(); })
      .filter(function (n) { return /^(_ga|_gid|_gat|_gcl_|_gac_)/.test(n); });
    var parts = location.hostname.split('.'), domains = [null, location.hostname];
    for (var i = 0; i < parts.length - 1; i++) domains.push('.' + parts.slice(i).join('.'));
    names.forEach(function (n) {
      domains.forEach(function (d) {
        document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }

  function apply(st) {
    if (!googleOn || !st) return;
    var a = st.analytics, m = st.marketing;
    gtag('consent', 'update', {
      analytics_storage: a ? 'granted' : 'denied',
      ad_storage: m ? 'granted' : 'denied',
      ad_user_data: m ? 'granted' : 'denied',
      ad_personalization: m ? 'granted' : 'denied'
    });
    if (CONFIG.GA_ID) window['ga-disable-' + CONFIG.GA_ID] = !a;
    if ((a || m) && !loaded) {
      loaded = true;
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(CONFIG.GA_ID || CONFIG.ADS_ID);
      document.head.appendChild(s);
      gtag('js', new Date());
    }
    if (a && CONFIG.GA_ID && !configured.ga) { configured.ga = 1; gtag('config', CONFIG.GA_ID); }
    if (m && CONFIG.ADS_ID && !configured.ads) { configured.ads = 1; gtag('config', CONFIG.ADS_ID); }
    if (!a || !m) clearGoogleCookies();    // ingetrokken: bestaande Google-cookies opruimen
  }

  /* ---------- 4. DE MELDING ---------- */
  var css = [
    '.ck-wrap{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:2147483000;display:flex;justify-content:center;pointer-events:none;font-family:inherit;line-height:1.55}',
    '.ck-box{pointer-events:auto;width:100%;max-width:680px;background:#fff;color:' + COLORS.ink + ';border-radius:22px;box-shadow:0 24px 60px -18px rgba(47,79,79,.45),0 0 0 1px rgba(47,79,79,.08);padding:24px;animation:ck-in .5s cubic-bezier(.2,.7,.2,1) both}',
    '.ck-box h2{margin:0 0 6px;font:500 1.25rem Lora,Georgia,serif;color:' + COLORS.sage + '}',
    '.ck-box p{margin:0;font-size:.94rem;color:rgba(45,45,45,.78)}',
    '.ck-box a{color:' + COLORS.sage + ';text-decoration:underline}',
    '.ck-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}',
    '.ck-btn{flex:1 1 150px;appearance:none;cursor:pointer;border:0;border-radius:999px;padding:13px 20px;font-family:inherit;font-weight:600;font-size:.95rem;background:' + COLORS.sage + ';color:#fff;transition:background .2s,transform .2s}',
    '.ck-btn:hover{background:' + COLORS.sageDark + ';transform:translateY(-1px)}',
    '.ck-btn.alt{background:transparent;color:' + COLORS.sage + ';box-shadow:inset 0 0 0 1.5px rgba(47,79,79,.35)}',
    '.ck-btn.alt:hover{background:' + COLORS.soft + '}',
    '.ck-link{appearance:none;background:none;border:0;padding:6px 2px;margin-top:10px;cursor:pointer;font-family:inherit;font-weight:500;font-size:.9rem;color:' + COLORS.sage + ';text-decoration:underline}',
    '.ck-box :focus-visible{outline:2px solid ' + COLORS.sage + ';outline-offset:3px}',
    '.ck-opt{display:flex;gap:16px;align-items:flex-start;justify-content:space-between;padding:14px 0;border-top:1px solid rgba(47,79,79,.12)}',
    '.ck-opt:first-of-type{margin-top:14px}',
    '.ck-opt b{display:block;font-size:.98rem;color:' + COLORS.ink + '}',
    '.ck-opt span.d{display:block;font-size:.86rem;color:rgba(45,45,45,.65)}',
    '.ck-sw{position:relative;flex:none;width:46px;height:26px;margin-top:2px}',
    '.ck-sw input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer;z-index:1}',
    '.ck-sw i{position:absolute;inset:0;border-radius:999px;background:#C9D3D0;transition:background .2s}',
    '.ck-sw i::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .2s}',
    '.ck-sw input:checked+i{background:' + COLORS.sage + '}',
    '.ck-sw input:checked+i::after{transform:translateX(20px)}',
    '.ck-sw input:disabled{cursor:not-allowed}',
    '.ck-sw input:disabled+i{opacity:.55}',
    '.ck-sw input:focus-visible+i{outline:2px solid ' + COLORS.sage + ';outline-offset:3px}',
    '@keyframes ck-in{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}',
    '@media (prefers-reduced-motion:reduce){.ck-box{animation:none}.ck-btn,.ck-sw i,.ck-sw i::after{transition:none}}',
    '@media (max-width:520px){.ck-box{padding:20px}.ck-btn{flex-basis:100%}}'
  ].join('');

  var wrap = null;

  function el(tag, attrs, html) {
    var n = document.createElement(tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (html != null) n.innerHTML = html;
    return n;
  }

  function close() { if (wrap) { wrap.remove(); wrap = null; } }

  function choose(a, m) {
    apply(write(a, m));
    close();
  }

  function open(startInSettings) {
    close();
    var st = read() || { analytics: false, marketing: false };
    if (!document.getElementById('ck-style')) {
      var style = el('style', { id: 'ck-style' }); style.textContent = css; document.head.appendChild(style);
    }
    wrap = el('div', { 'class': 'ck-wrap' });
    var box = el('div', { 'class': 'ck-box', role: 'dialog', 'aria-labelledby': 'ck-title', 'aria-describedby': 'ck-text' });

    var main = el('div', {}, '');
    main.innerHTML =
      '<h2 id="ck-title">Jouw privacy</h2>' +
      '<p id="ck-text">Deze website gebruikt cookies. Noodzakelijke cookies zorgen dat de site werkt. Met jouw toestemming gebruik ik ook cookies van Google voor statistieken en advertenties. Je kunt je keuze altijd aanpassen. Lees meer in de <a href="' + CONFIG.PRIVACY_URL + '">privacyverklaring</a>.</p>' +
      '<div class="ck-row">' +
        '<button type="button" class="ck-btn" data-ck="none">Alleen noodzakelijke</button>' +
        '<button type="button" class="ck-btn" data-ck="all">Alles accepteren</button>' +
      '</div>' +
      '<button type="button" class="ck-link" data-ck="settings">Instellen</button>';

    var set = el('div', { hidden: '' }, '');
    set.innerHTML =
      '<h2 id="ck-title2">Cookie-instellingen</h2>' +
      '<p>Kies welke cookies je wilt toestaan. Je keuze wordt in je browser bewaard.</p>' +
      '<label class="ck-opt"><span><b>Noodzakelijk</b><span class="d">Onthoudt je cookiekeuze en zorgt dat de site werkt. Altijd aan.</span></span><span class="ck-sw"><input type="checkbox" checked disabled><i></i></span></label>' +
      '<label class="ck-opt"><span><b>Statistieken</b><span class="d">Google Analytics: inzicht in hoe de site wordt gebruikt, om hem te verbeteren.</span></span><span class="ck-sw"><input type="checkbox" id="ck-a"><i></i></span></label>' +
      '<label class="ck-opt"><span><b>Marketing</b><span class="d">Google Ads: advertenties meten en tonen.</span></span><span class="ck-sw"><input type="checkbox" id="ck-m"><i></i></span></label>' +
      '<div class="ck-row">' +
        '<button type="button" class="ck-btn" data-ck="save">Voorkeur opslaan</button>' +
        '<button type="button" class="ck-btn" data-ck="all">Alles accepteren</button>' +
      '</div>' +
      '<button type="button" class="ck-link" data-ck="back">Terug</button>';

    box.appendChild(main); box.appendChild(set); wrap.appendChild(box); document.body.appendChild(wrap);
    set.querySelector('#ck-a').checked = !!st.analytics;
    set.querySelector('#ck-m').checked = !!st.marketing;

    function show(view, focus) {
      main.hidden = view !== 'main'; set.hidden = view !== 'set';
      box.setAttribute('aria-labelledby', view === 'main' ? 'ck-title' : 'ck-title2');
      var f = (view === 'main' ? main : set).querySelector('button'); if (f && focus !== false) f.focus({ preventScroll: true });
    }

    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ck]'); if (!b) return;
      var act = b.getAttribute('data-ck');
      if (act === 'none') choose(false, false);
      else if (act === 'all') choose(true, true);
      else if (act === 'save') choose(set.querySelector('#ck-a').checked, set.querySelector('#ck-m').checked);
      else if (act === 'settings') show('set');
      else if (act === 'back') show('main');
    });
    // met Esc terug naar het eerste scherm (als er al een keuze is: sluiten)
    box.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (!set.hidden) show('main'); else if (read()) close();
    });

    show(startInSettings ? 'set' : 'main', !!startInSettings);   // bij de eerste melding geen focus stelen
  }

  /* ---------- 5. START ---------- */
  function init() {
    var st = read();
    if (st) apply(st);
    else if (CONFIG.SHOW_BANNER) open(false);

    // link "Cookie-instellingen" in de footer (wordt automatisch toegevoegd als je hem er niet zelf zet)
    if (!document.querySelector('[data-cookie-settings]')) {
      var priv = document.querySelector('footer a[href*="privacy"]');
      if (priv) {
        var holder = priv.parentElement.tagName === 'P' ? priv.parentElement : priv;
        var p = el('p', {}, '<a href="#" data-cookie-settings class="' + (priv.className || '') + '">Cookie-instellingen</a>');
        holder.insertAdjacentElement('afterend', p);
      }
    }
    document.addEventListener('click', function (e) {
      var l = e.target.closest('[data-cookie-settings]');
      if (l) { e.preventDefault(); open(true); }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
