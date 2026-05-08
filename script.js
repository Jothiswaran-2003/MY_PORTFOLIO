/* =============================================
   JOTHISWARAN S — Portfolio Script
   ============================================= */

'use strict';

/* ─── Utility ─────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ─── 1. LOADER ──────────────────────────── */
window.addEventListener('load', () => {
  const loader = $('#loader');
  setTimeout(() => {
    loader.classList.add('hidden');
    document.body.style.overflow = '';
    initAOS();
    animateStats();
    animateSkillBars();
  }, 2000);
});
document.body.style.overflow = 'hidden';

/* ─── 2. CUSTOM CURSOR ───────────────────── */
(function initCursor() {
  const dot  = $('.cursor-dot');
  const ring = $('.cursor-ring');
  if (!dot || !ring) return;

  let mx = 0, my = 0, rx = 0, ry = 0;
  let raf;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.left  = mx + 'px';
    dot.style.top   = my + 'px';
  });

  function lerp(a, b, t) { return a + (b - a) * t; }

  function trackRing() {
    rx = lerp(rx, mx, 0.12);
    ry = lerp(ry, my, 0.12);
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    raf = requestAnimationFrame(trackRing);
  }
  trackRing();

  const hoverTargets = 'a, button, .skill-card, .project-card, .filter-btn, .social-chip, .contact-card';
  document.addEventListener('mouseover', e => {
    if (e.target.closest(hoverTargets)) ring.classList.add('hover-active');
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(hoverTargets)) ring.classList.remove('hover-active');
  });

  document.addEventListener('mouseleave', () => { dot.style.opacity = '0'; ring.style.opacity = '0'; });
  document.addEventListener('mouseenter', () => { dot.style.opacity = '1'; ring.style.opacity = '1'; });
})();

/* ─── 3. SCROLL PROGRESS BAR ────────────── */
(function initScrollProgress() {
  const bar = $('#scrollProgress');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = ((scrolled / max) * 100).toFixed(2) + '%';
  }, { passive: true });
})();

/* ─── 4. NAVBAR ──────────────────────────── */
(function initNavbar() {
  const navbar    = $('#navbar');
  const hamburger = $('#hamburger');
  const navLinks  = $('#navLinks');
  const links     = $$('.nav-link');

  // Scrolled class
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });

  // Hamburger toggle
  hamburger?.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  // Close menu on link click (mobile)
  links.forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });

  // Active link on scroll
  const sections = $$('section[id]');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        const active = $(`a[href="#${entry.target.id}"]`);
        active?.classList.add('active');
      }
    });
  }, { threshold: 0.35 });

  sections.forEach(s => observer.observe(s));
})();

/* ─── 5. THEME TOGGLE ────────────────────── */
(function initTheme() {
  const btn  = $('#themeToggle');
  const icon = $('#themeIcon');
  const html = document.documentElement;

  const saved = localStorage.getItem('portfolio-theme') || 'dark';
  html.setAttribute('data-theme', saved);
  updateIcon(saved);

  btn?.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('portfolio-theme', next);
    updateIcon(next);
  });

  function updateIcon(theme) {
    if (!icon) return;
    icon.className = theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
  }
})();

/* ─── 6. HERO CANVAS (Particle Field) ───── */
(function initCanvas() {
  const canvas = $('#heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [], animId;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  class Particle {
    constructor() { this.reset(true); }

    reset(init = false) {
      this.x  = Math.random() * W;
      this.y  = init ? Math.random() * H : H + 10;
      this.r  = Math.random() * 1.5 + 0.4;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = -(Math.random() * 0.5 + 0.2);
      this.alpha = Math.random() * 0.5 + 0.1;
      this.life  = 1;
      this.decay = Math.random() * 0.002 + 0.001;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.life -= this.decay;
      if (this.life <= 0 || this.y < -10) this.reset();
    }

    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha * this.life;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = '#00e6aa';
      ctx.fill();
      ctx.restore();
    }
  }

  function buildParticles(n = 120) {
    particles = Array.from({ length: n }, () => new Particle());
  }

  // Connection lines between nearby particles
  function drawConnections() {
    const maxDist = 100;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDist) {
          ctx.save();
          ctx.globalAlpha = (1 - dist / maxDist) * 0.08;
          ctx.strokeStyle = '#00b4ff';
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    drawConnections();
    particles.forEach(p => { p.update(); p.draw(); });
    animId = requestAnimationFrame(loop);
  }

  resize();
  buildParticles();
  loop();

  window.addEventListener('resize', () => {
    resize();
    buildParticles();
  });
})();

