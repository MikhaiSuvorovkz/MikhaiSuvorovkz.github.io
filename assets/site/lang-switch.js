/* Policy and support pages: every language is an <article id="xx" lang="xx">, one is shown at a time.
   Language: #xx in the address, ?lang=, the choice made on the site (hp-lang), the browser, else English.
   Without JavaScript all languages stay visible, one after another. */
(function () {
  'use strict';
  var arts = Array.prototype.slice.call(document.querySelectorAll('article[id][lang]'));
  var links = Array.prototype.slice.call(document.querySelectorAll('nav a[href^="#"][lang]'));
  var codes = arts.map(function (a) { return a.id; });
  if (arts.length < 2) return;
  // A link with #xx opens the page from the top: the heading and the language links stay in view.
  arts.forEach(function (a) { a.style.scrollMarginTop = '100vh'; });

  function known(c) { return codes.indexOf(c) >= 0 ? c : ''; }
  function pick() {
    var found = known(location.hash.slice(1)) || known(new URLSearchParams(location.search).get('lang'));
    if (found) return found;
    try { found = known(localStorage.getItem('hp-lang')); } catch (e) {}
    var navs = navigator.languages || [navigator.language || 'en'];
    for (var i = 0; !found && i < navs.length; i++) found = known(String(navs[i]).slice(0, 2).toLowerCase());
    return found || known('en') || codes[0];
  }
  function show(code) {
    arts.forEach(function (a) {
      a.hidden = a.id !== code;
      var h1 = a.id === code && a.querySelector('h1');
      if (h1) document.title = h1.textContent;
    });
    links.forEach(function (l) {
      if (l.getAttribute('href') === '#' + code) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
    });
    document.documentElement.lang = code;
    var home = (window.HOME_LABELS || {})[code];
    if (home) document.querySelectorAll('[data-home]').forEach(function (n) { n.textContent = home; });
  }

  links.forEach(function (l) {
    l.addEventListener('click', function (e) {
      e.preventDefault();
      var code = l.getAttribute('href').slice(1);
      try { localStorage.setItem('hp-lang', code); } catch (err) {}
      history.replaceState(null, '', '#' + code);
      show(code);
    });
  });
  window.addEventListener('hashchange', function () { if (known(location.hash.slice(1))) show(pick()); });
  show(pick());
})();
