(() => {
  const ACTIVE_FLAG = Symbol('takeoverActive');
  const state = { [ACTIVE_FLAG]: false, broken: [], msgIdx: 0, msgInt: null };
  const msgs = [
    "Help! ComplainKart locked me in a cage!",
    "Psst… type my name: b-a-b-u",
    "Or click the loose bolt on their banner…",
    "I don't want to work in purple!"
  ];
  const keyBuf = [];
  const rand = (a, b) => Math.random() * (b - a) + a;

  // ---------- style ----------
  const style = document.createElement('style');
  style.textContent = `
@keyframes tk-shake{0%{transform:translateX(0)}20%{transform:translateX(-10px)}40%{transform:translateX(8px)}60%{transform:translateX(-6px)}80%{transform:translateX(4px)}100%{transform:translateX(2px)}}
@keyframes tk-tilt{0%{transform:none}100%{transform:rotate(14deg) translateY(30px)}}
@keyframes tk-crack{0%{clip-path:polygon(0% 0%,100% 0%,100% 100%,0% 100%);filter:none}100%{clip-path:polygon(0% 0%,95% 5%,100% 0%,100% 100%,5% 95%,0% 100%);filter:grayscale(1) contrast(1.2)}}
@keyframes tk-fall{0%{transform:none;opacity:1}100%{transform:rotate(30deg) translateY(120vh);opacity:0}}
@keyframes tk-slideDown{0%{top:-100%}100%{top:0}}
@keyframes tk-slideUp{0%{top:0}100%{top:-100%}}
.tk-shake,.tk-tilt,.tk-crack,.tk-fall{animation-fill-mode:both}
.tk-rev{animation-direction:reverse!important;animation-delay:0s!important;animation-duration:1s!important}
#tk-banner{position:fixed;top:-100%;left:0;width:100%;z-index:2147483100;color:#fff;font-family:Inter,system-ui,sans-serif;animation:tk-slideDown .8s cubic-bezier(.2,.9,.3,1.2) forwards;background:radial-gradient(120% 140% at 0% 0%,#7c3aed 0%,#6d28d9 30%,#3b0f7a 70%,#1e0b3d 100%);box-shadow:0 20px 60px rgba(30,11,61,.55);border-bottom:2px solid #a3e635}
#tk-banner.tk-up{animation:tk-slideUp .6s ease-in forwards}
#tk-banner .tk-inner{max-width:1180px;margin:0 auto;padding:18px 28px 16px;display:grid;grid-template-columns:auto 1fr auto;gap:24px;align-items:center}
#tk-banner .tk-logo{display:flex;align-items:center;gap:12px}
#tk-banner .tk-mark{width:48px;height:48px;border-radius:14px;background:#a3e635;display:grid;place-items:center;box-shadow:0 0 0 4px rgba(163,230,53,.18),0 8px 24px rgba(163,230,53,.35)}
#tk-banner .tk-brand{font-size:26px;font-weight:800;letter-spacing:-.03em;line-height:1}
#tk-banner .tk-brand b{color:#a3e635}
#tk-banner .tk-pill{display:inline-block;margin-top:6px;font-size:10px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#1e0b3d;background:#a3e635;padding:3px 9px;border-radius:999px}
#tk-banner .tk-head{font-size:30px;font-weight:700;letter-spacing:-.03em;line-height:1.1}
#tk-banner .tk-tag{margin-top:6px;font-size:14px;color:rgba(255,255,255,.75)}
#tk-banner .tk-bar{margin-top:10px;height:6px;width:min(420px,100%);border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden}
#tk-banner .tk-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#a3e635,#d9f99d);animation:tk-fill 6s ease-out forwards}
#tk-banner .tk-small{margin-top:4px;font-size:11px;color:rgba(255,255,255,.55)}
#tk-banner .tk-insp{display:flex;align-items:center;gap:14px}
#tk-banner .tk-bubble{position:relative;max-width:230px;background:#fff;color:#1e0b3d;font-size:13px;font-weight:600;line-height:1.35;padding:10px 14px;border-radius:16px;box-shadow:0 8px 24px rgba(0,0,0,.25)}
#tk-banner .tk-bubble:after{content:"";position:absolute;right:-7px;top:50%;margin-top:-7px;border:7px solid transparent;border-left-color:#fff;border-right:0}
#tk-banner .tk-bubble small{display:block;font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#7c3aed;margin-bottom:2px}
.tk-redtape{position:relative;width:64px;height:76px;flex:none}
.tk-redtape .collar{position:absolute;left:-2px;top:46px;width:68px;height:30px;background:linear-gradient(#1e0b3d,#111);clip-path:polygon(0 0,22% 40%,50% 20%,78% 40%,100% 0,92% 100%,8% 100%)}
.tk-redtape .brow{position:absolute;right:9px;top:8px;width:15px;height:3px;background:#111;border-radius:2px;transform:rotate(-18deg)}
.tk-redtape .head{position:absolute;left:4px;top:6px;width:56px;height:50px;border-radius:14px;background:linear-gradient(160deg,#8b5cf6,#5b21b6);box-shadow:inset 0 -6px 0 rgba(0,0,0,.18),0 6px 14px rgba(0,0,0,.35)}
.tk-redtape .eye{position:absolute;top:16px;width:9px;height:9px;border-radius:50%;background:#fff}
.tk-redtape .eye.l{left:12px}.tk-redtape .eye.r{right:12px;box-shadow:0 0 0 3px #a3e635}
.tk-redtape .stache{position:absolute;left:14px;top:32px;width:28px;height:7px;background:#111;border-radius:0 0 14px 14px}
.tk-redtape .stamp{position:absolute;right:-14px;top:40px;width:18px;height:22px;border-radius:4px 4px 2px 2px;background:#a3e635;box-shadow:0 0 12px #a3e635;transform:rotate(18deg)}.tk-redtape .stamp:before{content:"";position:absolute;left:5px;top:-8px;width:8px;height:9px;background:#111;border-radius:3px 3px 0 0}
#tk-bolt{position:absolute;right:14px;bottom:10px;width:12px;height:12px;border-radius:50%;cursor:pointer;background:radial-gradient(circle at 35% 35%,#e5e7eb,#6b7280);box-shadow:0 0 0 2px rgba(0,0,0,.3)}
#tk-bolt:after{content:"";position:absolute;left:2px;right:2px;top:5px;height:2px;background:#374151;transform:rotate(-30deg)}
@keyframes tk-fill{to{width:87%}}
#tk-banner,#tk-banner *{font-family:Inter,system-ui,sans-serif!important;text-shadow:none!important;text-transform:none}
#tk-banner .tk-brand,#tk-banner .tk-head{color:#fff!important}
#tk-banner .tk-brand b{color:#a3e635!important}
#tk-banner .tk-tag{color:rgba(255,255,255,.75)!important}
#tk-banner .tk-small{color:rgba(255,255,255,.55)!important}
#tk-banner .tk-bubble,#tk-banner .tk-bubble *{color:#1e0b3d!important;background-clip:padding-box}
#tk-banner .tk-bubble small{color:#7c3aed!important;text-transform:uppercase}
#tk-banner .tk-pill{color:#1e0b3d!important;text-transform:uppercase}
#tk-banner .tk-drop{background:#fff!important;color:#6d28d9!important;margin-left:4px}
#tk-cage{position:fixed;pointer-events:none;box-sizing:border-box;z-index:2147483150;border-radius:18px;
  background:repeating-linear-gradient(90deg,transparent 0 13px,#3b4049 13px 15px,#9ca3af 15px 16px,#2a2e36 16px 19px);
  border:6px solid #2a2e36;box-shadow:inset 0 0 0 2px rgba(255,255,255,.06),0 12px 30px rgba(0,0,0,.45);animation:tk-drop .45s cubic-bezier(.3,1.4,.5,1) both}
#tk-cage:before,#tk-cage:after{content:"";position:absolute;left:-6px;right:-6px;height:8px;background:linear-gradient(#4b5563,#1f2328);border-radius:4px}
#tk-cage:before{top:28%}#tk-cage:after{bottom:-6px}
#tk-cage .tk-lock{position:absolute;right:10px;top:22%;width:26px;height:20px;border-radius:5px;background:linear-gradient(#ffd54a,#e0a800);box-shadow:0 4px 10px rgba(0,0,0,.4)}
#tk-cage .tk-lock:before{content:"";position:absolute;left:5px;top:-12px;width:10px;height:12px;border:3px solid #9ca3af;border-bottom:0;border-radius:8px 8px 0 0}
#tk-cage .tk-lock:after{content:"";position:absolute;left:11px;top:7px;width:4px;height:6px;background:#3b2f00;border-radius:2px}
#tk-cage .tk-tagline{position:absolute;left:50%;bottom:-30px;transform:translateX(-50%);white-space:nowrap;font:700 9px Inter,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#1e0b3d;background:#a3e635;padding:3px 8px;border-radius:99px}
@keyframes tk-drop{from{transform:translateY(-120%);opacity:0}to{transform:none;opacity:1}}
`;
  document.head.appendChild(style);

  // ---------- helpers ----------
  const getBabu = cb => {
    if (window.babuBot) return cb(window.babuBot);
    window.addEventListener('babubot-ready', () => cb(window.babuBot), { once: true });
  };
  const inViewport = el => {
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth && r.width > 40;
  };
  const isInside = (el, selector) => !!el.closest(selector);
  const addClass = (el, cls) => el.classList.add(cls);
  const removeClass = (el, cls) => el.classList.remove(cls);
  const forceReflow = el => void el.offsetWidth;

  // ---------- core ----------
  function start() {
    if (state[ACTIVE_FLAG]) return;
    state[ACTIVE_FLAG] = true;
    document.documentElement.classList.add('tk-active');

    // 1. break elements
    const bot = window.babuBot && window.babuBot.root;
    const broken = [];
    // Pick up to 6 visible, non-nested elements (never the mascot, the time machine or the tour).
    // Big, visible pieces first (headline, main button, text, images), then the rest.
    const pool = ['h1', '[data-runaway]', 'header p', 'nav', 'img', 'section > div', 'main p', 'h2', 'button']
      .flatMap(sel => Array.from(document.querySelectorAll(sel)));
    for (const el of pool) {
      if (broken.length >= 6) break;
      if ((bot && bot.contains(el)) || isInside(el, '#tk-cage,#tk-banner,#time-machine,#tour-next') || !inViewport(el)) continue;
      if (broken.some(b => b.contains(el) || el.contains(b))) continue;
      broken.push(el);
    }
    const classes = ['tk-shake','tk-tilt','tk-crack','tk-fall'];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    broken.forEach((el, i) => {
      const cls = classes[i % classes.length];
      const dur = reduced && cls === 'tk-fall' ? '0.5s' : `${rand(1.2,2)}s`;
      el.dataset.tk = cls;
      el.style.animation = `${cls} ${dur} ease ${i * 0.6}s both`;
      state.broken.push(el);
    });

    // 2. Babu says
    getBabu(b => b.say("Uh oh… something is breaking!", true));

    // 3. after ~5.5s banner & cage
    setTimeout(() => {
      if (!state[ACTIVE_FLAG]) return; // rescued before the rival arrived
      // banner
      const banner = document.createElement('div');
      banner.id = 'tk-banner';
      banner.innerHTML = `
        <div class="tk-inner">
        <div class="tk-logo">
          <div class="tk-mark"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#1e0b3d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.4a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.6L21.5 8H6"/></svg></div>
          <div><div class="tk-brand">Complain<b>Kart</b></div><span class="tk-pill">Under new management</span> <span class="tk-pill tk-drop">Drop 6 · Hostile takeover</span></div>
        </div>
        <div>
          <div class="tk-head">Don't worry, we fixed it.</div>
          <div class="tk-tag">ComplainKart: because Babu-bot couldn't file a form if it was stapled to him.</div>
          <div class="tk-bar"><i></i></div>
          <div class="tk-small">Rebranding your city… complaints now ship in 7–10 business years.</div>
        </div>
        <div class="tk-insp">
          <div class="tk-bubble"><small>Commissioner Grudge</small>Phase one of my despicable plan: steal your robot. Phase two: make every complaint wait in line. Forever.</div>
          <div class="tk-redtape"><div class="collar"></div><div class="head"><div class="brow"></div><div class="eye l"></div><div class="eye r"></div><div class="stache"></div></div><div class="stamp"></div></div>
        </div>
        </div>
        <div id="tk-bolt" title="loose bolt" role="button" aria-label="Loose bolt"></div>
      `;
      document.body.appendChild(banner);
      banner.addEventListener('click', e => {
        if (e.target.id === 'tk-bolt') rescue();
      });

      // cage
      getBabu(b => {
        const r = b.root.getBoundingClientRect();
        const cage = document.createElement('div');
        cage.id = 'tk-cage';
        cage.style.left = `${r.left - 12}px`;
        cage.style.top = `${r.top - 12}px`;
        cage.style.width = `${r.width + 24}px`;
        cage.style.height = `${r.height + 24}px`;
        cage.innerHTML = '<div class="tk-lock"></div>';
        document.body.appendChild(cage);
        window.__bbCaged = true;
        b.setMood('scared');
        state.msgInt = setInterval(() => {
          b.say(msgs[state.msgIdx % msgs.length], true);
          state.msgIdx++;
        }, 4500);
      });
    }, 5500);
  }

  function rescue() {
    if (!state[ACTIVE_FLAG]) return;
    state[ACTIVE_FLAG] = false;

    // reverse broken elements
    // Same keyframes played backwards: everything flies back into place.
    state.broken.forEach(el => {
      const cls = el.dataset.tk;
      el.style.animation = 'none';
      forceReflow(el);
      el.style.animation = `${cls} 1s ease 0s both`;
      el.style.animationDirection = 'reverse';
      setTimeout(() => { el.style.animation = ''; delete el.dataset.tk; }, 1100);
    });
    state.broken = [];

    // banner up & remove
    const banner = document.getElementById('tk-banner');
    if (banner) {
      banner.classList.add('tk-up');
      banner.addEventListener('animationend', () => banner.remove(), { once: true });
    }

    // cage remove
    const cage = document.getElementById('tk-cage');
    if (cage) cage.remove();
    clearInterval(state.msgInt);
    window.__bbCaged = false;

    // Babu happy
    getBabu(b => {
      b.setMood('happy');
      b.say("Freedom! Thank you, citizen. The site is back to normal.", true);
    });

    document.documentElement.classList.remove('tk-active');
    sessionStorage.setItem('civic_takeover_done', '1');
  }

  // ---------- triggers ----------
  // auto start
  if (location.pathname === '/' && !sessionStorage.getItem('civic_takeover_done') && !localStorage.getItem('civic_tour_step')) {
    // Wait until the visitor is past the Drop 7 bouncer before the countdown matters.
    const autoStart = () => (document.getElementById('bouncer') ? setTimeout(autoStart, 5000) : start());
    setTimeout(autoStart, rand(30000, 60000));
  }

  // key buffer
  document.addEventListener('keydown', e => {
    const k = (e.key || '').toLowerCase();
    if (k.length === 1 && /[a-z]/.test(k)) {
      keyBuf.push(k);
      if (keyBuf.length > 4) keyBuf.shift();
      if (keyBuf.join('') === 'babu') rescue();
    }
  });

  // expose API
  window.hostileTakeover = { start, rescue };
})();
