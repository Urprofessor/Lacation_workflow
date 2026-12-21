/* Before Start: three checks before the first session on Air 1 Pro, shown as a
 * half sheet once the pump has paired. Confirming the last one goes
 * straight on to Pump Control.
 *
 * - Each step ends with her confirming the check ("Diaphragm is dry"),
 *   not a bare Next, and the progress bar fills as she checks.
 * - The first time a step shows, Cozie (the rabbit from the Air 1 demo)
 *   pops up on the picture's corner and the step's line streams in word by
 *   word in a bubble. Then she leaves, the bubble settles into plain text
 *   and the confirm button fades in. A tap on the line shows it all at
 *   once. The line is written copy, not generated.
 * - The sheet is as tall as its tallest step, so it does not jump between
 *   steps or while a line streams.
 * - Swipe or arrow keys move between steps; Escape closes.
 * - "Full guide" (top right) opens the full 7-step setup guide at the step
 *   this check belongs to; closing it comes back here, nothing lost.
 *
 * Use: BeforeStart.mount(container, { onDone }); BeforeStart.open() opens it
 * from the first step, nothing checked.
 * The container must be positioned; the sheet covers it. */
(function () {
  'use strict';

  // Steps: titles, captions and the vents and diaphragm pictures as in the
  // Air 1 demo; the other pictures from the setup guide.
  var STEPS = [
    {
      id: 'motor',
      guide: 4, // Clean & Sanitize
      title: 'Keep the Motor Dry',
      text: 'Water in either vent can burn out the motor.',
      // Four pictures, two by two.
      images: [
        { src: 'assets/images/washable.png', alt: 'Washable parts: the flange, collector, valve and diaphragm.' },
        { src: 'assets/images/non-washable.png', alt: 'Non-washable: the motor, not to be washed or sterilized.' },
        { src: 'assets/images/motor-back.webp', alt: 'Back of the motor with the air outlet circled.' },
        { src: 'assets/images/motor-front.webp', alt: 'Front of the motor with the air inlet circled.' },
      ],
      confirm: 'Got it, no water on the motor',
    },
    {
      id: 'diaphragm',
      guide: 3, // Disassemble Parts
      title: 'Check the Diaphragm & Flange',
      text: 'Dry the inside of the diaphragm completely before assembly and use.',
      confirm: 'Diaphragm is dry',
      images: [{ src: 'assets/images/diaphragm-dry.webp', alt: 'A dry diaphragm is marked right; one with water inside is marked wrong.' }],
    },
    {
      id: 'pour',
      guide: 7, // First Session
      title: 'Take the Motor Off Before Pouring',
      text: 'After pumping, separate the milk collector first, keep the flange upright and pour slowly.',
      images: [{ src: 'assets/setup/07-first-session/step7tips3.png', alt: 'Pouring from the milk collector on its own is marked right; pouring with the motor still attached, milk leaking, is marked wrong.' }],
      confirm: 'Got it, motor off first',
    },
  ];

  var ICON_CLOSE = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var ICON_NEXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  var ICON_CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  var host, root, sheet, opts = {};
  var position = 0;
  var checked = STEPS.map(function () { return false; });
  var lastFocus = null;
  var swipe = null;
  var spoken = [];
  var talk = null;

  var BUNNY = 'assets/tabbar/cozie-rabbit.svg';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
    checked = STEPS.map(function () { return false; });
    spoken = STEPS.map(function () { return reduceMotion; });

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
    render(false, 450);
    // Lay it out closed first, so adding is-open slides it in.
    void root.offsetWidth;
    root.classList.add('is-open');
    sheet.focus({ preventScroll: true });
  }

  function close() {
    if (!root) return;
    clearTimeout(talk);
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
      // All three checked: on to Pump Control, no done screen.
      close();
      if (opts.onDone) opts.onDone();
    } else {
      go(next, next < position);
    }
  }

  // One step's picture, label, title and line. speak: the line comes in
  // as hidden words for streaming, and Cozie sits on the picture.
  function stepHtml(i, speak, fromLeft) {
    var step = STEPS[i];
    var line = speak
      ? '<p class="bs-say is-speaking" data-bs="skip">' +
          '<span class="bs-sr">' + step.text + '</span>' +
          '<span aria-hidden="true">' +
            step.text.split(' ').map(function (w) { return '<span class="bs-w">' + w + ' </span>'; }).join('') +
          '</span>' +
        '</p>'
      : '<p class="bs-say">' + step.text + '</p>';
    return (
      '<article class="bs-step' + (fromLeft ? ' from-left' : '') + '">' +
        '<figure class="bs-art' + (step.images.length > 1 ? ' is-grid' : '') + '">' +
          step.images.map(function (img) {
            return '<img src="' + img.src + '" alt="' + img.alt + '">';
          }).join('') +
          (speak ? '<img class="bs-bunny" src="' + BUNNY + '" alt="" data-bs="skip">' : '') +
        '</figure>' +
        // Label and title under the picture, then the line.
        '<div class="bs-label">Step ' + (i + 1) + '</div>' +
        '<h3 class="bs-title">' + step.title + '</h3>' +
        line +
      '</article>'
    );
  }

  function render(fromLeft, delay) {
    var step = STEPS[position];
    var speak = !spoken[position];
    spoken[position] = true;
    clearTimeout(talk);
    renderProgress(position);

    var body = root.querySelector('.bs-body');
    body.innerHTML =
      stepHtml(position, speak, fromLeft) +
      // Every step, unseen in the same spot: the body takes the tallest.
      '<div class="bs-sizer" aria-hidden="true">' +
        STEPS.map(function (s, i) { return stepHtml(i, false, false); }).join('') +
      '</div>';
    body.scrollTop = 0;

    var foot = root.querySelector('.bs-foot');
    foot.className = 'bs-foot';
    foot.innerHTML =
      (position > 0 ? '<button type="button" class="bs-secondary" data-bs="previous">Back</button>' : '') +
      '<button type="button" class="bs-primary' + (speak ? ' is-waiting' : '') + '" data-bs="confirm">' +
        (checked[position] ? ICON_CHECK : '') + step.confirm +
      '</button>';

    if (speak) streamLine(delay || 250);
  }

  // Shows the line a word at a time, about two seconds in all.
  function streamLine(delay) {
    var words = root.querySelectorAll('.bs-step .bs-w');
    var gap = Math.max(60, Math.min(170, 2000 / words.length));
    var i = 0;
    function next() {
      if (i > 0) words[i - 1].classList.remove('is-last');
      words[i].classList.add('is-on', 'is-last');
      i += 1;
      talk = setTimeout(i < words.length ? next : finishLine, i < words.length ? gap : 400);
    }
    talk = setTimeout(next, delay);
  }

  // The whole line at once; Cozie leaves and the confirm button comes in.
  function finishLine() {
    clearTimeout(talk);
    if (!root) return;
    var line = root.querySelector('.bs-step .bs-say.is-speaking');
    if (!line) return;
    line.querySelectorAll('.bs-w').forEach(function (w) {
      w.classList.add('is-on');
      w.classList.remove('is-last');
    });
    line.classList.remove('is-speaking');
    line.removeAttribute('data-bs');
    var bunny = root.querySelector('.bs-step .bs-bunny');
    if (bunny) {
      bunny.removeAttribute('data-bs');
      bunny.classList.add('is-leaving');
      setTimeout(function () { bunny.remove(); }, 300);
    }
    var confirm = root.querySelector('.bs-primary.is-waiting');
    if (confirm) confirm.classList.remove('is-waiting');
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

  function onClick(e) {
    var t = e.target.closest('[data-bs], [data-bs-step]');
    if (!t) return;
    if (t.hasAttribute('data-bs-step')) {
      var i = Number(t.getAttribute('data-bs-step'));
      go(i, i < position);
      return;
    }
    var action = t.getAttribute('data-bs');
    if (action === 'close') close();
    if (action === 'guide' && window.SetupGuide) {
      SetupGuide.open(STEPS[position].guide);
    }
    if (action === 'previous') go(position - 1, true);
    if (action === 'confirm') confirmStep();
    if (action === 'skip') finishLine();
  }

  function onKey(e) {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
      return;
    }
    if (e.key === 'ArrowRight') go(position + 1);
    if (e.key === 'ArrowLeft') go(position - 1, true);
    if (e.key === 'Tab') {
      // Only buttons she can see: the confirm button waits while Cozie talks.
      var items = Array.prototype.slice.call(sheet.querySelectorAll('button')).filter(function (b) {
        return getComputedStyle(b).visibility !== 'hidden';
      });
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
    if (dx < 0) go(position + 1);
    else go(position - 1, true);
  }

  window.BeforeStart = { mount: mount, open: open, close: close };
})();
