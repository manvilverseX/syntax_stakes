(function () {
  'use strict';

  const ACTIONS = {
    click: {
      happy: [
        'Click registered. The clerk nods approvingly.',
        'A decisive click! The file moves forward.',
        'Excellent choice. The stamp of approval is ready.'
      ],
      snark: [
        'Click away. The pothole on Main Street is not fixing itself.',
        'Another click, another form. The bureaucracy thanks you.',
        'Clicked something? Hope it was not the "delete city budget" button.'
      ]
    },
    scrollBottom: {
      happy: [
        'You reached the end! The archive is complete.',
        'Bottom of the page — the view from here is lovely.',
        'Journey complete. The municipal clerk salutes you.'
      ],
      snark: [
        'Scrolled all the way down? The potholes are still up top.',
        'Reached the footer. The paperwork pile is taller though.',
        'End of the line. Did you report that streetlight yet?'
      ]
    },
    typing: {
      happy: [
        'Ooh, details! The department loves details.',
        'Typing detected. The form appreciates your thoroughness.',
        'Keystrokes! Every character brings us closer to order.'
      ],
      snark: [
        'Typing a novel? The pothole will wait.',
        'So many words. The clerk\'s wrist hurts just watching.',
        'Typing furiously? The deadline was yesterday.'
      ]
    },
    hoverImage: {
      happy: [
        'A visual inspection! The planning committee approves.',
        'Examining the blueprint? Good eye for detail.',
        'Image hovered. The archive grows richer.'
      ],
      snark: [
        'Staring at pictures while the drains clog? Classic.',
        'Admiring the view? The pothole outside is very photogenic.',
        'Hovered an image. The paperwork stack is unimpressed.'
      ]
    },
    copy: {
      happy: [
        'Copied! Knowledge shared is civic duty fulfilled.',
        'Text copied. The clerk files it under "useful".',
        'Selection copied. The municipal library thanks you.'
      ],
      snark: [
        'Copy-paste governance? The pothole prefers fresh concrete.',
        'Copied text. Hope you paste it into a complaint form.',
        'Clipboard updated. The bureaucracy prefers originals though.'
      ]
    },
    dblclick: {
      happy: [
        'Double-click! The express lane to efficiency.',
        'A decisive double-tap. The stamp hits twice.',
        'Double-click detected. The clerk is impressed.'
      ],
      snark: [
        'Double-clicking won\'t fill the pothole faster.',
        'Two clicks. The form still needs a signature.',
        'Double trouble? The queue is still long.'
      ]
    },
    resize: {
      happy: [
        'Window resized. The layout adjusts like a good plan.',
        'New dimensions noted. The blueprint updates.',
        'Resize complete. The civic grid realigns.'
      ],
      snark: [
        'Resizing the window? The pothole stays the same size.',
        'Changed the viewport. The paperwork pile is unaffected.',
        'Window resize. The municipal budget does not stretch.'
      ]
    }
  };

  const RUNAWAY_LINES = [
    'Too slow! Paperwork moves faster than you.',
    'Nope. Fill form 27-B first.',
    'Missed again. I see why the roads are like this.'
  ];

  const BORED_LINES = [
    'Hello? I\'ll dance until you report a pothole.',
    'Wake up! The paperwork is not filing itself.',
    'Bored now. The potholes are multiplying.'
  ];

  const MISSED_LINES = [
    'You left me with the paperwork! Missed you.',
    'Back already? The potholes missed your attention.',
    'Visibility restored. The clerk breathes a sigh of relief.'
  ];

  let babuBot = window.babuBot;
  let ready = false; // set by init(); starting true made init() skip binding

  function init() {
    if (ready) return;
    ready = true;
    babuBot = window.babuBot;
    bindEvents();
    startIdleTimer();
  }


  function isInsideBbRoot(target) {
    return target && target.closest && target.closest('.bb-root');
  }

  function getTone() {
    const mood = babuBot.getMood ? babuBot.getMood() : 'happy';
    return (mood === 'bored' || mood === 'annoyed') ? 'snark' : 'happy';
  }

  function sayForAction(actionKey) {
    const tone = getTone();
    const lines = ACTIONS[actionKey] && ACTIONS[actionKey][tone];
    if (lines && lines.length) {
      const line = babuBot.pick(actionKey, lines);
      babuBot.say(line);
    }
  }

  let lastHoveredImg = null;
  let scrollArmed = true;
  let lastScrollY = window.scrollY;
  let resizeTimer = null;
  let runawayApproaches = 0;
  let runawayButton = null;
  let runawayMoving = true;
  let idleTimer = null;
  let isBored = false;
  let boredResumeTimer = null;
  let missedTimer = null;

  function resetIdleTimer() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(onIdle, 15000);
    if (isBored && !boredResumeTimer) {
      boredResumeTimer = setTimeout(() => {
        babuBot.wrap.classList.remove('bb-dance');
        if (babuBot.getMood() === 'bored') {
          babuBot.setMood('happy');
        }
        boredResumeTimer = null;
      }, 2500);
    }
  }

  function onIdle() {
    if (isBored) return;
    isBored = true;
    babuBot.setMood('bored');
    babuBot.wrap.classList.add('bb-dance');
    const line = babuBot.pick('bored', BORED_LINES);
    babuBot.say(line, true);
  }

  function bindEvents() {
    document.addEventListener('click', onClick, { passive: true });
    document.addEventListener('input', onInput, { passive: true });
    document.addEventListener('mouseover', onMouseOver, { passive: true });
    document.addEventListener('copy', onCopy, { passive: true });
    document.addEventListener('dblclick', onDblClick, { passive: true });
    document.addEventListener('mouseout', onMouseOut, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('mousemove', resetIdleTimer, { passive: true });
    window.addEventListener('keydown', resetIdleTimer, { passive: true });
    window.addEventListener('touchstart', resetIdleTimer, { passive: true });
    window.addEventListener('click', resetIdleTimer, { passive: true });
  }

  function onClick(e) {
    if (isInsideBbRoot(e.target)) return;
    const target = e.target.closest('button, a');
    if (!target) return;
    if (target.hasAttribute('data-runaway')) return;
    sayForAction('click');
  }

  function onInput(e) {
    if (isInsideBbRoot(e.target)) return;
    if (e.target.matches('input, textarea')) {
      sayForAction('typing');
    }
  }

  function onMouseOver(e) {
    if (isInsideBbRoot(e.target)) return;

    const runawayTarget = e.target.closest('[data-runaway]');
    if (runawayTarget) {
      if (runawayTarget !== runawayButton) {
        runawayButton = runawayTarget;
        runawayApproaches = 0;
      }
      if (!runawayMoving) return;
      if (runawayButton._pointerOver) return;
      runawayButton._pointerOver = true;
      handleRunawayApproach();
      return;
    }

    const imgTarget = e.target.closest('img, [data-img]');
    if (imgTarget && imgTarget !== lastHoveredImg) {
      lastHoveredImg = imgTarget;
      sayForAction('hoverImage');
    }
  }

  function onMouseOut(e) {
    const runawayTarget = e.target.closest('[data-runaway]');
    if (runawayTarget) {
      runawayTarget._pointerOver = false;
    }
  }

  function handleRunawayApproach() {
    runawayApproaches++;
    if (runawayApproaches <= 3) {
      const dx = Math.floor(Math.random() * 521) - 260;
      const dy = Math.floor(Math.random() * 141) - 170;
      runawayButton.style.transition = 'transform .25s';
      runawayButton.style.transform = `translate(${dx}px, ${dy}px)`;
      babuBot.setMood('annoyed');
      const line = babuBot.pick('runaway', RUNAWAY_LINES);
      babuBot.say(line, true);
    } else if (runawayApproaches === 4) {
      runawayMoving = false;
      runawayButton.style.transition = '';
      runawayButton.style.transform = '';
      babuBot.say('Fine. You win.', true);
      setTimeout(() => {
        if (babuBot.getMood() === 'annoyed') {
          babuBot.setMood('happy');
        }
      }, 4000);
    }
  }

  function onCopy(e) {
    if (isInsideBbRoot(e.target)) return;
    sayForAction('copy');
  }

  function onDblClick(e) {
    if (isInsideBbRoot(e.target)) return;
    sayForAction('dblclick');
  }

  function onScroll() {
    const scrollY = window.scrollY;
    const atBottom = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 4;

    if (atBottom && scrollArmed) {
      sayForAction('scrollBottom');
      scrollArmed = false;
    }

    if (!scrollArmed && scrollY <= lastScrollY - 200) {
      scrollArmed = true;
    }

    lastScrollY = scrollY;
    resetIdleTimer();
  }

  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      sayForAction('resize');
    }, 400);
  }

  function onVisibilityChange() {
    if (document.visibilityState === 'visible') {
      clearTimeout(missedTimer);
      babuBot.setMood('missed');
      const line = babuBot.pick('missed', MISSED_LINES);
      babuBot.say(line, true);
      missedTimer = setTimeout(() => {
        if (babuBot.getMood() === 'missed') {
          babuBot.setMood('happy');
        }
      }, 5000);
    }
  }

  function startIdleTimer() {
    resetIdleTimer();
  }
  // Start last, after every variable above is initialised.
  if (window.babuBot) {
    init();
  } else {
    window.addEventListener('babubot-ready', init, { once: true });
  }
})();