/* ─── 7. TYPING EFFECT ───────────────────── */
(function initTyping() {
  const el = $('#typedText');
  if (!el) return;

  const phrases = [
    'Java Developer',
    'Full Stack Developer',
    'Backend Developer',
    'Spring Boot Enthusiast',
    'Problem Solver'
  ];

  let phraseIdx = 0, charIdx = 0, deleting = false;

  function tick() {
    const current = phrases[phraseIdx];
    if (!deleting) {
      el.textContent = current.slice(0, ++charIdx);
      if (charIdx === current.length) {
        deleting = true;
        return setTimeout(tick, 1800);
      }
    } else {
      el.textContent = current.slice(0, --charIdx);
      if (charIdx === 0) {
        deleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        return setTimeout(tick, 400);
      }
    }
    setTimeout(tick, deleting ? 55 : 95);
  }
  tick();
})();

/* ─── 8. HERO STATS COUNTER ──────────────── */
function animateStats() {
  $$('.stat-num').forEach(el => {
    const target = +el.dataset.target;
    let current = 0;
    const step  = target / 40;
    const id = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = Math.floor(current);
      if (current >= target) clearInterval(id);
    }, 35);
  });
}

/* ─── 9. AOS (Scroll Reveal) ─────────────── */
function initAOS() {
  const items = $$('[data-aos]');

  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = +(el.dataset.aosDelay || 0);
        setTimeout(() => el.classList.add('aos-animate'), delay);
        obs.unobserve(el);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  items.forEach(el => obs.observe(el));
}

/* ─── 10. SKILL BARS ─────────────────────── */
function animateSkillBars() {
  const bars = $$('.skill-fill');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        bar.style.width = bar.dataset.width + '%';
        obs.unobserve(bar);
      }
    });
  }, { threshold: 0.3 });
  bars.forEach(b => obs.observe(b));
}

/* ─── 11. SKILLS FILTER ──────────────────── */
(function initSkillsFilter() {
  const btns  = $$('.skills-filter .filter-btn');
  const cards = $$('.skill-card');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      cards.forEach(card => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !match);
        if (match) {
          // Re-trigger entrance
          card.style.animation = 'none';
          card.offsetHeight; // reflow
          card.style.animation = '';
        }
      });
    });
  });
})();

/* ─── 12. PROJECTS FILTER ────────────────── */
(function initProjectsFilter() {
  const btns  = $$('.project-filter .filter-btn');
  const cards = $$('.project-card');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.pfilter;

      cards.forEach(card => {
        const match = filter === 'all' || card.dataset.ptag === filter;
        if (match) {
          card.classList.remove('hidden');
          card.style.opacity = '0';
          card.style.transform = 'translateY(20px)';
          requestAnimationFrame(() => {
            card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          });
        } else {
          card.style.transition = 'opacity 0.3s ease';
          card.style.opacity = '0';
          setTimeout(() => card.classList.add('hidden'), 300);
        }
      });
    });
  });
})();

