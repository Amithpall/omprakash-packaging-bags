/* ---------- Business details: edit these ---------- */
const CONFIG = {
  whatsapp: '919121646292',   // WhatsApp number with country code, digits only
  phone: '+919121646292',     // phone number for the Call button
  hours: 'Open till 6:30 PM', // opening hours text
};
/* --------------------------------------------------- */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeInOut = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const waLink = text => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;

/* Contact links */
$$('[data-wa]').forEach(a => {
  a.href = waLink('Hello Om Prakash Transport Packaging Bags, I would like to know more about your bags.');
  a.target = '_blank';
  a.rel = 'noopener';
});
$$('[data-tel]').forEach(a => { a.href = `tel:${CONFIG.phone}`; });
$$('[data-hours]').forEach(el => { el.textContent = CONFIG.hours; });
$('#year').textContent = new Date().getFullYear();

/* Mobile nav */
const toggle = $('.nav-toggle');
const nav = $('#nav');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});
$$('#nav a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
}));

/* Reveal on scroll */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: .15 });
$$('.reveal').forEach(el => io.observe(el));

/* Material photo slideshows: one photo at a time, auto-advance, swipe/arrows/dots */
$$('[data-slider]').forEach((sl, n) => {
  const slides = $$('.slide', sl);
  const cap = $('.sl-cap', sl);
  const dotsWrap = $('.sl-dots', sl);
  let i = 0, timer = null, x0 = null;
  const dots = slides.map((s, k) => {
    const d = document.createElement('button');
    d.setAttribute('aria-label', `Show photo ${k + 1}`);
    d.addEventListener('click', () => { go(k); restart(); });
    dotsWrap.appendChild(d);
    return d;
  });
  function go(k) {
    i = (k + slides.length) % slides.length;
    slides.forEach((s, m) => s.classList.toggle('active', m === i));
    dots.forEach((d, m) => d.classList.toggle('active', m === i));
    cap.textContent = slides[i].dataset.caption;
  }
  function restart() {
    clearInterval(timer);
    if (!reduceMotion) timer = setInterval(() => go(i + 1), 4000);
  }
  $('.sl-prev', sl).addEventListener('click', () => { go(i - 1); restart(); });
  $('.sl-next', sl).addEventListener('click', () => { go(i + 1); restart(); });
  sl.addEventListener('mouseenter', () => clearInterval(timer));
  sl.addEventListener('mouseleave', restart);
  sl.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  sl.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) { go(i + (dx < 0 ? 1 : -1)); restart(); }
    x0 = null;
  });
  go(0);
  setTimeout(restart, n * 1300); // stagger the three cards so they don't all change at once
});

/* ================= 1. Scroll story ================= */
(() => {
  const story = $('#story');
  const header = $('.site-header');
  const steps = $$('.story-step');
  const dots = $$('.story-dots li');
  const hint = $('#scrollHint');
  const scMake = $('#scMake'), scPack = $('#scPack'), scShip = $('#scShip');
  const roll = $('#mkRoll'), sheet = $('#mkSheet'), mkBag = $('#mkBag'), mkSpark = $('#mkSpark');
  const items = $$('.pk-item'), seal = $('#pkSeal'), badge = $('#pkBadge');
  const truck = $('#shTruck'), road = $('#shRoad'), pin = $('#shPin');
  const shBags = $$('.sh-bag'), wheels = $$('.wheel');
  let current = -1;

  function render() {
    // progress starts the moment the story reaches the sticky header line
    const hh = header.offsetHeight;
    const total = story.offsetHeight - (window.innerHeight - hh);
    const p = clamp((hh - story.getBoundingClientRect().top) / total);

    // which text step
    const step = p < .03 ? 0 : p < .35 ? 1 : p < .66 ? 2 : 3;
    if (step !== current) {
      current = step;
      steps.forEach(s => s.classList.toggle('active', +s.dataset.step === step));
      dots.forEach(d => d.classList.toggle('active', +d.dataset.dot === step));
      $('.story-text').classList.toggle('intro', step === 0);
    }
    hint.style.opacity = p > .9 ? 0 : 1;

    // scene cross-fades
    scMake.style.opacity = 1 - seg(p, .33, .36);
    scPack.style.opacity = seg(p, .33, .36) * (1 - seg(p, .64, .67));
    scShip.style.opacity = seg(p, .64, .67);

    // manufacturing: roll turns, fabric runs under the machine, a bag appears
    const m = seg(p, 0, .33);
    roll.setAttribute('transform', `rotate(${m * 900} 130 400)`);
    sheet.setAttribute('width', 40 + easeOut(clamp(m / .7)) * 430);
    const b = easeOut(seg(m, .62, .9));
    mkBag.style.opacity = b;
    mkBag.style.transform = `translateY(${(1 - b) * 40}px)`;
    mkSpark.setAttribute('opacity', seg(m, .85, 1));

    // packaging: goods drop in one by one, top gets sealed, tick appears
    const k = seg(p, .34, .64);
    items.forEach((it, i) => {
      const f = easeOut(seg(k, i * .14, i * .14 + .3));
      it.style.transform = `translateY(${-(1 - f) * 340}px)`;
      it.style.opacity = f > 0 ? 1 : 0;
    });
    seal.setAttribute('stroke-dashoffset', 164 * (1 - seg(k, .72, .88)));
    badge.setAttribute('opacity', seg(k, .86, 1));

    // shipping: truck arrives, bags load, truck drives off
    const s = seg(p, .65, 1);
    let x;
    if (s < .3) x = -300 + easeOut(s / .3) * 400;
    else if (s < .62) x = 100;
    else x = 100 + Math.pow((s - .62) / .38, 2) * 760;
    truck.setAttribute('transform', `translate(${x} 0)`);
    shBags.forEach((bg, i) => {
      const f = easeOut(seg(s, .32 + i * .08, .42 + i * .08));
      bg.style.transform = `translateY(${-(1 - f) * 220}px)`;
      bg.style.opacity = f > 0 ? 1 : 0;
    });
    wheels.forEach(w => w.setAttribute('transform', `rotate(${x * 1.6} ${w.dataset.cx} 410)`));
    road.setAttribute('stroke-dashoffset', -x);
    pin.setAttribute('opacity', seg(s, .8, .95));
  }

  // render straight from the scroll event so the scene never lags a frame behind
  window.addEventListener('scroll', render, { passive: true });
  window.addEventListener('resize', render);
  render();
})();

