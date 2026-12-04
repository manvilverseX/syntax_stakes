// Judge panel: replay any drop on demand, so time- or trigger-based drops can't be missed.
(function () {
  'use strict';
  var bot = function () { return window.babuBot; };
  var say = function (t) { if (bot()) bot().say(t, true); };
  var onHome = location.pathname === '/';
  var timers = [];
  function later(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function clearLater() { timers.forEach(clearTimeout); timers = []; }

  // Cross-page demos: land on the right page, then run the demo there.
  function goHomeThen(action) { location.href = '/?drop=' + action; }

  var MOODS = [
    ['happy', 'Happy: a citizen filed a clear complaint!'],
    ['bored', 'Bored: nobody has clicked anything for 15 seconds…'],
    ['missed', 'Missed you: you switched tabs and came back!'],
    ['annoyed', 'Annoyed: you chased the runaway button.'],
    ['smug', 'Smug: your form has errors and I have opinions.'],
    ['scared', 'Scared: ComplainKart has me in a cage!'],
    ['sad', 'Sad: the reviews average under 3 stars.'],
    ['happy', 'And back to Happy. That was all my moods!']
  ];

  var DROPS = [
    ['1', 'The Commentator', 'Babu-bot reacts to clicks, typing, scrolling, copying, resizing. Try catching the runaway "Report an issue" button.', function () {
      if (!onHome) return goHomeThen('runaway');
      var b = document.querySelector('[data-runaway]');
      if (b) b.scrollIntoView({ block: 'center' });
      say('Catch the "Report an issue" button if you can. It dodges 3 times, then gives up.');
    }],
    ['2', 'Mood Swings 3D', 'Plays every mood with its own 3D face, one after another.', function () {
      clearLater();
      MOODS.forEach(function (m, i) {
        later(i * 2300, function () { if (bot()) { bot().setMood(m[0]); bot().say(m[1], true); } });
      });
    }],
    ['3', 'Hire or Fire', 'Babu-bot interviews at rival ComplainKart.', function () { location.href = '/interview.html'; }],
    ['4', 'Time Machine', 'Flips the whole site through 1999, 2010 and 2077, then back to Now.', function () {
      if (!window.timeMachine) return;
      clearLater();
      ['1999', '2010', '2077', 'now'].forEach(function (e, i) { later(i * 3500, function () { window.timeMachine.set(e); }); });
    }],
    ['5', 'Feedback Ledger', 'Decoded reviews; Babu-bot’s mood follows the average.', function () { location.href = '/feedback.html'; }],
    ['6', 'Hostile Takeover', 'The site breaks, ComplainKart moves in, Babu-bot gets caged. Type "babu" to rescue him.', function () {
      if (!onHome || !window.hostileTakeover) return goHomeThen('takeover');
      closePanel();
      window.hostileTakeover.start();
    }],
    ['7', 'The Bouncer', 'Babu-bot guards the door with a riddle; 3 wrong answers lock you out for 15 s.', function () {
      if (!window.bouncer) return;
      closePanel();
      window.bouncer.show();
    }],
    ['8', 'Roast My Form', 'Submit the mini form below with a bad email: Babu-bot turns Smug and roasts it, with the fix.', null]
  ];

  var css = document.createElement('style');
  css.textContent =
    '#drops-btn{position:fixed;right:112px;bottom:84px;z-index:2147482900;height:44px;padding:0 16px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(15,17,21,.9);backdrop-filter:blur(8px);color:#fff;font:600 13px Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 30px rgba(0,0,0,.35)}' +
    '#drops-btn:hover{background:#0f1115}' +
    '#drops-panel{position:fixed;right:24px;bottom:140px;z-index:2147482900;width:340px;max-height:calc(100vh - 160px);overflow:auto;background:#fff;color:#0f1115;border-radius:22px;box-shadow:0 20px 60px rgba(15,17,21,.35);font-family:Inter,system-ui,sans-serif;padding:18px}' +
    '#drops-panel h3{margin:0;font-size:16px;letter-spacing:-.01em}#drops-panel p.s{margin:2px 0 12px;font-size:12px;color:#6b7280}' +
    '#drops-panel .row{display:grid;grid-template-columns:26px 1fr auto;gap:10px;align-items:start;padding:10px 0;border-top:1px solid #f1f2f4}' +
    '#drops-panel .n{width:26px;height:26px;border-radius:8px;background:#0f1115;color:#ffd54a;font-weight:700;font-size:12px;display:grid;place-items:center}' +
    '#drops-panel .t{font-weight:600;font-size:13px}#drops-panel .d{font-size:11.5px;color:#6b7280;line-height:1.35;margin-top:2px}' +
    '#drops-panel .go{border:none;border-radius:999px;background:#0f1115;color:#fff;font:600 11.5px Inter,system-ui,sans-serif;padding:7px 12px;cursor:pointer}' +
    '#drops-panel form{display:flex;gap:6px;margin-top:8px}#drops-panel input{flex:1;min-width:0;border:1px solid #d3d7de;border-radius:999px;padding:7px 12px;font:12px Inter,system-ui,sans-serif}' +
    '.era-1999 #drops-panel,.era-2077 #drops-panel{font-family:Inter,system-ui,sans-serif!important}';
  document.head.appendChild(css);

  var btn = document.createElement('button');
  btn.id = 'drops-btn'; btn.type = 'button'; btn.textContent = '🎯 Drops';
  btn.setAttribute('aria-expanded', 'false');
  var panel = null;

  function closePanel() { if (panel) { panel.remove(); panel = null; btn.setAttribute('aria-expanded', 'false'); } }
  function openPanel() {
    var tm = document.getElementById('time-machine'); if (tm) tm.classList.remove('tm-open');
    panel = document.createElement('div');
    panel.id = 'drops-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Show any drop');
    panel.innerHTML = '<h3>Show any drop</h3><p class="s">Missed one? Trigger it right now.</p>' + DROPS.map(function (d, i) {
      var action = d[3] ? '<button type="button" class="go" data-i="' + i + '">Show</button>' : '<span></span>';
      var extra = d[0] === '8' ? '<form novalidate><input type="email" name="email" placeholder="your email" value="not-an-email"><button class="go" type="submit">Submit</button></form>' : '';
      return '<div class="row"><div class="n">' + d[0] + '</div><div><div class="t">' + d[1] + '</div><div class="d">' + d[2] + '</div>' + extra + '</div>' + action + '</div>';
    }).join('');
    panel.addEventListener('click', function (e) {
      var go = e.target.closest && e.target.closest('.go[data-i]');
      if (go) DROPS[+go.getAttribute('data-i')][3]();
    });
    // A valid mini-form submit should not reload the page; the roaster still runs first (capture phase).
    panel.addEventListener('submit', function (e) { e.preventDefault(); });
    document.body.appendChild(panel);
    btn.setAttribute('aria-expanded', 'true');
  }
  btn.addEventListener('click', function () { panel ? closePanel() : openPanel(); });
  // Opening the Time Machine closes this panel, so the two never overlap.
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.tm-toggle')) closePanel(); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePanel(); });

  function mount() {
    document.body.appendChild(btn);
    var m = /[?&]drop=(\w+)/.exec(location.search);
    if (!m) return;
    history.replaceState(null, '', location.pathname);
    var run = function () {
      if (m[1] === 'takeover' && window.hostileTakeover) window.hostileTakeover.start();
      if (m[1] === 'runaway') DROPS[0][3]();
    };
    setTimeout(run, 1200);
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
