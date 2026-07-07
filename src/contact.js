// --- DIRECT CONTACT FORM HANDLER ---
document.addEventListener('DOMContentLoaded', () => {
  const contactForm = document.getElementById('direct-contact-form');
  const successOverlay = document.getElementById('direct-contact-success');
  const resetBtn = document.getElementById('direct-contact-reset');

  if (contactForm && successOverlay) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      // Simulate form submission animation
      const submitBtn = contactForm.querySelector('.contact-submit-btn');
      if (submitBtn) {
        submitBtn.textContent = 'SENDING...';
        submitBtn.style.opacity = '0.7';
        submitBtn.disabled = true;
      }
      
      setTimeout(() => {
        // Reset button states
        if (submitBtn) {
          submitBtn.textContent = 'SEND MESSAGE';
          submitBtn.style.opacity = '1';
          submitBtn.disabled = false;
        }
        
        // Show success animation overlay
        successOverlay.classList.remove('hidden');
        contactForm.reset();
      }, 1200);
    });
  }

  if (resetBtn && successOverlay) {
    resetBtn.addEventListener('click', () => {
      successOverlay.classList.add('hidden');
    });
  }
});
