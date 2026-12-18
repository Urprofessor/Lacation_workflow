/* The phone: My Device and Pump Control, both pictures of the Air 1 demo's
 * pages. The pump card opens Pump Control, which opens Before Start on its
 * first visit after pairing and shows where she left off if she closes it
 * part way. Start Pumping shows the running page; Hold to End or Pause
 * goes back. */
(function () {
  'use strict';

  var phone = document.getElementById('phone');
  var control = phone.querySelector('.screen-control');
  var resume = document.getElementById('resume');
  var resumeCount = document.getElementById('resume-count');
  var visited = false;

  BeforeStart.mount(phone, {
    onChange: showProgress,
    onStart: function () {
      setPumping(true);
    },
  });

  function showProgress(s) {
    resume.hidden = s.finished || s.checked === 0;
    resumeCount.textContent = s.checked + ' of ' + s.total + ' checked';
    resume.querySelector('.pc-resume__ring').style.setProperty('--done', s.checked / s.total);
  }

  function setPumping(on) {
    control.dataset.state = on ? 'running' : 'idle';
  }

  function show(screen) {
    phone.dataset.screen = screen;
    if (location.hash !== '#' + screen) history.replaceState(null, '', '#' + screen);
    // First visit after pairing: the guide opens on its own.
    if (screen === 'control' && !visited) {
      visited = true;
      setTimeout(BeforeStart.open, 400);
    }
  }

  document.getElementById('open-pump').addEventListener('click', function () {
    show('control');
  });
  document.getElementById('back-to-device').addEventListener('click', function () {
    BeforeStart.close();
    setPumping(false);
    show('device');
  });
  document.getElementById('start').addEventListener('click', function () {
    setPumping(true);
  });
  document.getElementById('end').addEventListener('click', function () {
    setPumping(false);
  });
  document.getElementById('pause').addEventListener('click', function () {
    setPumping(false);
  });
  resume.addEventListener('click', BeforeStart.open);

  document.getElementById('replay').addEventListener('click', function () {
    setPumping(false);
    BeforeStart.reset();
    visited = true;
    show('control');
    BeforeStart.open();
  });

  window.addEventListener('hashchange', function () {
    show(location.hash === '#control' ? 'control' : 'device');
  });

  show(location.hash === '#control' ? 'control' : 'device');
})();
