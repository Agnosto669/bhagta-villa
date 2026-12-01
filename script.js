const locations = {
  ambernath: {
    index: '01',
    shortName: 'AMBERNATH',
    name: 'The Garden Villa',
    distance: '55 km from Mumbai',
    time: '1 hr 40 min drive',
    caption: 'garden calm',
    image: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1400&q=85',
    alt: 'A sunlit modern villa with a pool surrounded by greenery',
    description: 'A private garden hideaway for long lunches, late check-outs and the easiest kind of togetherness.',
    tags: ['4 bedrooms', 'Private pool', 'Garden', 'Pet-friendly'],
    gallery: [
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1580587771525-78b9dba3b91d?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1600596542815-7ad4c2509ee4?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1600210492446-1d129e762686?auto=format&fit=crop&w=1400&q=85'
    ]
  },
  karjat: {
    index: '02',
    shortName: 'KARJAT',
    name: 'The Lake Villa',
    distance: '80 km from Mumbai',
    time: '2 hr 15 min drive',
    caption: 'water, sky, stillness',
    image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1400&q=85',
    alt: 'A spacious villa with a swimming pool and mountain landscape',
    description: 'A bright, open home where the days orbit around the water and the hills turn gold at dusk.',
    tags: ['4 bedrooms', 'Lake views', 'Hall', 'Outdoor dining'],
    gallery: [
      'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1600596542815-7ad4c2509ee4?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1600607686525-6a86197156ab?auto=format&fit=crop&w=1400&q=85'
    ]
  },
  bhandardara: {
    index: '03',
    shortName: 'BHANDARDARA',
    name: 'The Mountain Villa',
    distance: '185 km from Mumbai',
    time: '4 hr 45 min drive',
    caption: 'under a bigger sky',
    image: 'https://images.unsplash.com/photo-1600607688969-a5bfcd646154?auto=format&fit=crop&w=1400&q=85',
    alt: 'A quiet stone villa surrounded by tall trees and mountains',
    description: 'A high-country retreat for crisp mornings, fireside evenings and the kind of quiet you can feel.',
    tags: ['5 bedrooms', 'Mountain views', 'Garden', 'Fire pit'],
    gallery: [
      'https://images.unsplash.com/photo-1600607688969-a5bfcd646154?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1470770855870-6309243c1fca?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1600596542815-7ad4c2509ee4?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?auto=format&fit=crop&w=1400&q=85'
    ]
  }
};

const image = document.querySelector('#stay-image');
const imageLocation = document.querySelector('#image-location-label');
const imageCaption = document.querySelector('#image-caption');
const stayDistance = document.querySelector('#stay-distance');
const stayTime = document.querySelector('#stay-time');
const stayName = document.querySelector('#stay-name');
const stayDescription = document.querySelector('#stay-description');
const stayTags = document.querySelector('#stay-tags');
const bookingLocation = document.querySelector('#booking-location');
const bookingForm = document.querySelector('#booking-form');
const bookingSuccess = document.querySelector('#booking-success');
const calendarLink = document.querySelector('#calendar-link');
const formStatus = document.querySelector('#form-status');
let activeLocation = 'ambernath';

function selectLocation(id) {
  const selected = locations[id];
  if (!selected || id === activeLocation && image.src.includes(encodeURIComponent(selected.image))) return;
  activeLocation = id;

  document.querySelectorAll('[data-marker]').forEach((marker) => {
    marker.classList.toggle('is-active', marker.dataset.marker === id);
    marker.setAttribute('aria-pressed', marker.dataset.marker === id ? 'true' : 'false');
  });
  document.querySelectorAll('[data-location-tab]').forEach((tab) => {
    const isActive = tab.dataset.locationTab === id;
    tab.classList.toggle('is-active', isActive);
    tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
  });

  image.classList.add('is-changing');
  window.setTimeout(() => {
    image.src = selected.image;
    image.alt = selected.alt;
    image.onload = () => image.classList.remove('is-changing');
  }, 120);
  imageLocation.textContent = `${selected.index} / ${selected.shortName}`;
  imageCaption.textContent = selected.caption;
  stayDistance.textContent = selected.distance;
  stayTime.textContent = selected.time;
  stayName.textContent = selected.name;
  stayDescription.textContent = selected.description;
  stayTags.innerHTML = selected.tags.map((tag) => `<span>${tag}</span>`).join('');
  bookingLocation.value = id;
}