/* ================= 2. Uses video ================= */
(() => {
  const player = $('#player');
  const scenes = $$('.u-scene', player);
  const segWrap = $('#segments');
  const btn = $('#playBtn');
  const count = $('#pcount');
  const capTitle = $('#capTitle'), capText = $('#capText');
  const captions = [
    ['Rice, dal & grain mills', 'Woven bags that hold heavy grain without tearing or leaking.'],
    ['Textiles & garments', 'Keep cloth bundles clean and dust-free on long trips.'],
    ['Plastic & household goods', 'Buckets, tubs and crates packed together in bulk.'],
    ['Hardware & spare parts', 'Tough fabric for sharp, heavy metal items.'],
    ['Parcels & transport', 'Custom sizes that fit your goods and stack neatly on trucks.'],
    ['A second life for cement bags', 'We turn used cement bags into strong new packaging.'],
    ['Tell us what you pack', 'Share your size on WhatsApp and we make the bag to fit.'],
  ];
  const DURATION = 5000;
  let index = 0, elapsed = 0, playing = !reduceMotion, visible = false, last = 0;

  const bars = scenes.map((_, i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', `Go to part ${i + 1}: ${captions[i][0]}`);
    b.appendChild(document.createElement('i'));
    b.addEventListener('click', () => show(i));
    segWrap.appendChild(b);
    return b;
  });

  function show(i) {
    index = (i + scenes.length) % scenes.length;
    elapsed = 0;
    scenes.forEach((s, n) => {
      s.classList.remove('active');
      if (n === index) { void s.getBBox(); s.classList.add('active'); }
    });
    capTitle.textContent = captions[index][0];
    capText.textContent = captions[index][1];
    count.textContent = `${index + 1} / ${scenes.length}`;
    bars.forEach((b, n) => { b.firstChild.style.width = n < index ? '100%' : '0'; });
  }

  function setPlaying(v) {
    playing = v;
    btn.textContent = v ? '❚❚' : '▶';
    btn.setAttribute('aria-label', v ? 'Pause video' : 'Play video');
  }
  btn.addEventListener('click', () => setPlaying(!playing));

  function tick(t) {
    const dt = last ? t - last : 0;
    last = t;
    if (playing && visible) {
      elapsed += dt;
      bars[index].firstChild.style.width = `${Math.min(100, (elapsed / DURATION) * 100)}%`;
      if (elapsed >= DURATION) show(index + 1);
    }
    requestAnimationFrame(tick);
  }

  new IntersectionObserver(([e]) => {
    const was = visible;
    visible = e.isIntersecting;
    if (visible && !was) show(index); // restart the scene's animation when it comes into view
  }, { threshold: .4 }).observe(player);

  setPlaying(playing);
  show(0);
  requestAnimationFrame(tick);
})();

