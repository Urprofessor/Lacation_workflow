/* The demo's control panel beside the phone: shows where the demo is, sets
 * when Before Start appears, and jumps to any page or check. On a narrow
 * screen it folds behind a Triggers button, as in the Air 1 demo. */
(function () {
  'use strict';

  var panel = document.getElementById('panel');
  var toggle = document.getElementById('panel-toggle');
  var status = document.getElementById('panel-status');

  var SCREEN_NAMES = { device: '设备页', control: '吸奶控制页' };

  function render() {
    var s = Demo.state();
    var g = s.guide;
    status.innerHTML =
      '<span>' + (SCREEN_NAMES[s.screen] || '') + (s.pumping ? ' · 吸奶中' : '') + '</span>' +
      '<span>注意事项 ' + (g.finished ? '已全部确认' : g.checked + ' / ' + g.total) + '</span>';
    panel.querySelectorAll('[data-setting]').forEach(function (b) {
      var on = Demo.settings[b.dataset.setting] === b.dataset.value;
      b.setAttribute('aria-checked', String(on));
    });
  }

  var ACTIONS = {
    device: function () {
      Demo.show('device');
    },
    control: function () {
      Demo.enterControl();
    },
    pumping: function () {
      Demo.show('control');
      Demo.setPumping(true);
    },
    'step-0': openAt(0),
    'step-1': openAt(1),
    'step-2': openAt(2),
    'step-3': openAt(3),
    done: function () {
      Demo.show('control');
      Demo.setPumping(false);
      BeforeStart.open('done');
    },
    'left-part-way': function () {
      Demo.show('control');
      Demo.setPumping(false);
      BeforeStart.close();
      BeforeStart.setChecked(2);
    },
    confirmed: function () {
      BeforeStart.close();
      BeforeStart.setChecked(BeforeStart.state().total);
    },
    'start-over': function () {
      Demo.startOver();
    },
  };

  // Opens Before Start at a step, with the steps before it checked.
  function openAt(i) {
    return function () {
      Demo.show('control');
      Demo.setPumping(false);
      BeforeStart.setChecked(i);
      BeforeStart.open(i);
    };
  }

  panel.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.setting) {
      Demo.settings[b.dataset.setting] = b.dataset.value;
      render();
    } else if (ACTIONS[b.dataset.action]) {
      ACTIONS[b.dataset.action]();
      if (window.matchMedia('(max-width: 799px)').matches) setOpen(false);
    } else if (b.dataset.close != null) {
      setOpen(false);
    }
  });

  function setOpen(open) {
    document.body.classList.toggle('panel-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.addEventListener('click', function () {
    setOpen(!document.body.classList.contains('panel-open'));
  });

  document.addEventListener('demo:change', render);
  render();
})();
