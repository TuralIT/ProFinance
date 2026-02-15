/* ========================================================================
   ProFinance Solutions — INDEX (Homepage) JS
   Preloader, Hero Carousel, Particle Canvas, Counter Animation,
   Testimonials Swiper, Partners Swiper, Contact Form Handler
   ======================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ===========================
  // 1. PRELOADER
  // ===========================
  const preloader = document.getElementById('preloader');

  if (preloader && typeof gsap !== 'undefined') {
    const tl = gsap.timeline({
      onComplete: () => {
        preloader.style.display = 'none';
        document.body.classList.remove('loading');
        if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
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
    // No preloader or GSAP — skip directly
    if (preloader) preloader.style.display = 'none';
    document.body.classList.remove('loading');
    initHeroCarousel();
  }

  // ===========================
  // 2. HERO CAROUSEL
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

      // FIXED: Reset dots with proper class manipulation (no pseudo-element query)
      dots.forEach(d => {
        d.classList.remove('active', 'filled');
      });

      // Fade out previous
      if (typeof gsap !== 'undefined') {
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
        nextSlide.style.opacity = '1'; // Ensure opacity is reset for the fade-in

        gsap.fromTo(nextSlide,
          { opacity: 0 },
          { opacity: 1, duration: 0.6, ease: 'power2.inOut' }
        );

        // Animate text in (stagger from bottom)
        const elements = nextSlide.querySelectorAll('h1, .hero-sub, .btn-accent');
        gsap.fromTo(elements,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.7, stagger: 0.1, ease: 'power2.out', delay: 0.2 }
        );

        // Text Scramble Effect for Tagline
        const tagline = nextSlide.querySelector('.hero-tagline');
        if (tagline) {
          const finalText = tagline.innerText;
          const chars = '!<>-_\\/[]{}—=+*^?#________';
          const duration = 1.5; // seconds
          const frameRate = 30;
          const totalFrames = duration * frameRate;
          let frame = 0;

          gsap.killTweensOf(tagline); // Prevent conflict
          tagline.style.opacity = 1;

          const scrambleInterval = setInterval(() => {
            frame++;
            const progress = frame / totalFrames;
            let output = '';
            for (let i = 0; i < finalText.length; i++) {
              if (i < Math.floor(finalText.length * progress)) {
                output += finalText[i];
              } else {
                output += chars[Math.floor(Math.random() * chars.length)];
              }
            }
            tagline.innerText = output;

            if (frame >= totalFrames) {
              clearInterval(scrambleInterval);
              tagline.innerText = finalText;
            }
          }, 1000 / frameRate);
        }

      } else {
        // Fallback without GSAP
        prevSlide.classList.remove('active');
        prevSlide.style.visibility = 'hidden';
        prevSlide.style.opacity = '0';

        nextSlide.classList.add('active');
        nextSlide.style.visibility = 'visible';
        nextSlide.style.opacity = '1';
      }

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
    if (dots[0]) dots[0].classList.add('active');
  }

  // ===========================
  // 3. PARTICLE CANVAS
  // ===========================
  const canvas = document.getElementById('heroCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];

    function resizeCanvas() {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    }

    function createParticles() {
      particles = [];
      const count = Math.min(Math.floor((canvas.width * canvas.height) / 14000), 100);
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.25,
          vy: (Math.random() - 0.5) * 0.25,
          radius: Math.random() * 1.5 + 0.5,
          alpha: Math.random() * 0.25 + 0.08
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
      requestAnimationFrame(drawParticles);
    }

    resizeCanvas();
    createParticles();
    drawParticles();

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resizeCanvas();
        createParticles();
      }, 200);
    });
  }

  // ===========================
  // 3b. HERO PARALLAX DECORATIONS
  // ===========================
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    const decoSpeeds = [
      { selector: '.hero-deco-1', y: -80 },
      { selector: '.hero-deco-2', y: 60, rotate: 90 },
      { selector: '.hero-deco-3', y: -120 },
      { selector: '.hero-deco-4', y: 40 },
    ];

    decoSpeeds.forEach(({ selector, y, rotate }) => {
      const el = document.querySelector(selector);
      if (!el) return;
      const props = { y, ease: 'none' };
      if (rotate) props.rotate = rotate;
      gsap.to(el, {
        ...props,
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        }
      });
    });
  }

  // ===========================
  // 3c. HORIZONTAL SCROLL — OUR PROCESS
  // ===========================
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined' && window.innerWidth > 991) {
    const hscrollTrack = document.querySelector('.hscroll-track');
    const hscrollSection = document.querySelector('.hscroll-section');
    const hscrollBar = document.querySelector('.hscroll-progress-bar');

    if (hscrollTrack && hscrollSection) {
      const panels = gsap.utils.toArray('.hscroll-panel');
      const totalPanels = panels.length;

      gsap.to(hscrollTrack, {
        xPercent: -75,  // move 3/4 of 400% width = show all 4 panels
        ease: 'none',
        scrollTrigger: {
          trigger: hscrollSection,
          pin: true,
          scrub: 1,
          end: () => `+=${window.innerWidth * (totalPanels - 1)}`,
          onUpdate: (self) => {
            if (hscrollBar) {
              hscrollBar.style.width = `${self.progress * 100}%`;
            }
          }
        }
      });
    }
  }

  // ===========================
  // 4. COUNTER ANIMATION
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
  // 5. TESTIMONIALS SWIPER
  // ===========================
  if (typeof Swiper !== 'undefined' && document.querySelector('.testimonials-swiper')) {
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
  // 6. PARTNERS SWIPER
  // ===========================
  if (typeof Swiper !== 'undefined' && document.querySelector('.partners-swiper')) {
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
  // 7. CONTACT FORM HANDLER
  // ===========================
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = contactForm.querySelector('.btn-accent');
      const originalText = btn.innerHTML;

      // Loading state
      btn.classList.add('loading');
      btn.innerHTML = '<i class="ph ph-circle-notch"></i> Sending...';

      // Simulate send delay
      setTimeout(() => {
        btn.classList.remove('loading');
        btn.innerHTML = '<i class="ph ph-check-circle"></i> Message Sent!';
        btn.style.background = '#25D366';
        btn.style.borderColor = '#25D366';

        setTimeout(() => {
          btn.innerHTML = originalText;
          btn.style.background = '';
          btn.style.borderColor = '';
          contactForm.reset();
        }, 3000);
      }, 1200);
    });
  }

});
