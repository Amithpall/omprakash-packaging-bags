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
function setMenu(open) {
  nav.classList.toggle('open', open);
  document.body.classList.toggle('menu-open', open);
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
$$('#nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
$('.scrim').addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); toggle.focus(); }
});
window.matchMedia('(min-width: 761px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

/* Show the floating call/WhatsApp buttons once the hero (which has its own buttons) is scrolled past */
const fabs = $('.float-btns');
new IntersectionObserver(([e]) => fabs.classList.toggle('show', !e.isIntersecting), { threshold: 0.15 }).observe($('.hero'));

/* Highlight the menu link for the section on screen */
const navLinks = $$('#nav a[href^="#"]:not(.btn)');
const spy = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    navLinks.forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id));
    navLinks.forEach(a => { if (a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'true'); });
  });
}, { rootMargin: '-45% 0px -50% 0px' });
['materials', 'uses', 'quote', 'how', 'contact'].forEach(id => spy.observe(document.getElementById(id)));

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

/* ================= 1. Hero: same order, three materials ================= */
(() => {
  const imgs = $$('.hv-img');
  const btns = $$('.hv-switch button');
  const label = $('#hvLabel');
  const dims = $('.hv-dims');
  const names = ['Multicolour bag', 'White bag', 'Recycled cement bag'];
  let i = 0, timer = null, auto = !reduceMotion, visible = true;

  function show(k) {
    i = k;
    imgs.forEach((im, n) => im.classList.toggle('on', n === k));
    btns.forEach((b, n) => b.setAttribute('aria-pressed', n === k));
    label.textContent = names[k];
  }
  function schedule() {
    clearTimeout(timer);
    if (auto && visible) timer = setTimeout(() => { show((i + 1) % imgs.length); schedule(); }, 3200);
  }
  btns.forEach((b, n) => b.addEventListener('click', () => { auto = false; clearTimeout(timer); show(n); }));
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; schedule(); }, { threshold: .3 }).observe($('.hv-photo'));

  // draw the measuring lines once the first photo is in
  const first = $('.hv-img.on img');
  const draw = () => requestAnimationFrame(() => dims.classList.add('drawn'));
  first.complete ? setTimeout(draw, 250) : first.addEventListener('load', () => setTimeout(draw, 250));
  show(0);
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
