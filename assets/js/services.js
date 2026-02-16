/* ========================================================================
   SERVICES PAGE JS
   ScrollSpy & Smooth Scroll to Section
   ======================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  const navLinks = document.querySelectorAll('.sidebar-link');
  const sections = document.querySelectorAll('.service-block');
  
  // 1. Smooth Scroll Function
  window.scrollToService = (id) => {
    const target = document.getElementById(id);
    if (!target) return;
    
    // Offset for fixed header + sticky nav spacing
    const offset = 100; 
    const elementPosition = target.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - offset;

    // Use Lenis if available, else fallback
    if (typeof Lenis !== 'undefined' && window.lenis) {
       // Assuming 'lenis' instance is globally available or accessed via window (common pattern if assigned in general.js)
       // If not, we might need to rely on native scroll or simple scrollIntoView
       // But native behavior: 'smooth' works well too
       window.scrollTo({
         top: offsetPosition,
         behavior: 'smooth'
       });
    } else {
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  // 2. ScrollSpy using IntersectionObserver
  // We want to highlight the link when the section is in the middle of the viewport
  
  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -60% 0px', // Active when element is near top/center
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        
        // Remove active from all
        navLinks.forEach(link => {
          link.classList.remove('active');
          // Match onclick="scrollToService('id')" content
          if (link.getAttribute('onclick').includes(`'${id}'`)) {
            link.classList.add('active');
            
            // Auto-scroll the horizontal nav on mobile
            const navContainer = document.querySelector('.sidebar-nav');
            if (window.innerWidth < 992 && navContainer) {
              const linkRect = link.getBoundingClientRect();
              const navRect = navContainer.getBoundingClientRect();
              
              // Calculate scroll position to center the active link
              const scrollLeft = link.offsetLeft - (navContainer.clientWidth / 2) + (link.clientWidth / 2);
              
              navContainer.scrollTo({
                left: scrollLeft,
                behavior: 'smooth'
              });
            }
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach(section => {
    observer.observe(section);
  });

});