/* ─── 13. 3D CARD TILT ───────────────────── */
(function initTilt() {
  const cards = $$('.skill-card, .project-card, .timeline-card, .contact-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect  = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const cx = rect.width  / 2;
      const cy = rect.height / 2;
      const rotX =  ((y - cy) / cy) * -6;
      const rotY =  ((x - cx) / cx) *  6;
      card.style.transform = `perspective(600px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-6px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transition = 'transform 0.5s ease';
      card.style.transform  = '';
      setTimeout(() => { card.style.transition = ''; }, 500);
    });

    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.1s ease';
    });
  });
})();

/* ─── 14. CONTACT FORM ───────────────────── */
(function initContactForm() {
  const form    = $('#contactForm');
  const success = $('#formSuccess');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('.btn-submit');
    btn.disabled = true;
    btn.innerHTML = '<span>Sending…</span><i class="fas fa-circle-notch fa-spin"></i>';

    // Simulate sending (replace with EmailJS / Formspree as needed)
    setTimeout(() => {
      btn.innerHTML = '<span>Send Message</span><i class="fas fa-paper-plane"></i>';
      btn.disabled = false;
      success.classList.add('show');
      form.reset();
      setTimeout(() => success.classList.remove('show'), 5000);
    }, 1400);
  });

  // Floating label focus effect
  $$('.form-group input, .form-group textarea').forEach(el => {
    el.addEventListener('focus',  () => el.parentElement.classList.add('focused'));
    el.addEventListener('blur',   () => el.parentElement.classList.remove('focused'));
  });
})();

/* ─── 15. BACK TO TOP ────────────────────── */
(function initBackTop() {
  const btn = $('#backTop');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 400);
  }, { passive: true });
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* ─── 16. SMOOTH ANCHOR SCROLL ───────────── */
$$('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = $(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 72; // navbar height
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ─── 17. FLOATING ICONS RANDOM POSITIONS ── */
(function randomFloatingIcons() {
  $$('.fi').forEach(el => {
    el.style.top  = Math.random() * 80 + 5  + '%';
    el.style.left = Math.random() * 90 + 2  + '%';
  });
})();

/* ─── 18. KEYBOARD NAVIGATION ────────────── */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    const hamburger = $('#hamburger');
    const navLinks  = $('#navLinks');
    hamburger?.classList.remove('active');
    navLinks?.classList.remove('open');
  }
});

/* ─── 19. SECTION TAG GLITCH EFFECT ─────── */
(function initSectionTagGlitch() {
  $$('.section-tag').forEach(tag => {
    tag.addEventListener('mouseenter', () => {
      tag.style.animation = 'none';
      tag.offsetHeight;
      tag.style.animation = '';
      tag.style.textShadow = '0 0 10px var(--accent), 0 0 20px var(--accent)';
      setTimeout(() => { tag.style.textShadow = ''; }, 600);
    });
  });
})();

/* ─── 20. RESUME DOWNLOAD BUTTON RIPPLE ──── */
(function initRipple() {
  $$('.btn-hire, .btn-primary, .btn-submit').forEach(btn => {
    btn.addEventListener('click', function(e) {
      const rect = this.getBoundingClientRect();
      const circle = document.createElement('span');
      const size = Math.max(rect.width, rect.height);
      circle.style.cssText = `
        position:absolute;width:${size}px;height:${size}px;
        left:${e.clientX - rect.left - size/2}px;
        top:${e.clientY - rect.top  - size/2}px;
        background:rgba(255,255,255,0.15);
        border-radius:50%;transform:scale(0);
        animation:rippleAnim 0.55s linear;pointer-events:none;
      `;
      if (!this.style.position) this.style.position = 'relative';
      this.style.overflow = 'hidden';
      this.appendChild(circle);
      circle.addEventListener('animationend', () => circle.remove());
    });
  });

  // Inject ripple keyframe once
  if (!$('#rippleStyle')) {
    const style = document.createElement('style');
    style.id = 'rippleStyle';
    style.textContent = '@keyframes rippleAnim{to{transform:scale(4);opacity:0}}';
    document.head.appendChild(style);
  }
})();

/* ─── 21. TIMELINE DOT ACTIVE ON SCROLL ──── */
(function initTimelineDots() {
  const dots = $$('.timeline-dot');
  const obs  = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const dot = entry.target.querySelector('.timeline-dot') || entry.target;
        dot.style.boxShadow = '0 0 20px rgba(0,230,170,0.9)';
      }
    });
  }, { threshold: 0.5 });

  $$('.timeline-item').forEach(item => obs.observe(item));
})();

/* ─── 22. FOOTER YEAR ────────────────────── */
(function setYear() {
  const el = $('.footer-year');
  if (el) el.textContent = '© ' + new Date().getFullYear();
})();

/* ─── 23. PREFERS REDUCED MOTION GUARD ───── */
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  $$('[data-aos]').forEach(el => el.classList.add('aos-animate'));
  $$('.skill-fill').forEach(bar => { bar.style.transition = 'none'; bar.style.width = bar.dataset.width + '%'; });
}