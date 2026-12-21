/* The phone: My Device and Pump Control.
 *
 * Every time My Device opens, Air 1 Pro pretends to pair (Connect your pump);
 * See setup guide opens Before Start, and finishing it goes on to Pump
 * Control. The pump card also opens Pump Control. Back there returns to
 * My Device, which pairs again. */
(function () {
  'use strict';

  var phone = document.getElementById('phone');
  var controlScroll = phone.querySelector('.screen-control .pc-scroll');
  var pairTimer;

  Pairing.mount(phone, {
    onGuide: function () {
      BeforeStart.open();
    },
  });
  SetupGuide.mount(phone);
  BeforeStart.mount(phone, {
    onDone: function () {
      show('control');
    },
  });

  function show(screen) {
    clearTimeout(pairTimer);
    Pairing.close(true);
    SetupGuide.close();
    BeforeStart.close();
    phone.dataset.screen = screen;
    if (screen === 'control') controlScroll.scrollTop = 0;
    if (location.hash !== '#' + screen) history.replaceState(null, '', '#' + screen);
    if (screen === 'device') pairTimer = setTimeout(Pairing.open, 500);
  }

  document.getElementById('open-pump').addEventListener('click', function () {
    show('control');
  });
  document.getElementById('back-to-device').addEventListener('click', function () {
    show('device');
  });

  window.addEventListener('hashchange', function () {
    show(location.hash === '#control' ? 'control' : 'device');
  });

  show(location.hash === '#control' ? 'control' : 'device');
})();
