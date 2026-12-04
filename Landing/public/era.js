// Time Machine (Drop 4): one class on <html> restyles the whole site via /era.css.
(function () {
  'use strict';
  var ERAS = ['1999', '2010', '2077', 'now'];
  var KEY = 'civic_era';
  var era = ERAS.indexOf(localStorage.getItem(KEY)) >= 0 ? localStorage.getItem(KEY) : 'now';

  var LINES = {
    '1999': ['Hold on, this is loading on dial-up…', 'Please sign my guestbook before reporting a pothole.',
      'Your complaint has been saved to a floppy disk.', 'Y2K is coming. The potholes will survive it.',
      'Best viewed in Netscape. Worst viewed on these roads.', 'You\'ve got mail! It\'s from the Roads department.',
      'Ask Jeeves where the water went.', 'Insert disk 2 of 7 to continue filing.'],
    '2010': ['Like this pothole on Facebook!', 'Your complaint is now in the cloud. Whatever that is.',
      'Download our app from the Ovi Store!', 'Poke the Sanitation department for faster service.',
      'This streetlight has more downtime than BlackBerry Messenger.', 'Tweet it in 140 characters or less.',
      'Web 2.0 approved. Glossy buttons included.', 'Farmville has better roads than this.'],
    '2077': ['Neural link established. Pothole uploaded to the grid.', 'My chrome is shinier than this city\'s roads.',
      'Drone crew dispatched. ETA: 0.3 seconds.', 'Hologram mode on. Complaints are now 4D.',
      'The water main is self-healing. Mostly.', 'Your rating has been beamed to the orbital council.',
      'Scanning street… 3 potholes, 1 existential crisis.', 'Cyber-clerk online. Paperwork is now neon.']
  };
  var GREET = { '1999': 'Whoa. It\'s 1999. Brace for the millennium bug.', '2010': 'Welcome to 2010! Everything is glossy now.',
    '2077': 'System upgrade complete. Welcome to 2077, citizen.', now: 'Back to the present. Much better.' };

  function applyClass() {
    var c = document.documentElement.classList;
    c.remove('era-1999', 'era-2010', 'era-2077');
    if (era !== 'now') c.add('era-' + era);
  }
  applyClass(); // runs in <head>, so the page never flashes the wrong era

  if (!document.querySelector('link[href="/era.css"]')) {
    var link = document.createElement('link');
    link.rel = 'stylesheet'; link.href = '/era.css';
    document.head.appendChild(link);
  }

  // Visitor counter: once per page load.
  var visits = (parseInt(localStorage.getItem('civic_visits'), 10) || 41) + 1;
  localStorage.setItem('civic_visits', String(visits));

  function el(tag, id, html) { var e = document.createElement(tag); e.id = id; e.innerHTML = html; return e; }
  function removeExtras() {
    ['era-banner', 'era-counter', 'era-badge', 'era-scan'].forEach(function (id) {
      var e = document.getElementById(id); if (e) e.remove();
    });
  }
  function addExtras() {
    removeExtras();
    if (era === '1999') {
      document.body.appendChild(el('div', 'era-banner', '<marquee>★ Welcome to CivicSahayak ★ Best viewed in Netscape Navigator 4.0 at 800x600 ★ Report your pothole TODAY ★</marquee>'));
      document.body.appendChild(el('div', 'era-counter', 'You are visitor <span class="blink">#' + String(visits).padStart(6, '0') + '</span>'));
    } else if (era === '2010') {
      document.body.appendChild(el('div', 'era-badge', 'WEB 2.0<br>BETA!'));
    } else if (era === '2077') {
      document.body.appendChild(el('div', 'era-scan', ''));
    }
  }

  var lastLine = '';
  function wrapMascot() {
    var bot = window.babuBot;
    if (!bot || bot._eraWrapped) return;
    var say = bot.say;
    bot.say = function (text, priority) {
      if (era !== 'now' && text !== 'Fine. You win.' && !window.__bbCaged && LINES[era]) {
        var list = LINES[era], line;
        do { line = list[Math.floor(Math.random() * list.length)]; } while (line === lastLine && list.length > 1);
        lastLine = line; text = line;
      }
      return say.call(bot, text, priority);
    };
    bot._eraWrapped = true;
  }

  function paintSwitch() {
    var btns = document.querySelectorAll('#time-machine .tm-btn');
    for (var i = 0; i < btns.length; i++) btns[i].classList.toggle('tm-active', btns[i].getAttribute('data-era') === era);
  }

  function set(next) {
    if (ERAS.indexOf(next) < 0 || next === era) return;
    era = next;
    localStorage.setItem(KEY, era);
    applyClass();
    addExtras();
    paintSwitch();
    var flash = document.createElement('div'); flash.className = 'tm-flash';
    document.body.appendChild(flash); setTimeout(function () { flash.remove(); }, 500);
    // Say the greeting with the era wrapper bypassed, so the greeting itself is what's heard.
    if (window.babuBot) {
      var bot = window.babuBot, wrapped = bot.say;
      era === 'now' ? wrapped.call(bot, GREET[era], true) : (function () {
        var saved = era; era = 'now'; wrapped.call(bot, GREET[saved], true); era = saved;
      })();
    }
  }

  function build() {
    var box = document.createElement('div');
    box.id = 'time-machine';
    // Positioned here (not only in era.css) so the switch is always on screen.
    box.style.cssText = 'position:fixed;top:50%;right:12px;transform:translateY(-50%);z-index:2147482900;display:flex;flex-direction:column;align-items:center;gap:6px;padding:6px;border-radius:22px;border:1px solid rgba(255,255,255,.12);background:rgba(15,17,21,.88);backdrop-filter:blur(8px);box-shadow:0 8px 30px rgba(0,0,0,.35);font:600 11px Inter,system-ui,sans-serif;color:#fff;text-align:center;width:auto;';
    var css = document.createElement('style');
    css.textContent = '#time-machine .tm-label{font-size:8.5px;line-height:1.25;letter-spacing:.14em;text-transform:uppercase;opacity:.6;margin:2px 0 4px;width:60px;white-space:normal;text-align:center}' +
      '#time-machine.tm-open{padding:10px 8px 10px}' +
      '#time-machine .tm-btn{width:60px;padding:6px 0;border-radius:999px;border:1px solid rgba(255,255,255,.25);background:transparent;color:#fff;cursor:pointer;font:600 11px Inter,system-ui,sans-serif}' +
      '#time-machine .tm-btn.tm-active{background:#ffd54a;color:#0f1115;border-color:#ffd54a}' +
      '#time-machine .tm-toggle{width:40px;height:40px;border-radius:50%;border:none;background:transparent;color:#fff;font-size:20px;cursor:pointer}' +
      '#time-machine:not(.tm-open) .tm-btn,#time-machine:not(.tm-open) .tm-label{display:none}';
    document.head.appendChild(css);
    box.innerHTML = '<button type="button" class="tm-toggle" aria-label="Open the time machine" title="Time machine">⏱</button><div class="tm-label">Time<br>machine</div>' + ERAS.map(function (e) {
      return '<button type="button" class="tm-btn" data-era="' + e + '">' + (e === 'now' ? 'Now' : e) + '</button>';
    }).join('');
    box.addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('.tm-btn');
      if (ev.target.closest && ev.target.closest('.tm-toggle')) { box.classList.toggle('tm-open'); return; }
      if (b) { set(b.getAttribute('data-era')); box.classList.remove('tm-open'); }
    });
    document.body.appendChild(box);
    paintSwitch();
    addExtras();
    wrapMascot();
    window.addEventListener('babubot-ready', wrapMascot);
  }

  window.timeMachine = { set: set, get: function () { return era; } };
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();
