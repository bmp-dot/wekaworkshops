// Click (or press Enter on) a screenshot to view it full size in place.
document.addEventListener('DOMContentLoaded', function () {
  const images = document.querySelectorAll('article img');
  if (!images.length) return;

  const dialog = document.createElement('dialog');
  dialog.className = 'zoom-dialog';
  const full = document.createElement('img');
  dialog.appendChild(full);
  dialog.addEventListener('click', () => dialog.close());
  document.body.appendChild(dialog);

  images.forEach(function (img) {
    const open = function (event) {
      event.preventDefault();
      full.src = img.currentSrc || img.src;
      full.alt = img.alt;
      dialog.showModal();
    };
    img.classList.add('can-zoom');
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.addEventListener('click', open);
    img.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') open(event);
    });
  });
});

// Lab progress. Kept in this browser only.
const store = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch (e) { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage blocked */ }
  },
};
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const PURPLES = ['#7a00e6', '#9a3cff', '#c69bff', '#ffffff'];

// One slanted packet, the same shape as the strokes of the W.
function drawPacket(ctx, x, y, size) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + size, y + size);
  ctx.lineTo(x + size, y + size * 1.7);
  ctx.lineTo(x, y + size * 0.7);
  ctx.fill();
}

function fitCanvas(canvas) {
  const scale = Math.min(devicePixelRatio || 1, 2);
  const { clientWidth: w, clientHeight: h } = canvas;
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  return { ctx, w, h };
}

function celebrate(origin) {
  if (reducedMotion.matches) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'burst';
  document.body.appendChild(canvas);
  const { ctx, w, h } = fitCanvas(canvas);
  const box = origin.getBoundingClientRect();
  const pieces = Array.from({ length: 160 }, function () {
    const angle = Math.random() * Math.PI * 2;
    const speed = 200 + Math.random() * 900;
    return {
      x: box.left + box.width / 2, y: box.top + box.height / 2,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 350,
      size: 6 + Math.random() * 14, color: PURPLES[Math.floor(Math.random() * 3)],
    };
  });
  const start = performance.now();
  let last = start;
  requestAnimationFrame(function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    const age = (now - start) / 2200;
    last = now;
    if (age >= 1) { canvas.remove(); return; }
    ctx.clearRect(0, 0, w, h);
    ctx.globalAlpha = Math.max(0, 1 - age * age);
    pieces.forEach(function (p) {
      p.vy += 1100 * dt;
      p.vx *= 0.985;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      ctx.fillStyle = p.color;
      drawPacket(ctx, p.x, p.y, p.size);
    });
    requestAnimationFrame(frame);
  });
}

// Tick finished parts in the sidebar and on the landing page.
function markFinishedPages() {
  document.querySelectorAll('.sidebar-tree a, .lab-steps a').forEach(function (link) {
    const url = new URL(link.href, location.href);
    link.classList.toggle('page-done', store.get('lab-done:' + url.pathname, false) === true);
  });
}

// Labs in the sidebar start collapsed, except the one you are in.
function makeLabsCollapsible() {
  document.querySelectorAll('.sidebar-tree .caption').forEach(function (caption, i) {
    const list = caption.nextElementSibling;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'lab-toggle';
    list.id = 'lab-pages-' + i;
    button.setAttribute('aria-controls', list.id);
    button.append(...caption.childNodes);
    caption.append(button);
    const setOpen = function (open) {
      list.classList.toggle('open', open);
      list.classList.toggle('closed', !open);
      button.setAttribute('aria-expanded', open);
    };
    button.addEventListener('click', () => setOpen(!list.classList.contains('open')));
    setOpen(list.classList.contains('current'));
  });
}

