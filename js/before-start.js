/* Before Start: three checks before the first session on Air 1 Pro, shown as a
 * half sheet once the pump has paired. Finishing them goes on to Pump
 * Control.
 *
 * - Each step ends with her confirming the check ("Diaphragm is dry"),
 *   not a bare Next, and the progress bar fills as she checks.
 * - Each step carries a closed "Learn more" tip taken from the setup guide.
 * - Swipe or arrow keys move between steps; Escape closes.
 * - "Full guide" (top right) opens the full 7-step setup guide at the step
 *   this check belongs to; closing it comes back here, nothing lost.
 *
 * Use: BeforeStart.mount(container, { onDone }); BeforeStart.open() opens it
 * from the first step, nothing checked.
 * The container must be positioned; the sheet covers it. */
(function () {
  'use strict';

  var DONE_ART =
    '<svg viewBox="0 0 150 150" aria-hidden="true">' +
    '<circle cx="75" cy="78" r="44" fill="#fbeff1"/>' +
    '<circle cx="75" cy="78" r="30" fill="#4A0612"/>' +
    '<path d="M62 78.5l9 9 17-19" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<g stroke-linecap="round" stroke-width="4" fill="none">' +
    '<path d="M24 40l8 6" stroke="#f3a5b4"/><path d="M118 32l-5 9" stroke="#f6c36a"/>' +
    '<path d="M128 92l9 2" stroke="#a9c8ef"/><path d="M20 104l9-3" stroke="#b9dcb0"/>' +
    '<path d="M50 20l2 9" stroke="#c6b2ea"/><path d="M104 132l6 6" stroke="#f3a5b4"/>' +
    '</g>' +
    '<circle cx="36" cy="130" r="3.5" fill="#f6c36a"/><circle cx="132" cy="58" r="3" fill="#f3a5b4"/>' +
    '<circle cx="94" cy="16" r="3" fill="#a9c8ef"/>' +
    '</svg>';

  // Steps: titles, captions and the vents and diaphragm pictures as in the
  // Air 1 demo; the other pictures and the tips from the setup guide.
  var STEPS = [
    {
      id: 'motor',
      guide: 4, // Clean & Sanitize
      title: 'Keep the Motor Dry',
      text: 'Water in either vent can burn out the motor.',
      warning: 'Wipe it clean, but never wash it with water.',
      // Four pictures, two by two.
      images: [
        { src: 'assets/images/washable.png', alt: 'Washable parts: the flange, collector, valve and diaphragm.' },
        { src: 'assets/images/non-washable.png', alt: 'Non-washable: the motor, not to be washed or sterilized.' },
        { src: 'assets/images/motor-back.webp', alt: 'Back of the motor with the air outlet circled.' },
        { src: 'assets/images/motor-front.webp', alt: 'Front of the motor with the air inlet circled.' },
      ],
      confirm: 'Got it, no water on the motor',
      checked: 'Vents dry, motor never washed',
      tip: {
        title: 'Cleaning and sterilization methods',
        text: 'First rinse all components with clean water, then choose either boiling sterilization or microwave steam sterilizer bags for sterilization. During sterilization, avoid components touching the pot edges and other high-temperature areas. It is recommended to sterilize once daily.',
        image: 'assets/setup/04-clean-sanitize/step4tips2.png',
        alt: 'Rinsing parts under a tap, then boiling them, or using a microwave steam sterilizer bag.',
      },
    },
    {
      id: 'diaphragm',
      guide: 3, // Disassemble Parts
      title: 'Check the Diaphragm & Flange',
      text: 'Dry the inside of the diaphragm completely before assembly and use.',
      confirm: 'Diaphragm is dry',
      images: [{ src: 'assets/images/diaphragm-dry.webp', alt: 'A dry diaphragm is marked right; one with water inside is marked wrong.' }],
      checked: 'Diaphragm dry before assembly',
      tip: {
        title: 'Taking the diaphragm out',
        text: 'Remove the suction cup from the milk collector.',
        image: 'assets/setup/03-disassemble/step3tips3.png',
        alt: 'Lifting the silicone suction cup out of the milk collector.',
      },
    },
    {
      id: 'pour',
      guide: 7, // First Session
      title: 'Take the Motor Off Before Pouring',
      text: 'After pumping, separate the milk collector first, keep the flange upright and pour slowly.',
      warning: 'Never pour milk with the motor attached.',
      images: [{ src: 'assets/setup/07-first-session/step7tips3.png', alt: 'Pouring from the milk collector on its own is marked right; pouring with the motor still attached, milk leaking, is marked wrong.' }],
      confirm: 'Got it, motor off first',
      checked: 'Motor off before pouring',
      tip: {
        title: 'Separating the milk collector',
        text: 'Hold the protruding part and separate the milk collector from the main unit.',
        image: 'assets/setup/03-disassemble/step3tips2.png',
        alt: 'Holding the motor in one hand and pulling the milk collector away with the other.',
      },
    },
  ];

  var ICON_CLOSE = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var ICON_NEXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  var ICON_CHEVRON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  var ICON_QUESTION = 'assets/icons/question.png';
  var ICON_ALERT = 'assets/icons/alert.png';
  var ICON_CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  var host, root, sheet, opts = {};
  var position = 0;
  var checked = STEPS.map(function () { return false; });
  var finished = false;
  var lastFocus = null;
  var swipe = null;

  function el(html) {
    var t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }

  function mount(container, options) {
    host = container;
    opts = options || {};
  }

  function open() {
    if (root) return;
    lastFocus = document.activeElement;
    position = 0;
    finished = false;
    checked = STEPS.map(function () { return false; });

    root = el(
      '<div class="bs">' +
        '<div class="bs-scrim" data-bs="close"></div>' +
        '<section class="bs-sheet" role="dialog" aria-modal="true" aria-labelledby="bs-title" tabindex="-1">' +
          '<header class="bs-head">' +
            '<button type="button" class="bs-close" data-bs="close" aria-label="Close">' + ICON_CLOSE + '</button>' +
            '<h2 id="bs-title">Before Start</h2>' +
            '<button type="button" class="bs-guide" data-bs="guide">Full guide' + ICON_NEXT + '</button>' +
          '</header>' +
          // The progress stays put; the step below scrolls.
          '<div class="bs-top">' +
            '<nav class="bs-progress" aria-label="Checks"></nav>' +
          '</div>' +
          '<div class="bs-body" aria-live="polite"></div>' +
          '<footer class="bs-foot"></footer>' +
        '</section>' +
      '</div>'
    );
    sheet = root.querySelector('.bs-sheet');
    root.addEventListener('click', onClick);
    root.addEventListener('keydown', onKey);
    sheet.addEventListener('pointerdown', onPointerDown);
    sheet.addEventListener('pointerup', onPointerUp);
    sheet.addEventListener('pointercancel', function () { swipe = null; });
    host.append(root);
    render();
    // Lay it out closed first, so adding is-open slides it in.
    void root.offsetWidth;
    root.classList.add('is-open');
    sheet.focus({ preventScroll: true });
  }

  function close() {
    if (!root) return;
    var leaving = root;
    root = sheet = null;
    leaving.classList.remove('is-open');
    setTimeout(function () { leaving.remove(); }, 360);
    if (lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true });
  }

  function go(to, fromLeft) {
    if (to < 0 || to > STEPS.length - 1) return;
    position = to;
    render(fromLeft);
  }

  function confirmStep() {
    checked[position] = true;
    // The next unchecked step after this one, else the first one left.
    var next = checked.indexOf(false, position + 1);
    if (next === -1) next = checked.indexOf(false);
    if (next === -1) {
      finished = true;
      renderDone();
    } else {
      go(next, next < position);
    }
  }

  function render(fromLeft) {
    var step = STEPS[position];
    renderProgress(position);

    var body = root.querySelector('.bs-body');
    body.innerHTML =
      '<article class="bs-step' + (fromLeft ? ' from-left' : '') + '">' +
        '<figure class="bs-art' + (step.images.length > 1 ? ' is-grid' : '') + '">' +
          step.images.map(function (img) {
            return '<img src="' + img.src + '" alt="' + img.alt + '">';
          }).join('') +
        '</figure>' +
        // Label and title under the picture, then the text.
        '<div class="bs-label">Step ' + (position + 1) + '</div>' +
        '<h3 class="bs-title">' + step.title + '</h3>' +
        '<p>' + step.text + '</p>' +
        (step.warning
          ? '<div class="bs-warn"><img src="' + ICON_ALERT + '" alt=""><span>' + step.warning + '</span></div>'
          : '') +
        (step.tip
          ? '<details class="bs-tip"><summary><img src="' + ICON_QUESTION + '" alt=""><span>' + step.tip.title + '</span>' + ICON_CHEVRON + '</summary>' +
              '<div class="bs-tip__body"><div class="bs-tip__img"><img src="' + step.tip.image + '" alt="' + step.tip.alt + '" loading="lazy"></div>' +
              '<p>' + step.tip.text + '</p></div></details>'
          : '') +
      '</article>';
    body.scrollTop = 0;

    var foot = root.querySelector('.bs-foot');
    foot.className = 'bs-foot';
    foot.innerHTML =
      (position > 0 ? '<button type="button" class="bs-secondary" data-bs="previous">Back</button>' : '') +
      '<button type="button" class="bs-primary" data-bs="confirm">' +
        (checked[position] ? ICON_CHECK : '') + step.confirm +
      '</button>';
  }

  function renderProgress(current) {
    var nav = root.querySelector('.bs-progress');
    nav.innerHTML = STEPS.map(function (s, i) {
      return '<button type="button" data-bs-step="' + i + '"' +
        // Checked or current is filled, as in the setup guide.
        ' class="' + (checked[i] || i === current ? 'is-on' : '') + '"' +
        ' aria-label="Step ' + (i + 1) + ': ' + s.title + (checked[i] ? ', checked' : '') + '"' +
        (i === current ? ' aria-current="step"' : '') + '></button>';
    }).join('');
  }

  function renderDone() {
    renderProgress(-1);
    root.querySelector('.bs-body').innerHTML =
      '<div class="bs-done">' + DONE_ART +
        '<h3>You’re all set!</h3>' +
        '<p>Your pump is ready for its first session.</p>' +
        '<ul class="bs-checked">' +
          STEPS.map(function (s) { return '<li>' + s.checked + '</li>'; }).join('') +
        '</ul>' +
      '</div>';
    var foot = root.querySelector('.bs-foot');
    foot.className = 'bs-foot is-stacked';
    foot.innerHTML =
      '<button type="button" class="bs-primary" data-bs="done">Go to Pump Control</button>';
    foot.querySelector('.bs-primary').focus({ preventScroll: true });
  }

  function onClick(e) {
    var t = e.target.closest('[data-bs], [data-bs-step]');
    if (!t) return;
    if (t.hasAttribute('data-bs-step')) {
      var i = Number(t.getAttribute('data-bs-step'));
      if (!finished) go(i, i < position);
      return;
    }
    var action = t.getAttribute('data-bs');
    if (action === 'close') close();
    if (action === 'guide' && window.SetupGuide) {
      SetupGuide.open(finished ? 1 : STEPS[position].guide);
    }
    if (action === 'previous') go(position - 1, true);
    if (action === 'confirm') confirmStep();
    if (action === 'done') {
      close();
      if (opts.onDone) opts.onDone();
    }
  }

  function onKey(e) {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
      return;
    }
    if (!finished && !e.target.closest('summary')) {
      if (e.key === 'ArrowRight') go(position + 1);
      if (e.key === 'ArrowLeft') go(position - 1, true);
    }
    if (e.key === 'Tab') {
      var items = Array.prototype.slice.call(sheet.querySelectorAll('button, summary'));
      var first = items[0];
      var last = items[items.length - 1];
      if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && (document.activeElement === first || document.activeElement === sheet)) {
        e.preventDefault();
        last.focus();
      }
    }
  }

  function onPointerDown(e) {
    if (finished || e.target.closest('button, summary')) return;
    swipe = { x: e.clientX, y: e.clientY };
  }

  function onPointerUp(e) {
    if (!swipe) return;
    var dx = e.clientX - swipe.x;
    var dy = e.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (dx < 0) go(position + 1);
    else go(position - 1, true);
  }

  window.BeforeStart = { mount: mount, open: open, close: close };
})();
