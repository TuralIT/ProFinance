/* ========================================================================
   ProFinance Solutions — Main JavaScript
   Preloader, Hero Carousel, GSAP Animations, SplitType Text Reveals,
   Swipers, Counters, Canvas Particles, Cookie Banner, Back-to-Top,
   Values Scroll, Navbar, Smooth Scroll (Lenis)
   ======================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ===========================
  // 1. LENIS SMOOTH SCROLL
  // ===========================
  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smooth: true,
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // Integrate Lenis with GSAP ScrollTrigger
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // ===========================
  // 2. PRELOADER
  // ===========================
  const preloader = document.getElementById('preloader');

  if (preloader) {
    const tl = gsap.timeline({
      onComplete: () => {
        preloader.style.display = 'none';
        document.body.classList.remove('loading');
        // Trigger GSAP scroll refresh after preloader is gone
        ScrollTrigger.refresh();
        initHeroCarousel();
      }
    });

    tl.to('.preloader-logo', {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power2.out',
      delay: 0.3
    })
    .to('.preloader-line', {
      width: 120,
      duration: 0.6,
      ease: 'power2.inOut'
    }, '-=0.3')
    .to('.preloader-text', {
      opacity: 1,
      duration: 0.5,
      ease: 'power2.out'
    }, '-=0.2')
    .to('.preloader', {
      yPercent: -100,
      duration: 0.8,
      ease: 'power3.inOut',
      delay: 0.6
    });
  } else {
    document.body.classList.remove('loading');
    initHeroCarousel();
  }

  // ===========================
  // 3. HERO CAROUSEL
  // ===========================
  let heroInterval = null;
  let currentSlide = 0;
  const slideDuration = 5000;

  function initHeroCarousel() {
    const slidesContainer = document.getElementById('heroSlides');
    if (!slidesContainer) return;

    const slides = slidesContainer.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('.hero-progress-dot');
    if (slides.length === 0) return;

    function goToSlide(index) {
      const prevSlide = slides[currentSlide];
      currentSlide = index;
      const nextSlide = slides[currentSlide];

      // Reset all dots
      dots.forEach(d => { d.classList.remove('active', 'filled'); d.querySelector('::after')?.remove(); });

      // Fade out previous
      gsap.to(prevSlide, {
        opacity: 0,
        duration: 0.5,
        ease: 'power2.inOut',
        onComplete: () => {
          prevSlide.classList.remove('active');
          prevSlide.style.visibility = 'hidden';
        }
      });

      // Fade in next
      nextSlide.classList.add('active');
      nextSlide.style.visibility = 'visible';

      gsap.fromTo(nextSlide,
        { opacity: 0 },
        { opacity: 1, duration: 0.6, ease: 'power2.inOut' }
      );

      // Animate text in (GSAP stagger from bottom)
      const tagline = nextSlide.querySelector('.hero-tagline');
      const heading = nextSlide.querySelector('h1');
      const sub = nextSlide.querySelector('.hero-sub');
      const btn = nextSlide.querySelector('.btn-accent');

      gsap.fromTo([tagline, heading, sub, btn],
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.7, stagger: 0.1, ease: 'power2.out', delay: 0.2 }
      );

      // Update dots
      dots.forEach((d, i) => {
        if (i < currentSlide) d.classList.add('filled');
        if (i === currentSlide) d.classList.add('active');
      });
    }

    // Dot click handlers
    dots.forEach(dot => {
      dot.addEventListener('click', () => {
        const target = parseInt(dot.dataset.target);
        if (target !== currentSlide) {
          clearInterval(heroInterval);
          goToSlide(target);
          heroInterval = setInterval(() => goToSlide((currentSlide + 1) % slides.length), slideDuration);
        }
      });
    });

    // Auto-advance
    heroInterval = setInterval(() => {
      goToSlide((currentSlide + 1) % slides.length);
    }, slideDuration);

    // Initialize first slide dots
    dots[0]?.classList.add('active');
  }

  // ===========================
  // 4. PARTICLE CANVAS
  // ===========================
  const canvas = document.getElementById('heroCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animId;

    function resizeCanvas() {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    }

    function createParticles() {
      particles = [];
      const count = Math.min(Math.floor((canvas.width * canvas.height) / 12000), 120);
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          radius: Math.random() * 1.5 + 0.5,
          alpha: Math.random() * 0.3 + 0.1
        });
      }
    }

    function drawParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(197, 160, 101, ${p.alpha})`;
        ctx.fill();

        // Draw connections
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(197, 160, 101, ${0.04 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      });
      animId = requestAnimationFrame(drawParticles);
    }

    resizeCanvas();
    createParticles();
    drawParticles();

    window.addEventListener('resize', () => {
      resizeCanvas();
      createParticles();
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
      if (navLogo) {
        navLogo.classList.remove('logo-svg-white');
      }
    } else {
      navbar.classList.remove('scrolled');
      if (navLogo) {
        navLogo.classList.add('logo-svg-white');
      }
    }
  }

  handleNavScroll();
  window.addEventListener('scroll', handleNavScroll, { passive: true });

  // ===========================
  // 6. GSAP SCROLL ANIMATIONS
  // ===========================
  gsap.registerPlugin(ScrollTrigger);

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

  // ===========================
  // 7. SPLITTYPE TEXT REVEALS
  // ===========================
  if (typeof SplitType !== 'undefined') {
    gsap.utils.toArray('.reveal-heading').forEach(heading => {
      const split = new SplitType(heading, { types: 'chars, words' });

      gsap.from(split.chars, {
        y: 60,
        opacity: 0,
        duration: 0.6,
        stagger: 0.02,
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
  // 8. COUNTER ANIMATION
  // ===========================
  const counters = document.querySelectorAll('.counter');
  if (counters.length > 0) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const counter = entry.target;
          const target = parseInt(counter.dataset.target);
          const duration = 2000;
          const start = performance.now();

          function update(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            // Ease out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            counter.textContent = Math.floor(eased * target);

            if (progress < 1) {
              requestAnimationFrame(update);
            } else {
              counter.textContent = target;
            }
          }

          requestAnimationFrame(update);
          counterObserver.unobserve(counter);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(c => counterObserver.observe(c));
  }

  // ===========================
  // 9. TESTIMONIALS SWIPER
  // ===========================
  if (document.querySelector('.testimonials-swiper')) {
    new Swiper('.testimonials-swiper', {
      slidesPerView: 1,
      spaceBetween: 30,
      pagination: {
        el: '.testimonials-swiper .swiper-pagination',
        clickable: true,
      },
      autoplay: {
        delay: 6000,
        disableOnInteraction: false,
      },
      breakpoints: {
        768: { slidesPerView: 2 },
        1200: { slidesPerView: 3 },
      }
    });
  }

  // ===========================
  // 10. PARTNERS SWIPER
  // ===========================
  if (document.querySelector('.partners-swiper')) {
    new Swiper('.partners-swiper', {
      slidesPerView: 2,
      spaceBetween: 20,
      loop: true,
      speed: 4000,
      autoplay: {
        delay: 0,
        disableOnInteraction: false,
      },
      allowTouchMove: true,
      breakpoints: {
        576: { slidesPerView: 3 },
        768: { slidesPerView: 4 },
        1200: { slidesPerView: 5 },
      }
    });
  }

  // ===========================
  // 11. VALUES SCROLL (About Page)
  // ===========================
  const valuesSection = document.querySelector('.values-scroll-section');
  if (valuesSection) {
    const panels = valuesSection.querySelectorAll('.value-panel');
    const titles = valuesSection.querySelectorAll('.values-title');
    const progressBar = valuesSection.querySelector('.values-progress-bar');
    const counterEl = valuesSection.querySelector('.values-counter');

    panels.forEach((panel, i) => {
      ScrollTrigger.create({
        trigger: panel,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => activateValue(i),
        onEnterBack: () => activateValue(i),
      });
    });

    function activateValue(index) {
      titles.forEach(t => t.classList.remove('active'));
      if (titles[index]) titles[index].classList.add('active');
      if (progressBar) progressBar.style.width = ((index + 1) / panels.length * 100) + '%';
      if (counterEl) counterEl.textContent = `0${index + 1} / 0${panels.length}`;
    }

    // Fade-in panels
    panels.forEach(panel => {
      gsap.from(panel.querySelector('.value-panel-inner'), {
        opacity: 0,
        y: 60,
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: panel,
          start: 'top 80%',
          toggleActions: 'play none none none',
        }
      });
    });
  }

  // ===========================
  // 12. BACK TO TOP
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
      lenis.scrollTo(0, { duration: 1.5 });
    });
  }

  // ===========================
  // 13. COOKIE BANNER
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
  // 14. DYNAMIC YEAR
  // ===========================
  const yearSpan = document.getElementById('footerYear');
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // ===========================
  // 15. CONTACT FORM (prevent default)
  // ===========================
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      // Show success feedback
      const btn = contactForm.querySelector('.btn-accent');
      const originalText = btn.innerHTML;
      btn.innerHTML = '<i class="ph ph-check-circle"></i> Message Sent!';
      btn.style.background = '#25D366';
      btn.style.borderColor = '#25D366';

      setTimeout(() => {
        btn.innerHTML = originalText;
        btn.style.background = '';
        btn.style.borderColor = '';
        contactForm.reset();
      }, 3000);
    });
  }

  // ===========================
  // 16. ACTIVE NAV LINK
  // ===========================
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar-main .nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage) {
      link.classList.add('active');
    } else if (currentPage === '' && href === 'index.html') {
      link.classList.add('active');
    }
  });

});
