/* The half sheet: Before Start and After Pumping, for what she did not read
 * in the video guide. Two tabs, each with its own steps and progress.
 *
 * - screens.js opens it over Pump Control and says which parts she has read.
 *   A read part has a check on its tab and its steps already checked; the
 *   sheet opens on the first part she has not.
 * - Next checks a step and goes on, and the progress bar fills as she does.
 *   From the last step of a part it goes on to the other part if that is
 *   still unread; on the last one it says Done and closes the sheet.
 *   Closing it counts as read.
 * - The sheet is as tall as its tallest step, so it does not jump between
 *   steps or tabs.
 * - Swipe or arrow keys move between steps; Escape closes.
 *
 * Use: BeforeStart.mount(container); BeforeStart.open([beforeRead,
 * afterRead]). The container must be positioned; the sheet covers it. */
(function () {
  'use strict';

  var TABS = CareSteps.parts;

  var ICON_CLOSE = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var ICON_CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  var host, root, sheet;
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

  // For the panel beside the phone (read-panel.js).
  function tell(detail) {
    document.dispatchEvent(new CustomEvent('guide-read', { detail: detail }));
  }

  function mount(container) {
    host = container;
  }

  function open(read) {
    if (root) return;
    lastFocus = document.activeElement;
    tab = Math.max(0, read.indexOf(false));
    position = TABS.map(function () { return 0; });
    checked = TABS.map(function (t, i) {
      return t.steps.map(function () { return read[i]; });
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
                return '<button type="button" data-bs-tab="' + i + '"></button>';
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

  // Her closing it: what was left counts as read.
  function dismiss() {
    checked.forEach(function (steps, part) {
      if (steps.indexOf(false) !== -1) tell({ type: 'read', part: part, how: 'close' });
    });
    close();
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

  function confirmStep() {
    var wasRead = checked[tab].indexOf(false) === -1;
    checked[tab][position[tab]] = true;
    var skipped = checked[tab].indexOf(false);
    if (!wasRead && skipped === -1) tell({ type: 'read', part: tab, how: 'confirm' });
    if (position[tab] < TABS[tab].steps.length - 1) {
      go(position[tab] + 1);
      return;
    }
    // After the last step, one she skipped, then the other part.
    if (skipped !== -1) {
      go(skipped);
      return;
    }
    var other = 1 - tab;
    var left = checked[other].indexOf(false);
    if (left === -1) {
      close();
    } else {
      position[other] = left;
      switchTab(other);
    }
  }

  // Back from the first step of After Pumping is the last of Before Start.
  function previous() {
    if (position[tab] > 0) {
      go(position[tab] - 1);
    } else {
      position[tab - 1] = TABS[tab - 1].steps.length - 1;
      switchTab(tab - 1);
    }
  }

  function stepHtml(step, i, back) {
    return (
      '<article class="bs-step' + (back ? ' from-left' : '') + '">' +
        '<h2 class="bs-title">Step ' + (i + 1) + ': ' + step.title + '</h2>' +
        '<p class="bs-say">' + step.text + '</p>' +
        '<div class="bs-card">' + CareSteps.art(step) + '</div>' +
      '</article>'
    );
  }

  function render(back) {
    var steps = TABS[tab].steps;
    var at = position[tab];
    // Nothing after this step, and nothing left but it.
    var last = at === steps.length - 1 && checked.every(function (part, i) {
      return part.every(function (done, k) { return done || (i === tab && k === at); });
    });

    root.querySelector('.bs-tabs').dataset.tab = TABS[tab].id;
    root.querySelectorAll('[data-bs-tab]').forEach(function (b, i) {
      var done = checked[i].indexOf(false) === -1;
      b.innerHTML = (done ? ICON_CHECK : '') + TABS[i].name;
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
      stepHtml(steps[at], at, back) +
      // Every step of both tabs, unseen in the same spot: the body takes
      // the tallest.
      '<div class="bs-sizer" aria-hidden="true">' +
        TABS.map(function (t) {
          return t.steps.map(function (s, i) { return stepHtml(s, i); }).join('');
        }).join('') +
      '</div>';
    body.scrollTop = 0;

    root.querySelector('.bs-foot').innerHTML =
      '<div class="bs-actions">' +
        (at > 0 || tab > 0 ? '<button type="button" class="bs-secondary" data-bs="previous">Previous</button>' : '') +
        '<button type="button" class="bs-primary" data-bs="confirm">' + (last ? 'Done' : 'Next') + '</button>' +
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
    if (action === 'close') dismiss();
    if (action === 'previous') previous();
    if (action === 'confirm') confirmStep();
  }

  function onKey(e) {
    if (e.key === 'Escape') {
      e.stopPropagation();
      dismiss();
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
