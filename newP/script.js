// Small UI interactions for the mockup

// Smooth scrolling for internal links
document.addEventListener('click', (e) => {
  const target = e.target;
  if (target.matches('a[href^="#"]')) {
    const href = target.getAttribute('href');
    if (href === '#') return;
    e.preventDefault();
    const el = document.querySelector(href);
    if (el) {
      const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const behavior = prefersReduced ? 'auto' : 'smooth';
      el.scrollIntoView({ behavior, block: 'start' });
    }
  }
});

// Keyboard focus outline for accessibility
(function() {
  function handleFirstTab(e) {
    if (e.key === 'Tab') {
      document.body.classList.add('user-is-tabbing');
      window.removeEventListener('keydown', handleFirstTab);
    }
  }
  window.addEventListener('keydown', handleFirstTab);
})();

// Theme switching (dark / light)
(function() {
  const themeButtons = document.querySelectorAll('.theme-btn');
  const html = document.documentElement;

  function applyTheme(theme){
    html.setAttribute('data-theme', theme === 'light' ? 'light' : '');
    themeButtons.forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.theme === theme));
    localStorage.setItem('theme', theme);
  }

  // Initialize from localStorage or OS preference
  const saved = localStorage.getItem('theme');
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initial = saved || (prefersDark ? 'dark' : 'light');
  applyTheme(initial);

  themeButtons.forEach(btn => {
    btn.addEventListener('click', () => applyTheme(btn.dataset.theme));
  });

  // Small accessibility: toggle based on keyboard focus/aria-pressed
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      // allow keyboard toggle between theme buttons when focused
    }
  });
})();

// Like button with local persistence (single-like toggle)
(function(){
  const likeBtn = document.querySelector('.like-btn');
  const countEl = likeBtn && likeBtn.querySelector('.like-count');
  if (!likeBtn || !countEl) return;

  let count = parseInt(localStorage.getItem('likeCount') || '0', 10);
  let liked = localStorage.getItem('liked') === 'true';

  function render(){
    countEl.textContent = count;
    likeBtn.classList.toggle('liked', liked);
    likeBtn.setAttribute('aria-pressed', liked);
  }

  likeBtn.addEventListener('click', () => {
    if (liked) { count = Math.max(0, count - 1); liked = false; }
    else { count += 1; liked = true; }
    localStorage.setItem('likeCount', String(count));
    localStorage.setItem('liked', String(liked));
    render();

    // small pop animation
    likeBtn.animate([
      { transform: 'scale(1)' },
      { transform: 'scale(1.08)' },
      { transform: 'scale(1)' }
    ], { duration: 180, easing: 'ease-out' });
  });

  render();
})();

// Scrollspy: highlight nav links when sections are in view
(function(){
  const navLinks = Array.from(document.querySelectorAll('nav a[href^="#"]'));
  const sections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (!sections.length) return;

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const id = '#' + entry.target.id;
        const link = document.querySelector(`nav a[href="${id}"]`);
        if (!link) return;
        if (entry.isIntersecting) {
          navLinks.forEach(a => a.classList.remove('active'));
          link.classList.add('active');
          link.setAttribute('aria-current', 'true');
        }
      });
    }, { root: null, rootMargin: '0px 0px -55% 0px', threshold: 0.1 });

    sections.forEach(s => observer.observe(s));
  } else {
    // fallback: set active on click
    navLinks.forEach(a => a.addEventListener('click', () => {
      navLinks.forEach(l => l.classList.remove('active'));
      a.classList.add('active');
      navLinks.forEach(l => l.removeAttribute('aria-current'));
      a.setAttribute('aria-current', 'true');
    }));
  }

  // Small click feedback animation for nav anchors (respects reduced-motion)
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced) {
    navLinks.forEach(a => {
      a.addEventListener('click', (e) => {
        // quick visual feedback
        a.classList.remove('clicked');
        // force reflow to restart animation
        void a.offsetWidth;
        a.classList.add('clicked');
        setTimeout(() => a.classList.remove('clicked'), 320);
      });
    });
  }
})();

// Viewer count (client-side demo only — requires a backend to be global)
(function(){
  const viewersEl = document.querySelector('.viewer-count');
  if (!viewersEl) return;

  const today = new Date().toISOString().slice(0,10);
  const seenKey = 'viewedAt';
  const countKey = 'viewerCount';

  let count = parseInt(localStorage.getItem(countKey) || '0', 10);
  const seen = localStorage.getItem(seenKey);

  // Only increment once per day per browser (client-side demo)
  if (seen !== today) {
    count = count + 1;
    localStorage.setItem(countKey, String(count));
    localStorage.setItem(seenKey, today);
  }

  viewersEl.textContent = String(count);

  // small pop animation on load to draw attention
  if (typeof viewersEl.animate === 'function') {
    viewersEl.animate([
      { transform: 'scale(1)' },
      { transform: 'scale(1.08)' },
      { transform: 'scale(1)' }
    ], { duration: 260, easing: 'ease-out' });
  }

})();

