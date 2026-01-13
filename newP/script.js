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
