/* ========================================================================
   ProFinance Solutions — ABOUT PAGE JS
   Values Scroll GSAP (PINNED), Panel Activation, Counter
   ======================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ===========================
  // 1. VALUES SCROLL (GSAP PINNED)
  // ===========================
  const valuesSection = document.querySelector('.values-scroll-section');
  
  if (valuesSection && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    const panels = valuesSection.querySelectorAll('.value-panel');
    const titles = valuesSection.querySelectorAll('.values-title');
    const progressBar = valuesSection.querySelector('.values-progress-bar');
    const counterEl = valuesSection.querySelector('.values-counter');

    // Enable Pinning only on Desktop
    ScrollTrigger.matchMedia({
      "(min-width: 992px)": function() {
        // Pin the left side
        ScrollTrigger.create({
          trigger: valuesSection,
          start: "top top",
          end: "bottom bottom",
          pin: ".values-left", 
          pinSpacing: false,
          scrub: true,
          invalidateOnRefresh: true,
        });

        // Activation triggers for each panel
        panels.forEach((panel, i) => {
          ScrollTrigger.create({
            trigger: panel,
            start: "top center", // Activate when panel hits center
            end: "bottom center",
            onEnter: () => activateValue(i),
            onEnterBack: () => activateValue(i),
          });
        });
      },
      
      "(max-width: 991px)": function() {
        // Mobile: just activation triggers, no pinning
        panels.forEach((panel, i) => {
          ScrollTrigger.create({
            trigger: panel,
            start: "top 60%", 
            onEnter: () => activateValue(i),
            onEnterBack: () => activateValue(i),
          });
        });
      }
    });

    function activateValue(index) {
      titles.forEach(t => t.classList.remove('active'));
      if (titles[index]) titles[index].classList.add('active');
      if (progressBar) progressBar.style.width = ((index + 1) / panels.length * 100) + '%';
      if (counterEl) counterEl.textContent = `0${index + 1} / 0${panels.length}`;

      // Stacking effect (desktop only)
      if (window.innerWidth > 991) {
        panels.forEach((panel, i) => {
          const inner = panel.querySelector('.value-panel-inner');
          if (i < index) {
            gsap.to(inner, {
              scale: 0.94 - (index - i - 1) * 0.02,
              opacity: 0.3,
              y: -20,
              duration: 0.6,
              ease: 'power2.out',
            });
          } else if (i === index) {
            gsap.to(inner, {
              scale: 1,
              opacity: 1,
              y: 0,
              duration: 0.6,
              ease: 'power2.out',
            });
          } else {
            // Future panels
            gsap.to(inner, {
              scale: 1,
              opacity: 1,
              y: 0,
              duration: 0.6,
              ease: 'power2.out',
            });
          }
        });
      }
    }
  }

  // ===========================
  // 2. COUNTER ANIMATION (About Page)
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

});
