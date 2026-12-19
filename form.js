/* Форма обратной связи: проверка полей и понятные сообщения об ошибках. */
(function () {
  'use strict';
  var form = document.getElementById('feedback');
  if (!form) { return; }
  var statusBox = document.getElementById('form-status');
  var counter = document.getElementById('msg-count');

  var rules = {
    name: function (v) {
      v = v.trim();
      if (!v) { return 'Введите ваше имя'; }
      if (v.length < 2) { return 'Имя слишком короткое'; }
      if (!/^[A-Za-zА-Яа-яЁё\s'’.-]+$/.test(v)) { return 'В имени допустимы только буквы, пробел и дефис'; }
      return '';
    },
    email: function (v) {
      v = v.trim();
      if (!v) { return 'Введите адрес электронной почты'; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { return 'Проверьте адрес: он должен выглядеть как name@site.ru'; }
      return '';
    },
    phone: function (v) {
      v = v.trim();
      if (!v) { return ''; }
      if (!/^[+\d\s()-]+$/.test(v)) { return 'В телефоне допустимы только цифры, пробелы, скобки, плюс и дефис'; }
      var d = v.replace(/\D/g, '');
      if (d.length < 10 || d.length > 11) { return 'В номере должно быть 10–11 цифр, сейчас ' + d.length; }
      return '';
    },
    topic: function (v) { return v ? '' : 'Выберите тему обращения'; },
    message: function (v) {
      v = v.trim();
      if (!v) { return 'Напишите сообщение'; }
      if (v.length < 10) { return 'Сообщение слишком короткое: нужно минимум 10 символов, сейчас ' + v.length; }
      if (v.length > 1000) { return 'Сообщение слишком длинное: максимум 1000 символов'; }
      return '';
    },
    consent: function (v, el) { return el.checked ? '' : 'Нужно согласие на обработку данных'; }
  };

  function setError(name, msg) {
    var field = document.getElementById('field-' + name);
    var err = document.getElementById('err-' + name);
    var el = form.elements[name];
    field.classList.toggle('invalid', !!msg);
    err.textContent = msg;
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function check(name) {
    var el = form.elements[name];
    var msg = rules[name](el.value, el);
    setError(name, msg);
    return !msg;
  }
  function showStatus(kind, text) {
    statusBox.className = 'form-status ' + kind;
    statusBox.textContent = text;
  }

  Object.keys(rules).forEach(function (name) {
    var el = form.elements[name];
    el.addEventListener('blur', function () { if (el.value || el.type === 'checkbox') { check(name); } });
    el.addEventListener('input', function () {
      if (document.getElementById('field-' + name).classList.contains('invalid')) { check(name); }
    });
    el.addEventListener('change', function () {
      if (document.getElementById('field-' + name).classList.contains('invalid')) { check(name); }
    });
  });
  form.elements.message.addEventListener('input', function () {
    counter.textContent = form.elements.message.value.length + ' / 1000';
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    statusBox.className = 'form-status';
    statusBox.textContent = '';
    var firstBad = null;
    Object.keys(rules).forEach(function (name) {
      if (!check(name) && !firstBad) { firstBad = form.elements[name]; }
    });
    if (firstBad) {
      showStatus('fail', 'Форма не отправлена: исправьте поля, отмеченные красным.');
      firstBad.focus();
      return;
    }
    if (form.elements.website.value) { return; } /* скрытое поле для роботов */

    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Отправляем…';
    var endpoint = form.getAttribute('data-endpoint');
    var sent = endpoint
      ? fetch(endpoint, { method: 'POST', body: new FormData(form) }).then(function (r) { if (!r.ok) { throw new Error('http'); } })
      : new Promise(function (resolve) { setTimeout(resolve, 600); });

    sent.then(function () {
      var who = form.elements.name.value.trim();
      showStatus('ok', 'Спасибо, ' + who + '! Сообщение отправлено. Мы ответим на ' + form.elements.email.value.trim() + ' в ближайшие рабочие дни.');
      form.reset();
      counter.textContent = '0 / 1000';
    }).catch(function () {
      showStatus('fail', 'Не удалось отправить сообщение: нет связи с сервером. Проверьте интернет и попробуйте ещё раз или напишите нам на почту.');
    }).then(function () {
      btn.disabled = false;
      btn.textContent = 'Отправить';
    });
  });
})();
