// --- SYSTEM STATE & SOUND SYNTHESIS ---
let isSoundEnabled = false;
let audioCtx = null;

// Initialize Web Audio Context on first interaction
function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

// Play Retro Sound Effects via Web Audio API (Synthesized on-the-fly)
function playSound(type) {
  if (!isSoundEnabled) return;
  initAudio();
  if (!audioCtx) return;

  const now = audioCtx.currentTime;

  switch (type) {
    case 'click': {
      // Snappy retro click
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(800, now + 0.08);
      
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
      break;
    }
    case 'transition': {
      // Sweeping transition sound
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.3);
      
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
      break;
    }
    case 'success': {
      // Retro chime (happy arpeggio)
      const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
      notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'square';
        osc.frequency.value = freq;
        
        const noteTime = now + (idx * 0.08);
        gain.gain.setValueAtTime(0, now);
        gain.gain.setValueAtTime(0.08, noteTime);
        gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.2);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(noteTime);
        osc.stop(noteTime + 0.2);
      });
      break;
    }
    case 'error': {
      // Retro buzz
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.setValueAtTime(90, now + 0.15);
      
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
      break;
    }
  }
}

// --- INITIALIZER ---
document.addEventListener('DOMContentLoaded', () => {
  setupAudioToggle();
  setupThemeToggle();
  setupNavigation();
  setupCursor();
  setupHeroTypewriter();
  setupDraggableHeroShapes();
  setupToolboxDetails();
  setupPlaygroundPhysics();
  setupContactFormToggle();
  setupContactFormSubmit();
  setupIntersectionObserver();
  
  // Slide curtain away on page load
  const curtain = document.getElementById('curtain');
  if (curtain) {
    curtain.classList.add('reveal');
  }
});

// --- THEME SWITCHER (Light/Dark Theme) ---
function setupThemeToggle() {
  const toggle = document.getElementById('theme-toggle');
  if (!toggle) return;
  const sunIcon = toggle.querySelector('.sun-icon');
  const moonIcon = toggle.querySelector('.moon-icon');
  const html = document.documentElement;

  const savedTheme = localStorage.getItem('portfolio-theme') || 'light';
  html.setAttribute('data-theme', savedTheme);
  updateThemeIcons(savedTheme);

  toggle.addEventListener('click', () => {
    playSound('click');
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('portfolio-theme', newTheme);
    updateThemeIcons(newTheme);
  });

  function updateThemeIcons(theme) {
    if (theme === 'dark') {
      sunIcon.classList.add('hidden');
      moonIcon.classList.remove('hidden');
    } else {
      sunIcon.classList.remove('hidden');
      moonIcon.classList.add('hidden');
    }
  }
}

// --- AUDIO TOGGLE ---
function setupAudioToggle() {
  const toggle = document.getElementById('audio-toggle');
  if (!toggle) return;
  const soundOff = toggle.querySelector('.sound-off-icon');
  const soundOn = toggle.querySelector('.sound-on-icon');

  toggle.addEventListener('click', () => {
    isSoundEnabled = !isSoundEnabled;
    if (isSoundEnabled) {
      initAudio();
      soundOff.classList.add('hidden');
      soundOn.classList.remove('hidden');
      playSound('click');
    } else {
      soundOff.classList.remove('hidden');
      soundOn.classList.add('hidden');
    }
  });
}

