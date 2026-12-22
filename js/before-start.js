/* The new-user guide on Air 1 Pro: a half sheet with two tabs, Before Start
 * and After Pumping, each with its own steps and progress.
 *
 * - It opens on Before Start once the pump has paired, and on After Pumping
 *   when a session ends (see screens.js). She can switch tabs at any time;
 *   what she has checked on each is kept while the sheet is open.
 * - Each step ends with her confirming the check ("Diaphragm is dry"),
 *   not a bare Next, and the progress bar fills as she checks.
 * - Confirming the last step of the tab it opened on finishes the guide.
 *   Confirming the last step of the other tab goes back to the first tab,
 *   if that still has steps to check.
 * - The sheet is as tall as its tallest step, so it does not jump between
 *   steps or tabs.
 * - Swipe or arrow keys move between steps; Escape closes.
 * - "See full guide" under the card opens the full 7-step setup guide at
 *   the step this check belongs to; closing it comes back here, nothing
 *   lost, and Finish on its last step finishes this guide too.
 *
 * Use: BeforeStart.mount(container); BeforeStart.open(tab, { onDone }) opens
 * it on 'before' or 'after' from the first step, nothing checked.
 * The container must be positioned; the sheet covers it. */
(function () {
  'use strict';

  // guide: the full guide's step this check belongs to. art: how the
  // pictures sit: 'pair' (side by side, a rule between), 'vents' (the same,
  // for the two motor pictures), 'lead' (the first large on the left, the
  // others stacked beside it) or one on its own. A picture with a label
  // has it written above.
  var TABS = [
    {
      id: 'before',
      name: 'Before Start',
      steps: [
        {
          guide: 4, // Clean & Sanitize
          title: 'Keep Both Vents Dry',
          text: 'Water in either vent can burn out the motor and prevent the pump from starting.',
          art: 'vents',
          images: [
            { src: 'assets/images/motor-front.webp', alt: 'Front of the motor with the air inlet circled.' },
            { src: 'assets/images/motor-back.webp', alt: 'Back of the motor with the air outlet circled.' },
          ],
          confirm: 'Got it, vents stay dry',
        },
        {
          guide: 4, // Clean & Sanitize
          title: 'Never Wash the Motor',
          text: 'Rinse the washable parts with clean water. Keep the motor away from water and sterilizers.',
          art: 'pair',
          images: [
            { src: 'assets/images/washable.png', alt: 'Washable parts: the flange, collector, valve and diaphragm.' },
            { src: 'assets/images/non-washable.png', alt: 'Non-washable: the motor, not to be washed or sterilized.' },
          ],
          confirm: 'Got it, no washing the motor',
        },
        {
          guide: 3, // Disassemble Parts
          title: 'Dry the Diaphragm',
          text: 'Dry the inside of the diaphragm completely before assembly and use.',
          images: [{ src: 'assets/images/diaphragm-dry.webp', alt: 'A dry diaphragm is marked right; one with water inside is marked wrong.' }],
          confirm: 'Diaphragm is dry',
        },
      ],
    },
    {
      id: 'after',
      name: 'After Pumping',
      steps: [
        {
          guide: 3, // Disassemble Parts
          title: 'Take the Motor Off',
          text: 'Take the whole pump out first, then pull the milk collector and the motor apart.',
          art: 'pair',
          images: [
            { label: '1. Take it out', src: 'assets/images/pump-out.webp', alt: 'Both hands hold the pump and lift it out of the bra.' },
            { label: '2. Pull apart', src: 'assets/images/motor-off.webp', alt: 'One hand holds the milk collector, the other pulls the motor away from it.' },
          ],
          confirm: 'Motor is off',
        },
        {
          guide: 7, // First Session
          title: 'Pour Without the Motor',
          text: 'With the motor off, keep the flange upright and pour slowly.',
          // The right way large on the left, the two wrong ways beside it.
          art: 'lead',
          images: [
            { src: 'assets/images/pour-right.webp', alt: 'Right: the milk collector on its own, flange upright, pouring into the bottle.' },
            { src: 'assets/images/pour-motor-on.webp', alt: 'Wrong: pouring with the motor still attached, milk leaking.' },
            { src: 'assets/images/pour-curved-up.png', alt: 'Wrong: curved side up, the plug blocks the flow and milk misses the bottle.' },
          ],
          confirm: 'Got it, pour slowly',
        },
      ],
    },
  ];

  var ICON_CLOSE = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var ICON_NEXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  var ICON_CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  var host, root, sheet, opts = {};
  var home = 0; // the tab it opened on
  var tab = 0;
  var position = []; // the step shown, for each tab
  var checked = []; // the steps checked, for each tab
  var lastFocus = null;
  var swipe = null;

  function el(html) {
    var t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }

  function mount(container) {
    host = container;
  }

  function open(tabId, options) {
    if (root) return;
    opts = options || {};
    lastFocus = document.activeElement;
    home = tab = tabId === 'after' ? 1 : 0;
    position = TABS.map(function () { return 0; });
    checked = TABS.map(function (t) {
      return t.steps.map(function () { return false; });
    });

    root = el(
      '<div class="bs">' +
        '<div class="bs-scrim" data-bs="close"></div>' +
        '<section class="bs-sheet" role="dialog" aria-modal="true" aria-label="Air 1 Pro guide" tabindex="-1">' +
          '<header class="bs-head">' +
            '<button type="button" class="bs-close" data-bs="close" aria-label="Close">' + ICON_CLOSE + '</button>' +
            '<div class="bs-tabs" role="group" aria-label="Guide">' +
              '<span class="bs-tab-pill" aria-hidden="true"></span>' +
              TABS.map(function (t, i) {
                return '<button type="button" data-bs-tab="' + i + '">' + t.name + '</button>';
              }).join('') +
            '</div>' +
          '</header>' +
          // The progress stays put; the step below scrolls.
          '<nav class="bs-progress" aria-label="Steps"></nav>' +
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

  function finish() {
    var done = opts.onDone;
    close();
    if (done) done();
  }

  function go(to) {
    if (to < 0 || to > TABS[tab].steps.length - 1 || to === position[tab]) return;
    var back = to < position[tab];
    position[tab] = to;
    render(back);
  }

  function switchTab(to) {
    if (to === tab) return;
    var back = to < tab;
    tab = to;
    render(back);
  }

  // The first step still to check on a tab, looking after `from` first; -1
  // when all are checked.
  function nextUnchecked(t, from) {
    var next = checked[t].indexOf(false, from);
    return next === -1 ? checked[t].indexOf(false) : next;
  }

  function confirmStep() {
    checked[tab][position[tab]] = true;
    var next = nextUnchecked(tab, position[tab] + 1);
    if (next !== -1) {
      go(next);
      return;
    }
    var left = tab === home ? -1 : nextUnchecked(home, 0);
    if (left === -1) {
      finish();
    } else {
      position[home] = left;
      switchTab(home);
    }
  }

  function stepHtml(step, i, back) {
    return (
      '<article class="bs-step' + (back ? ' from-left' : '') + '">' +
        '<h2 class="bs-title">Step ' + (i + 1) + ': ' + step.title + '</h2>' +
        '<div class="bs-card">' +
          '<figure class="bs-art' + (step.art ? ' is-' + step.art : '') + '">' +
            step.images.map(function (img) {
              var picture = '<img src="' + img.src + '" alt="' + img.alt + '">';
              return img.label ? '<div class="bs-shot"><b>' + img.label + '</b>' + picture + '</div>' : picture;
            }).join('') +
          '</figure>' +
          '<p class="bs-say">' + step.text + '</p>' +
        '</div>' +
      '</article>'
    );
  }

  function render(back) {
    var steps = TABS[tab].steps;
    var at = position[tab];
    var step = steps[at];

    root.querySelector('.bs-tabs').dataset.tab = TABS[tab].id;
    root.querySelectorAll('[data-bs-tab]').forEach(function (b, i) {
      b.setAttribute('aria-pressed', String(i === tab));
    });

    root.querySelector('.bs-progress').innerHTML = steps.map(function (s, i) {
      var on = checked[tab][i] || i === at;
      return '<button type="button" data-bs-step="' + i + '" class="' + (on ? 'is-on' : '') + '"' +
        ' aria-label="Step ' + (i + 1) + ': ' + s.title + (checked[tab][i] ? ', checked' : '') + '"' +
        (i === at ? ' aria-current="step"' : '') + '></button>';
    }).join('');

    var body = root.querySelector('.bs-body');
    body.innerHTML =
      stepHtml(step, at, back) +
      // Every step of both tabs, unseen in the same spot: the body takes
      // the tallest.
      '<div class="bs-sizer" aria-hidden="true">' +
        TABS.map(function (t) {
          return t.steps.map(function (s, i) { return stepHtml(s, i); }).join('');
        }).join('') +
      '</div>';
    body.scrollTop = 0;

    root.querySelector('.bs-foot').innerHTML =
      '<button type="button" class="bs-guide" data-bs="guide">See full guide' + ICON_NEXT + '</button>' +
      '<div class="bs-actions">' +
        (at > 0 ? '<button type="button" class="bs-secondary" data-bs="previous">Back</button>' : '') +
        '<button type="button" class="bs-primary" data-bs="confirm">' +
          (checked[tab][at] ? ICON_CHECK : '') + step.confirm +
        '</button>' +
      '</div>';

    // The button she pressed may be gone; keep the keyboard in the sheet.
    if (!root.contains(document.activeElement)) sheet.focus({ preventScroll: true });
  }

  function onClick(e) {
    var t = e.target.closest('[data-bs], [data-bs-step], [data-bs-tab]');
    if (!t) return;
    if (t.hasAttribute('data-bs-tab')) {
      switchTab(Number(t.getAttribute('data-bs-tab')));
      return;
    }
    if (t.hasAttribute('data-bs-step')) {
      go(Number(t.getAttribute('data-bs-step')));
      return;
    }
    var action = t.getAttribute('data-bs');
    if (action === 'close') close();
    if (action === 'guide') SetupGuide.open(TABS[tab].steps[position[tab]].guide, { onFinish: finish });
    if (action === 'previous') go(position[tab] - 1);
    if (action === 'confirm') confirmStep();
  }

  function onKey(e) {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
      return;
    }
    if (e.key === 'ArrowRight') go(position[tab] + 1);
    if (e.key === 'ArrowLeft') go(position[tab] - 1);
    if (e.key === 'Tab') {
      var items = sheet.querySelectorAll('button');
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
    if (e.target.closest('button')) return;
    swipe = { x: e.clientX, y: e.clientY };
  }

  function onPointerUp(e) {
    if (!swipe) return;
    var dx = e.clientX - swipe.x;
    var dy = e.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    go(position[tab] + (dx < 0 ? 1 : -1));
  }

  window.BeforeStart = { mount: mount, open: open, close: close };
})();
