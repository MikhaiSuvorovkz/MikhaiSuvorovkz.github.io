/* Haenphi site: renders pages from the game catalog (window.HP.catalog or the admin API). */
(function () {
  'use strict';
  var HP = window.HP || {};
  var UI = HP.i18n.ui, LANGS = HP.i18n.langs, CODES = LANGS.map(function (l) { return l[0]; });
  var BASE_UI = JSON.parse(JSON.stringify(UI));
  var BASE_SITE = HP.site || {};
  var SITE = {};
  var SET = null; /* settings published in the admin («Сайт»), see applySettings */
  try { SET = JSON.parse(localStorage.getItem('hp-set') || 'null'); } catch (e) {}
  var catalog = HP.catalog || { games: [] };
  var BUILT_IN = catalog.games || [];
  var lang = pickLang();
  var app = document.getElementById('app');
  var modalEl = null, lastFocus = null;

  var ICON = {
    play: 'M5 3l14 9-14 9z',
    down: 'M12 5v14M5 12l7 7 7-7',
    globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18',
    chev: 'M6 9l6 6 6-6',
    close: 'M18 6 6 18M6 6l12 12',
    link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
    mail: 'M4 4h16v16H4zM4 6l8 7 8-7',
    back: 'M19 12H5M12 19l-7-7 7-7',
    instagram: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM17.5 6.5h.01',
    discord: 'M8 7.5c2.6-1 5.4-1 8 0M7.5 16.5c3 1.4 6 1.4 9 0M8.5 7 6.5 6C4.6 9 3.8 12.2 4.2 16.6L7.5 18l1-1.8M15.5 7l2-1c1.9 3 2.7 6.2 2.3 10.6L16.5 18l-1-1.8M9.5 12.5h.01M14.5 12.5h.01',
    vk: 'M3 7h3c.5 3 2 5.5 4 6V7h3v4c1.5-.3 3-2 3.5-4h3c-.5 2.5-2 4.5-3.8 5.5 2 .8 3.5 2.5 4.3 4.5h-3.2c-.7-1.6-2-2.8-3.8-3V17h-1C6.5 17 3.5 13 3 7z',
    x: 'M4 4l16 16M20 4 4 20',
    youtube: 'M2.5 7.5c.2-1.5 1.2-2.5 2.7-2.7C7.5 4.5 12 4.5 12 4.5s4.5 0 6.8.3c1.5.2 2.5 1.2 2.7 2.7.3 2 .3 4.5.3 4.5s0 2.5-.3 4.5c-.2 1.5-1.2 2.5-2.7 2.7-2.3.3-6.8.3-6.8.3s-4.5 0-6.8-.3c-1.5-.2-2.5-1.2-2.7-2.7C2.2 14.5 2.2 12 2.2 12s0-2.5.3-4.5zM10 9v6l5-3z',
    tiktok: 'M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 2.5 2.5 4.5 5 5',
    telegram: 'M21 4 3 11l6 2 2 6 3-4 5 4z',
    facebook: 'M15 3h-2a4 4 0 0 0-4 4v3H7v4h2v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h2z',
    apple: 'M12 7.2c-1-1.4-2.9-2-4.4-1.4C5.2 6.8 4.6 10 5.6 13.1c.9 2.9 2.7 5.9 4.4 5.9 1 0 1.3-.6 2-.6s1 .6 2 .6c1.7 0 3.4-2.9 4.4-5.6-1.5-.7-2.5-2.1-2.5-3.8 0-1.3.6-2.4 1.6-3.1-1-1.3-2.5-1.8-3.7-1.5-.7.2-1.3.6-1.8 1.2zM12 7.2c0-2.1 1.3-3.6 3-4.2', 
    hot: 'M12 2c1 4 5 5.5 5 10.5A5 5 0 0 1 7 12.5C7 10 8.5 8.5 9 7c.5 2 1.5 3 2.5 3.5C11.5 7.5 11 5 12 2z',
    update: 'M21 12a9 9 0 0 1-15.5 6.2M3 12A9 9 0 0 1 18.5 5.8M21 4v5h-5M3 20v-5h5',
    'new': 'M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z'
  };
  var SOCIALS = { youtube: 'YouTube', tiktok: 'TikTok', telegram: 'Telegram', facebook: 'Facebook', instagram: 'Instagram', discord: 'Discord', vk: 'VK', x: 'X' };
  var BADGE_TEXT = { hot: 'HOT', update: 'UPDATE', 'new': 'NEW' };
  var STORES = [
    ['googlePlay', 'Google Play'], ['appStore', 'App Store'], ['ruStore', 'RuStore'],
    ['appGallery', 'AppGallery'], ['amazon', 'Amazon'], ['web', null]
  ];

  function ico(name, extra) {
    return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"' + (extra || '') + '><path d="' + ICON[name] + '"/></svg>';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function safeUrl(u) { return typeof u === 'string' && (/^https:\/\//i.test(u) || /^\/[^\/]/.test(u)); }
  function pick(v, d) { return v == null ? d : v; }

  /* Settings published in the admin («Сайт»). Without them the site uses _data/site.json and _data/i18n.json. */
  function applySettings() {
    var s = SET || {}, look = s.look || {}, c = s.contacts || {}, f = s.footer || {};
    UI = JSON.parse(JSON.stringify(BASE_UI));
    var tx = s.texts || {};
    Object.keys(tx).forEach(function (l) {
      if (!UI[l] || !tx[l] || typeof tx[l] !== 'object') return;
      Object.keys(tx[l]).forEach(function (k) { var v = tx[l][k]; if (typeof v === 'string' && v.trim()) UI[l][k] = v; });
    });
    var legacy = BASE_SITE.socials || {};
    SITE = {
      catalogApi: BASE_SITE.catalogApi,
      settingsApi: BASE_SITE.settingsApi,
      email: pick(c.email, BASE_SITE.email),
      showEmail: c.showEmail !== false,
      googlePlayDev: pick(c.googlePlayDev, BASE_SITE.googlePlayDev),
      socials: Array.isArray(c.socials) ? c.socials : Object.keys(legacy).map(function (k) { return { kind: k, url: legacy[k], on: true }; }),
      background: /^(warm|sky|mint|sunset|image)$/.test(look.background) ? look.background : (BASE_SITE.background || 'warm'),
      backgroundImage: look.backgroundImage,
      floaters: look.floaters || BASE_SITE.floaters || 'clouds',
      amount: look.amount || 'normal',
      speed: look.speed || 'normal',
      effects: Array.isArray(look.effects) ? look.effects : [],
      logoUrl: safeUrl(look.logoUrl) ? look.logoUrl : '/assets/site/logo-96.png',
      faviconUrl: safeUrl(look.faviconUrl) ? look.faviconUrl : '',
      heroGame: (s.home && typeof s.home.heroGame === 'string') ? s.home.heroGame : (BASE_SITE.heroGame || ''),
      heroImage: (s.home && safeUrl(s.home.heroImage)) ? s.home.heroImage : '',
      partnersEmail: c.partnersEmail || pick(c.email, BASE_SITE.email),
      partnerApi: BASE_SITE.partnerApi || '/client-api/site/partner-request',
      contactApi: BASE_SITE.contactApi || '/client-api/site/contact',
      soonCard: !(s.partners && s.partners.soonCard === false),
      navContacts: f.contacts !== false,
      footerPrivacy: f.privacy !== false
    };
    if (SITE.background === 'image' && !safeUrl(SITE.backgroundImage)) SITE.background = 'warm';
    var b = document.body;
    b.className = (b.className.replace(/(^|\s)bg-\S+/g, ' ').trim() + ' bg-' + SITE.background).trim();
    b.style.setProperty('--games-bg', SITE.background === 'image' ? 'url("' + SITE.backgroundImage.replace(/["\\]/g, '') + '")' : 'none');
    if (SITE.faviconUrl) {
      document.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"]').forEach(function (l) { l.href = SITE.faviconUrl; l.removeAttribute('type'); });
    }
  }
  applySettings();

  function t(key) { return (UI[lang] && UI[lang][key]) || UI.en[key] || ''; }
  function gt(g, field) {
    var tx = g.texts || {}, en = (tx.en && tx.en[field]) || '';
    return (tx[lang] && tx[lang][field]) || builtInText(g.slug, field, en) || en;
  }
  /* The admin does not send some languages (tr, id): take the translation from _data/games.json,
     but only while the English text it was made from is still the same. */
  function builtInText(slug, field, en) {
    var tx = (BUILT_IN.filter(function (b) { return b.slug === slug; })[0] || {}).texts || {};
    return (en && tx.en && tx.en[field] === en && tx[lang] && tx[lang][field]) || '';
  }
  /* Our policy pages open in the language of the site: /…/privacy-policy/#tr */
  function policyUrl(u) { return /^\/[^#]*$/.test(u || '') ? u + '#' + lang : u; }
  function pickLang() {
    var q = new URLSearchParams(location.search).get('lang');
    if (q && CODES.indexOf(q) >= 0) return q;
    try { var s = localStorage.getItem('hp-lang'); if (s && CODES.indexOf(s) >= 0) return s; } catch (e) {}
    var navs = navigator.languages || [navigator.language || 'en'];
    for (var i = 0; i < navs.length; i++) {
      var c = String(navs[i]).slice(0, 2).toLowerCase();
      if (CODES.indexOf(c) >= 0) return c;
    }
    return 'en';
  }
  function setLang(l) {
    lang = l;
    try { localStorage.setItem('hp-lang', l); } catch (e) {}
    var u = new URL(location.href);
    if (l === 'en') u.searchParams.delete('lang'); else u.searchParams.set('lang', l);
    history.replaceState(null, '', u.pathname + u.search + u.hash);
    render();
  }
  function games() {
    return (catalog.games || []).filter(function (g) { return g.visible !== false; })
      .sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
  }
  function findGame(slug) {
    return games().filter(function (g) { return g.slug === slug; })[0] || null;
  }
  function shortName(n) { return String(n).split(':')[0]; }
  function badgeHtml(g, asButton) {
    if (!g.badge || !BADGE_TEXT[g.badge]) return '';
    var inner = ico(g.badge) + BADGE_TEXT[g.badge];
    if (asButton) return '<button type="button" class="badge b-' + g.badge + '" data-open="' + esc(g.slug) + '" data-tab="' + (g.badge === 'update' && gt(g, 'news') ? 'news' : 'about') + '">' + inner + '</button>';
    return '<span class="badge b-' + g.badge + '" style="cursor:default">' + inner + '</span>';
  }
  function storesHtml(g, all) {
    var s = g.stores || {}, out = '';
    STORES.forEach(function (st, i) {
      var url = s[st[0]];
      if (!url) return;
      if (!all && i > 0) return;
      var label = st[1] || t('web');
      var icon = st[0] === 'googlePlay' ? ico('play') : (st[0] === 'web' ? ico('globe') : '');
      out += '<a class="store' + (i === 0 ? ' main' : '') + '" href="' + esc(url) + '" target="_blank" rel="noopener">' + icon + esc(label) + '</a>';
    });
    return out;
  }

  /* ---------- header ---------- */
  function headerHtml() {
    var home = HP.page === 'home';
    var nav = '<a class="navlink" href="' + (home ? '#games' : '/' + langQs() + '#games') + '">' + esc(t('navGames')) + '</a>' +
      (SITE.navContacts ? '<a class="navlink" href="#contacts">' + esc(t('navContacts')) + '</a>' : '') +
      '<a class="navlink" href="/partners/' + langQs() + '">' + esc(t('pubs')) + '</a>';
    var cur = LANGS.filter(function (l) { return l[0] === lang; })[0];
    var menu = LANGS.map(function (l) {
      return '<button type="button" role="menuitemradio" aria-checked="' + (l[0] === lang) + '" class="lgi' + (l[0] === lang ? ' on' : '') + '" data-lang="' + l[0] + '"><span>' + esc(l[1]) + '</span><small>' + l[0].toUpperCase() + '</small></button>';
    }).join('');
    return '<header class="wrap top">' +
      '<a class="brand" href="/' + langQs() + '"><img src="' + esc(SITE.logoUrl) + '" alt="" width="44" height="44"><span>Haenphi</span></a>' +
      '<nav class="nav" aria-label="Menu">' + nav +
      '<div class="langdd"><button type="button" class="lang" id="langbtn" aria-haspopup="true" aria-expanded="false" aria-label="' + esc(t('language')) + '">' + ico('globe') + esc(cur[1]) + ico('chev', ' style="width:14px;height:14px"') + '</button>' +
      '<div class="langmenu" id="langmenu" role="menu" hidden>' + menu + '</div></div>' +
      '</nav></header>';
  }
  function langQs() { return lang === 'en' ? '' : '?lang=' + lang; }

  function fliesHtml() {
    var pos = [[12, 70, 0], [28, 82, 2.2], [44, 64, 4.1], [62, 78, 1.3], [78, 60, 3.4], [88, 84, 5.2]];
    return pos.map(function (p) { return '<span class="fly" style="left:' + p[0] + '%;top:' + p[1] + '%;animation-delay:' + p[2] + 's"></span>'; }).join('');
  }

  /* ---------- floaters behind the game grid ---------- */
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function floatersHtml() {
    var kind = SITE.floaters || 'clouds', out = '';
    var n = { few: 5, normal: 9, many: 15 }[SITE.amount] || 9;
    var sp = { slow: 1.6, normal: 1, fast: 0.6 }[SITE.speed] || 1;
    var fx = SITE.effects.filter(function (e) { return e && e.id === kind; })[0];
    if (fx) return customFloatersHtml(fx, n, sp);
    for (var i = 0; i < n; i++) {
      var a = rnd(i + 1), b = rnd(i + 7), c = rnd(i + 13);
      if (kind === 'clouds') {
        var w = 120 + Math.round(a * 180), dur = Math.round((80 + c * 60) * sp);
        out += '<span class="cloud" style="width:' + w + 'px;height:' + Math.round(w * .5) + 'px;top:' + Math.round(10 + b * 1100) + 'px;animation-duration:' + dur + 's;animation-delay:-' + Math.round((i / n + rnd(i + 29) * .5 / n) * dur) + 's;opacity:' + (.7 + c * .3).toFixed(2) + '">' +
          '<svg viewBox="0 0 220 110" style="transform:scaleX(' + (rnd(i + 41) > .5 ? -1 : 1) + ')"><defs><linearGradient id="cg' + i + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#FFFFFF"/><stop offset="1" stop-color="#DCE9F4"/></linearGradient></defs>' +
          '<path fill="url(#cg' + i + ')" d="M40 100c-20 0-32-14-32-30s14-30 32-28c4-18 22-30 42-26 10-14 30-20 48-12 14-10 36-6 46 10 22-2 38 14 36 34 14 4 22 16 20 30-2 14-14 22-28 22z"/></svg></span>';
      } else if (kind === 'fireflies') {
        out += '<span class="fly2" style="left:' + Math.round(a * 96) + '%;top:' + Math.round(5 + b * 90) + '%;animation-duration:' + Math.round((7 + c * 5) * sp) + 's;animation-delay:-' + Math.round(a * 10) + 's"></span>';
      } else if (kind === 'leaves') {
        out += '<span class="leaf" style="left:' + Math.round(a * 96) + '%;width:' + Math.round(18 + b * 22) + 'px;height:' + Math.round(18 + b * 22) + 'px;animation-duration:' + Math.round((16 + c * 12) * sp) + 's;animation-delay:-' + Math.round(a * 25) + 's;color:' + ['#7FB77E', '#E3A23B', '#C9692E', '#5E9C6B'][i % 4] + '"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M20 3C10 3 4 9 4 17c0 1.5.3 2.7.7 3.7C6 15 10 11 15 9c-4 3-7 7-8.5 12 1 .2 2 .3 3 .3 7 0 11-6 10.5-18.3z"/></svg></span>';
      } else if (kind === 'snow') {
        var arm = 'M12 12V2M12 5.5 9.6 3.4M12 5.5l2.4-2.1M12 8.6 9.9 6.9M12 8.6l2.1-1.7';
        var sw = Math.round(22 + b * 26);
        out += '<span class="flake" style="left:' + Math.round(a * 98) + '%;width:' + sw + 'px;height:' + sw + 'px;opacity:' + (.7 + c * .3).toFixed(2) + ';animation-duration:' + Math.round((14 + c * 12) * sp) + 's;animation-delay:-' + Math.round(a * 25) + 's"><svg viewBox="0 0 24 24">' +
          [0, 60, 120, 180, 240, 300].map(function (r) { return '<path transform="rotate(' + r + ' 12 12)" d="' + arm + '"/>'; }).join('') + '</svg></span>';
      }
    }
    return '<div class="floaters" aria-hidden="true">' + out + '</div>';
  }

  /* Own effect from PNG pictures uploaded in the admin: they take turns, move as chosen there. */
  function customFloatersHtml(fx, n, sp) {
    var imgs = (fx.images || []).filter(safeUrl);
    if (!imgs.length) return '';
    var motion = /^(side|fall|rise|twinkle)$/.test(fx.motion) ? fx.motion : 'side';
    var base = { s: 28, m: 44, l: 68 }[fx.size] || 44;
    var cls = 'fx fx-' + motion + (fx.spin ? ' spin' : '') + (fx.translucent ? ' half' : '') + (fx.hideOnPhone ? ' nophone' : '');
    var durs = { side: [60, 50], fall: [16, 12], rise: [18, 12], twinkle: [3, 3] }[motion];
    var out = '';
    for (var i = 0; i < n; i++) {
      var a = rnd(i + 1), b = rnd(i + 7), c = rnd(i + 13);
      var size = Math.round(base * (0.75 + b * 0.5)), dur = Math.round((durs[0] + c * durs[1]) * sp * 10) / 10;
      var pos = motion === 'side' ? 'top:' + Math.round(10 + b * 1100) + 'px' :
        motion === 'twinkle' ? 'left:' + Math.round(a * 96) + '%;top:' + Math.round(4 + b * 92) + '%' : 'left:' + Math.round(a * 96) + '%';
      out += '<span class="' + cls + '" style="' + pos + ';width:' + size + 'px;height:' + size + 'px;animation-duration:' + dur + 's;animation-delay:-' + Math.round(a * dur * 10) / 10 + 's">' +
        '<img src="' + esc(imgs[i % imgs.length]) + '" alt="" loading="lazy"></span>';
    }
    return '<div class="floaters" aria-hidden="true">' + out + '</div>';
  }

  /* ---------- cards ---------- */
  function cardHtml(g, big, i) {
    var cls = 'gcard' + (big ? ' big ring-' + g.badge : '');
    var note = big && gt(g, 'note') ? '<p class="gnote note-' + g.badge + '">' + esc(gt(g, 'note')) + '</p>' : '';
    return '<div class="' + cls + '" style="animation-delay:' + (i * 0.08).toFixed(2) + 's">' +
      (big ? badgeHtml(g, true) : '') +
      '<button type="button" class="gopen" data-open="' + esc(g.slug) + '" aria-label="' + esc(g.name) + '">' +
      '<span class="gart"><img src="' + esc(g.cover) + '" alt="" loading="lazy" width="1024" height="500"></span>' +
      '<span class="gbody"><img class="gicon" src="' + esc(g.icon) + '" alt="" loading="lazy" width="76" height="76">' +
      '<span class="gname">' + esc(g.name) + '</span><span class="gwhy">' + esc(gt(g, 'why')) + '</span>' + note + '</span></button>' +
      '<div class="gstores">' + storesHtml(g, false) + '</div></div>';
  }

  /* ---------- contacts and footer ---------- */
  function contactsHtml() {
    var links = '';
    if (SITE.email && SITE.showEmail) links += '<a class="social" href="mailto:' + esc(SITE.email) + '" data-mail="' + esc(SITE.email) + '">' + ico('mail') + esc(SITE.email) + '</a>';
    (SITE.socials || []).forEach(function (s) {
      if (!s || s.on === false || !SOCIALS[s.kind] || !/^https:\/\//i.test(s.url || '')) return;
      links += '<a class="social" href="' + esc(s.url) + '" target="_blank" rel="noopener">' + ico(s.kind) + SOCIALS[s.kind] + '</a>';
    });
    if (/^https:\/\//i.test(SITE.googlePlayDev || '')) links += '<a class="social" href="' + esc(SITE.googlePlayDev) + '" target="_blank" rel="noopener">' + ico('play') + esc(t('devPage')) + '</a>';
    return '<section class="contacts" id="contacts">' +
      '<img class="contacts-bg" src="/assets/site/games/horse-cover.webp" alt="" loading="lazy">' +
      '<div class="contacts-shade"></div><div class="wrap">' +
      '<h2 class="h-font rv sec-title" style="font-size:44px">' + esc(t('contactsTitle')) + '</h2>' +
      '<p class="contacts-lead">' + esc(t('contactsLead')) + '</p>' +
      '<div class="socials">' + links + '</div>' +
      '<div class="foot"><p>© ' + new Date().getFullYear() + ' Haenphi</p><nav><a href="/' + langQs() + '#games">' + esc(t('navGames')) + '</a><a href="/partners/' + langQs() + '">' + esc(t('pubs')) + '</a>' + (SITE.footerPrivacy ? '<a href="/privacy/' + langQs() + '">' + esc(t('privacy')) + '</a>' : '') + '</nav></div>' +
      '</div></section>';
  }

  /* Big store buttons: Google Play, and App Store once the game has that link. */
  function storeCtas(g) {
    var st = (g && g.stores) || {}, out = '';
    if (safeUrl(st.googlePlay)) out += '<a class="cta gold" href="' + esc(st.googlePlay) + '" target="_blank" rel="noopener">' + ico('play') + 'Google Play</a>';
    if (safeUrl(st.appStore)) out += '<a class="cta gold" href="' + esc(st.appStore) + '" target="_blank" rel="noopener">' + ico('apple') + 'App Store</a>';
    return out;
  }

  /* ---------- pages ---------- */
  function renderHome() {
    var list = games();
    var heroGame = (SITE.heroGame && findGame(SITE.heroGame)) || list.filter(function (g) { return g.badge === 'new'; })[0] || list[0];
    var heroImg = SITE.heroImage || (heroGame ? ((heroGame.slug === 'deer' && '/assets/site/hero.webp') || (heroGame.shots && heroGame.shots[0]) || heroGame.cover) : '/assets/site/hero.webp');
    var feat = list.filter(function (g) { return g.badge; });
    var rest = list.filter(function (g) { return !g.badge; });
    var heroBadge = heroGame && heroGame.badge ? '<span class="badge b-' + heroGame.badge + ' static" style="animation:rise .7s ease both">' + ico(heroGame.badge) + BADGE_TEXT[heroGame.badge] + ' · ' + esc(shortName(heroGame.name)) + '</span>' :
      (heroGame ? '<span class="badge static hero-name" style="animation:rise .7s ease both">' + esc(shortName(heroGame.name)) + '</span>' : '');
    var heroCta = storeCtas(heroGame);
    var html = '<section class="hero" id="top"><img class="hero-img" src="' + esc(heroImg) + '" alt="" fetchpriority="high"><div class="hero-shade"></div>' + fliesHtml() +
      headerHtml() +
      '<div class="wrap hero-body">' + heroBadge +
      '<h1 class="h-font hero-title">' + esc(t('title')) + '</h1>' +
      '<p class="hero-lead">' + esc(t('lead')) + '</p>' +
      '<div class="hero-ctas">' + heroCta + '<a class="cta glass" href="#games">' + esc(t('allGames')) + ico('down') + '</a></div></div></section>' +
      '<section class="games" id="games">' + floatersHtml() + '<div class="wrap stack">';
    if (feat.length) {
      html += '<div class="sec-head"><p class="eyebrow warm">' + esc(t('featEyebrow')) + '</p><h2 class="h-font rv sec-title">' + esc(t('featTitle')) + '</h2></div>' +
        '<div class="grid-feat">' + feat.map(function (g, i) { return cardHtml(g, true, i); }).join('') + '</div>';
    }
    html += '<div class="sec-head' + (feat.length ? ' mt40' : '') + '"><p class="eyebrow">' + esc(t('allEyebrow')) + '</p><h2 class="h-font rv sec-title">' + esc(t(feat.length ? 'allTitle' : 'allEyebrow')) + '</h2></div>' +
      '<div class="grid-all">' + rest.map(function (g, i) { return cardHtml(g, false, i); }).join('') + '</div>' +
      '</div></section>' + contactsHtml();
    app.innerHTML = html;
  }

  function renderGame() {
    var g = findGame(HP.slug);
    if (!g) return renderNotFound();
    document.title = g.name + ' | Haenphi';
    var news = gt(g, 'news');
    var shots = (g.shots || []).map(function (s, i) {
      return '<button type="button" data-zoom="' + esc(s) + '" aria-label="' + esc(t('screens')) + ' ' + (i + 1) + '"><img src="' + esc(s) + '" alt="" loading="lazy" width="1280" height="720"></button>';
    }).join('');
    var url = 'haenphi.com/' + g.slug;
    var heroImg = (g.shots && g.shots[0]) || g.cover;
    app.innerHTML = '<section class="ghero" id="top"><img class="hero-img" src="' + esc(heroImg) + '" alt=""><div class="hero-shade"></div>' + fliesHtml() +
      headerHtml() +
      '<div class="wrap ghero-body">' + (g.badge ? '<span class="badge b-' + g.badge + ' static">' + ico(g.badge) + BADGE_TEXT[g.badge] + '</span>' : '') +
      '<div class="ghero-head"><img src="' + esc(g.icon) + '" alt="" width="112" height="112"><h1 class="h-font">' + esc(g.name) + '</h1></div>' +
      '<p class="hero-lead">' + esc(gt(g, 'description')) + '</p>' +
      '<div class="hero-ctas">' + storeCtas(g) +
      '<a class="cta glass" href="/' + langQs() + '#games">' + ico('back') + esc(t('back')) + '</a></div></div></section>' +
      '<section class="gpage"><div class="wrap">' +
      '<div class="card"><h2 class="h-font">' + esc(t('whyTitle')) + '</h2><p class="muted">' + esc(gt(g, 'why')) + '</p>' +
      '<div style="display:flex;flex-wrap:wrap;gap:10px">' + storesHtml(g, true) + '</div>' +
      '<p class="small">' + esc(t('storesNote')) + ' <a href="' + esc(policyUrl(g.privacyUrl)) + '" style="font-weight:700">' + esc(t('policy')) + '</a></p>' +
      '<div class="linkrow">' + ico('link', ' style="color:#1F5C45"') + '<a href="/' + esc(g.slug) + '/">' + esc(url) + '</a><button type="button" class="copybtn" data-copy="https://' + esc(url) + '">' + esc(t('copyLink')) + '</button></div></div>' +
      (news ? '<div class="card"><h2 class="h-font">' + esc(t('newsTitle')) + '</h2><p class="muted">' + esc(news) + '</p></div>' : '') +
      (shots ? '<div class="card"><h2 class="h-font">' + esc(t('screens')) + '</h2><div class="shots">' + shots + '</div></div>' : '') +
      '</div></section>' + contactsHtml();
  }

  function renderPrivacy() {
    var items = games().map(function (g) {
      return '<a class="store" href="' + esc(policyUrl(g.privacyUrl)) + '"><img src="' + esc(g.icon) + '" alt="" width="28" height="28" style="border-radius:8px">' + esc(g.name) + '</a>';
    }).join('');
    items += '<a class="store" href="' + policyUrl('/unimix-studio/privacy-policy/') + '">UNIMIX STUDIO</a>';
    app.innerHTML = '<section class="ghero" id="top"><div class="hero-shade"></div>' + headerHtml() +
      '<div class="wrap ghero-body"><h1 class="h-font">' + esc(t('privacy')) + '</h1></div></section>' +
      '<section class="gpage"><div class="wrap"><div class="card"><div style="display:flex;flex-wrap:wrap;gap:10px">' + items + '</div></div></div></section>' + contactsHtml();
  }

  function renderNotFound() {
    app.innerHTML = '<section class="ghero notfound" id="top"><img class="hero-img" src="/assets/site/hero.webp" alt=""><div class="hero-shade"></div>' + headerHtml() +
      '<div class="wrap ghero-body"><h1 class="h-font">' + esc(t('notFound')) + '</h1><p class="hero-lead">' + esc(t('notFoundLead')) + '</p>' +
      '<div class="hero-ctas"><a class="cta gold" href="/' + langQs() + '#games">' + esc(t('allGames')) + '</a></div></div></section>';
  }

  /* ---------- for publishers: /partners/ ---------- */
  function webGames() { return games().filter(function (g) { return g.stores && /^https:\/\//i.test(g.stores.web || ''); }); }
  function renderPartners() {
    var list = webGames();
    var cards = list.map(function (g, i) {
      return '<div class="gcard" style="animation-delay:' + (i * 0.08).toFixed(2) + 's">' +
        '<span class="gart"><img src="' + esc(g.cover) + '" alt="" loading="lazy" width="1024" height="500"></span>' +
        '<span class="gbody"><img class="gicon" src="' + esc(g.icon) + '" alt="" loading="lazy" width="76" height="76"><span class="gname">' + esc(g.name) + '</span>' +
        '<span class="chips"><span>' + esc(t('p_land')) + '</span><span>' + esc(t('p_adsRem')) + '</span><span>' + esc(t('p_cpRem')) + '</span></span></span>' +
        '<div class="gstores"><a class="store main" href="' + esc(g.stores.web) + '" target="_blank" rel="noopener">' + ico('play') + esc(t('p_play')) + '</a>' +
        '<button type="button" class="store" data-embed="' + esc(g.slug) + '">Embed</button>' +
        '<button type="button" class="store" data-pform="' + esc(g.slug) + '">' + esc(t('p_req')) + '</button></div></div>';
    }).join('');
    if (SITE.soonCard || !list.length) {
      cards += '<div class="gcard soon' + (list.length ? '' : ' wide') + '"><div class="soon-body"><p class="gname">' + esc(t('p_soonH')) + '</p><p class="gwhy">' + esc(t('p_soonP')) + '</p>' +
        '<button type="button" class="cta gold" data-pform="">' + ico('mail') + esc(t('p_contact')) + '</button></div></div>';
    }
    var chips = list.length ? [list.length + ' ' + t(list.length === 1 ? 'p_game1' : 'p_gameN'), t('p_s2'), t('p_s3'), t('p_s4'), t('p_s5')] : [t('p_s0'), t('p_s4'), t('p_s5')];
    app.innerHTML = '<section class="ghero" id="top"><img class="hero-img" src="/assets/site/games/wolf-shot1.webp" alt=""><div class="hero-shade"></div>' + headerHtml() +
      '<div class="wrap ghero-body"><span class="badge static b-new">' + ico('new') + esc(t('pubs')) + '</span>' +
      '<h1 class="h-font">' + esc(t('p_h1')) + '</h1><p class="hero-lead">' + esc(t('p_sub')) + '</p>' +
      '<div class="chips light">' + chips.map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</div>' +
      '<div class="hero-ctas"><button type="button" class="cta gold" data-pform="">' + ico('mail') + esc(t('p_writeBtn')) + '</button>' +
      '<a class="cta glass" href="/' + langQs() + '#games">' + ico('back') + esc(t('back')) + '</a></div></div></section>' +
      '<section class="games" id="games">' + floatersHtml() + '<div class="wrap stack"><div class="grid-all">' + cards + '</div>' +
      '<div class="card pcta"><div><h2 class="h-font">' + esc(t('p_ctaH')) + '</h2><p class="muted">' + esc(t('p_ctaP')) + '</p></div>' +
      '<div class="pcta-act"><button type="button" class="cta gold" data-pform="">' + ico('mail') + esc(t('p_writeBtn')) + '</button>' +
      (SITE.partnersEmail ? '<p class="small">' + esc(t('p_orDirect')) + ' <a href="mailto:' + esc(SITE.partnersEmail) + '" data-mail="' + esc(SITE.partnersEmail) + '" style="font-weight:700">' + esc(SITE.partnersEmail) + '</a>' + telegramLink() + '</p>' : '') +
      '</div></div></div></section>' + contactsHtml();
  }
  function telegramLink() {
    var tg = (SITE.socials || []).filter(function (s) { return s && s.kind === 'telegram' && s.on !== false && /^https:\/\//i.test(s.url || ''); })[0];
    return tg ? ' · <a href="' + esc(tg.url) + '" target="_blank" rel="noopener" style="font-weight:700">Telegram</a>' : '';
  }
  function mailModal(addr) {
    openModal('<form class="dlg-body cform" style="padding-top:30px" novalidate data-addr="' + esc(addr) + '"><div class="dlg-head" style="align-items:center"><span class="mailico">' + ico('mail') + '</span><h3 class="h-font">' + esc(t('mailTitle')) + '</h3></div>' +
      '<p class="muted">' + esc(t('mailLead')) + '</p>' +
      '<label class="fld">' + esc(t('m_name')) + '<input name="name" autocomplete="name" maxlength="120"></label>' +
      '<label class="fld">' + esc(t('m_email')) + '<input name="email" type="email" autocomplete="email" maxlength="200" required></label>' +
      '<input name="website" tabindex="-1" autocomplete="off" class="hp-field" aria-hidden="true">' +
      '<label class="fld">' + esc(t('m_msg')) + '<textarea name="message" rows="5" maxlength="3000" required></textarea></label>' +
      '<p class="ferr" role="alert" hidden></p>' +
      '<button type="submit" class="cta gold" style="align-self:flex-start">' + ico('mail') + esc(t('m_send')) + '</button>' +
      '<div class="linkrow"><span class="small" style="font-size:14px">' + esc(t('m_orMail')) + '</span><span class="mailaddr">' + esc(addr) + '</span><button type="button" class="copybtn" data-copy="' + esc(addr) + '" data-copy-label="p_copy">' + esc(t('p_copy')) + '</button></div>' +
      (HP.page !== 'partners' ? '<p class="small"><a href="/partners/' + langQs() + '" style="font-weight:700">' + esc(t('pubs')) + '</a></p>' : '') +
      '</form>', t('mailTitle'));
  }
  function submitContact(form) {
    var err = form.querySelector('.ferr');
    var val = function (n) { var f = form.elements[n]; return f ? String(f.value || '').trim() : ''; };
    var data = { name: val('name'), email: val('email'), message: val('message'), website: val('website'), lang: lang, page: location.pathname };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) || !data.message) { err.textContent = t('m_need'); err.hidden = false; return; }
    err.hidden = true;
    var btn = form.querySelector('[type=submit]'); btn.disabled = true;
    var addr = form.getAttribute('data-addr');
    var viaMail = function () {
      location.href = 'mailto:' + addr + '?subject=' + encodeURIComponent('Haenphi: ' + (data.name || data.email)) + '&body=' + encodeURIComponent(data.message + '\n\n' + (data.name ? data.name + '\n' : '') + data.email);
      sentModal('m_mailOpened');
    };
    if (!window.fetch || !SITE.contactApi) return viaMail();
    fetch(SITE.contactApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), credentials: 'omit' })
      .then(function (r) {
        if (r.ok) return sentModal('m_sentP', 'm_sentH');
        if (r.status === 400) return r.json().then(function (j) { err.textContent = (j && j.field === 'email') ? t('m_need') : ((j && j.message) || t('m_need')); err.hidden = false; btn.disabled = false; }, function () { viaMail(); });
        viaMail();
      }, viaMail);
  }
  function formModal(slug) {
    var g = slug ? findGame(slug) : null;
    var checks = g ? '' : '<fieldset class="fset"><legend>' + esc(t('p_fGames')) + '</legend><div class="chkgrid">' + games().map(function (x) {
      return '<label class="chk"><input type="checkbox" name="games" value="' + esc(x.name) + '"><img src="' + esc(x.icon) + '" alt="" width="28" height="28"><span>' + esc(x.name) + '</span></label>';
    }).join('') + '</div><p class="small">' + esc(t('p_gamesHint')) + '</p></fieldset>';
    var needs = '<fieldset class="fset"><legend>' + esc(t('p_fNeed')) + '</legend><div class="chkgrid">' + ['n1', 'n2', 'n3', 'n4', 'n5'].map(function (k) {
      return '<label class="chk"><input type="checkbox" name="needs" value="' + esc(t('p_' + k)) + '"><span>' + esc(t('p_' + k)) + '</span></label>';
    }).join('') + '</div></fieldset>';
    openModal('<form class="dlg-body pform" style="padding-top:30px" novalidate' + (g ? ' data-game="' + esc(g.name) + '"' : '') + '>' +
      (g ? '<div class="dlg-head" style="align-items:center"><img class="gicon" src="' + esc(g.icon) + '" alt="" style="margin-top:0;width:64px;height:64px"><div><h3 class="h-font" style="padding:0">' + esc(g.name) + '</h3><p class="small">by Haenphi</p></div></div>' : '') +
      '<h3 class="h-font">' + esc(t(g ? 'p_mReq' : 'p_mContact')) + '</h3><p class="muted">' + esc(t('p_formP')) + '</p>' +
      '<label class="fld">' + esc(t('p_fName')) + '<input name="name" autocomplete="name" maxlength="120" required></label>' +
      '<label class="fld">Email<input name="email" type="email" autocomplete="email" maxlength="200" required></label>' +
      '<label class="fld">' + esc(t('p_fCompany')) + '<input name="company" autocomplete="organization" maxlength="200"></label>' +
      '<input name="website" tabindex="-1" autocomplete="off" class="hp-field" aria-hidden="true">' +
      checks + needs +
      '<label class="fld">' + esc(t('p_fMsg')) + '<textarea name="message" rows="4" maxlength="3000"></textarea></label>' +
      '<p class="ferr" role="alert" hidden></p>' +
      '<button type="submit" class="cta gold" style="align-self:flex-start">' + esc(t('p_send')) + '</button>' +
      (SITE.partnersEmail ? '<div class="linkrow"><span class="small" style="font-size:14px">' + esc(t('p_orDirect')) + '</span><span class="mailaddr">' + esc(SITE.partnersEmail) + '</span><button type="button" class="copybtn" data-copy="' + esc(SITE.partnersEmail) + '" data-copy-label="p_copy">' + esc(t('p_copy')) + '</button>' + telegramLink() + '</div>' : '') +
      '</form>', t(g ? 'p_mReq' : 'p_mContact'));
  }
  function sentModal(textKey, headKey) {
    headKey = headKey || 'p_sentH';
    openModal('<div class="dlg-body" style="padding-top:30px;align-items:flex-start"><span class="mailico ok">✓</span><h3 class="h-font">' + esc(t(headKey)) + '</h3><p class="muted">' + esc(t(textKey)) + '</p>' +
      '<button type="button" class="cta gold" data-close>' + esc(t('p_done')) + '</button></div>', t(headKey));
  }
  function submitForm(form) {
    var err = form.querySelector('.ferr');
    var val = function (n) { var f = form.elements[n]; return f ? String(f.value || '').trim() : ''; };
    var all = function (n) { return Array.prototype.slice.call(form.querySelectorAll('input[name="' + n + '"]:checked')).map(function (i) { return i.value; }); };
    var data = { name: val('name'), email: val('email'), company: val('company'), message: val('message'), website: val('website'), lang: lang,
      games: form.getAttribute('data-game') ? [form.getAttribute('data-game')] : all('games'), needs: all('needs') };
    if (!data.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) { err.textContent = t('p_needEmail'); err.hidden = false; return; }
    err.hidden = true;
    var btn = form.querySelector('[type=submit]'); btn.disabled = true;
    var viaMail = function () {
      var body = [data.name + (data.company ? ' (' + data.company + ')' : ''), data.email, '',
        data.games.length ? 'Games: ' + data.games.join(', ') : '', data.needs.length ? 'Needs: ' + data.needs.join(', ') : '', '', data.message].join('\n').replace(/\n{3,}/g, '\n\n');
      location.href = 'mailto:' + SITE.partnersEmail + '?subject=' + encodeURIComponent('Haenphi: request from ' + data.name) + '&body=' + encodeURIComponent(body);
      sentModal('p_mailOpened');
    };
    if (!window.fetch || !SITE.partnerApi) return viaMail();
    fetch(SITE.partnerApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), credentials: 'omit' })
      .then(function (r) {
        if (r.ok) return sentModal('p_sentP');
        if (r.status === 400) return r.json().then(function (j) { err.textContent = (j && j.message) || t('p_needEmail'); err.hidden = false; btn.disabled = false; }, function () { viaMail(); });
        viaMail();
      }, viaMail);
  }
  function embedModal(slug) {
    var g = findGame(slug);
    if (!g || !g.stores || !g.stores.web) return;
    var code = '<iframe src="' + g.stores.web + '" width="960" height="600" allow="fullscreen; autoplay"></iframe>';
    openModal('<div class="dlg-body" style="padding-top:30px"><div class="dlg-head" style="align-items:center"><img class="gicon" src="' + esc(g.icon) + '" alt="" style="margin-top:0;width:64px;height:64px"><h3 class="h-font">' + esc(t('p_mEmbed')) + '</h3></div>' +
      '<p class="muted">' + esc(t('p_embP')) + '</p><pre class="code">' + esc(code) + '</pre>' +
      '<button type="button" class="copybtn" style="align-self:flex-start" data-copy="' + esc(code) + '" data-copy-label="p_copyCode">' + esc(t('p_copyCode')) + '</button>' +
      '<p class="small">' + esc(t('p_embNeed')) + ' <button type="button" class="linkbtn" data-pform="' + esc(g.slug) + '">' + esc(t('p_contact')) + '</button></p></div>', t('p_mEmbed'));
  }

  /* ---------- modal ---------- */
  function openModal(html, label) {
    closeModal();
    lastFocus = document.activeElement;
    modalEl = document.createElement('div');
    modalEl.className = 'modal';
    modalEl.innerHTML = '<div class="mwrap"><button type="button" class="closebtn mclose" data-close aria-label="' + esc(t('close')) + '">' + ico('close') + '</button>' +
      '<div class="dialog" role="dialog" aria-modal="true" aria-label="' + esc(label) + '">' + html + '</div></div>';
    document.body.appendChild(modalEl);
    document.body.classList.add('locked');
    modalEl.querySelector('.mclose').focus();
  }
  function closeModal() {
    if (!modalEl) return;
    modalEl.remove(); modalEl = null;
    document.body.classList.remove('locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function gameModal(slug, tab) {
    var g = findGame(slug);
    if (!g) return;
    var news = gt(g, 'news');
    if (!news) tab = 'about';
    var url = 'haenphi.com/' + g.slug;
    var html = '<div class="dlg-art"><img src="' + esc(g.cover) + '" alt="">' + badgeHtml(g, false) + '</div>' +
      '<div class="dlg-body"><div class="dlg-head"><img class="gicon" src="' + esc(g.icon) + '" alt=""><h3 class="h-font">' + esc(g.name) + '</h3></div>' +
      (news ? '<div class="tabs" role="tablist"><button type="button" role="tab" class="tabbtn' + (tab === 'about' ? ' on' : '') + '" data-tabto="about">' + esc(t('about')) + '</button><button type="button" role="tab" class="tabbtn' + (tab === 'news' ? ' on' : '') + '" data-tabto="news">' + esc(t('news')) + '</button></div>' :
        '<div class="tabs"><span class="tabbtn on" style="cursor:default">' + esc(t('about')) + '</span></div>') +
      '<div data-pane="about"' + (tab === 'about' ? '' : ' hidden') + ' style="display:flex;flex-direction:column;gap:12px"><p class="muted">' + esc(gt(g, 'description')) + '</p><p style="font-weight:700">' + esc(t('whyTitle')) + '</p><p class="muted">' + esc(gt(g, 'why')) + '</p></div>' +
      (news ? '<div data-pane="news"' + (tab === 'news' ? '' : ' hidden') + ' style="display:flex;flex-direction:column;gap:12px"><p style="font-weight:700">' + esc(t('newsTitle')) + '</p><p class="muted">' + esc(news) + '</p></div>' : '') +
      '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">' + storesHtml(g, true) + '</div>' +
      '<p class="small">' + esc(t('storesNote')) + ' <a href="' + esc(policyUrl(g.privacyUrl)) + '" style="font-weight:700">' + esc(t('policy')) + '</a></p>' +
      '<div class="linkrow">' + ico('link', ' style="color:#1F5C45"') + '<a href="/' + esc(g.slug) + '/' + langQs() + '" title="' + esc(t('gamePage')) + '">' + esc(url) + '</a><button type="button" class="copybtn" data-copy="https://' + esc(url) + '">' + esc(t('copyLink')) + '</button></div>' +
      '</div>';
    openModal(html, g.name);
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-open],[data-lang],#langbtn,[data-close],[data-tabto],[data-copy],[data-zoom],[data-mail],[data-pform],[data-embed]');
    var menu = document.getElementById('langmenu');
    if (menu && !menu.hidden && (!el || el.id !== 'langbtn')) { menu.hidden = true; document.getElementById('langbtn').setAttribute('aria-expanded', 'false'); }
    if (modalEl && e.target.closest('.modal') && !e.target.closest('.dialog') && !e.target.closest('[data-close]')) { closeModal(); return; }
    if (!el) return;
    if (el.id === 'langbtn') {
      menu.hidden = !menu.hidden; el.setAttribute('aria-expanded', String(!menu.hidden));
      if (!menu.hidden) menu.querySelector('.on').focus();
    } else if (el.hasAttribute('data-lang')) {
      setLang(el.getAttribute('data-lang'));
    } else if (el.hasAttribute('data-open')) {
      gameModal(el.getAttribute('data-open'), el.getAttribute('data-tab') || 'about');
    } else if (el.hasAttribute('data-close')) {
      closeModal();
    } else if (el.hasAttribute('data-tabto')) {
      var to = el.getAttribute('data-tabto');
      modalEl.querySelectorAll('[data-tabto]').forEach(function (b) { b.classList.toggle('on', b === el); });
      modalEl.querySelectorAll('[data-pane]').forEach(function (p) { p.hidden = p.getAttribute('data-pane') !== to; });
    } else if (el.hasAttribute('data-mail')) {
      e.preventDefault();
      mailModal(el.getAttribute('data-mail'));
    } else if (el.hasAttribute('data-pform')) {
      formModal(el.getAttribute('data-pform'));
    } else if (el.hasAttribute('data-embed')) {
      embedModal(el.getAttribute('data-embed'));
    } else if (el.hasAttribute('data-copy')) {
      var text = el.getAttribute('data-copy'), back = t(el.getAttribute('data-copy-label') || 'copyLink');
      var done = function () { el.textContent = t('copied'); setTimeout(function () { el.textContent = back; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, done); else done();
    } else if (el.hasAttribute('data-zoom')) {
      openModal('<div class="zoom"><img src="' + esc(el.getAttribute('data-zoom')) + '" alt=""></div>', t('screens'));
      modalEl.querySelector('.dialog').style.background = 'transparent';
      modalEl.querySelector('.mwrap').style.maxWidth = '1100px';
    }
  });
  document.addEventListener('submit', function (e) {
    var cform = e.target.closest('.cform');
    if (cform) { e.preventDefault(); submitContact(cform); return; }
    var form = e.target.closest('.pform');
    if (!form) return;
    e.preventDefault();
    submitForm(form);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var menu = document.getElementById('langmenu');
      if (menu && !menu.hidden) { menu.hidden = true; document.getElementById('langbtn').focus(); return; }
      closeModal();
    }
  });
  var totop = document.querySelector('.totop');
  window.addEventListener('scroll', function () { totop.classList.toggle('show', window.scrollY > 400); }, { passive: true });

  function applyStatic() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-t-aria]').forEach(function (n) { n.setAttribute('aria-label', t(n.getAttribute('data-t-aria'))); });
  }
  function render() {
    applyStatic();
    if (HP.page === 'game') renderGame();
    else if (HP.page === 'privacy') renderPrivacy();
    else if (HP.page === 'partners') renderPartners();
    else if (HP.page === 'notfound') renderNotFound();
    else renderHome();
    /* Not inside a frame (the admin's preview): there scrollIntoView would scroll the admin page too. */
    if (location.hash && location.hash.length > 1 && window.parent === window) {
      var target = document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView();
    }
  }

  render();

  function rerender() { if (!modalEl) { var y = window.scrollY; render(); window.scrollTo({ top: y, behavior: 'instant' }); } }

  /* Preview inside the admin («Сайт»): the admin sends its draft, nothing is stored or fetched. */
  var PREVIEW = /(^|[?&])preview=1(&|$)/.test(location.search.slice(1)) && window.parent !== window;
  var ADMIN_ORIGINS = ['https://promoforge.haenphi.com'], previewScrolled = false;
  if (PREVIEW) {
    window.addEventListener('message', function (e) {
      var local = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(e.origin);
      if ((ADMIN_ORIGINS.indexOf(e.origin) < 0 && !local) || !e.data || e.data.type !== 'hp-preview' || typeof e.data.settings !== 'object') return;
      SET = e.data.settings;
      applySettings();
      rerender();
      if (!previewScrolled && location.hash.length > 1) {
        previewScrolled = true;
        var target = document.getElementById(location.hash.slice(1));
        /* scrollTo, not scrollIntoView: only this frame scrolls, not the admin page around it. */
        if (target) window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY, behavior: 'instant' });
      }
    });
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (a && !a.getAttribute('href').startsWith('#')) e.preventDefault();
    }, true);
    window.parent.postMessage({ type: 'hp-preview-ready' }, '*');
  }

  /* Fresh settings from the admin. The last ones seen are kept in the browser and used first. */
  if (!PREVIEW && SITE.settingsApi && window.fetch) {
    fetch(SITE.settingsApi, { credentials: 'omit' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) {
        if (!data || typeof data !== 'object' || Array.isArray(data)) return;
        var json = JSON.stringify(data);
        if (json === JSON.stringify(SET || {})) return;
        SET = data;
        try { localStorage.setItem('hp-set', json); } catch (e) {}
        applySettings();
        rerender();
      })
      .catch(function () {});
  }

  /* Fresh catalog from the admin, when it is configured. The built-in copy is shown first. */
  if (SITE.catalogApi && window.fetch) {
    var ctl = window.AbortController ? new AbortController() : null;
    if (ctl) setTimeout(function () { ctl.abort(); }, 4000);
    fetch(SITE.catalogApi, { signal: ctl ? ctl.signal : undefined, credentials: 'omit' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) {
        if (!data || !Array.isArray(data.games) || !data.games.length) return;
        if (JSON.stringify(data.games) === JSON.stringify(catalog.games)) return;
        catalog = data;
        rerender();
      })
      .catch(function () {});
  }
})();
