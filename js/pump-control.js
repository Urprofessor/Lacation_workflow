/* Pump Control around the guide: opens Before Start on the first visit after
 * pairing, shows where she left off if she closes it part way, and runs a
 * simple session timer when she starts pumping. */
(function () {
  'use strict';

  var phone = document.getElementById('phone');
  var pc = phone.querySelector('.pc');
  var resume = document.getElementById('resume');
  var resumeCount = document.getElementById('resume-count');
  var startBtn = document.getElementById('start');
  var timer = null;
  var seconds = 0;

  BeforeStart.mount(phone, {
    onChange: showProgress,
    onStart: startPumping,
  });

  function showProgress(s) {
    var partWay = !s.finished && s.checked > 0;
    resume.hidden = !partWay;
    resumeCount.textContent = s.checked + ' of ' + s.total + ' checked';
    resume.querySelector('.pc-resume__ring').style.setProperty('--done', s.checked / s.total);
  }

  function clock(n) {
    var m = Math.floor(n / 60);
    var s = n % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function startPumping() {
    if (timer) return;
    pc.classList.add('is-running');
    startBtn.textContent = 'Pause';
    timer = setInterval(function () {
      seconds += 1;
      pc.querySelectorAll('.pc-time').forEach(function (t) {
        t.textContent = clock(seconds);
      });
    }, 1000);
  }

  function stopPumping() {
    clearInterval(timer);
    timer = null;
    pc.classList.remove('is-running');
    startBtn.textContent = 'Start Pumping';
  }

  startBtn.addEventListener('click', function () {
    if (timer) stopPumping();
    else startPumping();
  });
  resume.addEventListener('click', BeforeStart.open);
  document.getElementById('open-guide').addEventListener('click', BeforeStart.open);

  document.getElementById('replay').addEventListener('click', function () {
    stopPumping();
    seconds = 0;
    pc.querySelectorAll('.pc-time').forEach(function (t) {
      t.textContent = clock(0);
    });
    BeforeStart.reset();
    BeforeStart.open();
  });

  pc.querySelectorAll('.pc-modes button').forEach(function (b) {
    b.addEventListener('click', function () {
      pc.querySelectorAll('.pc-modes button').forEach(function (o) {
        o.setAttribute('aria-checked', String(o === b));
      });
    });
  });

  var level = document.getElementById('level');
  pc.querySelectorAll('[data-level]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = Number(level.value) + Number(b.getAttribute('data-level'));
      level.value = String(Math.min(15, Math.max(1, v)));
    });
  });

  // First visit after pairing: the guide opens on its own.
  setTimeout(BeforeStart.open, 500);
})();
