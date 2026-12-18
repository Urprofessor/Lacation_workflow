/* The phone: My Device and Pump Control, both pictures of the Air 1 demo's
 * pages.
 *
 * Every time My Device opens, Air 1 pretends to pair (Connect your pump);
 * See setup guide opens Before Start, and finishing it goes on to Pump
 * Control. The pump card also opens Pump Control. There, Start Pumping
 * shows the running page, Hold to End or Pause goes back, and Back returns
 * to My Device, which pairs again. */
(function () {
  'use strict';

  var phone = document.getElementById('phone');
  var control = phone.querySelector('.screen-control');
  var pairTimer;

  Pairing.mount(phone, {
    onGuide: function () {
      BeforeStart.open();
    },
  });
  BeforeStart.mount(phone, {
    onDone: function () {
      show('control');
    },
  });

  function setPumping(on) {
    control.dataset.state = on ? 'running' : 'idle';
  }

  function show(screen) {
    clearTimeout(pairTimer);
    Pairing.close(true);
    BeforeStart.close();
    setPumping(false);
    phone.dataset.screen = screen;
    if (location.hash !== '#' + screen) history.replaceState(null, '', '#' + screen);
    if (screen === 'device') pairTimer = setTimeout(Pairing.open, 500);
  }

  document.getElementById('open-pump').addEventListener('click', function () {
    show('control');
  });
  document.getElementById('back-to-device').addEventListener('click', function () {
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

  window.addEventListener('hashchange', function () {
    show(location.hash === '#control' ? 'control' : 'device');
  });

  show(location.hash === '#control' ? 'control' : 'device');
})();