// WEKA version picker, on lab pages that have WEKA commands or version-specific steps.
const WEKA_VERSIONS = ['5.0', '5.1', '6.0'];
function addVersionPicker(eyebrow) {
  const differs = document.querySelector('.ver');
  const hasCommands = Array.from(document.querySelectorAll('article pre')).some((pre) => /\bweka /.test(pre.textContent));
  if (!differs && !hasCommands) return;
  const saved = document.documentElement.dataset.weka;
  const current = WEKA_VERSIONS.includes(saved) ? saved : '5.1';
  document.documentElement.dataset.weka = current;

  const picker = document.createElement('div');
  picker.className = 'version-picker';
  const label = document.createElement('label');
  label.htmlFor = 'weka-version';
  label.textContent = 'WEKA version';
  const select = document.createElement('select');
  select.id = 'weka-version';
  WEKA_VERSIONS.forEach((v) => select.add(new Option(v, v, false, v === current)));
  select.addEventListener('change', function () {
    document.documentElement.dataset.weka = select.value;
    store.set('weka-version', select.value);
  });
  const note = document.createElement('span');
  note.textContent = differs
    ? 'The steps below change to match.'
    : 'This page is the same in every version.';
  picker.append(label, select, note);
  eyebrow.after(picker);
}

document.addEventListener('DOMContentLoaded', function () {
  makeLabsCollapsible();
  markFinishedPages();
  const eyebrow = document.querySelector('.eyebrow');
  if (!eyebrow) return;
  addVersionPicker(eyebrow);

  const stepsKey = 'lab-steps:' + location.pathname;
  const doneKey = 'lab-done:' + location.pathname;
  const part = eyebrow.textContent.trim().split('·').pop().trim().split(' of ')[0]; // "Part 2"
  let checked = store.get(stepsKey, []);
  let total = 0;
  const renderSteps = [];

  const panel = document.createElement('div');
  panel.className = 'part-finish';
  panel.setAttribute('role', 'status');
  document.querySelector('article > section').append(panel);

  function setDone(done, celebrateFrom) {
    store.set(doneKey, done);
    markFinishedPages();
    renderPanel(done);
    if (done && celebrateFrom) celebrate(celebrateFrom);
  }

  function renderPanel(done) {
    panel.classList.toggle('done', done);
    const text = document.createElement('strong');
    const next = document.querySelector('.related-pages .next-page');
    const eyebrowParts = eyebrow.textContent.match(/(\d+) of (\d+)/);
    const lastPart = eyebrowParts && eyebrowParts[1] === eyebrowParts[2];
    panel.replaceChildren(text);
    if (done) {
      text.textContent = lastPart ? 'Lab complete. Nicely done.' : part + ' complete.';
      if (next) {
        const link = document.createElement('a');
        link.href = next.href;
        link.textContent = 'Next: ' + next.querySelector('.title').textContent.trim();
        panel.append(link);
      }
    } else if (total) {
      text.textContent = checked.length
        ? checked.length + ' of ' + total + ' steps done'
        : "Click a step's number to check it off";
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = 'Mark all done';
      button.addEventListener('click', function () {
        checked = Array.from({ length: total }, (_, id) => id);
        store.set(stepsKey, checked);
        renderSteps.forEach((render) => render());
        setDone(true, panel);
      });
      panel.append(button);
    } else {
      text.textContent = 'Finished reading?';
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = 'Mark ' + part + ' done';
      button.addEventListener('click', () => setDone(true, panel));
      panel.append(button);
    }
  }

  // Click a step number to check it off.
  document.querySelectorAll('article section > ol').forEach(function (list) {
    list.classList.add('checkable');
    Array.from(list.children).forEach(function (step, position) {
      const id = total++;
      const number = position + 1;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'step-check';
      button.title = 'Mark step done';
      button.setAttribute('aria-label', 'Step ' + number + ' done');
      const render = function () {
        const isDone = checked.includes(id);
        step.classList.toggle('done', isDone);
        button.textContent = isDone ? '\u2713' : number;
        button.setAttribute('aria-pressed', isDone);
      };
      button.addEventListener('click', function () {
        checked = checked.includes(id) ? checked.filter((c) => c !== id) : checked.concat(id);
        store.set(stepsKey, checked);
        render();
        setDone(checked.length === total, button);
      });
      step.prepend(button);
      renderSteps.push(render);
      render();
    });
  });

  checked = checked.filter((id) => id < total); // the page may have lost steps since
  renderPanel(total ? checked.length === total : store.get(doneKey, false) === true);
});

