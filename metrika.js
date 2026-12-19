/* Яндекс.Метрика.
   1) Зарегистрируйте счётчик на https://metrika.yandex.ru (адрес сайта: https://oksanapolenkova46-hub.github.io/fladda/).
   2) Впишите номер счётчика в YM_ID ниже. Больше нигде менять ничего не нужно:
      этот файл подключён на всех страницах сайта. */
(function () {
  var YM_ID = 115207112; // <-- ВСТАВЬТЕ НОМЕР СЧЁТЧИКА, например 12345678
  if (!YM_ID) { return; }
  (function (m, e, t, r, i, k, a) {
    m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
    m[i].l = 1 * new Date();
    for (var j = 0; j < document.scripts.length; j++) { if (document.scripts[j].src === r) { return; } }
    k = e.createElement(t); a = e.getElementsByTagName(t)[0]; k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
  })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');
  window.ym(YM_ID, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: true });
})();
