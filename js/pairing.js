/* Connect your pump: a pretend pairing of Air 1 Pro, as in the Air 1 demo. It
 * looks for the pump for a moment, then shows both sides connected and a
 * See setup guide button.
 *
 * Use: Pairing.mount(container, { onGuide }); Pairing.open(); Pairing.close().
 * The container must be positioned; the sheet covers it. */
(function () {
  'use strict';

  var MESSAGES = { searching: 'Looking for your pump...', connected: 'All set.' };
  var BLUETOOTH = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="m6.5 6 11 12-5.5 4V2l5.5 4-11 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  var CLOSE = '<svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';

  var host, opts = {};
  var root, sheet, timer, lastFocus;

  function mount(container, options) {
    host = container;
    opts = options || {};
  }

  function open() {
    close(true);
    lastFocus = document.activeElement;
    root = document.createElement('div');
    root.className = 'pairing';
    root.innerHTML =
      '<div class="pairing-scrim" data-pair="close" aria-hidden="true"></div>' +
      '<section class="pairing-sheet" role="dialog" aria-modal="true" aria-labelledby="pairing-title" aria-describedby="pairing-message" tabindex="-1"></section>';
    sheet = root.querySelector('.pairing-sheet');
    root.addEventListener('click', onClick);
    root.addEventListener('keydown', onKey);
    host.append(root);
    show('searching');
    // Lay it out closed first, so adding is-open slides it in.
    void root.offsetWidth;
    root.classList.add('is-open');
    sheet.focus({ preventScroll: true });
    timer = setTimeout(function () {
      show('connected');
    }, 1150 + 360);
  }

  function show(phase) {
    sheet.dataset.phase = phase;
    sheet.innerHTML =
      '<div class="pairing-handle" aria-hidden="true"></div>' +
      '<header class="pairing-header">' +
        '<h2 id="pairing-title">Connect your pump</h2>' +
        '<button type="button" class="pairing-close" data-pair="close" aria-label="Close connection dialog">' + CLOSE + '</button>' +
      '</header>' +
      '<p class="pairing-message" id="pairing-message" role="status">' + MESSAGES[phase] + '</p>' +
      (phase === 'searching'
        ? '<div class="pairing-radar" aria-hidden="true"><span><span><span>' + BLUETOOTH + '</span></span></span></div>'
        : '<div class="pairing-sides">' + side('Left', 100) + side('Right', 80) + '</div>' +
          '<button type="button" class="pairing-next" data-pair="guide">See setup guide</button>');
    if (phase === 'connected') sheet.querySelector('.pairing-next').focus({ preventScroll: true });
  }

  function side(label, battery) {
    return '<div class="pairing-side">' +
      '<img class="pairing-photo" src="assets/images/pairing-pump.webp" alt="" draggable="false">' +
      '<span>' + label + '</span>' +
      '<small>Connected <span class="pairing-battery" role="img" aria-label="' + battery + '% battery">' + battery + '</span></small>' +
    '</div>';
  }

  function close(now) {
    clearTimeout(timer);
    if (!root) return;
    var leaving = root;
    root = sheet = null;
    if (now === true) {
      leaving.remove();
      return;
    }
    leaving.classList.remove('is-open');
    setTimeout(function () { leaving.remove(); }, 360);
    if (lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true });
  }

  function onClick(e) {
    var t = e.target.closest('[data-pair]');
    if (!t) return;
    var action = t.getAttribute('data-pair');
    if (action === 'close') close();
    if (action === 'guide') {
      close(true);
      if (opts.onGuide) opts.onGuide();
    }
  }

  function onKey(e) {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
      return;
    }
    if (e.key !== 'Tab') return;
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

  window.Pairing = { mount: mount, open: open, close: close };
})();
