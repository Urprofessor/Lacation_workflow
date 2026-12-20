/* Pump Control: mode and level for each side.
 *
 * - Mode: tap Stimulation, Expression or Mixed on either side. While Sync
 *   is on, both sides take the same mode.
 * - Level 1 to 15: tap or drag a side's scale, or use the arrow keys on it.
 *   Both moves the two sides up or down one level.
 * Starts as in the design: Expression on both sides, Sync on, left 5,
 * right 9. */
(function () {
  'use strict';

  var MIN = 1;
  var MAX = 15;
  var TRACK = 170; // scale height
  var PILL = 36; // level pill height
  var TICKS = 16;

  var page = document.querySelector('.pc');
  if (!page) return;

  var state = { sync: true, mode: { l: 'expression', r: 'expression' }, level: { l: 5, r: 9 } };

  // The pill's centre for a level: level 5 sits at 120, level 9 at 73.
  function centre(level) {
    return 167 - (level - 1) * 11.75;
  }
  function levelAt(y) {
    var level = Math.round((167 - y) / 11.75) + 1;
    return Math.min(MAX, Math.max(MIN, level));
  }

  function renderMode(side) {
    var group = page.querySelector('.pc-modes[data-side="' + side + '"]');
    group.querySelectorAll('.pc-mode').forEach(function (b) {
      b.setAttribute('aria-checked', String(b.dataset.mode === state.mode[side]));
    });
  }

  function renderLevel(side) {
    var scale = page.querySelector('.pc-side[data-side="' + side + '"] .pc-scale');
    var level = state.level[side];
    var c = centre(level);
    var pill = scale.querySelector('.pc-level');
    pill.textContent = level;
    pill.style.setProperty('--top', c - PILL / 2 + 'px');
    scale.setAttribute('aria-valuenow', level);

    // Ticks below the pill light up: dark and pink in turn.
    var first = -1;
    scale.querySelectorAll('.pc-ticks i').forEach(function (tick, i) {
      var y = (i * (TRACK - 1.5)) / (TICKS - 1);
      var on = y > c;
      if (on && first === -1) first = i;
      tick.className = on
        ? (i - first) % 2 === 0 ? 'is-on' : 'is-on-minor'
        : i % 2 === 1 ? 'is-major' : '';
    });
  }

  function setMode(side, mode) {
    state.mode[side] = mode;
    if (state.sync) state.mode[side === 'l' ? 'r' : 'l'] = mode;
    renderMode('l');
    renderMode('r');
  }

  function setLevel(side, level) {
    state.level[side] = Math.min(MAX, Math.max(MIN, level));
    renderLevel(side);
  }

  function setSync(on) {
    state.sync = on;
    page.dataset.sync = on ? 'on' : 'off';
    page.querySelector('#pc-sync').setAttribute('aria-pressed', String(on));
    if (on) setMode('l', state.mode.l);
  }

  page.querySelectorAll('.pc-modes').forEach(function (group) {
    group.addEventListener('click', function (e) {
      var b = e.target.closest('.pc-mode');
      if (b) setMode(group.dataset.side, b.dataset.mode);
    });
  });

  page.querySelector('#pc-sync').addEventListener('click', function () {
    setSync(!state.sync);
  });

  page.querySelectorAll('.pc-side').forEach(function (col) {
    var side = col.dataset.side;
    var scale = col.querySelector('.pc-scale');
    var dragging = false;
    function follow(e) {
      setLevel(side, levelAt(e.clientY - scale.getBoundingClientRect().top));
    }
    scale.addEventListener('pointerdown', function (e) {
      dragging = true;
      scale.setPointerCapture(e.pointerId);
      follow(e);
    });
    scale.addEventListener('pointermove', function (e) {
      if (dragging) follow(e);
    });
    scale.addEventListener('pointerup', function () {
      dragging = false;
    });
    scale.addEventListener('pointercancel', function () {
      dragging = false;
    });
    scale.addEventListener('keydown', function (e) {
      var step = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      setLevel(side, state.level[side] + step);
    });
  });

  page.querySelector('.pc-both-up').addEventListener('click', function () {
    setLevel('l', state.level.l + 1);
    setLevel('r', state.level.r + 1);
  });
  page.querySelector('.pc-both-down').addEventListener('click', function () {
    setLevel('l', state.level.l - 1);
    setLevel('r', state.level.r - 1);
  });

  setSync(true);
  renderLevel('l');
  renderLevel('r');
})();
