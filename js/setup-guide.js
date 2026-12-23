/* Air 1 Pro Setup: the video guide, five steps, opened once the pump has
 * paired. Its layout follows the shipped setup guide: Step N and its title
 * over a progress bar, the step's video or pictures, a card of tips, and
 * Back / Next.
 *
 * Staying READ_MS on Before Start or After Pumping in one go counts that
 * part as read, whichever way she leaves.
 *
 * Use: SetupGuide.mount(container); SetupGuide.open(onLeave) opens it full
 * screen at the first step. Finish and closing it early both call onLeave
 * with [beforeRead, afterRead]. SetupGuide.close() takes it away and does
 * not. */
(function () {
  'use strict';

  var IMG = 'assets/setup/';
  var VIDEO = 'https://res.cloudinary.com/dzx4efbjn/video/upload/';
  var ICON = { question: 'assets/icons/question.png', alert: 'assets/icons/alert.png' };

  var READ_MS = 3000;
  var SLIDE_MS = 3000;

  // The seven steps of the shipped guide, cut to five. The first two are the
  // checks in care-steps.js, shown as pictures that change by themselves
  // until their own videos or GIFs are made. A step with two videos plays
  // them in turn.
  var STEPS = [
    {
      title: 'Before Start',
      slides: CareSteps.parts[0].steps,
      tips: [
        {
          type: 'image',
          icon: 'question',
          title: 'Washable and Non-Washable Parts',
          body: 'The pump motor is a non-washable component. Do not wash or sterilize it with water. The pump accessories are washable components. After use, rinse them with clean water and allow them to air dry completely.',
          images: ['04-clean-sanitize/step4tips1.png'],
        },
        {
          type: 'image',
          icon: 'question',
          title: 'Cleaning and Sterilization Methods',
          body: 'First rinse all components with clean water, then choose either boiling sterilization or microwave steam sterilizer bags for sterilization. During sterilization, avoid components touching the pot edges and other high-temperature areas. It is recommended to sterilize once daily.',
          images: ['04-clean-sanitize/step4tips2.png'],
        },
      ],
    },
    {
      title: 'After Pumping',
      slides: CareSteps.parts[1].steps,
      tips: [
        {
          type: 'carousel',
          icon: 'question',
          title: 'Disassembly sequence',
          intro: 'Follow the steps below to safely separate the washable parts from the motor unit before cleaning.',
          slides: [
            ['03-disassemble/step3tips1.png', 'Detach the flange from the pump motor'],
            ['03-disassemble/step3tips2.png', 'Hold the protruding part and separate the milk collector from the main unit'],
            ['03-disassemble/step3tips3.png', 'Remove the suction cup from the milk collector'],
            ['03-disassemble/step3tips4.png', 'Disassemble the milk collector'],
            ['03-disassemble/step3tips5.png', 'Separate the valve'],
          ],
        },
      ],
    },
    {
      title: 'Measure Flange Size',
      videos: ['step2_twcggj'],
      moms: 76,
      tips: [
        {
          type: 'image',
          icon: 'question',
          title: 'Sizing guide',
          body: 'Use the included measuring tool to measure the base of your nipple — not the areola. Measure after stimulation when the nipple is fully extended for the most accurate result.\nA correct fit allows the nipple to move freely in the tunnel without rubbing or pulling too much areola inside.',
          images: ['02-measure-flange/step2tips2.png'],
        },
        {
          type: 'image',
          icon: 'question',
          title: 'Choose your flange size',
          body: 'Match your measurement to the closest flange insert size. If you are between sizes, start with the smaller option.',
          warning: 'Your nipple size may change over time with regular pumping or different stages of breastfeeding. Re-measuring occasionally can help maintain a comfortable and effective fit.',
          images: ['02-measure-flange/step2tips3.png'],
        },
      ],
    },
    {
      title: 'Assemble & Wear',
      videos: ['step5_atyve4', 'step6_devkw4'],
      moms: 78,
      tips: [
        {
          type: 'carousel',
          icon: 'question',
          title: 'Assembly sequence',
          intro: 'Follow the steps below to reassemble the washable parts and prepare the pump for use.',
          slides: [
            ['05-assemble/step5tips1.png', 'Push the duckbill valve firmly into the collector base.'],
            ['05-assemble/step5tips2.png', 'Attach the collector cover and make sure both sides are aligned correctly.'],
            ['05-assemble/step5tips3.png', 'Install the silicone diaphragm and press the cap firmly into place.'],
            ['05-assemble/step5tips4.png', 'Press the assembled collector onto the main unit until secure.'],
            ['05-assemble/step5tips5.png', 'Attach the flange firmly and make sure the correct size is installed.'],
          ],
        },
        {
          type: 'image',
          icon: 'question',
          title: 'Center and align the flange',
          body: 'Center your nipple inside the flange tunnel and keep the pump sitting flat against the breast.\nIf the pump tilts or gaps appear around the flange, reposition it before pumping.',
          images: ['06-wear/step6tips1-1.png', '06-wear/step6tips1-2.png'],
        },
        {
          type: 'image',
          icon: 'question',
          title: 'Wear securely inside your bra',
          body: 'Place the assembled pump inside a supportive nursing bra and adjust until it feels secure and balanced.\nA proper fit should feel gentle, stable, and evenly sealed during pumping.\nIf you hear air leakage or lose suction, reposition the pump and check that all parts are fully assembled.',
          images: ['06-wear/step6tips2.png'],
        },
      ],
    },
    {
      title: 'First Session',
      videos: ['step7_gs3rdt'],
      moms: 68,
      tips: [
        {
          type: 'image',
          icon: 'question',
          title: 'Learn the control button',
          body: 'Use the control buttons to switch modes, adjust suction levels, pause pumping, and check battery status.\nAir 1 Pro begins in stimulation mode with light, fast suction to help trigger letdown.',
          images: ['07-first-session/step7tips1.png'],
        },
      ],
    },
  ];

  var STATUS_BAR =
    '<div class="status-bar" aria-hidden="true"><span>9:41</span>' +
    '<svg viewBox="0 0 74 14"><path d="M1 10.5a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1zM5.5 8a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v4.5a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1zM10 5.5a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1zM14.5 3a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1z"/><path d="M31 4.2a9 9 0 0 1 12 0l-1.3 1.4a7 7 0 0 0-9.4 0zM33.3 6.7a5.6 5.6 0 0 1 7.4 0l-1.4 1.4a3.6 3.6 0 0 0-4.6 0zM35.6 9.2a2.2 2.2 0 0 1 2.8 0L37 10.8z"/><rect x="48.5" y="1.5" width="22" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".4"/><rect x="50.5" y="3.5" width="18" height="7" rx="2"/><path d="M72 5.2v3.6a2 2 0 0 0 0-3.6z" opacity=".4"/></svg></div>';
  var ICON_CLOSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>';
  var ICON_CHEVRON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  var ICON_EXPAND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6"/></svg>';
  var ICON_STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C12.6 7.4 16.6 11.4 22 12 16.6 12.6 12.6 16.6 12 22 11.4 16.6 7.4 12.6 2 12 7.4 11.4 11.4 7.4 12 2Z"/></svg>';

  var host, root, onLeave;
  var current = 0;
  var read = [false, false]; // Before Start, After Pumping
  var readTimer, slideTimer;
  var lastFocus = null;

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function mount(container) {
    host = container;
  }

  function open(callback) {
    onLeave = callback;
    read = [false, false];
    lastFocus = document.activeElement;
    if (!root) {
      root = document.createElement('div');
      root.className = 'sg';
      root.setAttribute('role', 'dialog');
      root.setAttribute('aria-modal', 'true');
      root.setAttribute('aria-labelledby', 'sg-title');
      root.tabIndex = -1;
      root.innerHTML =
        STATUS_BAR +
        '<header class="sg-head">' +
          '<button type="button" class="sg-close" data-sg="close" aria-label="Close">' + ICON_CLOSE + '</button>' +
          '<h2>Air 1 Pro Setup</h2>' +
        '</header>' +
        '<div class="sg-top">' +
          '<div class="sg-label"></div>' +
          '<h3 class="sg-title" id="sg-title"></h3>' +
          '<nav class="sg-progress" aria-label="Steps">' +
            STEPS.map(function (s, i) {
              return '<button type="button" data-sg-step="' + i + '" aria-label="Go to step ' + (i + 1) + '"></button>';
            }).join('') +
          '</nav>' +
        '</div>' +
        '<div class="sg-scroll"><div class="sg-inner"></div></div>';
      root.addEventListener('click', onClick);
      root.addEventListener('keydown', onKey);
      host.append(root);
    }
    go(0);
    root.focus({ preventScroll: true });
  }

  function close() {
    if (!root) return;
    clearTimeout(readTimer);
    clearInterval(slideTimer);
    var video = root.querySelector('video');
    if (video) video.pause();
    root.remove();
    root = null;
    if (lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true });
  }

  function leave() {
    close();
    onLeave(read);
  }

  function go(i) {
    current = i;
    var step = STEPS[i];
    var last = i === STEPS.length - 1;
    clearTimeout(readTimer);
    clearInterval(slideTimer);
    if (i < read.length) readTimer = setTimeout(function () { read[i] = true; }, READ_MS);
    root.querySelector('.sg-label').textContent = 'Step ' + (i + 1);
    root.querySelector('.sg-title').textContent = step.title;
    root.querySelectorAll('.sg-progress button').forEach(function (b, n) {
      b.classList.toggle('is-on', n <= i);
      if (n === i) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });

    var inner = root.querySelector('.sg-inner');
    inner.innerHTML =
      (step.slides ? slidesHtml(step.slides) : videoHtml(step.videos)) +
      '<div class="sg-card-wrap">' +
        (step.moms ? '<div class="sg-ribbon">' + ICON_STAR + '<span>' + step.moms + '% of Moms Asked About This</span></div>' : '') +
        '<div class="sg-card">' + step.tips.map(tipHtml).join('') + '</div>' +
      '</div>' +
      '<footer class="sg-foot">' +
        (i > 0 ? '<button type="button" class="sg-back" data-sg="back">Back</button>' : '') +
        '<button type="button" class="sg-next" data-sg="next">' + (last ? 'Finish' : 'Next') + '</button>' +
      '</footer>';
    root.querySelector('.sg-scroll').scrollTop = 0;
    if (step.slides) wireSlides(inner.querySelector('.sg-slides'));
    else wireVideo(inner.querySelector('.sg-video'), step.videos);
    inner.querySelectorAll('.sg-carousel').forEach(wireCarousel);
  }

  function videoHtml(videos) {
    return (
      '<div class="sg-video">' +
        '<video src="' + VIDEO + videos[0] + '.mp4" playsinline muted autoplay preload="auto"></video>' +
        '<span class="sg-video-shade"></span>' +
        '<button type="button" class="sg-play" data-sg="play" aria-label="Play"><img src="' + IMG + 'play.png" alt=""></button>' +
        '<button type="button" class="sg-expand" data-sg="expand" aria-label="Fullscreen">' + ICON_EXPAND + '</button>' +
        '<span class="sg-video-label"></span>' +
        '<span class="sg-video-progress"></span>' +
      '</div>'
    );
  }

  function slidesHtml(slides) {
    return (
      '<div class="sg-slides">' +
        '<div class="sg-slides-view">' +
          slides.map(function (s) {
            return '<article>' + CareSteps.art(s) + '<h4>' + esc(s.title) + '</h4><p>' + esc(s.text) + '</p></article>';
          }).join('') +
        '</div>' +
        '<div class="sg-dots">' +
          slides.map(function (s, n) {
            return '<button type="button" data-slide="' + n + '" aria-label="' + esc(s.title) + '"></button>';
          }).join('') +
        '</div>' +
      '</div>'
    );
  }

  // The pictures change by themselves until she picks one.
  function wireSlides(box) {
    var slides = box.querySelectorAll('article');
    var dots = box.querySelectorAll('.sg-dots button');
    var at = 0;
    function show(n) {
      at = n;
      slides.forEach(function (s, k) { s.classList.toggle('is-on', k === n); });
      dots.forEach(function (d, k) { d.classList.toggle('is-on', k === n); });
    }
    box.querySelector('.sg-dots').addEventListener('click', function (e) {
      var d = e.target.closest('[data-slide]');
      if (!d) return;
      clearInterval(slideTimer);
      show(Number(d.dataset.slide));
    });
    show(0);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    slideTimer = setInterval(function () { show((at + 1) % slides.length); }, SLIDE_MS);
  }

  function tipHtml(tip) {
    var body = '';
    if (tip.type === 'carousel') {
      body =
        '<p class="sg-text sg-intro">' + esc(tip.intro) + '</p>' +
        '<div class="sg-carousel">' +
          '<div class="sg-track">' +
            tip.slides.map(function (s) {
              return '<div class="sg-slide"><img src="' + IMG + s[0] + '" alt="" loading="lazy"></div>';
            }).join('') +
          '</div>' +
          '<div class="sg-dots">' +
            tip.slides.map(function (s, n) {
              return '<button type="button" data-slide="' + n + '" aria-label="Picture ' + (n + 1) + '"' + (n === 0 ? ' class="is-on"' : '') + '></button>';
            }).join('') +
          '</div>' +
          '<p class="sg-text sg-caption" data-captions="' + esc(JSON.stringify(tip.slides.map(function (s) { return s[1]; }))) + '">' + esc(tip.slides[0][1]) + '</p>' +
        '</div>';
    } else {
      body =
        (tip.images || []).map(function (src) {
          return '<div class="sg-tip-img"><img src="' + IMG + src + '" alt="" loading="lazy"></div>';
        }).join('') +
        '<p class="sg-text">' + esc(tip.body) + '</p>' +
        (tip.warning
          ? '<div class="sg-warn"><img src="' + ICON.alert + '" alt=""><span>' + esc(tip.warning) + '</span></div>'
          : '');
    }
    return (
      '<div class="sg-tip">' +
        '<button type="button" class="sg-tip-head" data-sg="tip" aria-expanded="false">' +
          '<img src="' + ICON[tip.icon] + '" alt=""><span>' + esc(tip.title) + '</span>' + ICON_CHEVRON +
        '</button>' +
        '<div class="sg-tip-body"><div class="sg-tip-inner">' + body + '</div></div>' +
      '</div>'
    );
  }

  function wireVideo(box, videos) {
    var video = box.querySelector('video');
    var bar = box.querySelector('.sg-video-progress');
    var at = 0;
    function label() {
      box.querySelector('.sg-video-label').textContent =
        'How-to video' + (videos.length > 1 ? ' ' + (at + 1) + ' of ' + videos.length : ' · 15s');
    }
    label();
    video.loop = videos.length === 1;
    video.addEventListener('ended', function () {
      at = (at + 1) % videos.length;
      video.src = VIDEO + videos[at] + '.mp4';
      label();
      video.play().catch(function () {});
    });
    function sync() {
      box.classList.toggle('is-playing', !video.paused);
    }
    video.addEventListener('play', sync);
    video.addEventListener('pause', sync);
    video.addEventListener('timeupdate', function () {
      bar.style.width = (video.duration ? (video.currentTime / video.duration) * 100 : 0) + '%';
    });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (b && b.dataset.sg === 'expand') {
        if (video.requestFullscreen) video.requestFullscreen();
        else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
        return;
      }
      if (video.paused) video.play().catch(function () {});
      else video.pause();
    });
    // Muted from script too: browsers only autoplay a video whose muted
    // property is set, and markup from innerHTML does not set it.
    video.muted = true;
    video.play().catch(function () {});
    sync();
  }

  function wireCarousel(el) {
    var track = el.querySelector('.sg-track');
    var dots = el.querySelectorAll('.sg-dots button');
    var caption = el.querySelector('.sg-caption');
    var captions = JSON.parse(caption.getAttribute('data-captions'));
    track.addEventListener('scroll', function () {
      var n = Math.round(track.scrollLeft / track.clientWidth);
      dots.forEach(function (d, k) { d.classList.toggle('is-on', k === n); });
      caption.textContent = captions[n] || '';
    }, { passive: true });
    el.querySelector('.sg-dots').addEventListener('click', function (e) {
      var d = e.target.closest('[data-slide]');
      if (d) track.scrollTo({ left: Number(d.dataset.slide) * track.clientWidth, behavior: 'smooth' });
    });
  }

  function onClick(e) {
    var step = e.target.closest('[data-sg-step]');
    if (step) {
      go(Number(step.dataset.sgStep));
      return;
    }
    var t = e.target.closest('[data-sg]');
    if (!t) return;
    var action = t.dataset.sg;
    if (action === 'close') leave();
    if (action === 'back') go(current - 1);
    if (action === 'next') {
      if (current === STEPS.length - 1) leave();
      else go(current + 1);
    }
    if (action === 'tip') {
      var open = t.getAttribute('aria-expanded') !== 'true';
      t.setAttribute('aria-expanded', String(open));
      t.parentElement.classList.toggle('is-open', open);
    }
  }

  function onKey(e) {
    if (e.key === 'Escape') {
      e.stopPropagation();
      leave();
    }
  }

  window.SetupGuide = { mount: mount, open: open, close: close };
})();