// --- CUSTOM NEO-BRUTALIST CURSOR ---
function setupCursor() {
  const cursor = document.getElementById('custom-cursor');
  if (!cursor) return;

  let mouseX = 0;
  let mouseY = 0;
  let cursorX = 0;
  let cursorY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function animateCursor() {
    const ease = 0.15;
    cursorX += (mouseX - cursorX) * ease;
    cursorY += (mouseY - cursorY) * ease;

    cursor.style.left = `${cursorX}px`;
    cursor.style.top = `${cursorY}px`;

    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Hover states on clickables
  const updateClickables = () => {
    const clickables = document.querySelectorAll('a, button, input, textarea, .skill-cell, .drag-shape, .drag-bounce');
    clickables.forEach(el => {
      // Avoid double listeners
      if (el.dataset.cursorBound) return;
      el.dataset.cursorBound = "true";
      el.addEventListener('mouseenter', () => cursor.classList.add('hovering'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('hovering'));
    });
  };
  
  updateClickables();
  
  // Periodically check for dynamic elements
  setInterval(updateClickables, 1000);
}

// --- SMOOTH SCROLL ROUTING NAVIGATION ---
function setupNavigation() {
  const navLinks = document.querySelectorAll('.nav-link-pill, .mobile-nav-link, .btn-header-contact, .btn-mobile-contact, .scroll-arrow-link');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        const targetId = href.substring(1);
        const targetSection = document.getElementById(targetId);
        
        if (targetSection) {
          playSound('transition');
          
          // Collapse mobile menu if open
          if (menuToggle && menuToggle.classList.contains('active')) {
            menuToggle.classList.remove('active');
            mobileNav.classList.remove('active');
          }

          // Smooth scroll to target
          targetSection.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });

          // Focus target element (aesthetics)
          history.pushState(null, null, `#${targetId}`);
        }
      }
    });
  });

  // Mobile menu hamburger toggle
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      playSound('click');
      menuToggle.classList.toggle('active');
      mobileNav.classList.toggle('active');
    });
  }
}

