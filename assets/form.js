/* Group class sign-up form. Six steps, one question each.
   Sends to Netlify Forms (form name "group-signup"); see README.md.
   Set window.SIGNUP_PREVIEW = true to skip sending (used for previews). */
(function () {
  'use strict';

  var PRIVATE = '/private/';
  var CLOSES = 'January 1';


  var COUNTRIES = ['US','CA','AU','GB','NZ','MK','DE','CH','AT','SE','NO','DK','NL','BE','FR','IT','ES','PT','IE','LU','FI','PL','CZ','SK','HU','SI','HR','RS','BA','ME','AL','XK','BG','GR','RO','TR','CY','MT','IS','EE','LV','LT','UA','IL','AE','QA','SA','SG','JP','KR','CN','HK','TW','TH','VN','MY','ID','PH','IN','ZA','BR','AR','CL','MX','CO','PE'];
  var DIAL = { US:'+1', CA:'+1', AU:'+61', GB:'+44', NZ:'+64', MK:'+389', DE:'+49', CH:'+41', AT:'+43', SE:'+46', NO:'+47', DK:'+45', NL:'+31', BE:'+32', FR:'+33', IT:'+39', ES:'+34', PT:'+351', IE:'+353', LU:'+352', FI:'+358', PL:'+48', CZ:'+420', SK:'+421', HU:'+36', SI:'+386', HR:'+385', RS:'+381', BA:'+387', ME:'+382', AL:'+355', XK:'+383', BG:'+359', GR:'+30', RO:'+40', TR:'+90', CY:'+357', MT:'+356', IS:'+354', EE:'+372', LV:'+371', LT:'+370', UA:'+380', IL:'+972', AE:'+971', QA:'+974', SA:'+966', SG:'+65', JP:'+81', KR:'+82', CN:'+86', HK:'+852', TW:'+886', TH:'+66', VN:'+84', MY:'+60', ID:'+62', PH:'+63', IN:'+91', ZA:'+27', BR:'+55', AR:'+54', CL:'+56', MX:'+52', CO:'+57', PE:'+51' };
  var CA_ZONES = ['Toronto','Vancouver','Edmonton','Winnipeg','Halifax','Regina','St_Johns','Montreal','Moncton','Whitehorse','Yellowknife','Iqaluit','Glace_Bay','Goose_Bay','Swift_Current','Dawson_Creek','Fort_Nelson','Cambridge_Bay','Rankin_Inlet','Atikokan','Creston','Inuvik'];
  var US_ZONES = ['New_York','Chicago','Denver','Los_Angeles','Phoenix','Anchorage','Detroit','Boise','Juneau','Sitka','Nome','Adak','Menominee','Metlakatla','Yakutat','Indiana','Kentucky','North_Dakota'];
  var ZONE_COUNTRY = { 'Europe/London':'GB', 'Pacific/Auckland':'NZ', 'Europe/Skopje':'MK', 'Europe/Berlin':'DE', 'Europe/Zurich':'CH', 'Europe/Vienna':'AT', 'Europe/Stockholm':'SE', 'Europe/Oslo':'NO', 'Europe/Copenhagen':'DK', 'Europe/Amsterdam':'NL', 'Europe/Brussels':'BE', 'Europe/Paris':'FR', 'Europe/Rome':'IT', 'Europe/Madrid':'ES', 'Europe/Lisbon':'PT', 'Europe/Dublin':'IE', 'Europe/Belgrade':'RS', 'Europe/Sofia':'BG', 'Europe/Athens':'GR', 'Europe/Istanbul':'TR', 'Asia/Dubai':'AE', 'Asia/Singapore':'SG', 'Asia/Tokyo':'JP', 'Asia/Ho_Chi_Minh':'VN', 'Asia/Bangkok':'TH', 'Pacific/Honolulu':'US' };

  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  // Days and parts of the day the visitor picks, always in their own time zone.
  var WEEK = [['mon', 'Mon'], ['tue', 'Tue'], ['wed', 'Wed'], ['thu', 'Thu'], ['fri', 'Fri'], ['sat', 'Sat'], ['sun', 'Sun']];
  var GROUPS = [
    { id: 'morning', label: 'Morning', icon: 'sunrise', ranges: [[6, 9], [9, 12]] },
    { id: 'afternoon', label: 'Afternoon', icon: 'sun', ranges: [[12, 15], [15, 18]] },
    { id: 'evening', label: 'Evening', icon: 'sunset', ranges: [[18, 21], [21, 24]] },
    { id: 'night', label: 'Night', icon: 'moon', ranges: [[0, 3], [3, 6]] }
  ];
  var PARTS = [];
  GROUPS.forEach(function (g) { g.ranges.forEach(function (r) { PARTS.push({ id: r[0] + '-' + r[1], group: g.label, start: r[0], end: r[1] }); }); });
  var ICONS = {
    sunrise: '<path d="M3 17h18M7 17a5 5 0 0 1 10 0M12 7V4M5.6 10.6 4 9M18.4 10.6 20 9"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    sunset: '<path d="M3 17h18M7 17a5 5 0 0 1 10 0M12 4v3M9.5 5.5 12 3l2.5 2.5M5.6 10.6 4 9M18.4 10.6 20 9M7 21h10"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'
  };
  function hourText(h) { var x = h % 24; return (x % 12 === 0 ? 12 : x % 12) + (x < 12 ? ' am' : ' pm'); }
  // 12-hour label for a range, e.g. "6-9 am", "9 am-12 pm", "9 pm-12 am".
  function rangeLabel(start, end) {
    function h12(h) { var x = h % 24; return x % 12 === 0 ? 12 : x % 12; }
    var sp = start % 24 < 12 ? 'am' : 'pm', ep = end % 24 < 12 ? 'am' : 'pm';
    return sp === ep ? h12(start) + '-' + h12(end) + ' ' + ep : h12(start) + ' ' + sp + '-' + h12(end) + ' ' + ep;
  }
  function partRange(pt) { return rangeLabel(pt.start, pt.end); }
  // A local hour in the visitor's zone, as Skopje time (UTC+1 in January).
  function skopjeHour(zone, h) {
    var probe = new Date(Date.UTC(2027, 0, 6, 12));
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: zone, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23' })
      .formatToParts(probe).forEach(function (x) { p[x.type] = x.value; });
    var offsetH = (Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour) - probe.getTime()) / 3600000;
    var sk = h - offsetH + 1;
    var shift = sk >= 24 ? ' (next day)' : sk < 0 ? ' (day before)' : '';
    sk = ((sk % 24) + 24) % 24;
    return (sk < 10 ? '0' : '') + Math.floor(sk) + ':' + (sk % 1 ? '30' : '00') + shift;
  }

  /* ---------- helpers ---------- */
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'html') n.innerHTML = attrs[k];
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function detectZone() {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) { return 'UTC'; }
  }
  function allZones() {
    try { if (Intl.supportedValuesOf) return Intl.supportedValuesOf('timeZone'); } catch (e) {}
    return ['America/New_York','America/Chicago','America/Denver','America/Los_Angeles','America/Toronto','America/Vancouver','Europe/London','Europe/Berlin','Europe/Skopje','Australia/Sydney','Australia/Melbourne','Australia/Brisbane','Australia/Adelaide','Australia/Perth','Pacific/Auckland'];
  }
  function guessCountry(zone) {
    if (/^Australia\//.test(zone)) return 'AU';
    var city = zone.split('/').slice(1).join('/');
    if (/^America\//.test(zone)) {
      if (CA_ZONES.some(function (c) { return city.indexOf(c) === 0; })) return 'CA';
      if (US_ZONES.some(function (c) { return city.indexOf(c) === 0; })) return 'US';
    }
    if (ZONE_COUNTRY[zone]) return ZONE_COUNTRY[zone];
    var lang = (navigator.language || '').split('-')[1];
    if (lang && COUNTRIES.indexOf(lang.toUpperCase()) > -1) return lang.toUpperCase();
    return '';
  }
  function countryName(code) {
    if (code === 'OTHER') return 'Somewhere else';
    try { return new Intl.DisplayNames(['en'], { type: 'region' }).of(code); } catch (e) { return code; }
  }

  /* ---------- state ---------- */
  var zone = detectZone();
  var S = {
    level: '', plan: '', country: guessCountry(zone), zone: zone,
    days: [], parts: [], open: [], name: '', email: '', phone: '', whatsapp: true, notes: ''
  };
  var step = 0;
  var TOTAL = 6;
  var root;

  function isAdvanced() { return S.level === 'conversational'; }

  /* ---------- steps ---------- */
  function choice(group, value, title, sub, multi) {
    var on = multi ? S[group].indexOf(value) > -1 : S[group] === value;
    var b = el('button', {
      type: 'button', class: 'su-opt',
      role: multi ? null : 'radio',
      'aria-checked': multi ? null : String(on),
      'aria-pressed': multi ? String(on) : null,
      onclick: function () {
        if (multi) {
          var i = S[group].indexOf(value);
          if (i > -1) S[group].splice(i, 1); else S[group].push(value);
        } else {
          if (group === 'level' && S.level !== value && ((value === 'conversational') !== (S.plan === 'private' || S.plan === 'later-group'))) S.plan = '';
          S[group] = value;
        }
        render();
      }
    }, [el('span', null, [el('b', { text: title }), sub ? el('small', { text: sub }) : null]), el('span', { class: 'mark', 'aria-hidden': 'true', text: on ? '✓' : '' })]);
    ['role', 'aria-checked', 'aria-pressed'].forEach(function (a) { if (b.getAttribute(a) === 'null') b.removeAttribute(a); });
    return b;
  }
  function field(id, label, input, help) {
    return el('div', { class: 'su-field' }, [el('label', { for: id, text: label }), input, help ? el('small', { class: 'su-help', text: help }) : null]);
  }

  var STEPS = [
    {
      title: function () { return 'How much Macedonian do you know?'; },
      body: function () {
        return [el('div', { class: 'su-opts', role: 'radiogroup', 'aria-label': 'Your level' }, [
          choice('level', 'beginner', 'Complete beginner', "I'm starting from zero"),
          choice('level', 'few-words', 'A few words', 'Greetings, maybe the alphabet'),
          choice('level', 'conversational', 'Simple conversations', 'I can introduce myself and chat')
        ])];
      },
      ok: function () { return S.level ? '' : 'Pick the one closest to you.'; }
    },
    {
      title: function () { return isAdvanced() ? 'The January group starts from zero' : 'How many classes a week?'; },
      body: function () {
        if (isAdvanced()) {
          return [
            el('p', { class: 'su-help', text: "It would be too easy for you. Choose one:" }),
            el('div', { class: 'su-opts', role: 'radiogroup', 'aria-label': 'What you want' }, [
              choice('plan', 'private', 'Private lessons with me', '1-on-1, at your level'),
              choice('plan', 'later-group', 'A later group at my level', "I'll let you know when one opens")
            ]),
            S.plan === 'private' ? el('p', { class: 'su-note', html: 'You can book a free trial on <a href="' + PRIVATE + '">my private lessons page</a>, or finish this form and I’ll message you.' }) : null
          ];
        }
        return [el('div', { class: 'su-opts', role: 'radiogroup', 'aria-label': 'Classes per week' }, [
          choice('plan', '2-a-week', '2 classes a week', '$200 a month · about $25 a class'),
          choice('plan', '3-a-week', '3 classes a week', '$250 a month · 2 classes + 1 speaking class · about $20 a class')
        ]), el('p', { class: 'su-help', text: "You pay nothing today." })];
      },
      ok: function () { return S.plan ? '' : 'Pick one to continue.'; }
    },
    {
      title: function () { return 'Where are you?'; },
      body: function () {
        var sel = el('select', { id: 'su-country', onchange: function (e) { S.country = e.target.value; } },
          [el('option', { value: '', text: 'Choose your country' })].concat(
            COUNTRIES.map(function (c) { return { c: c, n: countryName(c) }; })
              .sort(function (a, b) { return a.n.localeCompare(b.n); })
              .concat([{ c: 'OTHER', n: countryName('OTHER') }])
              .map(function (o) { var op = el('option', { value: o.c, text: o.n }); if (o.c === S.country) op.selected = true; return op; })));
        var zsel = el('select', { id: 'su-zone', onchange: function (e) { S.zone = e.target.value; } },
          allZones().map(function (z) { var op = el('option', { value: z, text: z.replace(/_/g, ' ') }); if (z === S.zone) op.selected = true; return op; }));
        return [
          field('su-country', 'Country', sel),
          field('su-zone', 'Time zone', zsel, 'Filled in for you. Change it only if it\u2019s wrong.')
        ];
      },
      ok: function () { return S.country ? '' : 'Choose your country.'; }
    },
    {
      title: function () { return 'When can you take lessons?'; },
      body: function () {
        function toggle(list, id) { var i = S[list].indexOf(id); if (i > -1) S[list].splice(i, 1); else S[list].push(id); }
        var chips = [];
        GROUPS.forEach(function (g) {
          var ids = g.ranges.map(function (r) { return r[0] + '-' + r[1]; });
          var open = S.open.indexOf(g.id) > -1;
          var gb = el('button', { type: 'button', class: 'su-chip su-chip-group', 'aria-expanded': String(open), 'aria-pressed': String(open), onclick: function () {
            if (open) {
              S.open.splice(S.open.indexOf(g.id), 1);
              S.parts = S.parts.filter(function (id) { return ids.indexOf(id) < 0; });
            } else S.open.push(g.id);
            render();
          } });
          gb.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ICONS[g.icon] + '</svg>';
          gb.appendChild(document.createTextNode(g.label));
          chips.push(gb);
          if (open) ids.forEach(function (id) {
            var lab = rangeLabel(+id.split('-')[0], +id.split('-')[1]);
            chips.push(el('button', { type: 'button', class: 'su-chip', 'aria-pressed': String(S.parts.indexOf(id) > -1), 'aria-label': g.label + ' ' + lab, text: lab, onclick: function () { toggle('parts', id); render(); } }));
          });
        });
        var days = WEEK.map(function (d) {
          return el('button', { type: 'button', class: 'su-chip su-chip-day', 'aria-pressed': String(S.days.indexOf(d[0]) > -1), text: d[1], onclick: function () { toggle('days', d[0]); render(); } });
        });
        return [
          el('p', { class: 'su-label', text: 'Times' }),
          el('div', { class: 'su-chips', role: 'group', 'aria-label': 'Times' }, chips),
          el('p', { class: 'su-label', text: 'Days' }),
          el('div', { class: 'su-chips', role: 'group', 'aria-label': 'Days' }, days),
          el('p', { class: 'su-tz' }, ['Times are in your time zone: ' + S.zone.replace(/_/g, ' ') + ' · ', el('button', { type: 'button', text: 'Change', onclick: function () { go(2); } })])
        ];
      },
      ok: function () {
        if (!S.parts.length) return S.open.length ? 'Pick at least one time.' : 'Tap Morning, Afternoon, Evening or Night, then pick a time.';
        if (!S.days.length) return 'Pick at least one day.';
        return '';
      }
    },
    {
      title: function () { return 'How do I reach you?'; },
      body: function () {
        var dial = DIAL[S.country] || '+';
        if (!S.phone) S.phone = dial + ' ';
        return [
          field('su-name', 'Your name', el('input', { id: 'su-name', type: 'text', autocomplete: 'name', value: S.name, oninput: function (e) { S.name = e.target.value; } })),
          field('su-email', 'Email', el('input', { id: 'su-email', type: 'email', autocomplete: 'email', inputmode: 'email', value: S.email, oninput: function (e) { S.email = e.target.value.trim(); } })),
          field('su-phone', 'Phone', el('input', { id: 'su-phone', type: 'tel', autocomplete: 'tel', inputmode: 'tel', value: S.phone, oninput: function (e) { S.phone = e.target.value; } }), 'With country code. For class reminders.'),
          el('label', { class: 'su-check' }, [(function () { var c = el('input', { type: 'checkbox', id: 'su-wa', onchange: function (e) { S.whatsapp = e.target.checked; } }); c.checked = S.whatsapp; return c; })(), "I'm on WhatsApp"])
        ];
      },
      ok: function () {
        if (S.name.trim().length < 2) return 'Add your name.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(S.email)) return 'That email looks incomplete. Check it and try again.';
        if (S.phone.replace(/\D/g, '').length < 7) return 'Add your phone number, starting with your country code.';
        return '';
      }
    },
    {
      title: function () { return 'Anything you want me to know?'; },
      body: function () {
        var chosen = chosenDays() + ' · ' + chosenParts().map(partRange).join(', ');
        var rows = [
          ['Level', { beginner: 'Complete beginner', 'few-words': 'A few words', conversational: 'Simple conversations' }[S.level]],
          ['Plan', { '2-a-week': '2 classes a week, $200 a month', '3-a-week': '3 classes a week, $250 a month', private: 'Private lessons', 'later-group': 'A later group at my level' }[S.plan]],
          ['Times', chosen],
          ['Contact', S.name + ' · ' + S.email + ' · ' + S.phone.trim()]
        ];
        return [
          field('su-notes', 'Optional', el('textarea', { id: 'su-notes', placeholder: "For example: my partner's family is from Bitola and I want to talk to her grandma.", oninput: function (e) { S.notes = e.target.value; } }, [S.notes])),
          el('div', { class: 'su-sum' }, rows.map(function (r) { return el('div', null, [el('span', { text: r[0] }), el('span', { text: r[1] || '' })]); })),
          el('p', { class: 'su-note', text: isAdvanced() ? 'Saving your spot puts you on my list. Nothing to pay today.' : 'By saving your spot, you confirm you want to start classes in January. Nothing to pay today.' })
        ];
      },
      ok: function () { return ''; }
    }
  ];

  function chosenDays() { return WEEK.filter(function (d) { return S.days.indexOf(d[0]) > -1; }).map(function (d) { return d[1]; }).join(', '); }
  function chosenParts() { return PARTS.filter(function (pt) { return S.parts.indexOf(pt.id) > -1; }); }

  /* ---------- send ---------- */
  // Sign-ups are emailed to her through FormSubmit (formsubmit.co). See README.md.
  var FORM_EMAIL = 'aleksandratasevskabiz@gmail.com';
  function payload() {
    var params = new URLSearchParams(location.search);
    var levels = { beginner: 'Complete beginner', 'few-words': 'A few words', conversational: 'Simple conversations' };
    var plans = { '2-a-week': '2 classes a week, $200 a month', '3-a-week': '3 classes a week (2 + 1 speaking), $250 a month', private: 'Wants private lessons', 'later-group': 'Wants a later group at their level' };
    return {
      _subject: 'New group sign-up: ' + S.name.trim(),
      _template: 'table',
      _replyto: S.email,
      'Name': S.name.trim(),
      'Email': S.email,
      'Phone': S.phone.trim(),
      'WhatsApp': S.whatsapp ? 'yes' : 'no',
      'Level': levels[S.level] || S.level,
      'Plan': plans[S.plan] || S.plan,
      'Country': countryName(S.country),
      'Time zone': S.zone,
      'Days (their time)': chosenDays(),
      'Times (their time)': chosenParts().map(function (pt) { return pt.group + ' ' + partRange(pt); }).join(' | '),
      'Times in Skopje': chosenParts().map(function (pt) { return partRange(pt) + ' = ' + skopjeHour(S.zone, pt.start) + ' to ' + skopjeHour(S.zone, pt.end) + ' Skopje'; }).join(' | '),
      'Notes': S.notes.trim(),
      'Came from': params.get('from') || (location.pathname.indexOf('join') > -1 ? 'join link' : 'homepage')
    };
  }

  function send(btn, err) {
    btn.disabled = true; btn.textContent = 'Sending…';
    if (window.SIGNUP_PREVIEW) { setTimeout(function () { step = TOTAL; render(); }, 400); return; }
    // Show the thank-you right away; the email goes out in the background (FormSubmit is slow).
    // If it fails, bring the last step back with an error so they can try again.
    var body = JSON.stringify(payload());
    step = TOTAL; render();
    fetch('https://formsubmit.co/ajax/' + FORM_EMAIL, {
      method: 'POST', keepalive: true,
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: body
    })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { if (d && String(d.success) === 'false') throw new Error(d.message); })
      .catch(function () {
        step = TOTAL - 1; render();
        var e = root.querySelector('.su-err');
        if (e) e.textContent = "That didn't go through. Check your connection and try again. If it keeps failing, email me at " + FORM_EMAIL + '.';
      });
  }

  /* ---------- render ---------- */
  function go(n) { step = n; render(); var h = root.querySelector('.su-title'); if (h) h.focus({ preventScroll: true }); root.scrollIntoView({ behavior: 'smooth', block: 'start' }); }

  function render() {
    root.innerHTML = '';
    root.classList.remove('is-done');
    if (step >= TOTAL) {
      var first = S.name.trim().split(' ')[0];
      var msg = isAdvanced()
        ? (S.plan === 'private' ? "I'll message you about private lessons in the next day or two." : "I'll let you know as soon as a group at your level opens.")
        : null;
      root.style.minHeight = '0px';
      root.classList.add('is-done');
      root.appendChild(el('div', { class: 'su-done stack' }, [
        el('h2', { class: 'su-title', tabindex: '-1', text: "You're on the list" + (first ? ', ' + first : '') + '!' }),
        el('p', { text: msg || "I'll reach out with your class time and payment link once the group is formed. We start the first week of January." })
      ]));
      return;
    }
    var s = STEPS[step];
    var err = el('p', { class: 'su-err', role: 'alert' });
    var last = step === TOTAL - 1;
    var next = el('button', { type: 'button', class: 'btn', text: last ? 'Save my spot' : 'Next' });
    next.addEventListener('click', function () {
      var problem = s.ok();
      if (problem) { err.textContent = problem; return; }
      if (last) send(next, err); else go(step + 1);
    });
    var prog = el('div', { class: 'su-prog', 'aria-hidden': 'true' });
    for (var i = 0; i < TOTAL; i++) prog.appendChild(el('i', { class: i <= step ? 'on' : '' }));
    root.appendChild(el('span', { class: 'su-step', text: 'Step ' + (step + 1) + ' of ' + TOTAL }));
    root.appendChild(prog);
    root.appendChild(el('h2', { class: 'su-title', tabindex: '-1', text: s.title() }));
    s.body().forEach(function (n) { if (n) root.appendChild(n); });
    root.appendChild(err);
    root.appendChild(el('div', { class: 'su-nav' }, [
      step > 0 ? el('button', { type: 'button', class: 'su-back', text: 'Back', onclick: function () { go(step - 1); } }) : el('span'),
      next
    ]));
  }

  // Keep the card the same height on every step: measure each step once, use the tallest.
  function lockHeight() {
    if (!root || step >= TOTAL) return;
    var keep = step, keepPhone = S.phone, max = 0;
    root.style.minHeight = '0px';
    for (var i = 0; i < TOTAL; i++) { step = i; render(); max = Math.max(max, root.offsetHeight); }
    step = keep; S.phone = keepPhone; render();
    root.style.minHeight = max + 'px';
  }
  function boot() {
    root = document.getElementById('signup');
    if (!root) return;
    // Plan buttons on the pricing cards: preselect that plan, then jump to the form.
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-plan]');
      if (!b) return;
      S.plan = b.getAttribute('data-plan');
      if (S.level === 'conversational') S.level = '';
      render();
    });
    render();
    var go2 = function () { lockHeight(); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go2); else setTimeout(go2, 300);
    var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(lockHeight, 200); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