// Skill bars (percentage visuals)
(function(){
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const list = document.querySelector('.skills-list');
  if (!list) return;
  const skills = Array.from(list.querySelectorAll('.skill'));
  if (!skills.length) return;

  function applyWidths(animate = true){
    skills.forEach(s => {
      const pct = parseInt(s.dataset.percent || '0', 10);
      const fill = s.querySelector('.skill-fill');
      const bar = s.querySelector('.skill-bar');
      const value = s.querySelector('.skill-value');
      if (bar) bar.setAttribute('aria-valuenow', String(pct));
      if (!fill) return;
      if (!animate || prefersReduced){
        fill.style.width = pct + '%';
      } else {
        // ensure width change happens on the next frame so transitions apply
        requestAnimationFrame(() => { fill.style.width = pct + '%'; });
      }
      if (value) value.textContent = pct + '%';
    });
  }

  // Animate when the list scrolls into view (or set immediately if no observer)
  if ('IntersectionObserver' in window && !prefersReduced) {
    const obs = new IntersectionObserver((entries, o) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          applyWidths(true);
          o.disconnect();
        }
      });
    }, { threshold: 0.2 });
    obs.observe(list);
  } else {
    applyWidths(false);
  }
})();

// Back to top button behavior
(function(){
  const btn = document.getElementById('back-to-top');
  if (!btn) return;
  const showAt = 300; // show after 300px scroll
  let ticking = false;

  function updateVisibility(){
    if (window.scrollY > showAt) {
      btn.classList.add('visible');
      btn.setAttribute('aria-hidden', 'false');
    } else {
      btn.classList.remove('visible');
      btn.setAttribute('aria-hidden', 'true');
    }
  }

  window.addEventListener('scroll', function(){
    if (!ticking) {
      window.requestAnimationFrame(function(){ updateVisibility(); ticking = false; });
      ticking = true;
    }
  }, { passive: true });

  btn.addEventListener('click', function(){
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    btn.blur();
  });

  btn.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); btn.click(); } });

  // initialize state
  updateVisibility();
})();

// Cursor follower (subtle trailing dot)
(function(){
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (prefersReduced || isTouch || window.innerWidth < 640) return; // opt-out for touch/small screens or reduced-motion

  const follower = document.createElement('div');
  follower.className = 'cursor-follower';
  follower.setAttribute('aria-hidden', 'true');
  document.body.appendChild(follower);

  let mouseX = window.innerWidth/2, mouseY = window.innerHeight/2;
  let posX = mouseX, posY = mouseY;
  const speed = 0.16;
  let visible = false;

  function onMove(e){
    mouseX = e.clientX; mouseY = e.clientY;
    if (!visible){ follower.style.opacity = '1'; visible = true; }
  }
  function onLeave(){ follower.style.opacity = '0'; visible = false; }

  window.addEventListener('mousemove', onMove, { passive: true });
  window.addEventListener('mouseout', (e) => { if (!e.relatedTarget) onLeave(); });
  window.addEventListener('mouseleave', onLeave);

  // enlarge when hovering interactive controls
  const interactive = "a, button, .btn, .social-link, input, textarea, .card, .profile-card";
  document.querySelectorAll(interactive).forEach(el => {
    el.addEventListener('mouseenter', () => follower.classList.add('cursor-follower--hover'));
    el.addEventListener('mouseleave', () => follower.classList.remove('cursor-follower--hover'));
    el.addEventListener('focus', () => follower.classList.add('cursor-follower--hover'));
    el.addEventListener('blur', () => follower.classList.remove('cursor-follower--hover'));
  });

  function animate(){
    posX += (mouseX - posX) * speed;
    posY += (mouseY - posY) * speed;
    follower.style.transform = `translate3d(${posX}px, ${posY}px, 0) translate(-50%, -50%)`;
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);

  // hide on touchstart
  window.addEventListener('touchstart', () => { follower.style.display = 'none'; }, { passive: true });
})();

// Page-enter reveal animations (run once per session)
(function(){
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const doneKey = 'pageIntroDone';
  if (prefersReduced) {
    // show everything immediately
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
    sessionStorage.setItem(doneKey, 'true');
    return;
  }

  if (sessionStorage.getItem(doneKey)) {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
    return;
  }

  // Choose elements to reveal in order
  const nodes = Array.from(document.querySelectorAll('header, .hero, main > section, footer'));
  const elements = nodes.filter(Boolean);
  elements.forEach((el, i) => {
    el.classList.add('reveal');
    el.classList.add(i % 2 === 0 ? 'left' : 'right');
    // use inline style var for stagger delay if desired
    el.style.setProperty('--delay', `${i * 0.09}s`);
  });

n  // Staggered entrance
  elements.forEach((el, i) => {
    setTimeout(() => el.classList.add('in'), 180 + i * 100);
  });

n  // mark done for this session
  sessionStorage.setItem(doneKey, 'true');
})();
