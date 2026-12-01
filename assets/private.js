/* Private lessons: request a free trial lesson. In the trial we agree on lesson times and how many
   a week; she sends the payment link after that by hand.
   Emails each request to her through FormSubmit; see README.md.
   Set window.SIGNUP_PREVIEW = true to skip sending (used for previews). */
(function () {
  'use strict';

  var LEVELS = [
    ['beginner', 'Complete beginner', "I'm starting from zero"],
    ['few-words', 'A few words', 'Greetings, maybe the alphabet'],
    ['conversational', 'Simple conversations', 'I can introduce myself and chat']
  ];
  var PER_WEEK = ['2', '3', '4', '5', '6', 'Not sure yet'];
  var S = { level: '', perWeek: '', name: '', email: '', phone: '', whatsapp: true, free: '',
    zone: (function () { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) { return 'UTC'; } })() };
  function allZones() {
    var z = [];
    try { if (Intl.supportedValuesOf) z = Intl.supportedValuesOf('timeZone'); } catch (e) {}
    if (!z.length) z = ['America/New_York','America/Chicago','America/Denver','America/Los_Angeles','America/Toronto','America/Vancouver','Europe/London','Europe/Berlin','Europe/Skopje','Australia/Sydney','Australia/Melbourne','Australia/Brisbane','Australia/Adelaide','Australia/Perth','Pacific/Auckland','UTC'];
    if (z.indexOf(S.zone) < 0) z = [S.zone].concat(z);
    return z;
  }
  var root;

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined) return;
      if (k === 'text') n.textContent = v;
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }

  function renderForm() {
    root.innerHTML = '';
    root.classList.remove('is-done');
    var err = el('p', { class: 'su-err', role: 'alert' });
    var opts = el('div', { class: 'su-opts', role: 'radiogroup', 'aria-label': 'Your level' }, LEVELS.map(function (l) {
      var on = S.level === l[0];
      return el('button', {
        type: 'button', class: 'su-opt', role: 'radio', 'aria-checked': String(on),
        onclick: function () { S.level = l[0]; renderForm(); }
      }, [el('span', null, [el('b', { text: l[1] }), el('small', { text: l[2] })]), el('span', { class: 'mark', 'aria-hidden': 'true', text: on ? '✓' : '' })]);
    }));
    function field(id, label, type, key, auto, help) {
      var i;
      if (type === 'textarea') {
        i = el('textarea', { id: id, rows: '3', placeholder: help, oninput: function (e) { S[key] = e.target.value; } });
        i.value = S[key]; help = '';
      } else {
        i = el('input', { id: id, type: type, autocomplete: auto, value: S[key], oninput: function (e) { S[key] = e.target.value; } });
      }
      return el('div', { class: 'su-field' }, [el('label', { for: id, text: label }), i, help ? el('small', { class: 'su-help', text: help }) : null]);
    }
    var wa = el('input', { type: 'checkbox', onchange: function (e) { S.whatsapp = e.target.checked; } });
    wa.checked = S.whatsapp;
    var btn = el('button', { type: 'button', class: 'btn', text: 'Book my free trial' });
    btn.addEventListener('click', function () {
      if (!S.level) { err.textContent = 'Pick your level.'; return; }
      if (!S.perWeek) { err.textContent = 'Pick how many lessons a week.'; return; }
      if (S.name.trim().length < 2) { err.textContent = 'Add your name.'; return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(S.email.trim())) { err.textContent = 'That email looks incomplete. Check it and try again.'; return; }
      if (S.free.trim().length < 2) { err.textContent = "Tell me roughly when you're free."; return; }
      send(btn, err);
    });

    root.appendChild(el('h2', { class: 'su-title', text: 'Tell me about you' }));
    root.appendChild(el('p', { class: 'su-label', text: 'How much Macedonian do you know?' }));
    root.appendChild(opts);
    root.appendChild(el('p', { class: 'su-label', text: 'How many lessons a week?' }));
    root.appendChild(el('div', { class: 'su-chips', role: 'radiogroup', 'aria-label': 'Lessons a week' }, PER_WEEK.map(function (n) {
      return el('button', { type: 'button', class: 'su-chip su-chip-day', role: 'radio', 'aria-checked': String(S.perWeek === n), 'aria-pressed': String(S.perWeek === n), text: n, onclick: function () { S.perWeek = n; renderForm(); } });
    })));
    root.appendChild(el('p', { class: 'su-help', text: '$40 a lesson. We can change it after the trial.' }));
    root.appendChild(field('pv-name', 'Your name', 'text', 'name', 'name'));
    root.appendChild(field('pv-email', 'Email', 'email', 'email', 'email'));
    root.appendChild(field('pv-phone', 'Phone (optional)', 'tel', 'phone', 'tel', 'With country code.'));
    root.appendChild(el('label', { class: 'su-check' }, [wa, "I'm on WhatsApp"]));
    root.appendChild(field('pv-free', "When are you usually free?", 'textarea', 'free', 'off', 'For example: weekday evenings, Saturday mornings'));
    var zsel = el('select', { id: 'pv-zone', onchange: function (e) { S.zone = e.target.value; } },
      allZones().map(function (z) { var op = el('option', { value: z, text: z.replace(/_/g, ' ') }); if (z === S.zone) op.selected = true; return op; }));
    root.appendChild(el('div', { class: 'su-field' }, [el('label', { for: 'pv-zone', text: 'Your time zone' }), zsel, el('small', { class: 'su-help', text: 'Filled in for you. Change it only if it\u2019s wrong.' })]));
    root.appendChild(err);
    root.appendChild(el('div', { class: 'su-nav' }, [el('span'), btn]));
  }

  // Requests are emailed to her through FormSubmit (formsubmit.co). See README.md.
  var FORM_EMAIL = 'aleksandratasevskabiz@gmail.com';
  function send(btn, err) {
    var lv = LEVELS.filter(function (l) { return l[0] === S.level; })[0];
    var data = {
      _subject: 'New free trial request: ' + S.name.trim(),
      _template: 'table',
      _replyto: S.email.trim(),
      'Name': S.name.trim(),
      'Email': S.email.trim(),
      'Phone': S.phone.trim(),
      'WhatsApp': S.whatsapp ? 'yes' : 'no',
      'Level': lv ? lv[1] : '',
      'Lessons a week': S.perWeek,
      'Usually free': S.free.trim(),
      'Time zone': S.zone
    };
    btn.disabled = true; btn.textContent = 'Sending…';
    if (window.SIGNUP_PREVIEW) { setTimeout(renderDone, 300); return; }
    // Show the thank-you right away; the email goes out in the background (FormSubmit is slow).
    renderDone();
    fetch('https://formsubmit.co/ajax/' + FORM_EMAIL, {
      method: 'POST', keepalive: true,
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { if (d && String(d.success) === 'false') throw new Error(d.message); })
      .catch(function () {
        renderForm();
        var e = root.querySelector('.su-err');
        if (e) e.textContent = "That didn't go through. Check your connection and try again. If it keeps failing, email me at " + FORM_EMAIL + '.';
      });
  }

  function renderDone() {
    var first = S.name.trim().split(' ')[0];
    root.innerHTML = '';
    root.classList.add('is-done');
    root.appendChild(el('div', { class: 'su-done stack' }, [
      el('h2', { class: 'su-title', tabindex: '-1', text: 'Thanks' + (first ? ', ' + first : '') + '!' }),
      el('p', { text: "I'll message you in the next day or two to set a time for your free trial." })
    ]));
    var h = root.querySelector('.su-title'); if (h) h.focus({ preventScroll: true });
    root.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function boot() { root = document.getElementById('private-signup'); if (root) renderForm(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
