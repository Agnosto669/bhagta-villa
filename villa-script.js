/* --- Scroll Expansion Hero (mobile-safe, no flexbox) --- */
(function () {
  const media = document.getElementById('sx-media');
  const caption = document.getElementById('sx-caption');
  const hint = document.getElementById('sx-hint');
  const title = document.getElementById('sx-title');
  const reveal = document.getElementById('sx-reveal');

  if (!media || !reveal) return;

  let ticking = false;

  function update() {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const vh = window.innerHeight;

    const progress = Math.min(Math.max(scrollTop / (vh * 0.75), 0), 1);

    const scale = 1 + progress * 0.35;
    media.style.transform = `scale(${scale})`;
    media.style.filter = `brightness(${1 - progress * 0.08})`;

    const tx = progress * 70;
    if (caption) caption.style.transform = `translateX(${-tx}px)`;
    if (hint) hint.style.transform = `translateX(${tx}px)`;
    if (title) title.style.transform = `translateY(${tx * 0.4}px)`;

    if (progress >= 1) {
      caption.classList.add('visible');
      hint.classList.add('visible');
      title.classList.add('visible');
      reveal.classList.add('visible');
    }

    ticking = false;
  }

  function requestTick() {
    if (!ticking) {
      window.requestAnimationFrame(update);
      ticking = true;
    }
  }

  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('touchmove', requestTick, { passive: true });
  window.addEventListener('resize', requestTick);
  update();
})();

/* --- Scroll-reveal animations for gallery and tags --- */
(function () {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.05, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.reveal-on-scroll').forEach((el) => {
    observer.observe(el);
  });
})();

/* --- Interactive map tilt cards --- */
(function () {
  const cards = document.querySelectorAll('.tilt-card');
  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -5;
      const rotateY = ((x - centerX) / centerX) * 5;
      card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(800px) rotateX(0) rotateY(0) scale(1)';
    });
    card.addEventListener('click', (e) => {
      e.preventDefault();
      const href = card.getAttribute('data-href');
      if (href) window.open(href, '_blank');
    });
    card.style.cursor = 'pointer';
  });
})();

/* --- Booking Form --- */
(function () {
  const form = document.getElementById('booking-form');
  const success = document.getElementById('booking-success');
  const calendarLink = document.getElementById('calendar-link');

  if (!form || !success || !calendarLink) return;

  const dateInputs = form.querySelectorAll('input[type="date"]');
  const today = new Date().toISOString().split('T')[0];
  dateInputs.forEach((input) => { input.min = today; });

  form.querySelector('input[name="checkin"]').addEventListener('change', (event) => {
    const checkout = form.querySelector('input[name="checkout"]');
    checkout.min = event.target.value || today;
  });

  function calendarDate(value) {
    return value.replaceAll('-', '');
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    const start = calendarDate(formData.get('checkin'));
    const end = calendarDate(formData.get('checkout'));

    if (Number(end) <= Number(start)) {
      const checkout = form.querySelector('input[name="checkout"]');
      checkout.setCustomValidity('Check-out must be after check-in.');
      checkout.reportValidity();
      checkout.setCustomValidity('');
      return;
    }

    const details = `Stay request for ${formData.get('name')}%0A${formData.get('guests')}%0A${formData.get('email')}${formData.get('note') ? `%0A${formData.get('note')}` : ''}`;
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: `BHAGAT Villa — ${document.title}`,
      dates: `${start}/${end}`,
      details: decodeURIComponent(details),
    });
    calendarLink.href = `https://calendar.google.com/calendar/render?${params.toString()}`;

    success.hidden = false;
    success.focus();
    success.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
})();
