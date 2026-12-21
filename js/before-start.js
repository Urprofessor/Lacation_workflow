/* Before Start: three checks before the first session on Air 1 Pro, shown as a
 * half sheet once the pump has paired. Confirming the last one goes
 * straight on to Pump Control.
 *
 * - Each step ends with her confirming the check ("Diaphragm is dry"),
 *   not a bare Next, and the progress bar fills as she checks.
 * - The first time a step shows, Cozie (the rabbit from the Air 1 demo,
 *   see cozie.js) fades in on the part of the picture the step is about,
 *   and says the step's line in a comic bubble, word by word. Then the
 *   bubble slides down into the paragraph under the title and she fades
 *   out. The confirm button is there all along: she need not wait. A tap
 *   on her or the bubble skips to the end. The line is written copy, not generated.
 * - The sheet is as tall as its tallest step, so it does not jump between
 *   steps or while a line streams.
 * - Swipe or arrow keys move between steps; Escape closes.
 * - "Full guide" (top right) opens the full 7-step setup guide at the step
 *   this check belongs to; closing it comes back here, nothing lost, and
 *   Finish on its last step goes straight on to Pump Control.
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
      // By the air outlet.
      cozie: { img: 2, x: 0.86, y: 0.82 },
    },
    {
      id: 'diaphragm',
      guide: 3, // Disassemble Parts
      title: 'Check the Diaphragm & Flange',
      text: 'Dry the inside of the diaphragm completely before assembly and use.',
      confirm: 'Diaphragm is dry',
      images: [{ src: 'assets/images/diaphragm-dry.webp', alt: 'A dry diaphragm is marked right; one with water inside is marked wrong.' }],
      // Beside the wet diaphragm's cross.
      cozie: { img: 0, x: 0.86, y: 0.88 },
    },
    {
      id: 'pour',
      guide: 7, // First Session
      title: 'Take the Motor Off Before Pouring',
      text: 'After pumping, separate the milk collector first, keep the flange upright and pour slowly.',
      // The right way large on the left, the two wrong ways stacked beside it.
      lead: true,
      images: [
        { src: 'assets/images/pour-right.webp', alt: 'Right: the milk collector on its own, flange upright, pouring into the bottle.' },
        { src: 'assets/images/pour-motor-on.webp', alt: 'Wrong: pouring with the motor still attached, milk leaking.' },
        { src: 'assets/images/pour-curved-up.png', alt: 'Wrong: curved side up, the plug blocks the flow and milk misses the bottle.' },
      ],
      confirm: 'Got it, motor off first',
      // Beside the curved-side-up cross.
      cozie: { img: 2, x: 0.9, y: 0.93 },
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
  var scene = null;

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
        // Cozie and her bubble, free to cross the sheet and its edge.
        '<div class="cz-stage" aria-hidden="true"></div>' +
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
    endScene();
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

  function finish() {
    close();
    if (opts.onDone) opts.onDone();
  }

  function confirmStep() {
    checked[position] = true;
    // The next unchecked step after this one, else the first one left.
    var next = checked.indexOf(false, position + 1);
    if (next === -1) next = checked.indexOf(false);
    if (next === -1) {
      // All three checked: on to Pump Control, no done screen.
      finish();
    } else {
      go(next, next < position);
    }
  }

  // One step's picture, label, title and line. waiting: the line is
  // there but unseen, until Cozie's bubble lands on it.
  function stepHtml(i, waiting, fromLeft) {
    var step = STEPS[i];
    return (
      '<article class="bs-step' + (fromLeft ? ' from-left' : '') + '">' +
        '<figure class="bs-art' + (step.images.length > 1 ? ' is-grid' : '') + (step.lead ? ' is-lead' : '') + '">' +
          step.images.map(function (img) {
            return '<img src="' + img.src + '" alt="' + img.alt + '">';
          }).join('') +
        '</figure>' +
        // Label and title under the picture, then the line.
        '<div class="bs-label">Step ' + (i + 1) + '</div>' +
        '<h3 class="bs-title">' + step.title + '</h3>' +
        '<p class="bs-say' + (waiting ? ' is-waiting' : '') + '">' + step.text + '</p>' +
      '</article>'
    );
  }

  function render(fromLeft, delay) {
    var step = STEPS[position];
    var speak = !spoken[position] && !!window.Cozie;
    spoken[position] = true;
    endScene();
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
      '<button type="button" class="bs-primary" data-bs="confirm">' +
        (checked[position] ? ICON_CHECK : '') + step.confirm +
      '</button>';

    if (speak) playScene(delay || 320);
  }

  // ---------- Cozie's scene for the step on screen ----------

  // A spot on a picture as a point on the stage: x and y are fractions of
  // the area the picture is drawn in (pictures keep their shape).
  function spotAt(spot) {
    var img = root.querySelectorAll('.bs-step .bs-art img')[spot.img];
    var stage = root.getBoundingClientRect();
    var box = img.getBoundingClientRect();
    var w = box.width;
    var h = box.height;
    if (img.naturalWidth && img.naturalHeight) {
      var k = Math.min(box.width / img.naturalWidth, box.height / img.naturalHeight);
      w = img.naturalWidth * k;
      h = img.naturalHeight * k;
    }
    return {
      x: box.left - stage.left + (box.width - w) / 2 + w * spot.x,
      y: box.top - stage.top + (box.height - h) / 2 + h * spot.y,
    };
  }

  // Where the bubble may go: inside the sheet, clear of its edges.
  function bubbleBounds() {
    var stage = root.getBoundingClientRect();
    var box = sheet.getBoundingClientRect();
    return {
      left: box.left - stage.left + 12,
      right: box.right - stage.left - 12,
      top: box.top - stage.top + 10,
      bottom: box.bottom - stage.top - 12,
    };
  }

  // She fades in on her spot, says the line, then the bubble lands and
  // she fades out.
  // Resolves once the sheet has slid up and the step has slid in, so Cozie
  // is placed where the picture ends up, even on a slow phone.
  function settled() {
    var moving = [root.querySelector('.bs-sheet'), root.querySelector('.bs-body > .bs-step')];
    var animations = [];
    moving.forEach(function (el) {
      if (el && el.getAnimations) animations = animations.concat(el.getAnimations());
    });
    return Promise.all(animations.map(function (a) {
      return a.finished.catch(function () {});
    }));
  }

  function playScene(delay) {
    var step = STEPS[position];
    var stageEl = root.querySelector('.cz-stage');
    var line = root.querySelector('.bs-step .bs-say');
    var run = { ended: false, rabbit: null, bubble: null, timer: null };
    scene = run;

    run.timer = setTimeout(function () {
      settled().then(start);
    }, delay);

    function start() {
      if (run.ended) return;
      var spot = spotAt(step.cozie);
      var rabbit = run.rabbit = Cozie.rabbit(stageEl);
      rabbit.el.setAttribute('data-bs', 'skip');
      rabbit.appear(spot).then(function () {
        if (run.ended) return;
        var bubble = run.bubble = Cozie.bubble(stageEl, step.text, bubbleBounds());
        bubble.el.setAttribute('data-bs', 'skip');
        bubble.place(spot);
        rabbit.talk(true);
        return bubble.stream();
      }).then(function () {
        if (!run.ended) wrapUp(run, line);
      });
    }
  }

  // The bubble slides into the paragraph and she fades out.
  function wrapUp(run, line) {
    if (run.ended) return;
    run.ended = true;
    if (run.bubble) {
      run.bubble.showAll();
      run.bubble.land(line);
      setTimeout(function () { reveal(line); }, 140);
    } else {
      reveal(line);
    }
    if (run.rabbit) run.rabbit.leave();
  }

  function reveal(line) {
    if (!line.classList.contains('is-waiting')) return;
    line.classList.remove('is-waiting');
    line.classList.add('is-landed');
  }

  // A tap on her or the bubble: she flinches and it all wraps up at once.
  function skipScene() {
    if (!scene || scene.ended || !root) return;
    clearTimeout(scene.timer);
    if (scene.rabbit) scene.rabbit.poke();
    wrapUp(scene, root.querySelector('.bs-step .bs-say'));
  }

  // Leaving the step: Cozie and the bubble go at once, the line stays.
  function endScene() {
    if (!scene) return;
    scene.ended = true;
    clearTimeout(scene.timer);
    if (scene.rabbit) scene.rabbit.remove();
    if (scene.bubble) scene.bubble.remove();
    scene = null;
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
      skipScene();
      // Closing the guide comes back here; finishing it goes straight on to
      // Pump Control, as checking all three does.
      SetupGuide.open(STEPS[position].guide, { onFinish: finish });
    }
    if (action === 'previous') go(position - 1, true);
    if (action === 'confirm') confirmStep();
    if (action === 'skip') skipScene();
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
      var items = Array.prototype.slice.call(sheet.querySelectorAll('button'));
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
