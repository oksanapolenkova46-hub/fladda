/* Поиск по сайту: ищет по тексту страниц. Страницы читаются «вживую» (fetch),
   а если сайт открыт как файл с диска, берётся запасной индекс из search-data.js. */
(function () {
  'use strict';
  var PAGES = {
    'index.html': 'Главная',
    'biography.html': 'Биография',
    'merch.html': 'Мерч',
    'about.html': 'О нас и контакты'
  };
  var info = document.getElementById('search-info');
  var box = document.getElementById('search-results');
  if (!box) { return; }

  function norm(s) { return s.toLowerCase().replace(/ё/g, 'е'); }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function plural(n, a, b, c) {
    var m = n % 100, d = n % 10;
    if (m > 10 && m < 20) { return c; }
    if (d > 1 && d < 5) { return b; }
    return d === 1 ? a : c;
  }
  function highlight(text, terms) {
    var n = norm(text), ranges = [];
    terms.forEach(function (t) {
      var i = 0;
      while ((i = n.indexOf(t, i)) !== -1) { ranges.push([i, i + t.length]); i += t.length; }
    });
    ranges.sort(function (a, b) { return a[0] - b[0]; });
    var out = '', pos = 0;
    ranges.forEach(function (r) {
      if (r[0] < pos) { return; }
      out += esc(text.slice(pos, r[0])) + '<mark>' + esc(text.slice(r[0], r[1])) + '</mark>';
      pos = r[1];
    });
    return out + esc(text.slice(pos));
  }
  function cleanText(doc) {
    ['header', 'footer', 'script', 'style', 'noscript', 'svg', 'iframe', 'form', '.ya-share2'].forEach(function (sel) {
      doc.querySelectorAll(sel).forEach(function (n) { n.remove(); });
    });
    return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
  }
  function loadLive() {
    return Promise.all(Object.keys(PAGES).map(function (u) {
      return fetch(u).then(function (r) {
        if (!r.ok) { throw new Error(u); }
        return r.text();
      }).then(function (html) {
        var d = new DOMParser().parseFromString(html, 'text/html');
        return { url: u, title: PAGES[u], text: cleanText(d) };
      });
    }));
  }
  function getDocs() {
    return loadLive().catch(function () { return window.SEARCH_INDEX || []; });
  }
  function search(q, docs) {
    var terms = norm(q).split(/\s+/).filter(Boolean);
    var res = [];
    docs.forEach(function (d) {
      var nt = norm(d.text), nh = norm(d.title), score = 0, ok = true, first = -1;
      terms.forEach(function (t) {
        var c = 0, i = 0, p;
        while ((p = nt.indexOf(t, i)) !== -1) { if (first === -1 || p < first) { first = p; } c++; i = p + t.length; }
        if (nh.indexOf(t) !== -1) { c += 5; }
        if (!c) { ok = false; }
        score += c;
      });
      if (ok) { res.push({ doc: d, score: score, first: Math.max(first, 0) }); }
    });
    res.sort(function (a, b) { return b.score - a.score; });
    return { terms: terms, items: res };
  }
  function render(q, found) {
    if (!found.items.length) {
      info.textContent = 'По запросу «' + q + '» ничего не найдено.';
      box.innerHTML = '<p class="search-empty">Попробуйте другое слово или проверьте написание. Например: «мерч», «концерт», «альбом», «контакты».</p>';
      return;
    }
    var n = found.items.length;
    info.textContent = 'Найдено ' + n + ' ' + plural(n, 'страница', 'страницы', 'страниц') + ' по запросу «' + q + '»';
    box.innerHTML = found.items.map(function (r) {
      var t = r.doc.text, s = Math.max(0, r.first - 80), e = Math.min(t.length, r.first + 200);
      var snippet = (s > 0 ? '…' : '') + t.slice(s, e) + (e < t.length ? '…' : '');
      return '<article class="result"><h2><a href="' + esc(r.doc.url) + '">' + highlight(r.doc.title, found.terms) + '</a></h2>' +
             '<p>' + highlight(snippet, found.terms) + '</p><div class="result-url">' + esc(r.doc.url) + '</div></article>';
    }).join('');
  }

  var q = (new URLSearchParams(location.search).get('q') || '').trim();
  document.querySelectorAll('input[name="q"]').forEach(function (i) { i.value = q; });
  if (!q) {
    info.textContent = 'Введите слово или фразу в строку поиска.';
    return;
  }
  info.textContent = 'Ищем…';
  getDocs().then(function (docs) { render(q, search(q, docs)); });
})();
