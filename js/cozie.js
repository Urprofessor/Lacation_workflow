/* Cozie, the rabbit from the Air 1 demo, brought to life: she fades in
 * where she is needed and fades out when she is done, bobs and twitches
 * her ears while she talks, blinks, and flinches when tapped. A comic
 * bubble beside her streams a line word by word and at the end slides
 * into the paragraph that keeps the line.
 *
 * Both live on a stage: a layer over the whole phone, so they can cross
 * any box. Points are her feet: { x, y } in the stage's pixels.
 *
 * Use:
 *   var cozie = Cozie.rabbit(stage);
 *   cozie.appear(p).then(...);
 *   cozie.talk(true); cozie.poke(); cozie.leave().then(...);
 *   var bubble = Cozie.bubble(stage, text, bounds);
 *   bubble.place(p); bubble.stream().then(...); bubble.showAll();
 *   bubble.land(paragraph).then(...); */
(function () {
  'use strict';

  var ART_URL = 'assets/tabbar/cozie-rabbit.svg';
  var W = 48;
  var H = 49;

  // The drawing, inlined once it has loaded so her ears and eyes can move;
  // a plain picture until then.
  var art = null;
  if (window.fetch) {
    fetch(ART_URL)
      .then(function (r) { return r.ok ? r.text() : null; })
      .then(function (t) { if (t && t.indexOf('<svg') !== -1) art = t; })
      .catch(function () {});
  }

  function feet(p) {
    return 'translate(' + (p.x - W / 2) + 'px,' + (p.y - H) + 'px)';
  }

  function rabbit(stage) {
    var el = document.createElement('div');
    el.className = 'cz';
    el.innerHTML =
      '<div class="cz-inner"><div class="cz-bob">' +
        (art || '<img src="' + ART_URL + '" alt="">') +
      '</div></div>';
    var inner = el.firstChild;
    var svg = el.querySelector('svg');
    if (svg) {
      svg.removeAttribute('style');
      mark(svg, 'Ellipse 23026', 'cz-ear cz-ear-l');
      mark(svg, 'Ellipse 23027', 'cz-ear cz-ear-r');
      mark(svg, 'Ellipse 23028', 'cz-eye');
      mark(svg, 'Ellipse 23029', 'cz-eye');
    }
    stage.append(el);

    var running = [];

    function place(p) {
      el.style.transform = feet(p);
    }

    function talk(on) {
      el.classList.toggle('is-talking', on);
    }

    // A tap: she flinches.
    function poke() {
      inner.animate([
        { transform: 'scale(1, 1)' },
        { transform: 'scale(1.18, 0.8)' },
        { transform: 'scale(0.94, 1.08)' },
        { transform: 'scale(1, 1)' },
      ], { duration: 260, easing: 'ease-out' });
    }

    // Fades in at p, growing a little from her feet. The fade is on the
    // outer layer, which holds where she is; the growing on the inner one,
    // so it does not pull her off her spot.
    function appear(p) {
      place(p);
      var fade = el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out', fill: 'backwards' });
      var grow = inner.animate([{ scale: 0.85 }, { scale: 1 }], { duration: 320, easing: 'ease-out', fill: 'backwards' });
      running.push(fade, grow);
      return ended(fade);
    }

    // Fades out where she is, then she is gone.
    function leave() {
      talk(false);
      var fade = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'ease-in', fill: 'forwards' });
      var shrink = inner.animate([{ scale: 1 }, { scale: 0.9 }], { duration: 300, easing: 'ease-in', fill: 'forwards' });
      running.push(fade, shrink);
      return ended(fade).then(remove);
    }

    function ended(animation) {
      return new Promise(function (resolve) {
        animation.onfinish = resolve;
        animation.oncancel = resolve;
      });
    }

    function remove() {
      running.forEach(function (a) { a.cancel(); });
      el.remove();
    }

    return { el: el, appear: appear, talk: talk, poke: poke, leave: leave, remove: remove };
  }

  function mark(svg, id, cls) {
    var g = svg.querySelector('[id="' + id + '"]');
    if (g) g.setAttribute('class', cls);
  }

  // The comic bubble: as wide as fits beside her, its full size set from
  // the start so it does not grow while the words come in.
  function bubble(stage, text, bounds) {
    var el = document.createElement('div');
    el.className = 'cz-bubble';
    el.innerHTML = text.split(' ').map(function (w) { return '<span class="cz-w">' + w + ' </span>'; }).join('');
    stage.append(el);
    var words = el.querySelectorAll('.cz-w');
    var timer = null;
    var finish = null;
    var placed = false;

    function place(p) {
      var headY = p.y - H * 0.62;
      var room = { left: p.x - W / 2 - 12 - bounds.left, right: bounds.right - (p.x + W / 2 + 12) };
      var side = room.left >= room.right ? 'left' : 'right';
      var width = Math.min(224, room[side]);
      if (width < 150) side = 'top';
      if (side === 'top') width = Math.min(240, bounds.right - bounds.left);
      el.style.width = width + 'px';
      var h = el.offsetHeight;
      var x;
      var y;
      var tail;
      if (side === 'top') {
        x = clamp(p.x - width / 2, bounds.left, bounds.right - width);
        y = clamp(p.y - H - 12 - h, bounds.top, bounds.bottom - h);
        tail = clamp(p.x - x, 18, width - 18);
      } else {
        x = side === 'left' ? p.x - W / 2 - 12 - width : p.x + W / 2 + 12;
        // Hangs down from her head: over the foot of the picture and the
        // space under it, not the drawing she is talking about.
        y = clamp(headY - 18, bounds.top, bounds.bottom - h);
        tail = clamp(headY - y, 14, h - 14);
      }
      el.setAttribute('data-side', side);
      el.style.setProperty('--tail', tail + 'px');
      el.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      if (!placed) {
        placed = true;
        el.classList.add('is-in');
      }
    }

    // A word at a time, about two seconds for the line; the promise
    // settles once the line is out.
    function stream() {
      var gap = Math.max(60, Math.min(170, 2000 / words.length));
      var i = 0;
      return new Promise(function (resolve) {
        finish = resolve;
        function next() {
          if (i > 0) words[i - 1].classList.remove('is-last');
          words[i].classList.add('is-on', 'is-last');
          i += 1;
          timer = setTimeout(i < words.length ? next : showAll, i < words.length ? gap : 450);
        }
        timer = setTimeout(next, 120);
      });
    }

    function showAll() {
      clearTimeout(timer);
      words.forEach(function (w) {
        w.classList.add('is-on');
        w.classList.remove('is-last');
      });
      if (finish) finish();
      finish = null;
    }

    // Slides and shrinks toward the paragraph and fades as it lands there.
    function land(target) {
      var stageBox = stage.getBoundingClientRect();
      var box = target.getBoundingClientRect();
      var from = getComputedStyle(el).transform;
      var fly = el.animate([
        { transform: from, opacity: 1 },
        { transform: 'translate(' + (box.left - stageBox.left) + 'px,' + (box.top - stageBox.top) + 'px) scale(0.9)', opacity: 0 },
      ], { duration: 380, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' });
      return new Promise(function (resolve) {
        var done = function () {
          remove();
          resolve();
        };
        fly.onfinish = done;
        fly.oncancel = done;
      });
    }

    function remove() {
      clearTimeout(timer);
      if (finish) finish();
      finish = null;
      el.remove();
    }

    return { el: el, place: place, stream: stream, showAll: showAll, land: land, remove: remove };
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  window.Cozie = { rabbit: rabbit, bubble: bubble, size: { w: W, h: H } };
})();