// --- HIGH-PERFORMANCE INTERSECTION OBSERVER FOR ACTIVE NAV ---
function setupIntersectionObserver() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link-pill, .mobile-nav-link');

  const options = {
    root: null,
    rootMargin: '-20% 0px -60% 0px', // Trigger near center screen
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        
        navLinks.forEach(link => {
          const href = link.getAttribute('href');
          if (href === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, options);

  sections.forEach(section => observer.observe(section));
}

// --- HERO TITLE TYPEWRITER EFFECT ---
function setupHeroTypewriter() {
  // Let the static vertical red bar render from HTML directly as designed.
}

// --- HERO DRAGGABLE SHAPES (SLIGHT DRIFTING PHYSICS) ---
function setupDraggableHeroShapes() {
  const shapes = document.querySelectorAll('.hero-geometric-shapes .geo-shape');
  
  shapes.forEach(shape => {
    let isDragging = false;
    let startX = 0, startY = 0;
    let currentX = 0, currentY = 0;
    
    // Slow initial position drifting values
    const speed = 0.4 + Math.random() * 0.5;
    const range = 10 + Math.random() * 15;
    const seed = Math.random() * 100;
    let angle = seed;
    
    function drift() {
      if (!isDragging) {
        angle += speed * 0.04;
        const dx = Math.sin(angle) * range;
        const dy = Math.cos(angle) * range;
        
        shape.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      }
      requestAnimationFrame(drift);
    }
    requestAnimationFrame(drift);

    // Bounce on click
    shape.addEventListener('click', () => {
      playSound('click');
    });

    const startDrag = (e) => {
      isDragging = true;
      playSound('click');
      shape.style.zIndex = '50';
      const clientX = e.type.startsWith('touch') ? e.touches[0].clientX : e.clientX;
      const clientY = e.type.startsWith('touch') ? e.touches[0].clientY : e.clientY;
      
      startX = clientX - currentX;
      startY = clientY - currentY;
      
      document.addEventListener(e.type.startsWith('touch') ? 'touchmove' : 'mousemove', moveDrag);
      document.addEventListener(e.type.startsWith('touch') ? 'touchend' : 'mouseup', stopDrag);
    };

    const moveDrag = (e) => {
      if (!isDragging) return;
      const clientX = e.type.startsWith('touch') ? e.touches[0].clientX : e.clientX;
      const clientY = e.type.startsWith('touch') ? e.touches[0].clientY : e.clientY;
      
      currentX = clientX - startX;
      currentY = clientY - startY;
      
      shape.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
    };

    const stopDrag = (e) => {
      isDragging = false;
      shape.style.zIndex = '';
      document.removeEventListener(e.type.startsWith('touch') ? 'touchmove' : 'mousemove', moveDrag);
      document.removeEventListener(e.type.startsWith('touch') ? 'touchend' : 'mouseup', stopDrag);
    };

    shape.addEventListener('mousedown', startDrag);
    shape.addEventListener('touchstart', startDrag, { passive: true });
  });
}

// --- TOOLBOX DETAILS DESCRIPTION INTERACTION ---
function setupToolboxDetails() {
  const skillCells = document.querySelectorAll('.skill-cell');
  const detailTitleEl = document.getElementById('toolbox-detail-title');
  const detailTextEl = document.getElementById('toolbox-detail-text');
  const detailIconEl = document.querySelector('.detail-avatar-icon');
  
  const skillData = {
    react: {
      title: "React — Component Architecture",
      desc: "5 yrs experience · Favorite project: SkillMint · Component architecture is where geometry meets logic — my daily canvas since 2021.",
      color: "#e63946"
    },
    javascript: {
      title: "JavaScript — Core Language",
      desc: "5 yrs experience · Clean ES6+ logic, asynchronous event loops, promises, and optimized DOM algorithms without library overhead.",
      color: "#ffffff"
    },
    typescript: {
      title: "TypeScript — Strict Typing",
      desc: "4 yrs experience · Designing type definitions, strictly-typed generics, complex interface inheritance, and secure compiler options.",
      color: "#2563eb"
    },
    node: {
      title: "Node.js — Backend Ecosystem",
      desc: "5 yrs experience · Building high-concurrency Fastify and Express servers, managing child processes, and reading binary buffers.",
      color: "#2a9d8f"
    },
    next: {
      title: "Next.js — Meta-Framework",
      desc: "4 yrs experience · Managing React Server Components, configuring Incremental Static Regeneration (ISR), and customizing routing headers.",
      color: "#111111"
    },
    go: {
      title: "Go / Golang — Systems & Services",
      desc: "3 yrs experience · Fast microservice layers, concurrency models with channels and goroutines, and building highly-efficient CLI scripts.",
      color: "#111111"
    },
    mongodb: {
      title: "MongoDB — Document Database",
      desc: "4 yrs experience · Formulating aggregation pipelines, designing flexible schemas, and optimizing query indexing strategies.",
      color: "#2563eb"
    },
    postgres: {
      title: "PostgreSQL — Relational Database",
      desc: "3 yrs experience · Enforcing relational integrity, writing window queries, indexing columns, and monitoring connection pools.",
      color: "#e63946"
    },
    python: {
      title: "Python — Scripting & Data",
      desc: "3 yrs experience · Data parsing, automation scripts, and integrating LLMs/AI model APIs with local orchestrators.",
      color: "#ffffff"
    },
    git: {
      title: "Git & GitHub — Collaboration",
      desc: "4 yrs experience · Branching strategies, rebases, merge conflict resolution, pull request reviews, and automated CI actions.",
      color: "#111111"
    },
    docker: {
      title: "Docker — Containerization",
      desc: "2 yrs experience · Authoring multi-stage files, containerizing cross-platform stacks, and coordinating services via Compose.",
      color: "#2a9d8f"
    },
    figma: {
      title: "Figma — UI Design Bridge",
      desc: "3 yrs experience · Extracting color variables, inspecting vector shapes, layouts, and keeping design tokens synced with build code.",
      color: "#ffffff"
    }
  };

  skillCells.forEach(cell => {
    const skillKey = cell.getAttribute('data-skill');
    
    const showDetail = () => {
      const data = skillData[skillKey];
      if (data) {
        detailTitleEl.textContent = data.title;
        detailTextEl.textContent = data.desc;
        if (detailIconEl) {
          detailIconEl.style.backgroundColor = data.color;
        }
        
        // Visual animation
        detailTitleEl.style.opacity = 0;
        detailTextEl.style.opacity = 0;
        setTimeout(() => {
          detailTitleEl.style.opacity = 1;
          detailTextEl.style.opacity = 1;
        }, 50);
      }
    };
    
    cell.addEventListener('mouseenter', () => {
      playSound('click');
      showDetail();
    });
    
    cell.addEventListener('click', () => {
      playSound('click');
      showDetail();
    });
  });
}

// --- PLAYGROUND PHYSICS ENGINE (BOUNCY PHYSICS SHAPES) ---
function setupPlaygroundPhysics() {
  const sandbox = document.getElementById('drag-sandbox');
  const shapes = document.querySelectorAll('.drag-bounce');
  
  if (!sandbox || shapes.length === 0) return;
  
  const bounceFactor = 0.72; // Energy retention on wall bounce
  const gravity = 0.35;      // Gravity force
  const friction = 0.985;    // Linear resistance

  const shapesState = [];
  
  // Initialize shape velocities and structural dimensions
  shapes.forEach((shape, index) => {
    // Generate initial velocities
    const vx = (Math.random() - 0.5) * 6;
    const vy = (Math.random() - 0.5) * 4;
    
    const width = shape.offsetWidth;
    const height = shape.offsetHeight;
    
    // Relative start coordinates
    const startX = 60 + index * 90;
    const startY = 80 + (index % 2) * 60;
    
    const state = {
      element: shape,
      x: startX,
      y: startY,
      vx: vx,
      vy: vy,
      width: width,
      height: height,
      isDragging: false,
      lastMouseX: 0,
      lastMouseY: 0
    };
    
    shapesState.push(state);
    
    // Position rendering initial
    shape.style.left = "0px";
    shape.style.top = "0px";
    shape.style.transform = `translate3d(${startX}px, ${startY}px, 0)`;
    
    // Add event listeners for dragging
    let dragStartX = 0;
    let dragStartY = 0;

    const startDrag = (e) => {
      e.preventDefault();
      playSound('click');
      state.isDragging = true;
      shape.style.zIndex = '100';
      
      const clientX = e.type.startsWith('touch') ? e.touches[0].clientX : e.clientX;
      const clientY = e.type.startsWith('touch') ? e.touches[0].clientY : e.clientY;
      
      dragStartX = clientX - state.x;
      dragStartY = clientY - state.y;
      
      state.lastMouseX = clientX;
      state.lastMouseY = clientY;
      state.vx = 0;
      state.vy = 0;

      const onDrag = (moveEvent) => {
        if (!state.isDragging) return;
        const currentClientX = moveEvent.type.startsWith('touch') ? moveEvent.touches[0].clientX : moveEvent.clientX;
        const currentClientY = moveEvent.type.startsWith('touch') ? moveEvent.touches[0].clientY : moveEvent.clientY;
        
        state.x = currentClientX - dragStartX;
        state.y = currentClientY - dragStartY;
        
        // Calculate physics velocity based on mouse displacement
        state.vx = (currentClientX - state.lastMouseX);
        state.vy = (currentClientY - state.lastMouseY);
        
        state.lastMouseX = currentClientX;
        state.lastMouseY = currentClientY;
        
        // Boundary check while dragging
        const bounds = sandbox.getBoundingClientRect();
        if (state.x < 0) state.x = 0;
        if (state.x > bounds.width - state.width) state.x = bounds.width - state.width;
        if (state.y < 0) state.y = 0;
        if (state.y > bounds.height - state.height) state.y = bounds.height - state.height;
        
        shape.style.transform = `translate3d(${state.x}px, ${state.y}px, 0)`;
      };

      const endDrag = () => {
        state.isDragging = false;
        shape.style.zIndex = '';
        document.removeEventListener('mousemove', onDrag);
        document.removeEventListener('mouseup', endDrag);
        document.removeEventListener('touchmove', onDrag);
        document.removeEventListener('touchend', endDrag);
      };

      document.addEventListener('mousemove', onDrag);
      document.addEventListener('mouseup', endDrag);
      document.addEventListener('touchmove', onDrag, { passive: false });
      document.addEventListener('touchend', endDrag);
    };

    shape.addEventListener('mousedown', startDrag);
    shape.addEventListener('touchstart', startDrag, { passive: false });
  });

  // Kinematic physics engine loop
  function physicsLoop() {
    const bounds = sandbox.getBoundingClientRect();
    
    shapesState.forEach(state => {
      if (!state.isDragging) {
        // Apply Gravity
        state.vy += gravity;
        
        // Apply air friction
        state.vx *= friction;
        state.vy *= friction;
        
        // Update positions
        state.x += state.vx;
        state.y += state.vy;
        
        // Bottom Boundary Wall Collision
        if (state.y > bounds.height - state.height) {
          state.y = bounds.height - state.height;
          state.vy = -state.vy * bounceFactor;
          // Apply sliding friction on ground contact
          state.vx *= 0.95; 
        }
        // Top Boundary Wall Collision
        else if (state.y < 0) {
          state.y = 0;
          state.vy = -state.vy * bounceFactor;
        }
        
        // Left Boundary Wall Collision
        if (state.x < 0) {
          state.x = 0;
          state.vx = -state.vx * bounceFactor;
        }
        // Right Boundary Wall Collision
        else if (state.x > bounds.width - state.width) {
          state.x = bounds.width - state.width;
          state.vx = -state.vx * bounceFactor;
        }
        
        // Update visual render positions
        state.element.style.transform = `translate3d(${state.x}px, ${state.y}px, 0)`;
      }
    });
    
    requestAnimationFrame(physicsLoop);
  }
  
  physicsLoop();
  
  // Recalculate dimensions on resize
  window.addEventListener('resize', () => {
    shapesState.forEach(state => {
      state.width = state.element.offsetWidth;
      state.height = state.element.offsetHeight;
    });
  });
}

// --- CONTACT FORM EXPANSION ACCORDION COLLAPSE ---
function setupContactFormToggle() {
  const toggleBtn = document.getElementById('btn-toggle-contact-form');
  const formWrapper = document.getElementById('contact-form-collapsible');
  
  if (!toggleBtn || !formWrapper) return;
  
  toggleBtn.addEventListener('click', () => {
    playSound('transition');
    
    const isHidden = formWrapper.classList.contains('hidden');
    
    if (isHidden) {
      formWrapper.classList.remove('hidden');
      toggleBtn.textContent = "CLOSE ENVELOPE";
      toggleBtn.style.boxShadow = "6px 6px 0px var(--clr-red)";
      
      // Smooth scroll inside contact
      setTimeout(() => {
        formWrapper.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }, 100);
    } else {
      formWrapper.classList.add('hidden');
      toggleBtn.textContent = "GET IN TOUCH";
      toggleBtn.style.boxShadow = "6px 6px 0px var(--clr-teal)";
    }
  });
}

// --- CONTACT FORM SUBMISSION ---
function setupContactFormSubmit() {
  const form = document.getElementById('portfolio-contact-form');
  const successOverlay = document.getElementById('form-success');
  const resetBtn = document.getElementById('btn-reset-form');

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const submitBtn = document.getElementById('btn-submit-contact');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="btn-content uppercase">Sending...</span>`;
    
    // Simulate webhook dispatch API
    setTimeout(() => {
      playSound('success');
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
      
      if (successOverlay) {
        successOverlay.classList.remove('hidden');
      }
      form.reset();
    }, 1200);
  });

  if (resetBtn && successOverlay) {
    resetBtn.addEventListener('click', () => {
      playSound('click');
      successOverlay.classList.add('hidden');
    });
  }
}