/* ================= 3. Measuring guide + quote form ================= */
(() => {
  const dims = { 1: $('#dimL'), 2: $('#dimW'), 3: $('#dimH') };
  const faces = { 1: $('#faceFront'), 2: $('#faceSide'), 3: $('#faceHeight') };
  const badge3d = $('#m3dBadge');
  const caption = $('#measureCaption');
  const playBtn = $('#measurePlay');
  const stepBtns = $$('.mbtn[data-mstep]');
  const captions = [
    'Your bag is 3D, so it needs three sizes, not two.',
    'Length: measure the front of the bag, side to side.',
    'Width: measure the side, from front to back.',
    'Height: measure from the bottom to the top opening.',
    'Tip: measure your product, then add 1–2 inches to each size for easy filling.',
  ];
  let step = 0, playing = !reduceMotion, timer = null, visible = false;

  function show(n) {
    step = n;
    [1, 2, 3].forEach(i => {
      dims[i].classList.toggle('on', n === i || n === 4);
      faces[i].classList.toggle('on', n === i);
    });
    badge3d.classList.toggle('on', n === 0);
    caption.textContent = captions[n];
    stepBtns.forEach(b => b.classList.toggle('active', +b.dataset.mstep === n));
  }

  function schedule() {
    clearTimeout(timer);
    if (playing && visible) timer = setTimeout(() => { show((step + 1) % 5); schedule(); }, step === 4 ? 4200 : 3000);
  }
  function setPlaying(v) {
    playing = v;
    playBtn.textContent = v ? '❚❚' : '▶';
    playBtn.setAttribute('aria-label', v ? 'Pause guide' : 'Play guide');
    schedule();
  }
  playBtn.addEventListener('click', () => setPlaying(!playing));
  stepBtns.forEach(b => b.addEventListener('click', () => { setPlaying(false); show(+b.dataset.mstep); }));

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; schedule(); }, { threshold: .3 }).observe($('#measureSvg'));

  // form ↔ guide
  const form = $('#quoteForm');
  const L = $('#qL'), W = $('#qW'), H = $('#qH'), qty = $('#qQty');
  const lbl = { 1: $('#lblL'), 2: $('#lblW'), 3: $('#lblH') };
  const names = { 1: 'Length', 2: 'Width', 3: 'Height' };
  const summary = $('#qSummary strong');
  const unit = () => form.unit.value === 'cm' ? 'cm' : 'in';

  [L, W, H].forEach(inp => {
    inp.addEventListener('focus', () => { setPlaying(false); show(+inp.dataset.mstep); });
  });

  function update() {
    const u = unit();
    [[L, 1], [W, 2], [H, 3]].forEach(([inp, i]) => {
      lbl[i].textContent = inp.value ? `${inp.value} ${u}` : names[i];
    });
    summary.textContent = `${L.value || '—'} × ${W.value || '—'} × ${H.value || '—'} ${u}  (L × W × H)`;
    if (L.value && W.value && H.value) { $('#dimError').hidden = true; [L, W, H].forEach(i => i.classList.remove('invalid')); }
    if (qty.value) { $('#qtyError').hidden = true; qty.classList.remove('invalid'); }
  }
  form.addEventListener('input', update);

  form.addEventListener('submit', e => {
    e.preventDefault();
    const missing = [L, W, H].filter(i => !(+i.value > 0));
    missing.forEach(i => i.classList.add('invalid'));
    $('#dimError').hidden = missing.length === 0;
    const qtyBad = !(+qty.value > 0);
    qty.classList.toggle('invalid', qtyBad);
    $('#qtyError').hidden = !qtyBad;
    if (missing.length) { missing[0].focus(); return; }
    if (qtyBad) { qty.focus(); return; }

    const u = form.unit.value === 'cm' ? 'cm' : 'inches';
    const lines = [
      'Hello Om Prakash Transport Packaging Bags, I need a quote:',
      `• Material: ${$('#qMaterial').value}`,
      $('#qProduct').value.trim() && `• To pack: ${$('#qProduct').value.trim()}`,
      `• Size (L × W × H): ${L.value} × ${W.value} × ${H.value} ${u}`,
      `• Quantity: ${qty.value} bags`,
      $('#qName').value.trim() && `• Name: ${$('#qName').value.trim()}`,
      $('#qCity').value.trim() && `• City: ${$('#qCity').value.trim()}`,
    ].filter(Boolean);
    window.open(waLink(lines.join('\n')), '_blank', 'noopener');
  });

  show(0);
  update();
})();
