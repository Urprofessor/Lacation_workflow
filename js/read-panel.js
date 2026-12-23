/* The panel beside the phone: what counts as read, and what has been. It is
 * for whoever is looking at the demo, not part of the App, so it is in
 * Chinese and a real phone does not show it.
 *
 * It only listens. The guide, the half sheet and screens.js send a
 * 'guide-read' event on the document with one of these details:
 *   { type: 'reset' }                 My Device opened, a new pairing
 *   { type: 'open' }                  the video guide opened
 *   { type: 'timing', part, ms }      a step she must stay on for ms
 *   { type: 'short', part }           she left it too soon
 *   { type: 'read', part, how }       read: 'stay', 'confirm' or 'close'
 *   { type: 'ready' }                 she left the guide for My Device
 *   { type: 'left' }                  she went on to Pump Control
 * part is 0 for Before Start, 1 for After Pumping. */
(function () {
  'use strict';

  var panel = document.getElementById('read-panel');
  var cards = panel.querySelectorAll('[data-part]');
  var result = panel.querySelector('.rp-result p');

  var HOW = {
    stay: '已读：停留满 3 秒',
    confirm: '已读：在半屏里逐步确认完',
    close: '已读：点 × 关闭了半屏',
  };

  var read, stage, timing, frame;

  function status(part, text, state) {
    cards[part].dataset.state = state;
    cards[part].querySelector('.rp-status').textContent = text;
  }

  function fill(part, share) {
    cards[part].style.setProperty('--share', share);
  }

  function stopTiming() {
    cancelAnimationFrame(frame);
    timing = null;
  }

  function stayed() {
    return Math.min(performance.now() - timing.from, timing.ms);
  }

  function tick() {
    var ms = stayed();
    fill(timing.part, ms / timing.ms);
    status(timing.part, '计时中：' + (ms / 1000).toFixed(1) + ' / ' + timing.ms / 1000 + ' 秒', 'timing');
    frame = requestAnimationFrame(tick);
  }

  function showResult() {
    var next = read[0] && read[1]
      ? '两部分都已读，不弹半屏'
      : '弹半屏，' + (read[0] ? '直接到 After Pumping' : read[1] ? '只看 Before Start' : '从 Before Start 开始');
    if (stage === 'idle') result.textContent = '配网成功后，点 See setup guide 开始';
    if (stage === 'guide') result.textContent = '现在退出的话：' + next;
    if (stage === 'ready') result.textContent = '已回到 My Device，点 Get Start 后：' + next;
    if (stage === 'left') result.textContent = '已进入控制页：' + next;
    if (stage === 'sheet') result.textContent = '半屏接着看 ' + (read[0] ? 'After Pumping' : 'Before Start');
    if (stage === 'sheet-done') result.textContent = '两部分都已读，半屏不再弹出';
  }

  function reset(to) {
    stopTiming();
    read = [false, false];
    stage = to;
    [0, 1].forEach(function (part) {
      fill(part, 0);
      status(part, '未读', 'unread');
    });
  }

  document.addEventListener('guide-read', function (e) {
    var d = e.detail;
    if (d.type === 'reset') reset('idle');
    if (d.type === 'open') reset('guide');
    if (d.type === 'ready' || d.type === 'left') stage = d.type;
    if (d.type === 'timing') {
      stopTiming();
      timing = { part: d.part, ms: d.ms, from: performance.now() };
      tick();
    }
    if (d.type === 'short' && timing) {
      var seconds = Math.floor(stayed() / 100) / 10;
      stopTiming();
      fill(d.part, 0);
      status(d.part, seconds ? '未读：只停留了 ' + seconds.toFixed(1) + ' 秒' : '未读', 'unread');
    }
    if (d.type === 'read') {
      stopTiming();
      read[d.part] = true;
      fill(d.part, 1);
      status(d.part, HOW[d.how], 'read');
      if (d.how !== 'stay') stage = read[0] && read[1] ? 'sheet-done' : 'sheet';
    }
    showResult();
  });

  reset('idle');
  showResult();
})();