// Landing page: packets stream down the diagonals and scatter around the pointer.
document.addEventListener('DOMContentLoaded', function () {
  const hero = document.querySelector('.hero');
  if (!hero || reducedMotion.matches) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'hero-stream';
  canvas.setAttribute('aria-hidden', 'true');
  hero.querySelector('.hero-art').after(canvas);

  let ctx, w, h, packets;
  const pointer = { x: -9999, y: -9999 };
  const spawn = function (packet, anywhere) {
    const depth = Math.random();
    // Start on the top edge, extended left so diagonals also cover the lower left.
    const startX = -h + Math.random() * (w + h);
    const along = anywhere ? Math.random() * h : -30;
    return Object.assign(packet, {
      x: startX + along, y: along, dx: 0, dy: 0,
      size: 3 + depth * 11, speed: 60 + depth * 260, alpha: 0.25 + depth * 0.65,
      color: PURPLES[Math.floor(Math.random() * PURPLES.length)],
    });
  };
  const resize = function () {
    ({ ctx, w, h } = fitCanvas(canvas));
    const count = Math.min(170, Math.round((w * h) / 7000));
    packets = Array.from({ length: count }, () => spawn({}, true));
  };
  resize();
  new ResizeObserver(resize).observe(hero);
  hero.addEventListener('pointermove', function (event) {
    const box = canvas.getBoundingClientRect();
    pointer.x = event.clientX - box.left;
    pointer.y = event.clientY - box.top;
  });
  hero.addEventListener('pointerleave', () => { pointer.x = pointer.y = -9999; });

  let running = false;
  let last = 0;
  const frame = function (now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    ctx.clearRect(0, 0, w, h);
    packets.forEach(function (p) {
      const gapX = p.x + p.dx - pointer.x;
      const gapY = p.y + p.dy - pointer.y;
      const distance = Math.hypot(gapX, gapY) || 1;
      if (distance < 170) {
        const push = (170 - distance) * 7 * dt;
        p.dx += (gapX / distance) * push;
        p.dy += (gapY / distance) * push;
      }
      p.dx -= p.dx * 1.8 * dt;
      p.dy -= p.dy * 1.8 * dt;
      p.x += p.speed * dt;
      p.y += p.speed * dt;
      if (p.y > h + 30 || p.x > w + 30) spawn(p, false);
      const x = p.x + p.dx;
      const y = p.y + p.dy;
      // Keep the left side, where the headline sits, quiet.
      ctx.globalAlpha = p.alpha * Math.min(1, Math.max(0.12, (x / w - 0.35) * 2.2));
      ctx.fillStyle = p.color;
      drawPacket(ctx, x, y, p.size);
    });
    requestAnimationFrame(frame);
  };
  new IntersectionObserver(function ([entry]) {
    if (entry.isIntersecting && !running) {
      running = true;
      last = performance.now();
      requestAnimationFrame(frame);
    } else if (!entry.isIntersecting) {
      running = false;
    }
  }).observe(hero);
});

// Light/Dark switch. Uses Furo's own setting, so its mobile header icon stays in
// sync. Until the reader picks one, the site follows their system setting.
document.addEventListener('DOMContentLoaded', function () {
  const buttons = document.querySelectorAll('[data-set-theme]');
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const render = function () {
    const theme = document.body.dataset.theme;
    const current = theme === 'light' || theme === 'dark' ? theme : (systemDark.matches ? 'dark' : 'light');
    buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.setTheme === current));
  };
  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      document.body.dataset.theme = button.dataset.setTheme;
      try { localStorage.setItem('theme', button.dataset.setTheme); } catch (e) { /* storage blocked */ }
    });
  });
  new MutationObserver(render).observe(document.body, { attributes: true, attributeFilter: ['data-theme'] });
  systemDark.addEventListener('change', render);
  render();
});