function wireLocationControl(element, id) {
  element.addEventListener('click', () => selectLocation(id));
  element.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      selectLocation(id);
    }
  });
}

document.querySelectorAll('[data-marker]').forEach((marker) => wireLocationControl(marker, marker.dataset.marker));
document.querySelectorAll('[data-location-tab]').forEach((tab) => wireLocationControl(tab, tab.dataset.locationTab));
/* --- Mobile navigation --- */
(function initMobileNavigation() {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#site-navigation');
  if (!toggle || !nav) return;
  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    nav.classList.toggle('is-open', !isOpen);
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
    nav.classList.remove('is-open');
  }));
})();

function calendarDate(value) {
  return value.replaceAll('-', '');
}

function parseStayDate(value) {
  const match = value.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (!match) return null;
  const [, day, month, year] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  if (date.getFullYear() !== Number(year) || date.getMonth() !== Number(month) - 1 || date.getDate() !== Number(day)) return null;
  return date;
}

bookingForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!bookingForm.reportValidity()) return;

  const formData = new FormData(bookingForm);
  const chosen = locations[formData.get('location')];
  const checkinDate = parseStayDate(formData.get('checkin'));
  const checkoutDate = parseStayDate(formData.get('checkout'));
  if (!checkinDate || !checkoutDate) {
    formStatus.textContent = 'Use dates in the format dd-mm-yyyy.';
    return;
  }
  const submitButton = bookingForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  submitButton.setAttribute('aria-busy', 'true');
  formStatus.textContent = 'Preparing your stay request…';
  const start = calendarDate(formData.get('checkin'));
  const end = calendarDate(formData.get('checkout'));
  if (Number(end) <= Number(start)) {
    const checkout = bookingForm.querySelector('[name="checkout"]');
    checkout.setCustomValidity('Check-out must be after check-in.');
    checkout.reportValidity();
    checkout.setCustomValidity('');
    submitButton.disabled = false;
    submitButton.removeAttribute('aria-busy');
    formStatus.textContent = 'Choose a check-out date after your check-in date.';
    return;
  }

  const details = `Stay request for ${formData.get('name')}%0A${formData.get('guests')}%0A${formData.get('email')}${formData.get('note') ? `%0A${formData.get('note')}` : ''}`;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `BHAGAT Villa — ${chosen.name}`,
    dates: `${start}/${end}`,
    details: decodeURIComponent(details),
    location: `${chosen.shortName}, Maharashtra`
  });
  calendarLink.href = `https://calendar.google.com/calendar/render?${params.toString()}`;
  submitButton.disabled = false;
  submitButton.removeAttribute('aria-busy');
  formStatus.textContent = 'Your dates are ready. Add the request to your calendar while we check availability.';
  bookingSuccess.hidden = false;
  bookingSuccess.focus();
  bookingSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

// Text date inputs use the dd-mm-yyyy placeholder pattern handled by the
// existing calendarDate() validation in the submit handler.

selectLocation('ambernath');

/* --- Scroll-reveal animations --- */
(function () {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
})();

/* --- Form field focus states --- */
document.querySelectorAll('.field-wrap input, .field-wrap select').forEach((field) => {
  const wrapper = field.closest('.field-wrap');
  field.addEventListener('focus', () => wrapper.classList.add('has-focus'));
  field.addEventListener('blur', () => wrapper.classList.remove('has-focus'));
});

/* --- Header scroll effect --- */
(function () {
  const header = document.querySelector('.site-header');
  if (!header) return;
  let ticking = false;
  function update() {
    if (window.scrollY > 40) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
    ticking = false;
  }
  function requestTick() {
    if (!ticking) {
      window.requestAnimationFrame(update);
      ticking = true;
    }
  }
  window.addEventListener('scroll', requestTick, { passive: true });
  update();
})();

/* --- 3D Tilt effect on map panel --- */
(function () {
  const panel = document.querySelector('.map-panel');
  if (!panel) return;
  panel.addEventListener('mousemove', (event) => {
    const rect = panel.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -3; // max 3deg
    const rotateY = ((x - centerX) / centerX) * 3;   // max 3deg
    panel.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
  });
  panel.addEventListener('mouseleave', () => {
    panel.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
  });
})();

