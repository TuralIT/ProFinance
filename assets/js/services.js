/* ========================================================================
   ProFinance Solutions — SERVICES PAGE JS
   Smooth scroll to accordion section from hash, accordion enhancements
   ======================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ===========================
  // 1. SCROLL TO HASH ON LOAD
  // ===========================
  // If URL has a hash matching an accordion item, open and scroll to it
  const hash = window.location.hash;
  if (hash) {
    const target = document.querySelector(hash);
    if (target) {
      // Open the accordion if it's a collapse element
      const collapseEl = target.closest('.accordion-item')?.querySelector('.accordion-collapse');
      if (collapseEl && typeof bootstrap !== 'undefined') {
        const bsCollapse = new bootstrap.Collapse(collapseEl, { toggle: true });
      }

      // Scroll after a delay to let layout settle
      setTimeout(() => {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 500);
    }
  }

});
