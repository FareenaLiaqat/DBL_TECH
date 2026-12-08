// DBL Tech - shared scripts (runs on every page)

/* ---------- 1. Mobile menu (hamburger) ---------- */
const nav = document.querySelector('.nav');
const headerInner = document.querySelector('.header-inner');

if (nav && headerInner) {
  nav.id = 'main-nav';

  // Create the hamburger button and put it before the menu
  const toggle = document.createElement('button');
  toggle.className = 'nav-toggle';
  toggle.type = 'button';
  toggle.setAttribute('aria-label', 'Open menu');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'main-nav');
  toggle.innerHTML = '<span></span><span></span><span></span>';
  headerInner.insertBefore(toggle, nav);

  function setMenu(open) {
    nav.classList.toggle('open', open);
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  toggle.addEventListener('click', function () {
    setMenu(!nav.classList.contains('open'));
  });

  // Close the menu after choosing a page
  nav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () { setMenu(false); });
  });

  // Close with the Escape key
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') { setMenu(false); }
  });
}

/* ---------- 2. Hero slider (Home page only) ---------- */
const hero = document.querySelector('.hero');
const slides = document.querySelectorAll('.hero .slide');

if (hero && slides.length > 1) {
  const dots = document.querySelectorAll('.hero .dot');
  let current = 0;
  let timer = null;

  function showSlide(index) {
    current = (index + slides.length) % slides.length; // wraps around
    slides.forEach(function (slide, i) {
      const active = i === current;
      slide.classList.toggle('active', active);
      slide.setAttribute('aria-hidden', String(!active));
    });
    dots.forEach(function (dot, i) {
      dot.classList.toggle('active', i === current);
    });
  }

  function startAuto() {
    // Do not auto-play for people who prefer reduced motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
    stopAuto();
    timer = setInterval(function () { showSlide(current + 1); }, 6000);
  }

  function stopAuto() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  hero.querySelector('.next').addEventListener('click', function () { showSlide(current + 1); startAuto(); });
  hero.querySelector('.prev').addEventListener('click', function () { showSlide(current - 1); startAuto(); });
  dots.forEach(function (dot, i) {
    dot.addEventListener('click', function () { showSlide(i); startAuto(); });
  });

  // Pause while the mouse or keyboard focus is on the slider
  hero.addEventListener('mouseenter', stopAuto);
  hero.addEventListener('mouseleave', startAuto);
  hero.addEventListener('focusin', stopAuto);
  hero.addEventListener('focusout', startAuto);

  startAuto();
}

/* ---------- 3. Count-up numbers (Home page only) ---------- */
const counters = document.querySelectorAll('[data-count]');

if (counters.length > 0 && 'IntersectionObserver' in window &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {

  function countUp(element) {
    const target = Number(element.dataset.count);
    const suffix = element.dataset.suffix || '';
    const duration = 1500; // milliseconds
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      element.textContent = Math.round(target * progress) + suffix;
      if (progress < 1) { requestAnimationFrame(step); }
    }
    requestAnimationFrame(step);
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        countUp(entry.target);
        observer.unobserve(entry.target); // only once
      }
    });
  }, { threshold: 0.6 });

  counters.forEach(function (counter) { observer.observe(counter); });
}