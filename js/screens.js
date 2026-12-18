/* The phone: My Device and Pump Control, both pictures of the Air 1 demo's
 * pages. The pump card opens Pump Control; Start Pumping shows the running
 * page, and Hold to End or Pause goes back.
 *
 * When Before Start appears is a setting, so the demo's controls can show
 * both ways:
 * - trigger 'start' (the requirement): it opens when she taps Start
 *   Pumping, instead of starting; 'enter' (the Air 1 demo): it opens when
 *   she enters Pump Control, and Start Pumping always starts.
 * - repeat 'until-done': it keeps appearing until all checks are
 *   confirmed; 'once': only the first time.
 * Leaving it part way shows a banner that picks it up again.
 *
 * window.Demo is what the controls use; 'demo:change' fires on document
 * whenever something they show changes. */
(function () {
  'use strict';

  var phone = document.getElementById('phone');
  var control = phone.querySelector('.screen-control');
  var resume = document.getElementById('resume');
  var resumeCount = document.getElementById('resume-count');

  var settings = { trigger: 'start', repeat: 'until-done' };
  var asked = false; // Whether the trigger has shown it yet.

  function changed() {
    document.dispatchEvent(new CustomEvent('demo:change'));
  }

  BeforeStart.mount(phone, {
    onChange: function (s) {
      showProgress(s);
      changed();
    },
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
    changed();
  }

  // Whether the trigger should show the guide now, and note that it has.
  function shouldAsk(trigger) {
    if (settings.trigger !== trigger || BeforeStart.state().finished) return false;
    if (settings.repeat === 'once' && asked) return false;
    asked = true;
    return true;
  }

  function show(screen) {
    var entering = screen === 'control' && phone.dataset.screen !== 'control';
    phone.dataset.screen = screen;
    if (location.hash !== '#' + screen) history.replaceState(null, '', '#' + screen);
    if (screen !== 'control') {
      BeforeStart.close();
      control.dataset.state = 'idle';
    }
    changed();
    return entering;
  }

  function enterControl() {
    if (show('control') && shouldAsk('enter')) setTimeout(BeforeStart.open, 400);
  }

  function startOver() {
    BeforeStart.reset();
    asked = false;
    show('device');
  }

  document.getElementById('open-pump').addEventListener('click', enterControl);
  document.getElementById('back-to-device').addEventListener('click', function () {
    show('device');
  });
  document.getElementById('start').addEventListener('click', function () {
    if (shouldAsk('start')) BeforeStart.open();
    else setPumping(true);
  });
  document.getElementById('end').addEventListener('click', function () {
    setPumping(false);
  });
  document.getElementById('pause').addEventListener('click', function () {
    setPumping(false);
  });
  resume.addEventListener('click', function () {
    BeforeStart.open();
  });

  window.addEventListener('hashchange', function () {
    if (location.hash === '#control') enterControl();
    else show('device');
  });

  phone.dataset.screen = '';
  if (location.hash === '#control') enterControl();
  else show('device');

  window.Demo = {
    settings: settings,
    show: show,
    enterControl: enterControl,
    setPumping: setPumping,
    startOver: startOver,
    state: function () {
      return {
        screen: phone.dataset.screen,
        pumping: control.dataset.state === 'running',
        guide: BeforeStart.state(),
      };
    },
  };
})();
