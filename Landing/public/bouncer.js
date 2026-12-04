(function () {
  'use strict';

  const RIDDLES = [
    { q: "I'm round and deep, I swallow bike wheels near the bus stop. Which department fixes me?", k: ['road','pothole'], hint: "Think asphalt." },
    { q: "I glow all night, but go dark exactly when the lake road needs me. What am I?", k: ['streetlight','street light','lamp','light'], hint: "Electricity department's favourite headache." },
    { q: "Our tagline: Your city, heard. Report it ____.", k: ['once','one time'], hint: "It's on the home page, in big letters." },
    { q: "How many municipal departments does our AI route complaints to?", k: ['5','five'], hint: "Water, Roads, Sanitation, Electricity, Parks…" },
    { q: "GRV-40577 is my name. You use me to follow your complaint. What am I?", k: ['tracking','track','id'], hint: "You type it into Track My Complaint." }
  ];
  const REJECTIONS = [
    "Nice try, ComplainKart spy.",
    "Wrong. Even the pothole knew that one.",
    "Access denied. Please fill Form 27-B in triplicate.",
    "That answer has been forwarded to the Department of Nope."
  ];

  let overlay, card, qEl, inputEl, goBtn, hintBtn, msgEl, robotEl;
  let currentRiddle, wrongCount = 0, lockTimer = null, lastRej = -1;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Acknowledge babubot-ready event (babuBot may not exist yet)

  function injectStyles() {
    const style = document.createElement('style');
    style.textContent = `
      #bouncer{position:fixed;inset:0;z-index:2147482950;background:rgba(10,12,16,.92);backdrop-filter:blur(6px);font-family:Inter,system-ui,sans-serif;display:flex;align-items:center;justify-content:center;padding:20px;opacity:1;transition:opacity .4s}
      #bouncer.fade-out{opacity:0;pointer-events:none}
      #bouncer-card{background:#fff;max-width:440px;width:100%;border-radius:24px;padding:28px;text-align:center;position:relative}
      @keyframes bn-shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-10px)}40%{transform:translateX(10px)}60%{transform:translateX(-10px)}80%{transform:translateX(10px)}}
      .bn-shake{animation:bn-shake .4s ease}
      #bouncer-robot{width:90px;height:90px;margin:0 auto 16px;background:#2d2f33;border-radius:18px;position:relative;transition:transform .5s ease}
      #bouncer-robot.bn-aside{transform:translateX(160px) rotate(8deg)}
      #bouncer-robot::after{content:'';position:absolute;left:50%;top:22px;width:46px;height:3px;background:#ffd54a;transform:translateX(-50%);box-shadow:0 0 10px #ffd54a}
      .eye{position:absolute;top:24px;width:18px;height:18px;background:#ffd54a;border-radius:50%;opacity:0}
      .eye.left{left:18px}.eye.right{right:18px}
      .glasses{position:absolute;top:20px;left:12px;right:12px;height:28px;background:#111;border-radius:6px}
      .badge{position:absolute;bottom:-14px;left:50%;transform:translateX(-50%);background:#111;color:#fff;font-size:10px;font-weight:700;padding:2px 8px;border-radius:999px;white-space:nowrap}
      #bouncer-title{font-size:22px;font-weight:600;letter-spacing:-.02em;color:#0f1115;margin:0 0 8px}
      #bouncer-sub{font-size:14px;color:#444;margin:0 0 16px}
      #bouncer-q{font-size:15px;color:#222;margin:0 0 16px;line-height:1.4}
      #bouncer-input{width:100%;padding:12px 14px;border:2px solid #ddd;border-radius:12px;font-size:15px;box-sizing:border-box;margin-bottom:12px;outline:none}
      #bouncer-input:focus{border-color:#0f1115}
      .btn{padding:10px 18px;border:none;border-radius:999px;font-size:14px;font-weight:600;cursor:pointer;transition:background .2s}
      #bouncer-go{background:#0f1115;color:#fff;width:100%}
      #bouncer-go:hover{background:#2a2e36}
      #bouncer-go:disabled{background:#94a3b8;cursor:not-allowed}
      #bouncer-hint{background:transparent;color:#0f1115;margin-top:8px}
      #bouncer-hint:hover{text-decoration:underline}
      #bouncer-msg{min-height:20px;font-size:13px;color:#dc2626;margin-top:10px}
      @media (prefers-reduced-motion: reduce){
        #bouncer-robot{transition:none}
        .bn-shake{animation:none}
      }
    `;
    document.head.appendChild(style);
  }

  function createOverlay() {
    overlay = document.createElement('div');
    overlay.id = 'bouncer';
    overlay.innerHTML = `
      <div id="bouncer-card" role="dialog" aria-modal="true" aria-labelledby="bouncer-title">
        <div id="bouncer-robot">
          <div class="glasses"></div>
          <div class="eye left"></div>
          <div class="eye right"></div>
          <div class="badge">SECURITY</div>
        </div>
        <h1 id="bouncer-title">Halt! Babu-bot, Head of Security</h1>
        <p id="bouncer-sub">Nobody gets past without answering. Rival spies from ComplainKart keep sneaking in.</p>
        <p id="bouncer-q"></p>
        <input id="bouncer-input" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Answer the riddle">
        <button id="bouncer-go" class="btn">Let me in</button>
        <button id="bouncer-hint" class="btn">Need a hint?</button>
        <div id="bouncer-msg" aria-live="polite"></div>
      </div>
    `;
    document.body.appendChild(overlay);
    card = overlay.querySelector('#bouncer-card');
    qEl = overlay.querySelector('#bouncer-q');
    inputEl = overlay.querySelector('#bouncer-input');
    goBtn = overlay.querySelector('#bouncer-go');
    hintBtn = overlay.querySelector('#bouncer-hint');
    msgEl = overlay.querySelector('#bouncer-msg');
    robotEl = overlay.querySelector('#bouncer-robot');
  }

  function pickRiddle() {
    currentRiddle = RIDDLES[Math.floor(Math.random() * RIDDLES.length)];
    qEl.textContent = currentRiddle.q;
    inputEl.value = '';
    msgEl.textContent = '';
    inputEl.disabled = false;
    goBtn.disabled = false;
    hintBtn.disabled = false;
    inputEl.focus();
  }

  function sayBabu(text, priority) {
    if (window.babuBot && typeof window.babuBot.say === 'function') {
      window.babuBot.say(text, priority);
    }
  }

  function setMoodBabu(mood) {
    if (window.babuBot && typeof window.babuBot.setMood === 'function') {
      window.babuBot.setMood(mood);
    }
  }

  function shakeCard() {
    if (reduced) return;
    card.classList.add('bn-shake');
    setTimeout(() => card.classList.remove('bn-shake'), 400);
  }

  function showRejection() {
    let idx;
    do { idx = Math.floor(Math.random() * REJECTIONS.length); } while (idx === lastRej && REJECTIONS.length > 1);
    lastRej = idx;
    const text = REJECTIONS[idx];
    msgEl.textContent = text;
    msgEl.style.color = '#dc2626';
    sayBabu(text, true);
    shakeCard();
  }

  function startLockout() {
    inputEl.disabled = true;
    goBtn.disabled = true;
    hintBtn.disabled = true;
    let sec = 15;
    msgEl.style.color = '#dc2626';
    msgEl.textContent = `Locked out: ${sec}s`;
    sayBabu("Security lockdown. Come back in 15 seconds.", true);
    lockTimer = setInterval(() => {
      sec--;
      if (sec > 0) msgEl.textContent = `Locked out: ${sec}s`;
      else {
        clearInterval(lockTimer);
        lockTimer = null;
        wrongCount = 0;
        pickRiddle();
      }
    }, 1000);
  }

  function checkAnswer() {
    const val = inputEl.value.trim().toLowerCase();
    if (!val) return;
    const match = currentRiddle.k.some(k => val.includes(k));
    if (match) {
      onSuccess();
    } else {
      wrongCount++;
      if (wrongCount >= 3) {
        startLockout();
      } else {
        showRejection();
      }
    }
  }

  function onSuccess() {
    setMoodBabu('happy');
    sayBabu("Welcome, citizen. Step right in.", true);
    msgEl.textContent = "Correct! Welcome to CivicSahayak.";
    msgEl.style.color = '#16a34a';
    if (!reduced) robotEl.classList.add('bn-aside');
    setTimeout(() => {
      overlay.classList.add('fade-out');
      setTimeout(() => {
        overlay.remove();
        overlay = null;
        document.body.style.overflow = '';
        sessionStorage.setItem('civic_bouncer_ok', '1');
        window.dispatchEvent(new CustomEvent('bouncer-passed'));
      }, 400);
    }, 900);
  }

  function show() {
    if (overlay) return;
    createOverlay();
    injectStyles();
    document.body.style.overflow = 'hidden';
    pickRiddle();

    goBtn.addEventListener('click', checkAnswer);
    hintBtn.addEventListener('click', () => {
      msgEl.textContent = currentRiddle.hint;
      msgEl.style.color = '#0f1115';
    });
    inputEl.addEventListener('keydown', e => {
      if (e.key === 'Enter') checkAnswer();
    });
  }

  function init() {
    if (sessionStorage.getItem('civic_bouncer_ok') === '1') return;
    if (localStorage.getItem('civic_tour_step')) return;
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', show);
    } else {
      show();
    }
  }

  window.bouncer = { show };
  init();
})();
