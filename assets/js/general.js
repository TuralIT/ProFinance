/* ========================================================================
   ProFinance Solutions — GENERAL JS
   Shared: Lenis, Navbar, GSAP Reveals, SplitType, Back-to-Top,
   Cookie Banner, Dynamic Year, Active Nav, Custom Cursor, Magnetic Buttons
   ======================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // Mark body as JS-loaded for CSS fallback guard
  document.documentElement.classList.remove('no-js');
  document.documentElement.classList.add('js');

  // ===========================
  // 1. GSAP + SCROLLTRIGGER INIT
  // ===========================
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  // ===========================
  // 2. LENIS SMOOTH SCROLL
  // ===========================
  let lenis = null;

  try {
    if (typeof Lenis !== 'undefined') {
      lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smooth: true,
      });

      // FIXED: Only use gsap.ticker for RAF — was previously double-ticking
      if (typeof gsap !== 'undefined') {
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
      } else {
        // Fallback RAF if GSAP not available
        function raf(time) {
          lenis.raf(time);
          requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
      }
    }
  } catch (e) {
    console.warn('Lenis smooth scroll unavailable:', e.message);
  }

  // ===========================
  // 3. CUSTOM CURSOR
  // ===========================
  const cursorDot = document.querySelector('.cursor-dot');
  const cursorRing = document.querySelector('.cursor-ring');

  if (cursorDot && cursorRing && window.matchMedia('(pointer: fine)').matches) {
    let mouseX = 0, mouseY = 0;
    let dotX = 0, dotY = 0;
    let ringX = 0, ringY = 0;

    document.body.classList.add('has-custom-cursor');

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.classList.add('visible');
      cursorRing.classList.add('visible');
    });

    // Smooth follow
    function animateCursor() {
      dotX += (mouseX - dotX) * 0.9;
      dotY += (mouseY - dotY) * 0.9;
      ringX += (mouseX - ringX) * 0.15;
      ringY += (mouseY - ringY) * 0.15;

      cursorDot.style.left = dotX + 'px';
      cursorDot.style.top = dotY + 'px';
      cursorRing.style.left = ringX + 'px';
      cursorRing.style.top = ringY + 'px';

      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hover effects on interactive elements
    const hoverTargets = document.querySelectorAll('a, button, .btn-accent, .btn-primary-custom, .btn-outline-custom, .service-card, .team-card, .partner-logo-card, input, textarea, select');
    hoverTargets.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursorDot.classList.add('hover');
        cursorRing.classList.add('hover');
      });
      el.addEventListener('mouseleave', () => {
        cursorDot.classList.remove('hover');
        cursorRing.classList.remove('hover');
      });
    });

    // Hide cursor when leaving window
    document.addEventListener('mouseleave', () => {
      cursorDot.classList.remove('visible');
      cursorRing.classList.remove('visible');
    });
  }

  // ===========================
  // 4. MAGNETIC BUTTONS
  // ===========================
  if (window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.btn-accent, .btn-primary-custom, .btn-outline-custom').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
      });

      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate(0, 0)';
      });
    });
  }

  // ===========================
  // 5. NAVBAR SCROLL BEHAVIOR
  // ===========================
  const navbar = document.getElementById('mainNavbar');
  const navLogo = document.getElementById('navLogo');

  function handleNavScroll() {
    if (!navbar) return;
    if (window.scrollY > 80) {
      navbar.classList.add('scrolled');
      if (navLogo) navLogo.classList.remove('logo-svg-white');
    } else {
      navbar.classList.remove('scrolled');
      if (navLogo) navLogo.classList.add('logo-svg-white');
    }
  }

  handleNavScroll();
  window.addEventListener('scroll', handleNavScroll, { passive: true });

  // ===========================
  // 6. GSAP SCROLL ANIMATIONS
  // ===========================
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    // Fade-up on scroll for all .animate-on-scroll
    gsap.utils.toArray('.animate-on-scroll').forEach(el => {
      gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          toggleActions: 'play none none none',
        }
      });
    });

    // Staggered grid items — each gets a slight delay based on its index within parent
    document.querySelectorAll('.stagger-grid').forEach(grid => {
      const items = grid.querySelectorAll('.stagger-item');
      gsap.to(items, {
        opacity: 1,
        y: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: grid,
          start: 'top 85%',
          toggleActions: 'play none none none',
        }
      });
    });

    // Scroll Progress Indicator — thin bar at top fills as user scrolls
    const scrollProgress = document.querySelector('.scroll-progress');
    if (scrollProgress) {
      gsap.to(scrollProgress, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.3,
        }
      });
    }
  }

  // ===========================
  // 6b. COLOR SECTION TRANSITIONS
  // ===========================
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    const themes = {
      dark:  { bg: '#0d1f17', text: '#ffffff' },
      light: { bg: '#ffffff', text: '#1b2e22' },
    };

    gsap.utils.toArray('[data-theme]').forEach(section => {
      const theme = themes[section.dataset.theme];
      if (!theme) return;

      ScrollTrigger.create({
        trigger: section,
        start: 'top 60%',
        onEnter: () => {
          gsap.to('body', {
            backgroundColor: theme.bg,
            color: theme.text,
            duration: 0.6,
            ease: 'power2.out',
            overwrite: 'auto',
          });
        },
        onEnterBack: () => {
          gsap.to('body', {
            backgroundColor: theme.bg,
            color: theme.text,
            duration: 0.6,
            ease: 'power2.out',
            overwrite: 'auto',
          });
        },
      });
    });
  }

  // ===========================
  // 7. SPLITTYPE TEXT REVEALS
  // ===========================
  if (typeof SplitType !== 'undefined' && typeof gsap !== 'undefined') {
    gsap.utils.toArray('.reveal-heading').forEach(heading => {
      const split = new SplitType(heading, { types: 'chars, words' });

      // Premium clip-path mask reveal
      gsap.from(split.chars, {
        y: '100%',
        clipPath: 'inset(100% 0% 0% 0%)',
        opacity: 0,
        duration: 0.7,
        stagger: 0.025,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: heading,
          start: 'top 85%',
          toggleActions: 'play none none none',
        }
      });
    });
  }

  // ===========================
  // 8. BACK TO TOP
  // ===========================
  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 400) {
        backToTop.classList.add('visible');
      } else {
        backToTop.classList.remove('visible');
      }
    }, { passive: true });

    backToTop.addEventListener('click', () => {
      if (lenis) {
        lenis.scrollTo(0, { duration: 1.5 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  // ===========================
  // 9. COOKIE BANNER
  // ===========================
  const cookieBanner = document.getElementById('cookieBanner');
  const cookieAccept = document.getElementById('cookieAccept');
  const cookieDecline = document.getElementById('cookieDecline');

  if (cookieBanner && !localStorage.getItem('pf_cookies')) {
    setTimeout(() => {
      cookieBanner.classList.add('show');
    }, 2000);
  }

  if (cookieAccept) {
    cookieAccept.addEventListener('click', () => {
      localStorage.setItem('pf_cookies', 'accepted');
      cookieBanner.classList.remove('show');
    });
  }

  if (cookieDecline) {
    cookieDecline.addEventListener('click', () => {
      localStorage.setItem('pf_cookies', 'declined');
      cookieBanner.classList.remove('show');
    });
  }

  // ===========================
  // 10. DYNAMIC YEAR
  // ===========================
  const yearSpan = document.getElementById('footerYear');
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // ===========================
  // 11. ACTIVE NAV LINK
  // ===========================
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar-main .nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage) {
      link.classList.add('active');
    } else if ((currentPage === '' || currentPage === '/') && href === 'index.html') {
      link.classList.add('active');
    }
  });

  // ===========================
  // 12. SMOOTH ANCHOR SCROLLING
  // ===========================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -80, duration: 1.2 });
      } else {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ===========================
  // 13. 3D TILT CARDS
  // ===========================
  if (window.matchMedia('(pointer: fine)').matches && typeof gsap !== 'undefined') {
    document.querySelectorAll('.tilt-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        gsap.to(card, {
          rotateY: x * 8,
          rotateX: -y * 8,
          duration: 0.3,
          ease: 'power2.out',
          transformPerspective: 800,
        });
      });

      card.addEventListener('mouseleave', () => {
        gsap.to(card, {
          rotateY: 0,
          rotateX: 0,
          duration: 0.5,
          ease: 'power2.out',
          transformPerspective: 800,
        });
      });
    });
  }

  // ===========================
  // 14. PAGE TRANSITION ANIMATIONS
  // ===========================
  const transitionOverlay = document.querySelector('.page-transition');
  if (transitionOverlay && typeof gsap !== 'undefined') {

    // Page reveal on entry (reverse the wipe)
    gsap.fromTo(transitionOverlay,
      { clipPath: 'inset(0 0 0% 0)' },
      {
        clipPath: 'inset(0 0 100% 0)',
        duration: 0.7,
        ease: 'power3.inOut',
        delay: 0.1,
      }
    );

    // Intercept internal link clicks
    document.querySelectorAll('a[href]').forEach(link => {
      const href = link.getAttribute('href');
      // Skip hash-only, external, mailto, tel, and javascript links
      if (!href || href.startsWith('#') || href.startsWith('mailto:')
          || href.startsWith('tel:') || href.startsWith('javascript:')
          || href.startsWith('http://') || href.startsWith('https://')) return;
      // Skip links that open in new tab
      if (link.target === '_blank') return;

      link.addEventListener('click', (e) => {
        e.preventDefault();
        const destination = href;

        transitionOverlay.classList.add('is-active');
        gsap.fromTo(transitionOverlay,
          { clipPath: 'inset(100% 0 0 0)' },
          {
            clipPath: 'inset(0% 0 0 0)',
            duration: 0.5,
            ease: 'power3.inOut',
            onComplete: () => {
              window.location.href = destination;
            }
          }
        );
      });
    });
  }

});