/* --- Plan this stay: navigate to villa page --- */
const villaPages = {
  ambernath: 'ambernath.html',
  karjat: 'karjat.html',
  bhandardara: 'bhandardara.html',
};

document.querySelectorAll('[data-book-selected]').forEach((btn) => {
  btn.addEventListener('click', (event) => {
    event.preventDefault();
    const href = villaPages[activeLocation];
    if (href) window.location.href = href;
  });
});

/* Map markers and location tabs now navigate to the villa page */
document.querySelectorAll('[data-marker]').forEach((marker) => {
  const id = marker.dataset.marker;
  const href = villaPages[id];
  if (!href) return;
  marker.addEventListener('click', (event) => {
    event.preventDefault();
    window.location.href = href;
  });
  marker.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      window.location.href = href;
    }
  });
});

document.querySelectorAll('[data-location-tab]').forEach((tab) => {
  const id = tab.dataset.locationTab;
  const href = villaPages[id];
  if (!href) return;
  tab.addEventListener('click', (event) => {
    event.preventDefault();
    window.location.href = href;
  });
  tab.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      window.location.href = href;
    }
  });
});

document.querySelectorAll('a[href="#book"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    const href = villaPages[activeLocation];
    if (href) window.location.href = href;
  });
});
(function initLiquidGlassBooking() {
  const card = document.querySelector('.booking-card');
  const fireCanvas = document.querySelector('.booking-fire');
  if (!card || !fireCanvas) return;

  // Keep the booking section lightweight: the card uses CSS frosted glass,
  // while the animated WebGL fire layer is intentionally disabled here.
  fireCanvas.remove();

  if (window.LiquidGlass && window.LiquidGlass.make) {
    window.LiquidGlass.make(card, {
      radius: 40,
      tint: 0.14,
      advanced: false,
      shadow: '0 30px 90px rgb(0 0 0 / 0.10), inset 0 1px 0 rgba(255,255,255,0.9)',
    });
  }
})();

