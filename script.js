(function () {
  'use strict';

  var CV_URL = 'files/CV.pdf?v=2026-12-06';
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var COLORS = { eng: '#8EA0BF', ml: '#4D8DF7', bb: '#F47C83' };

  // Every hit on the spray chart. th = angle from center field (negative = left field),
  // d = distance in feet (1 chart unit = 1 ft on the Fenway outline).
  var HITS = [
    { id: 'mlb', c: 'bb', th: 20, d: 345, y: '2025–2026', t: 'Analysis of Each MLB Projection System & Fantasy Baseball Projections' },
    { id: 'precip', c: 'eng', th: -30, d: 300, y: '2025', t: 'Precipitation Bias Correction: A Bayesian Fusion of ERA5 and IMERG Data' },
    { id: 'joint', c: 'eng', th: -13, d: 295, y: '2025', t: 'JOINT: Join Optimization and Inference via Network Traversal' },
    { id: 'dlcv', c: 'ml', th: -5, d: 330, y: '2025', t: 'Deep Learning for Computer Vision Final Competition: Structure Damage Classification' },
    { id: 'maze', c: 'eng', th: -24, d: 250, y: '2024', t: 'Maze Solving Game' },
    { id: 'cards', c: 'bb', th: 25, d: 290, y: '2023', t: 'Analyzing the St. Louis Cardinals’ Pitching Staff and Strategies for the 2024 Season' },
    { id: 'drag', c: 'bb', th: 36, d: 265, y: '2023', t: 'The Impact of Drag Coefficient on Baseball Flight Distance' },
    { id: 'pub', c: 'ml', th: 6, d: 425, y: '2022', pub: 2, t: 'Real-Time Intentional Eye Blink Detection Using Rhombus Identification' },
    { id: 'inseason', c: 'bb', th: 14, d: 245, y: '2022', t: 'In-Season Projections with Regression' },
    { id: 'power', c: 'eng', th: -36, d: 175, y: '2021', t: 'Power Light Saving Control' },
    { id: 'fantasy', c: 'bb', th: 30, d: 200, y: '2020–2024', t: 'Fantasy Baseball Projections and Rankings' },
    { id: 'bpjepa', c: 'ml', th: -18, d: 420, y: '2026', pub: 1, t: 'Teaching V-JEPA When Events Happen: Label-Free Boundary Prediction for Action Spotting' }
  ];

  var state = { sel: 0, filter: 'all' };

  function pos(h) {
    var r = h.th * Math.PI / 180;
    return { x: 400 + h.d * Math.sin(r), y: 580 - h.d * Math.cos(r) };
  }
  function f(n) { return n.toFixed(1); }
  function el(name, attrs) {
    var node = document.createElementNS(SVG_NS, name);
    for (var k in attrs) node.setAttribute(k, attrs[k]);
    return node;
  }

  // ---------- Spray chart ----------
  var hitsGroup = document.getElementById('hits');
  var traj = document.getElementById('traj');
  var selHead = document.getElementById('sel-head');
  var selTitle = document.getElementById('sel-title');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var cards = {};
  var hitNodes = [];

  HITS.forEach(function (h, i) {
    var q = pos(h), x = f(q.x), y = f(q.y);
    var a = el('a', {
      'class': 'hit',
      href: '#p-' + h.id,
      'aria-label': (h.pub ? 'Publication ' + h.pub : 'Project') + ': ' + h.t
    });
    var ring = el('circle', { cx: x, cy: y, r: 20, fill: '#13233F', stroke: '#F7B0B4', 'stroke-width': 3 });
    a.appendChild(ring);
    if (h.c === 'eng') {
      a.appendChild(el('rect', { x: f(q.x - 9), y: f(q.y - 9), width: 18, height: 18, fill: COLORS.eng }));
    } else if (h.c === 'ml') {
      a.appendChild(el('circle', { cx: x, cy: y, r: 10, fill: COLORS.ml }));
    } else {
      a.appendChild(el('rect', { x: f(q.x - 8), y: f(q.y - 8), width: 16, height: 16, fill: COLORS.bb, transform: 'rotate(45 ' + x + ' ' + y + ')' }));
    }
    if (h.pub) {
      a.appendChild(el('circle', { cx: x, cy: y, r: 15, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 2.5 }));
    }
    a.addEventListener('click', function () { select(i); });
    hitsGroup.appendChild(a);
    hitNodes.push({ a: a, ring: ring });

    var card = document.getElementById('p-' + h.id);
    if (card) {
      cards[h.id] = card;
      card.addEventListener('mouseenter', function () { if (state.sel !== i) select(i); });
    }
  });

  function select(i) { state.sel = i; render(); }

  function render() {
    HITS.forEach(function (h, i) {
      var on = state.sel === i;
      var vis = state.filter === 'all' || state.filter === h.c;
      hitNodes[i].ring.style.display = on ? '' : 'none';
      hitNodes[i].a.setAttribute('opacity', vis ? 1 : 0.18);
      var card = cards[h.id];
      if (card) {
        card.classList.toggle('is-sel', on);
        card.classList.toggle('is-dim', !vis);
      }
    });

    var s = HITS[state.sel], q = pos(s);
    traj.setAttribute('d', 'M400 580 Q' + f((400 + q.x) / 2) + ' ' + f((580 + q.y) / 2 - s.d * 0.3) + ' ' + f(q.x) + ' ' + f(q.y));
    selHead.textContent = (s.pub ? 'PUBLICATION ' + s.pub + ' · ' : '') + s.y;
    selTitle.textContent = s.t;
    selTitle.setAttribute('href', '#p-' + s.id);

    chips.forEach(function (c) {
      var on = c.getAttribute('data-filter') === state.filter;
      c.classList.toggle('is-on', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      state.filter = c.getAttribute('data-filter');
      render();
    });
  });

  render();

  // ---------- Baseball card: flip, then open the CV ----------
  var card = document.getElementById('card');
  var flipper = document.getElementById('flipper');
  var flipTimer = null;

  card.addEventListener('click', function () {
    var toBack = !flipper.classList.contains('is-flipped');
    flipper.classList.toggle('is-flipped', toBack);
    card.setAttribute('aria-label', toBack
      ? 'Baseball card, back side. Your CV opens in a new tab. Click to flip to the front.'
      : 'Baseball card of Alan Chang. Click to flip it and open the CV in a new tab.');
    if (flipTimer) clearTimeout(flipTimer);
    if (toBack) {
      flipTimer = setTimeout(function () {
        window.open(CV_URL, '_blank', 'noopener');
      }, 950);
    }
  });

  // ---------- Contact window ----------
  var layer = document.getElementById('contact');
  var openBtn = document.getElementById('contact-open');
  var closeBtn = document.getElementById('contact-close');
  var backdrop = document.getElementById('contact-backdrop');

  function openContact() {
    layer.hidden = false;
    closeBtn.focus();
    document.addEventListener('keydown', onKey);
  }
  function closeContact() {
    layer.hidden = true;
    document.removeEventListener('keydown', onKey);
    openBtn.focus();
  }
  function onKey(e) { if (e.key === 'Escape') closeContact(); }

  openBtn.addEventListener('click', openContact);
  closeBtn.addEventListener('click', closeContact);
  backdrop.addEventListener('click', closeContact);
})();
