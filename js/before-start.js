/* Before Start: four checks before the first session on Air 1, shown as a
 * sheet the first time she taps Start Pumping after the pump has paired.
 *
 * - Each step ends with her confirming the check ("Both vents are dry"),
 *   not a bare Next, and the progress bar fills as she checks.
 * - Three steps carry a closed "Learn more" tip taken from the setup guide.
 * - Leaving part way keeps her place: BeforeStart.state() says how many are
 *   checked, and open() picks up from the first unchecked step.
 * - Swipe or arrow keys move between steps; Escape closes.
 *
 * Use: BeforeStart.mount(container, { onChange, onStart }); BeforeStart.open().
 * For the demo's controls: open(step) opens at a step (0-based) or at
 * 'done', and setChecked(n) marks the first n checks as done.
 * The container must be positioned; the sheet covers it. */
(function () {
  'use strict';

  var ART = {
    vents:
      '<svg viewBox="0 0 320 196" role="img" aria-label="Front of the motor with the air inlet circled, and its back with the air outlet circled.">' +
      '<text class="art-title" x="80" y="18">Front</text>' +
      '<text class="art-title" x="240" y="18">Back</text>' +
      '<line class="art-divider" x1="160" y1="8" x2="160" y2="188"/>' +
      '<ellipse class="art-body" cx="80" cy="96" rx="46" ry="56"/>' +
      '<path class="art-line" d="M58 60c8-10 22-14 34-10"/>' +
      '<circle class="art-hole" cx="80" cy="134" r="4.5"/>' +
      '<circle class="art-mark" cx="80" cy="134" r="11"/>' +
      '<line class="art-lead" x1="80" y1="145" x2="80" y2="168"/>' +
      '<text class="art-callout" x="80" y="184">Air inlet</text>' +
      '<circle class="art-body" cx="240" cy="100" r="54"/>' +
      '<circle class="art-inner" cx="240" cy="108" r="20"/>' +
      '<circle class="art-hole" cx="240" cy="60" r="4"/>' +
      '<circle class="art-mark" cx="240" cy="60" r="10"/>' +
      '<line class="art-lead" x1="249" y1="55" x2="276" y2="40"/>' +
      '<text class="art-callout" x="290" y="34">Air outlet</text>' +
      '</svg>',
    motor:
      '<svg viewBox="0 0 320 196" role="img" aria-label="Wiping the motor with a cloth is marked right; holding it under a running tap is marked wrong.">' +
      '<line class="art-divider" x1="160" y1="8" x2="160" y2="188"/>' +
      '<ellipse class="art-body" cx="70" cy="92" rx="40" ry="50"/>' +
      '<g transform="rotate(-18 112 86)">' +
      '<rect class="art-cloth" x="90" y="66" width="48" height="38" rx="9"/>' +
      '<path class="art-line" d="M97 78q6-5 12 0t12 0t12 0M97 90q6-5 12 0t12 0t12 0"/>' +
      '</g>' +
      '<path class="art-line" d="M128 52q8 6 6 16M136 46q10 9 7 22"/>' +
      '<g class="art-ok" transform="translate(80 172)"><circle r="11"/><path d="M-5 0.5l3.4 3.4 6.6-7.4"/></g>' +
      '<path class="art-faucet" d="M188 28h40a12 12 0 0 1 12 12v8"/>' +
      '<path class="art-faucet" d="M204 18v10"/>' +
      '<path class="art-water" d="M240 62c-4 6-6 9-6 12a6 6 0 0 0 12 0c0-3-2-6-6-12z"/>' +
      '<path class="art-water" d="M228 80c-3 5-5 7-5 10a5 5 0 0 0 10 0c0-3-2-5-5-10z"/>' +
      '<path class="art-water" d="M252 82c-3 5-5 7-5 10a5 5 0 0 0 10 0c0-3-2-5-5-10z"/>' +
      '<ellipse class="art-body" cx="240" cy="124" rx="34" ry="30"/>' +
      '<g class="art-no" transform="translate(240 172)"><circle r="11"/><path d="M-4.2-4.2l8.4 8.4M4.2-4.2l-8.4 8.4"/></g>' +
      '</svg>',
    diaphragm:
      '<svg viewBox="0 0 320 196" role="img" aria-label="A dry diaphragm is marked right; one with water inside is marked wrong.">' +
      '<line class="art-divider" x1="160" y1="8" x2="160" y2="188"/>' +
      '<path class="art-glass" d="M34 66c2 46 24 72 46 72s44-26 46-72"/>' +
      '<ellipse class="art-body" cx="80" cy="66" rx="46" ry="15"/>' +
      '<ellipse class="art-inner" cx="80" cy="66" rx="33" ry="9"/>' +
      '<path class="art-line" d="M52 92c4 16 12 26 22 30"/>' +
      '<g class="art-ok" transform="translate(80 172)"><circle r="11"/><path d="M-5 0.5l3.4 3.4 6.6-7.4"/></g>' +
      '<path class="art-glass" d="M194 66c2 46 24 72 46 72s44-26 46-72"/>' +
      '<path class="art-water" d="M214 112c8 12 18 18 26 18s18-6 26-18c-8 4-17 6-26 6s-18-2-26-6z"/>' +
      '<path class="art-water" d="M226 88c-2.6 4-4 6-4 8a4 4 0 0 0 8 0c0-2-1.4-4-4-8z"/>' +
      '<path class="art-water" d="M254 94c-2.6 4-4 6-4 8a4 4 0 0 0 8 0c0-2-1.4-4-4-8z"/>' +
      '<ellipse class="art-body" cx="240" cy="66" rx="46" ry="15"/>' +
      '<ellipse class="art-inner" cx="240" cy="66" rx="33" ry="9"/>' +
      '<g class="art-no" transform="translate(240 172)"><circle r="11"/><path d="M-4.2-4.2l8.4 8.4M4.2-4.2l-8.4 8.4"/></g>' +
      '</svg>',
    done:
      '<svg viewBox="0 0 150 150" aria-hidden="true">' +
      '<circle cx="75" cy="78" r="44" fill="#fbeff1"/>' +
      '<circle cx="75" cy="78" r="30" fill="#770523"/>' +
      '<path d="M62 78.5l9 9 17-19" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<g stroke-linecap="round" stroke-width="4" fill="none">' +
      '<path d="M24 40l8 6" stroke="#f3a5b4"/><path d="M118 32l-5 9" stroke="#f6c36a"/>' +
      '<path d="M128 92l9 2" stroke="#a9c8ef"/><path d="M20 104l9-3" stroke="#b9dcb0"/>' +
      '<path d="M50 20l2 9" stroke="#c6b2ea"/><path d="M104 132l6 6" stroke="#f3a5b4"/>' +
      '</g>' +
      '<circle cx="36" cy="130" r="3.5" fill="#f6c36a"/><circle cx="132" cy="58" r="3" fill="#f3a5b4"/>' +
      '<circle cx="94" cy="16" r="3" fill="#a9c8ef"/>' +
      '</svg>',
  };

  // Steps: titles and captions as in the Air 1 demo; tips from the setup guide.
  var STEPS = [
    {
      id: 'vents',
      title: 'Keep Both Vents Dry',
      text: 'Water in either vent can burn out the motor and prevent the pump from starting.',
      confirm: 'Both vents are dry',
      checked: 'Both vents are dry',
    },
    {
      id: 'motor',
      title: 'Wipe the Motor Clean',
      text: 'Wipe the motor clean, but <strong>never wash it with water.</strong>',
      confirm: 'Got it, wipe only',
      checked: 'Motor wiped, never washed',
      tip: {
        title: 'Washable and non-washable parts',
        text: 'The pump motor is a non-washable component. Do not wash or sterilize it with water. The pump accessories are washable components. After use, rinse them with clean water and allow them to air dry completely.',
        image: 'assets/images/washable-parts.png',
        alt: 'The motor is non-washable; the flange, collector, valve and diaphragm are washable.',
      },
    },
    {
      id: 'diaphragm',
      title: 'Check the Diaphragm & Flange',
      text: 'Dry the inside of the diaphragm completely before assembly and use.',
      confirm: 'Diaphragm is dry',
      checked: 'Diaphragm dry before assembly',
      tip: {
        title: 'Fitting the diaphragm',
        text: 'Install the silicone diaphragm and press the cap firmly into place.',
        image: 'assets/images/fit-diaphragm.png',
        alt: 'Pressing the silicone diaphragm and cap into place.',
      },
    },
    {
      id: 'pour',
      title: 'Take the Motor Off Before Pouring',
      text: 'After pumping, <strong>never pour milk with the motor attached.</strong> Separate the milk collector first, keep the flange upright and pour slowly.',
      image: 'assets/images/pour-milk.png',
      alt: 'Pouring from the milk collector on its own is marked right; pouring with the motor still attached, milk leaking, is marked wrong.',
      confirm: 'Got it, motor off first',
      checked: 'Motor off before pouring',
      tip: {
        title: 'Separating the milk collector',
        text: 'Hold the protruding part and separate the milk collector from the main unit.',
        image: 'assets/images/separate-collector.png',
        alt: 'Holding the motor in one hand and pulling the milk collector away with the other.',
      },
    },
  ];

  var ICON_CLOSE = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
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

  function doneCount() {
    return checked.filter(Boolean).length;
  }

  function state() {
    return { checked: doneCount(), total: STEPS.length, finished: finished };
  }

  function changed() {
    if (opts.onChange) opts.onChange(state());
  }

  function mount(container, options) {
    host = container;
    opts = options || {};
  }

  function open(at) {
    if (at === 'done') {
      checked = STEPS.map(function () { return true; });
      finished = true;
      changed();
    } else if (typeof at === 'number') {
      finished = false;
      position = at;
    }
    if (root) {
      if (at === 'done') renderDone();
      else if (typeof at === 'number') render();
      return;
    }
    lastFocus = document.activeElement;
    if (finished && at !== 'done') {
      // A second look: start over, nothing checked.
      finished = false;
      checked = STEPS.map(function () { return false; });
    }
    if (typeof at !== 'number') position = Math.max(0, checked.indexOf(false));

    root = el(
      '<div class="bs">' +
        '<div class="bs-scrim" data-bs="close"></div>' +
        '<section class="bs-sheet" role="dialog" aria-modal="true" aria-labelledby="bs-title" tabindex="-1">' +
          '<header class="bs-head">' +
            '<button type="button" class="bs-close" data-bs="close" aria-label="Close">' + ICON_CLOSE + '</button>' +
            '<h2 id="bs-title">Before Start</h2>' +
            '<span class="bs-count" aria-hidden="true"></span>' +
          '</header>' +
          '<nav class="bs-progress" aria-label="Checks"></nav>' +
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
    if (finished) renderDone();
    else render();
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
    changed();
    if (lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true });
  }

  function go(to, fromLeft) {
    if (to < 0 || to > STEPS.length - 1) return;
    position = to;
    render(fromLeft);
  }

  function confirmStep() {
    checked[position] = true;
    changed();
    // The next unchecked step after this one, else the first one left.
    var next = checked.indexOf(false, position + 1);
    if (next === -1) next = checked.indexOf(false);
    if (next === -1) {
      finished = true;
      changed();
      renderDone();
    } else {
      go(next, next < position);
    }
  }

  function render(fromLeft) {
    var step = STEPS[position];
    root.querySelector('.bs-count').textContent = position + 1 + ' / ' + STEPS.length;
    renderProgress(position);

    var body = root.querySelector('.bs-body');
    body.innerHTML =
      '<article class="bs-step' + (fromLeft ? ' from-left' : '') + '">' +
        '<figure class="bs-art">' +
          (step.image ? '<img src="' + step.image + '" alt="' + step.alt + '">' : ART[step.id]) +
        '</figure>' +
        '<h3>Step ' + (position + 1) + ': ' + step.title + '</h3>' +
        '<p>' + step.text + '</p>' +
        (step.tip
          ? '<details class="bs-tip"><summary><i aria-hidden="true">?</i>' + step.tip.title + '</summary>' +
              '<div class="bs-tip__body"><p>' + step.tip.text + '</p>' +
              '<img src="' + step.tip.image + '" alt="' + step.tip.alt + '" loading="lazy"></div></details>'
          : '') +
      '</article>';
    body.scrollTop = 0;

    var foot = root.querySelector('.bs-foot');
    foot.className = 'bs-foot';
    foot.innerHTML =
      (position > 0 ? '<button type="button" class="bs-secondary" data-bs="previous">Previous</button>' : '') +
      '<button type="button" class="bs-primary" data-bs="confirm">' +
        (checked[position] ? ICON_CHECK : '') + step.confirm +
      '</button>';
  }

  function renderProgress(current) {
    var nav = root.querySelector('.bs-progress');
    nav.innerHTML = STEPS.map(function (s, i) {
      return '<button type="button" data-bs-step="' + i + '"' +
        ' class="' + (checked[i] ? 'is-done' : '') + '"' +
        ' aria-label="Step ' + (i + 1) + ': ' + s.title + (checked[i] ? ', checked' : '') + '"' +
        (i === current ? ' aria-current="step"' : '') + '></button>';
    }).join('');
  }

  function renderDone() {
    root.querySelector('.bs-count').textContent = '';
    renderProgress(-1);
    root.querySelector('.bs-body').innerHTML =
      '<div class="bs-done">' + ART.done +
        '<h3>You’re all set!</h3>' +
        '<p>Your pump is ready for its first session.</p>' +
        '<ul class="bs-checked">' +
          STEPS.map(function (s) { return '<li>' + s.checked + '</li>'; }).join('') +
        '</ul>' +
      '</div>';
    var foot = root.querySelector('.bs-foot');
    foot.className = 'bs-foot is-stacked';
    foot.innerHTML =
      '<button type="button" class="bs-primary" data-bs="start">Start Pumping</button>' +
      '<button type="button" class="bs-link" data-bs="close">Back to Pump Control</button>';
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
    if (action === 'previous') go(position - 1, true);
    if (action === 'confirm') confirmStep();
    if (action === 'start') {
      close();
      if (opts.onStart) opts.onStart();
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

  function reset() {
    if (root) {
      root.remove();
      root = sheet = null;
    }
    position = 0;
    finished = false;
    checked = STEPS.map(function () { return false; });
    changed();
  }

  function setChecked(n) {
    checked = STEPS.map(function (s, i) { return i < n; });
    finished = n >= STEPS.length;
    if (root) {
      if (finished) renderDone();
      else render();
    }
    changed();
  }

  window.BeforeStart = {
    mount: mount,
    open: open,
    close: close,
    reset: reset,
    state: state,
    setChecked: setChecked,
  };
})();