/* --- Topographic lines hero background (vanilla canvas) --- */
(function () {
  const canvas = document.getElementById('topographic');
  const container = document.getElementById('top');
  if (!canvas || !container) return;

  const ctx = canvas.getContext('2d');
  const CELL = 15;
  let width = 0, height = 0, dpr = 1;
  let time = 0;
  let raf = 0;
  let pointer = { x: 0, y: 0, sx: 0, sy: 0, raise: 0, target: 0 };
  let ripples = [];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function contour(path, x, y, size, a, b, c, d, level) {
    const at = (f, t) => f === t ? 0.5 : (level - f) / (t - f);
    const line = (x1, y1, x2, y2) => { path.moveTo(x1, y1); path.lineTo(x2, y2); };
    const top = () => [x + at(a, b) * size, y];
    const right = () => [x + size, y + at(b, c) * size];
    const bottom = () => [x + at(d, c) * size, y + size];
    const left = () => [x, y + at(a, d) * size];
    const code = (a > level ? 8 : 0) | (b > level ? 4 : 0) | (c > level ? 2 : 0) | (d > level ? 1 : 0);
    switch (code) {
      case 0: case 15: return;
      case 1: case 14: { const p = left(), q = bottom(); line(p[0], p[1], q[0], q[1]); return; }
      case 2: case 13: { const p = bottom(), q = right(); line(p[0], p[1], q[0], q[1]); return; }
      case 3: case 12: { const p = left(), q = right(); line(p[0], p[1], q[0], q[1]); return; }
      case 4: case 11: { const p = top(), q = right(); line(p[0], p[1], q[0], q[1]); return; }
      case 6: case 9: { const p = top(), q = bottom(); line(p[0], p[1], q[0], q[1]); return; }
      case 7: case 8: { const p = left(), q = top(); line(p[0], p[1], q[0], q[1]); return; }
      default: {
        const center = (a + b + c + d) / 4;
        const p1 = left(), p2 = top(), p3 = bottom(), p4 = right();
        if ((code === 5) === center > level) {
          line(p1[0], p1[1], p2[0], p2[1]); line(p3[0], p3[1], p4[0], p4[1]);
        } else {
          line(p1[0], p1[1], p3[0], p3[1]); line(p2[0], p2[1], p4[0], p4[1]);
        }
      }
    }
  }

  function resize() {
    const rect = container.getBoundingClientRect();
    dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
    width = Math.max(1, Math.round(rect.width * dpr));
    height = Math.max(1, Math.round(rect.height * dpr));
    canvas.width = width;
    canvas.height = height;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
  }

  function draw(t) {
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const w = rect.width, h = rect.height;
    if (w < 2 || h < 2) return;
    if (canvas.width !== width || canvas.height !== height) resize();

    const cols = Math.ceil(w / CELL) + 1;
    const rows = Math.ceil(h / CELL) + 1;
    const field = new Float32Array(cols * rows);
    const feature = 170;
    const tz = time * 0.00008;
    const state = pointer;

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = col * CELL, y = row * CELL;
        const nx = x / feature, ny = y / feature;
        let value = Math.sin(nx * 1.7 + tz) * 0.55 + Math.sin(ny * 2.1 - tz * 0.8) * 0.45 + Math.sin((nx + ny) * 1.15 + tz * 0.55) * 0.3 + Math.sin(nx * 3.1 - ny * 2.3 + tz * 1.3) * 0.18;
        value /= 1.48;
        if (state.raise > 0.001) {
          const dist = Math.hypot(x - state.sx, y - state.sy);
          value += state.raise * 0.95 * Math.exp(-dist / 105);
        }
        for (const ripple of ripples) {
          const progress = Math.min(1, Math.max(0, (t - ripple.start) / 2600));
          if (progress >= 1) continue;
          const reach = Math.hypot(w, h) * 0.8;
          const dist = Math.hypot(x - ripple.x, y - ripple.y) - progress * reach;
          value += 0.72 * (1 - progress) * Math.cos((dist / 58) * 1.8) * Math.exp(-(dist * dist) / (2 * 58 * 58));
        }
        field[row * cols + col] = value;
      }
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const color = getComputedStyle(container).color || '#1b1b1f';
    const count = 13, step = 1.8 / count;
    const minor = new Path2D(), major = new Path2D();
    for (let li = -count; li <= count; li++) {
      const level = li * step;
      const path = li % 5 === 0 ? major : minor;
      for (let row = 0; row < rows - 1; row++) {
        for (let col = 0; col < cols - 1; col++) {
          const a = field[row * cols + col];
          const b = field[row * cols + col + 1];
          const c = field[(row + 1) * cols + col + 1];
          const d = field[(row + 1) * cols + col];
          const lo = Math.min(a, b, c, d), hi = Math.max(a, b, c, d);
          if (level < lo || level > hi) continue;
          contour(path, col * CELL, row * CELL, CELL, a, b, c, d, level);
        }
      }
    }
    ctx.strokeStyle = color;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.globalAlpha = 0.28; ctx.lineWidth = 1; ctx.stroke(minor);
    ctx.globalAlpha = 0.66; ctx.lineWidth = 1.4; ctx.stroke(major);
    ctx.globalAlpha = 1;
  }

  function loop(now) {
    if (reduce) { draw(0); return; }
    const delta = Math.min(64, now - (loop.last || now));
    loop.last = now;
    time += delta;
    const state = pointer;
    state.sx += (state.x - state.sx) * 0.14;
    state.sy += (state.y - state.sy) * 0.14;
    state.raise += ((state.target) - state.raise) * 0.09;
    ripples = ripples.filter(r => time - r.start < 2700);
    draw(time);
    raf = requestAnimationFrame(loop);
  }
  loop.last = 0;

  function onMove(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    pointer.target = 1;
  }
  function onLeave() { pointer.target = 0; }
  function onDown(e) {
    const rect = canvas.getBoundingClientRect();
    ripples = [...ripples.slice(-3), { x: e.clientX - rect.left, y: e.clientY - rect.top, start: time }];
  }

  container.addEventListener('pointermove', onMove, { passive: true });
  container.addEventListener('pointerleave', onLeave);
  container.addEventListener('pointerdown', onDown);
  window.addEventListener('resize', resize);

  resize();
  if (!reduce) raf = requestAnimationFrame(loop);
})();
