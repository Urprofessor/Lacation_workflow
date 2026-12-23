/* The phone: My Device and Pump Control.
 *
 * Every time My Device opens, Air 1 Pro pretends to pair for the first time
 * (Connect your pump). See setup guide opens Welcome and the video guide.
 * Its finish page goes on to Pump Control; leaving it early or skipping it
 * comes back to My Device, where the card now says the pump is ready and
 * Get Start opens Pump Control. What she has not read of the guide's first
 * two steps, Before Start and After Pumping, comes up there in the half
 * sheet, once. Back on Pump Control returns to My Device, which pairs
 * again. #control opens Pump Control on its own, with no guide. */
(function () {
  'use strict';

  var phone = document.getElementById('phone');
  var controlScroll = phone.querySelector('.screen-control .pc-scroll');
  var openTimer;
  // Before Start and After Pumping, read or not. Nothing is asked of her
  // until the pump pairs.
  var read = [true, true];

  Pairing.mount(phone, {
    onGuide: function () {
      SetupGuide.open(afterGuide);
    },
  });
  SetupGuide.mount(phone);
  BeforeStart.mount(phone);

  function tell(type) {
    document.dispatchEvent(new CustomEvent('guide-read', { detail: { type: type } }));
  }

  function afterGuide(nowRead, finished) {
    read = nowRead;
    if (finished) {
      toControl();
      return;
    }
    phone.dataset.pump = 'ready';
    tell('ready');
    document.getElementById('get-start').focus({ preventScroll: true });
  }

  function toControl() {
    tell('left');
    show('control');
  }

  function show(screen) {
    clearTimeout(openTimer);
    Pairing.close(true);
    SetupGuide.close();
    BeforeStart.close();
    phone.dataset.screen = screen;
    delete phone.dataset.pump;
    if (screen === 'control') controlScroll.scrollTop = 0;
    if (location.hash !== '#' + screen) history.replaceState(null, '', '#' + screen);
    if (screen === 'device') {
      read = [false, false];
      tell('reset');
      openTimer = setTimeout(Pairing.open, 500);
    } else if (read.indexOf(false) !== -1) {
      openTimer = setTimeout(function () {
        BeforeStart.open(read);
        read = [true, true];
      }, 500);
    }
  }

  document.getElementById('open-pump').addEventListener('click', toControl);
  document.getElementById('get-start').addEventListener('click', toControl);
  document.getElementById('back-to-device').addEventListener('click', function () {
    show('device');
  });

  function fromHash() {
    show(location.hash === '#control' ? 'control' : 'device');
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
