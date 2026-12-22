/* The phone: My Device, Pump Control and Pumping Record.
 *
 * Every time My Device opens, Air 1 Pro pretends to pair (Connect your pump);
 * See setup guide opens the guide on Before Start, and finishing it goes on
 * to Pump Control. The pump card also opens Pump Control. Stop there ends
 * the session: Pumping Record opens, and the guide over it on After Pumping;
 * finishing that stays on the record. Back and Close return to My Device,
 * which pairs again. */
(function () {
  'use strict';

  var phone = document.getElementById('phone');
  var controlScroll = phone.querySelector('.screen-control .pc-scroll');
  var recordDate = document.getElementById('record-date');
  var SCREENS = ['device', 'control', 'record'];
  var openTimer;

  Pairing.mount(phone, {
    onGuide: function () {
      BeforeStart.open('before', {
        onDone: function () {
          show('control');
        },
      });
    },
  });
  SetupGuide.mount(phone);
  BeforeStart.mount(phone);

  function show(screen) {
    clearTimeout(openTimer);
    Pairing.close(true);
    SetupGuide.close();
    BeforeStart.close();
    phone.dataset.screen = screen;
    if (screen === 'control') controlScroll.scrollTop = 0;
    if (location.hash !== '#' + screen) history.replaceState(null, '', '#' + screen);
    if (screen === 'device') openTimer = setTimeout(Pairing.open, 500);
    if (screen === 'record') {
      recordDate.textContent = new Date().toLocaleString('en-US', {
        month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
      });
      openTimer = setTimeout(function () { BeforeStart.open('after'); }, 700);
    }
  }

  document.getElementById('open-pump').addEventListener('click', function () {
    show('control');
  });
  document.getElementById('back-to-device').addEventListener('click', function () {
    show('device');
  });
  document.getElementById('stop-pump').addEventListener('click', function () {
    show('record');
  });
  document.getElementById('close-record').addEventListener('click', function () {
    show('device');
  });

  function fromHash() {
    var screen = location.hash.slice(1);
    show(SCREENS.indexOf(screen) === -1 ? 'device' : screen);
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
