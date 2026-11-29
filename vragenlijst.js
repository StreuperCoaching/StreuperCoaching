/* ===================================================================
   STREUPER COACHING: vragenlijst "Is het tijd om met iemand te praten?"
   Werkt los van Tailwind en andere scripts.
   Zet op de pagina vlak voor </body>:   <script src="vragenlijst.js" defer></script>
   Elke knop of link met  data-quiz-open  opent de vragenlijst.
   Er wordt niets verstuurd of bewaard: de antwoorden blijven in de browser van de bezoeker.
   =================================================================== */
(function () {
  'use strict';

  /* ---------- 1. INSTELLINGEN ---------- */
  var CONFIG = {
    CONTACT_URL: 'contact.html',     // waar de knop "Plan een kennismakingsgesprek" naartoe gaat
    CONTACT_LABEL: 'Plan een kennismakingsgesprek'
  };

  /* ---------- 2. DE VRAGEN ----------
     Per antwoord: [tekst, punten, (optioneel) kleurstip].
     Pas je een tekst of puntentelling aan? Doe het hier, de uitslag rekent vanzelf mee. */
  var QUESTIONS = [
    { q: 'Hoe voel je je de laatste tijd, over het algemeen?', a: [
      ['Goed, ik zit lekker in mijn vel.', 0, '#5E9C76'],
      ['Wisselend, sommige dagen zijn lastig.', 1, '#E3B64F'],
      ['Vaak gestrest, onrustig of somber.', 2, '#D9904A'],
      ['Ik voel me al langere tijd niet goed.', 3, '#C2574F']] },
    { q: 'Hoeveel invloed hebben je gevoelens op je dagelijks leven?', a: [
      ['Nauwelijks, ik kan alles prima aan.', 0],
      ['Soms merk ik dat het me belemmert.', 1],
      ['Regelmatig beïnvloedt het mijn werk, relaties of energie.', 2],
      ['Het kost me steeds meer moeite om de dag door te komen.', 3]] },
    { q: 'Heb je het gevoel dat je steeds tegen dezelfde dingen aanloopt?', a: [
      ['Nee, meestal kom ik er zelf wel uit.', 0],
      ['Soms, maar ik begrijp meestal waarom.', 1],
      ['Ja, ik blijf in dezelfde patronen hangen.', 2],
      ['Ja, en ik weet niet meer hoe ik eruit moet komen.', 3]] },
    { q: 'Hoe goed lukt het je om hierover met anderen te praten?', a: [
      ['Goed, ik kan open zijn.', 0],
      ['Met vrienden of familie lukt het soms.', 1],
      ['Ik houd veel voor mezelf.', 2],
      ['Ik praat er eigenlijk met niemand over.', 3]] },
    { q: 'Heb je het gevoel dat je er zelf uit moet komen?', a: [
      ['Nee, ik vind hulp vragen heel normaal.', 0],
      ['Een beetje, ik los dingen graag zelf op.', 1],
      ['Ja, ik vind dat ik het zelf moet kunnen.', 2],
      ['Ja, ik vind het moeilijk om hulp nodig te hebben.', 3]] },
    { q: 'Wat houdt je tegen om met een coach of therapeut te praten?', a: [
      ['Eigenlijk niets, ik sta ervoor open.', 0],
      ['Ik weet niet of mijn probleem ernstig genoeg is.', 1],
      ['Ik weet niet wat ik moet vertellen of waar ik moet beginnen.', 1],
      ['Ik ben bang voor wat iemand van mij denkt.', 2],
      ['Ik twijfel of praten wel echt helpt.', 2],
      ['De kosten, tijd of praktische zaken houden me tegen.', 1]] },
    { q: 'Stel dat je met iemand zou praten, wat zou je hopen dat het oplevert?', a: [
      ['Meer rust in mijn hoofd.', 1],
      ['Meer inzicht in mezelf en mijn gedrag.', 1],
      ['Leren omgaan met stress, emoties of onzekerheid.', 1],
      ['Problemen in relaties of privé beter begrijpen.', 1],
      ['Richting vinden in mijn leven.', 1],
      ['Ik weet het eigenlijk niet, maar ik wil me beter voelen.', 1]] },
    { q: 'Wat voelt op dit moment het meest passend?', a: [
      ['Ik wil graag met iemand praten en ontdekken wat mij kan helpen.', 3],
      ['Ik twijfel, maar sta open voor een vrijblijvend kennismakingsgesprek.', 2],
      ['Ik wil eerst zelf een paar dingen proberen.', 1],
      ['Ik ben er nog niet klaar voor, maar wil er wel over nadenken.', 0]] }
  ];

  var HOPES = ['meer rust in je hoofd', 'meer inzicht in jezelf en je gedrag', 'leren omgaan met stress, emoties of onzekerheid',
    'problemen in relaties of privé beter begrijpen', 'richting vinden in je leven', 'je beter voelen'];

  /* ---------- 3. DE UITSLAG ---------- */
  var LEVELS = [
    { max: 5, key: 'groen', label: 'Groen', color: '#5E9C76', title: 'Je kunt voorlopig zelf verder',
      text: 'Je lijkt op dit moment voldoende grip te ervaren. Blijf aandacht besteden aan jezelf en weet dat je altijd iemand kunt inschakelen.',
      todo: 'Blijf aandacht geven aan hoe je je voelt. Wil je toch eens verkennen wat een gesprek jou kan opleveren? Een kennismaking is vrijblijvend.' },
    { max: 10, key: 'blauw', label: 'Blauw', color: '#5B8DB8', title: 'Een gesprek kan je verder helpen',
      text: 'Misschien zijn er dingen waar je tegenaan loopt. Een kennismakingsgesprek kan helpen om helder te krijgen wat je nodig hebt.',
      todo: 'Plan een vrijblijvend kennismakingsgesprek om te ontdekken wat jou kan helpen.' },
    { max: 15, key: 'oranje', label: 'Oranje', color: '#D9904A', title: 'Gun jezelf wat ondersteuning',
      text: 'Je antwoorden laten zien dat je mogelijk behoorlijk wat met je meedraagt. Een gesprek met een coach of therapeut kan een waardevolle stap zijn.',
      todo: 'Plan een kennismakingsgesprek. Samen kijken we wat een passende volgende stap is.' },
    { max: 21, key: 'extra', label: 'Extra aandacht', color: '#C2574F', title: 'Wacht niet te lang met hulp zoeken',
      text: 'Je lijkt op meerdere gebieden tegen dingen aan te lopen. Je hoeft dit niet alleen op te lossen. Ik raad je aan om contact op te nemen met een passende professional.',
      todo: 'Neem contact op, bij mij of bij een andere passende professional, zoals je huisarts. Je hoeft dit niet alleen op te lossen.' }
  ];
  // Vraag 1 of 2 op het hoogste antwoord: altijd professionele ondersteuning adviseren, ongeacht de totaalscore
  var SIGNAL = { key: 'extra', label: 'Extra aandacht', color: '#C2574F', title: 'Wacht niet te lang met hulp zoeken',
    text: 'Je geeft aan dat je je al langere tijd niet goed voelt of dat de dag steeds meer moeite kost. Je hoeft dit niet alleen te dragen. Ik raad je aan om niet te lang te wachten en contact op te nemen met een passende professional.',
    todo: LEVELS[3].todo };

  function getResult(answers) {
    var total = answers.reduce(function (sum, ans, i) { return sum + QUESTIONS[i].a[ans][1]; }, 0);
    var signal = answers[0] === 3 || answers[1] === 3;
    var level = signal ? SIGNAL : LEVELS.filter(function (l) { return total <= l.max; })[0];
    return { score: total, level: level, signal: signal };
  }

  function observations(a) {
    var o = [];
    o.push(['Je voelt je sommige dagen lastig.', 'Je voelt je vaak gestrest, onrustig of somber.', 'Je voelt je al langere tijd niet goed.'][a[0] - 1]);
    o.push(['Je gevoelens belemmeren je soms.', 'Je gevoelens beïnvloeden regelmatig je werk, relaties of energie.', 'Het kost je steeds meer moeite om de dag door te komen.'][a[1] - 1]);
    o.push([null, 'Je blijft in dezelfde patronen hangen.', 'Je loopt steeds tegen dezelfde dingen aan en weet niet meer hoe je eruit moet komen.'][a[2] - 1]);
    o.push([null, 'Je houdt veel voor jezelf.', 'Je praat er met niemand over.'][a[3] - 2]);
    o.push([null, 'Je vindt dat je het zelf moet kunnen.', 'Je vindt het moeilijk om hulp nodig te hebben.'][a[4] - 2]);
    o.push([null, 'Je twijfelt of je probleem ernstig genoeg is.', 'Je weet niet waar je moet beginnen.', 'Je bent bang voor wat iemand van je denkt.',
      'Je twijfelt of praten echt helpt.', 'Kosten, tijd of praktische zaken houden je tegen.'][a[5]]);
    return o.filter(Boolean).slice(0, 3);
  }

  /* ---------- 4. OPMAAK ---------- */
  var C = { sage: '#2F4F4F', dark: '#233B3B', soft: '#E6ECE8', ink: '#2D2D2D' };
  var css = [
    '.vl-ov{position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(35,59,59,.55);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);animation:vl-fade .25s ease both;font-family:inherit;line-height:1.55}',
    '.vl-box{position:relative;width:100%;max-width:560px;max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px);overflow-y:auto;background:#fff;color:' + C.ink + ';border-radius:24px;padding:28px;box-shadow:0 30px 80px -20px rgba(0,0,0,.45);animation:vl-pop .35s cubic-bezier(.2,.7,.2,1) both}',
    '.vl-box h2,.vl-box h3{font-family:Lora,Georgia,serif;font-weight:500;color:' + C.sage + ';margin:0}',
    '.vl-box h2{font-size:1.55rem;line-height:1.2}',
    '.vl-box h3{font-size:1.3rem;line-height:1.3}',
    '.vl-box p{margin:0}',
    '.vl-muted{color:rgba(45,45,45,.68);font-size:.94rem}',
    '.vl-x{position:absolute;top:14px;right:14px;width:40px;height:40px;border:0;border-radius:50%;background:transparent;color:' + C.sage + ';font-size:1.5rem;line-height:1;cursor:pointer}',
    '.vl-x:hover{background:' + C.soft + '}',
    '.vl-bar{height:6px;border-radius:99px;background:' + C.soft + ';overflow:hidden;margin:2px 44px 8px 0}',
    '.vl-bar i{display:block;height:100%;width:0;background:' + C.sage + ';border-radius:99px;transition:width .4s ease}',
    '.vl-step{font-size:.85rem;color:rgba(45,45,45,.62);margin-bottom:18px}',
    '.vl-q{outline:none;margin-bottom:18px}',
    '.vl-list{display:grid;gap:10px;margin:0;padding:0;list-style:none}',
    '.vl-opt{display:flex;align-items:center;gap:14px;width:100%;text-align:left;cursor:pointer;font-family:inherit;font-size:1rem;line-height:1.4;color:' + C.ink + ';background:#fff;border:1.5px solid rgba(47,79,79,.22);border-radius:16px;padding:14px 16px;transition:background .15s,border-color .15s,transform .15s}',
    '.vl-opt:hover{background:' + C.soft + ';border-color:rgba(47,79,79,.5)}',
    '.vl-opt:active{transform:scale(.995)}',
    '.vl-opt[aria-pressed="true"]{background:' + C.soft + ';border-color:' + C.sage + '}',
    '.vl-opt::before{content:"";flex:none;width:20px;height:20px;border-radius:50%;border:1.5px solid rgba(47,79,79,.4);background:var(--dot,#fff);box-sizing:border-box}',
    '.vl-opt[aria-pressed="true"]::before{border-color:' + C.sage + ';box-shadow:inset 0 0 0 4px #fff;background:' + C.sage + '}',
    '.vl-opt[data-dot]::before{border-color:transparent}',
    '.vl-opt[data-dot][aria-pressed="true"]::before{border-color:' + C.sage + ';box-shadow:0 0 0 3px #fff inset}',
    '.vl-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-top:20px}',
    '.vl-btn{display:inline-block;appearance:none;cursor:pointer;border:0;border-radius:999px;padding:13px 24px;font-family:inherit;font-weight:600;font-size:.97rem;text-decoration:none;text-align:center;background:' + C.sage + ';color:#fff;transition:background .2s,transform .2s}',
    '.vl-btn:hover{background:' + C.dark + ';transform:translateY(-1px)}',
    '.vl-btn.alt{background:transparent;color:' + C.sage + ';box-shadow:inset 0 0 0 1.5px rgba(47,79,79,.35)}',
    '.vl-btn.alt:hover{background:' + C.soft + '}',
    '.vl-link{appearance:none;background:none;border:0;padding:8px 4px;cursor:pointer;font-family:inherit;font-weight:500;font-size:.95rem;color:' + C.sage + ';text-decoration:underline}',
    '.vl-tag{display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border-radius:99px;background:' + C.soft + ';font-size:.85rem;font-weight:600;color:' + C.sage + ';margin-bottom:14px}',
    '.vl-tag i{width:12px;height:12px;border-radius:50%;background:var(--c)}',
    '.vl-sec{margin-top:20px}',
    '.vl-sec b{display:block;font-family:Lora,Georgia,serif;font-weight:500;color:' + C.sage + ';font-size:1.1rem;margin-bottom:6px}',
    '.vl-sec ul{margin:0;padding-left:20px}',
    '.vl-sec li+li{margin-top:4px}',
    '.vl-note{margin-top:20px;padding:14px 16px;border-radius:14px;background:#F6F3EE;font-size:.88rem;color:rgba(45,45,45,.8)}',
    '.vl-box :focus-visible,.vl-ov :focus-visible{outline:2px solid ' + C.sage + ';outline-offset:3px}',
    '.vl-slide{animation:vl-slide .3s ease both}',
    '@keyframes vl-fade{from{opacity:0}to{opacity:1}}',
    '@keyframes vl-pop{from{opacity:0;transform:translateY(14px) scale(.98)}to{opacity:1;transform:none}}',
    '@keyframes vl-slide{from{opacity:0;transform:translateX(14px)}to{opacity:1;transform:none}}',
    '@media (prefers-reduced-motion:reduce){.vl-ov,.vl-box,.vl-slide{animation:none}.vl-bar i,.vl-opt,.vl-btn{transition:none}}',
    '@media (max-width:520px){.vl-box{padding:22px 18px;border-radius:20px}.vl-btn{flex:1 1 100%}}'
  ].join('');

  /* ---------- 5. DE VRAGENLIJST ---------- */
  var ov = null, box = null, opener = null, answers = [], idx = -1, prevOverflow = '';

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function ensureStyle() {
    if (document.getElementById('vl-style')) return;
    var s = document.createElement('style'); s.id = 'vl-style'; s.textContent = css; document.head.appendChild(s);
  }

  function focusHeading() {
    var h = box.querySelector('[data-focus]');
    if (h) h.focus({ preventScroll: true });
    box.scrollTop = 0;
  }

  function render() {
    var html = '<button type="button" class="vl-x" data-vl="close" aria-label="Sluiten">&times;</button>';
    if (idx === -1) {
      html += '<div class="vl-slide">' +
        '<h2 id="vl-title" tabindex="-1" data-focus>Is het tijd om met iemand te praten?</h2>' +
        '<p class="vl-muted" style="margin-top:6px">± 2 minuten · 8 vragen · Geen oordeel, geen diagnose</p>' +
        '<p style="margin-top:16px">Soms helpt het om even stil te staan bij hoe je je voelt. Misschien kun je het zelf oplossen, misschien helpt het om met iemand te praten. Deze vragen helpen je ontdekken wat op dit moment bij je past.</p>' +
        '<p class="vl-muted" style="margin-top:12px">Je antwoorden blijven in je eigen browser. Er wordt niets verstuurd of bewaard.</p>' +
        '<div class="vl-row"><button type="button" class="vl-btn" data-vl="start">Start de vragenlijst</button></div>' +
        '<p class="vl-note">Dit is geen diagnose en geen vervanging van professionele hulp. Bij direct gevaar bel je 112. Heb je gedachten aan zelfdoding? Bel of chat met 113 Zelfmoordpreventie (113 of 0800-0113, dag en nacht).</p>' +
        '</div>';
    } else if (idx < QUESTIONS.length) {
      var q = QUESTIONS[idx];
      var opts = q.a.map(function (o, i) {
        return '<li><button type="button" class="vl-opt" data-vl="opt" data-i="' + i + '" aria-pressed="' + (answers[idx] === i) + '"' +
          (o[2] ? ' data-dot style="--dot:' + o[2] + '"' : '') + '>' + esc(o[0]) + '</button></li>';
      }).join('');
      html += '<div class="vl-slide">' +
        '<div class="vl-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + QUESTIONS.length + '" aria-valuenow="' + idx + '" aria-label="Voortgang"><i style="width:' + (idx / QUESTIONS.length * 100) + '%"></i></div>' +
        '<p class="vl-step">Vraag ' + (idx + 1) + ' van ' + QUESTIONS.length + '</p>' +
        '<h3 class="vl-q" id="vl-title" tabindex="-1" data-focus>' + esc(q.q) + '</h3>' +
        '<ul class="vl-list">' + opts + '</ul>' +
        '<div class="vl-row"><button type="button" class="vl-link" data-vl="back">' + (idx === 0 ? 'Terug naar het begin' : 'Vorige vraag') + '</button>' +
        (answers[idx] != null ? '<button type="button" class="vl-btn alt" data-vl="next">Volgende</button>' : '<span></span>') + '</div>' +
        '</div>';
      // de balk vult zich tot de huidige vraag; laat hem na het tekenen een stukje doorlopen
    } else {
      var r = getResult(answers), L = r.level, obs = observations(answers);
      var extra = '';
      if (answers[7] >= 2 && L.key !== 'groen') {
        extra = '<p style="margin-top:10px">Je geeft aan dat je er nog niet klaar voor bent. Dat mag. Mijn advies blijft staan en de deur staat open wanneer jij eraan toe bent.</p>';
      }
      html += '<div class="vl-slide">' +
        '<span class="vl-tag" style="--c:' + L.color + '"><i></i>' + L.label + '</span>' +
        '<h2 id="vl-title" tabindex="-1" data-focus>' + L.title + '</h2>' +
        '<p style="margin-top:10px">' + L.text + '</p>' +
        '<div class="vl-sec"><b>Wat valt op?</b><ul>' +
          (obs.length ? obs.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') : '<li>Je geeft aan dat het op dit moment goed met je gaat.</li>') +
          '<li>Je hoopt op ' + HOPES[answers[6]] + '.</li></ul></div>' +
        '<div class="vl-sec"><b>Wat kun je doen?</b><p>' + L.todo + '</p>' + extra + '</div>' +
        '<div class="vl-row"><a class="vl-btn" href="' + CONFIG.CONTACT_URL + '">' + CONFIG.CONTACT_LABEL + '</a>' +
        '<button type="button" class="vl-link" data-vl="restart">Opnieuw beginnen</button></div>' +
        '<p class="vl-muted" style="margin-top:14px">Score: ' + r.score + ' van 21. Een indicatie, geen diagnose.</p>' +
        '<p class="vl-note">Bij direct gevaar bel je 112. Heb je gedachten aan zelfdoding? Bel of chat met 113 Zelfmoordpreventie (113 of 0800-0113, dag en nacht).</p>' +
        '</div>';
    }
    box.innerHTML = html;
    box.setAttribute('aria-labelledby', 'vl-title');
    focusHeading();
  }

  function answer(i) {
    answers[idx] = i;
    // laat de keuze even zien en ga dan door
    var btns = box.querySelectorAll('.vl-opt');
    for (var k = 0; k < btns.length; k++) btns[k].setAttribute('aria-pressed', String(k === i));
    var at = idx;
    setTimeout(function () { if (ov && idx === at) { idx++; render(); } }, 260);
  }

  function open(from) {
    if (ov) return;
    ensureStyle();
    opener = from || document.activeElement;
    answers = []; idx = -1;
    ov = document.createElement('div'); ov.className = 'vl-ov';
    box = document.createElement('div'); box.className = 'vl-box';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    ov.appendChild(box); document.body.appendChild(ov);
    prevOverflow = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';

    ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(); });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-vl]'); if (!b) return;
      var a = b.getAttribute('data-vl');
      if (a === 'close') close();
      else if (a === 'start') { idx = 0; render(); }
      else if (a === 'opt') answer(parseInt(b.getAttribute('data-i'), 10));
      else if (a === 'next') { idx++; render(); }
      else if (a === 'back') { idx--; render(); }
      else if (a === 'restart') { answers = []; idx = -1; render(); }
    });
    ov.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { close(); return; }
      if (e.key !== 'Tab') return;
      var f = box.querySelectorAll('button,a[href]'); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === box.querySelector('[data-focus]'))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    render();
  }

  function close() {
    if (!ov) return;
    ov.remove(); ov = null; box = null;
    document.documentElement.style.overflow = prevOverflow;
    if (opener && opener.focus) opener.focus({ preventScroll: true });
  }

  /* ---------- 6. START ---------- */
  function init() {
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-quiz-open]');
      if (t) { e.preventDefault(); open(t); }
    });
    if (location.hash === '#vragenlijst') open(null);   // handig voor een link vanaf een andere pagina
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
