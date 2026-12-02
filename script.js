// ------------------- Timeline -------------------
const reveals = document.querySelectorAll(".reveal");

window.addEventListener("scroll", () => {
  const windowHeight = window.innerHeight;
  reveals.forEach(el => {
    const top = el.getBoundingClientRect().top;
    if (top < windowHeight - 100) {
      el.classList.add("active");
    }
  });
});

async function loadFragment(id, path) {
  const container = document.getElementById(id);
  if (!container || container.innerHTML.trim()) return;

  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path}: ${response.status}`);
  container.innerHTML = await response.text();
}

async function initNavbar() {
  await loadFragment('navbar', 'navbar.html');
  syncTheme();

  const menu = document.getElementById('sideMenu');
  if (!menu) return;

  const nav = menu.closest('nav');
  const openButton = nav.querySelector('.menu-control:not(.menu-close)');
  function setMenuOpen(open) {
    menu.style.right = open ? '0' : '-170px';
    document.body.classList.toggle('menu-open', open);
    openButton.setAttribute('aria-expanded', String(open));
  }
  openButton.addEventListener('click', () => setMenuOpen(true));
  nav.querySelector('.menu-close').addEventListener('click', () => setMenuOpen(false));

  const page = location.pathname.split('/').pop() || 'index.html';
  const links = menu.querySelectorAll('a');
  for (const link of links) {
    const href = link.getAttribute('href');
    link.classList.toggle('active', href === page || (page === 'index.html' && href === 'index.html#header'));
    link.addEventListener('click', () => {
      setMenuOpen(false);
      for (const item of links) item.classList.toggle('active', item === link);
    });
  }
}

initNavbar().catch(console.error);
loadFragment('footer', 'footer.html').catch(console.error);

// ------------------- Google Form Logic -------------------
const form = document.forms ? document.forms['submit-to-google-sheet'] : null;

if (form) {
    const scriptURL = 'https://script.google.com/macros/s/AKfycbzZCaoOk7XdJLhijpgfrBizGWIscAWi7vDe-M1yDSnbDIVdJmRSMTNpvZCyBMWe5cg/exec';
    const msg = document.getElementById("msg");
    const submitBtn = form.querySelector('button[type="submit"]');

    const showMsg = (html, isError = false) => {
        msg.classList.toggle('is-error', isError);
        msg.style.opacity = "1";
        msg.innerHTML = html;
    };

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (submitBtn) submitBtn.disabled = true;
        showMsg("<i class='fa-solid fa-circle-notch fa-spin'></i> Sending message securely...");

        try {
            const response = await fetch(scriptURL, { method: 'POST', body: new FormData(form) });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            // The Apps Script replies with JSON like {"result":"success"} or {"result":"error"}
            const data = await response.json().catch(() => ({}));
            if (data.result === 'error') throw new Error('Script returned an error');

            showMsg("Message sent successfully!");
            form.reset();
            setTimeout(() => { msg.innerHTML = ""; }, 4000);
        } catch (error) {
            console.error('Contact form error:', error);
            showMsg("Sorry, your message couldn't be sent.<br>Please try again or email me directly.", true);
        } finally {
            if (submitBtn) submitBtn.disabled = false;
        }
    });
}

// ------------------- Typing effect  -------------------
(function () {
  const el = document.getElementById("typed-role");
  if (!el) return;
  const roles = ["Web", "Software"];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.textContent = roles[0];
    return;
  }
  let roleIndex = 0;
  let charIndex = 0;
  let deleting = false;

  const typingSpeed = 70;
  const deletingSpeed = 40;
  const pauseAfterType = 1800;
  const pauseAfterDelete = 250;

  function tick() {
    const current = roles[roleIndex];

    if (!deleting) {

      el.textContent = current.slice(0, charIndex + 1);
      charIndex++;

      if (charIndex === current.length) {

        setTimeout(() => {
          deleting = true;
          tick();
        }, pauseAfterType);
        return;
      }

      setTimeout(tick, typingSpeed);
    } else {

      el.textContent = current.slice(0, charIndex - 1);
      charIndex--;

      if (charIndex === 0) {

        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;

        setTimeout(tick, pauseAfterDelete);
        return;
      }

      setTimeout(tick, deletingSpeed);
    }
  }

  tick();
})();

// ------------------- Glowing Neon Slash Mouse Trail -------------------
(function () {
  if (document.body.classList.contains("unveil-certs") || matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;
  // Create and style canvas dynamically
  const canvas = document.createElement("canvas");
  canvas.id = "mouse-trail-canvas";
  canvas.style.position = "fixed";
  canvas.style.top = "0";
  canvas.style.left = "0";
  canvas.style.width = "100vw";
  canvas.style.height = "100vh";
  canvas.style.pointerEvents = "none";
  canvas.style.zIndex = "999999";
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");

  let points = [];
  let particles = [];
  let hue = 0;

  // Resize handler to maintain exact pixel density
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  // Helper to generate values within a range
  function random(min, max) {
    return Math.random() * (max - min) + min;
  }

  // Particle class for the glowing sparks/embers
  class Particle {
    constructor(x, y, color) {
      this.x = x;
      this.y = y;
      this.vx = random(-2.5, 2.5);
      this.vy = random(-2.5, 2.5);
      this.size = random(2, 6);
      this.color = color;
      this.alpha = 1.0;
      this.decay = random(0.03, 0.06);
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.alpha -= this.decay;
      if (this.size > 0.1) this.size -= 0.1;
    }

    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.shadowBlur = 12;
      ctx.shadowColor = this.color;
      ctx.fill();
      ctx.restore();
    }
  }

  // Track position and add points to the slash trail
  function addPoint(x, y) {
    // Dynamically cycle through vibrant neon hues
    hue = (hue + 6) % 360;
    const color = `hsla(${hue}, 100%, 60%, 1)`;

    points.push({
      x: x,
      y: y,
      age: 0,
      color: color,
      hue: hue
    });

    // Spawn 1-2 sparks per trail segment to give it a premium, energetic feeling
    const sparkCount = Math.floor(random(1, 3));
    for (let i = 0; i < sparkCount; i++) {
      particles.push(new Particle(x, y, color));
    }
  }

  // The loop sleeps when there is nothing to draw and wakes on the next movement
  let running = false;
  function wake() {
    if (!running) {
      running = true;
      requestAnimationFrame(animate);
    }
  }

  window.addEventListener("mousemove", (e) => {
    addPoint(e.clientX, e.clientY);
    wake();
  });

  window.addEventListener("touchmove", (e) => {
    if (e.touches.length > 0) {
      addPoint(e.touches[0].clientX, e.touches[0].clientY);
      wake();
    }
  });

  // Animation Loop
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!points.length && !particles.length) {
      running = false; // canvas is clear: go to sleep
      return;
    }

    // 1. Draw the glowing neon slash (Fruit Ninja style with tapering, glowing curves)
    if (points.length > 1) {
      for (let i = 1; i < points.length; i++) {
        const p1 = points[i - 1];
        const p2 = points[i];

        const ratio = i / points.length; // 0 at tail, 1 at cursor
        const width = ratio * 15; // wide at cursor, tapering to a sharp point at the tail
        const alpha = ratio * (1 - p2.age / 20); // fade out over age and array position

        if (alpha <= 0) continue;

        // Draw outer thick glow layer
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = p2.color;
        ctx.lineWidth = width;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.globalAlpha = alpha;
        ctx.shadowBlur = 20;
        ctx.shadowColor = p2.color;
        ctx.stroke();
        ctx.restore();

        // Draw inner bright neon core layer (gives that intense laser/slash look)
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = `hsla(${p2.hue}, 100%, 92%, 1)`;
        ctx.lineWidth = width * 0.35;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.globalAlpha = alpha * 0.95;
        ctx.stroke();
        ctx.restore();
      }
    }

    // Advance point ages
    for (let i = points.length - 1; i >= 0; i--) {
      points[i].age += 1.5; // fast-paced decay
      if (points[i].age > 18 || points.length > 20) {
        points.splice(0, i + 1);
        break;
      }
    }

    // 2. Draw and update particles (floating neon sparks)
    for (let i = particles.length - 1; i >= 0; i--) {
      particles[i].update();
      if (particles[i].alpha <= 0 || particles[i].size <= 0.1) {
        particles.splice(i, 1);
      } else {
        particles[i].draw();
      }
    }

    requestAnimationFrame(animate);
  }
})();

const initCarousel = () => {
  const track = document.querySelector('.carousel-track');
  if (!track) return;
  const viewport = track.parentElement;
  const previous = document.getElementById('previous-project');
  const next = document.getElementById('next-project');
  const toggle = document.getElementById('rotate-projects');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches;
  let visible = false;
  const originals = Array.from(track.children);
  // A second copy keeps the transition from the last card to the first seamless.
  for (const card of originals) {
    const clone = card.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.tabIndex = -1;
    for (const link of clone.querySelectorAll('a')) link.tabIndex = -1;
    track.append(clone);
  }
  track.addEventListener('focusin', schedule);
  track.addEventListener('focusout', () => requestAnimationFrame(schedule));
  let animation;
  let cycle;
  const pixelsPerSecond = 32;
  function schedule() {
    if (!animation) return;
    const hover = matchMedia('(hover:hover)').matches && viewport.matches(':hover');
    if (!visible || paused || document.hidden || hover || track.matches(':focus-within') || track.querySelector('.active-mobile')) animation.pause();
    else animation.play();
  }
  function measure() {
    const fraction = animation ? (Number(animation.currentTime) % cycle) / cycle : 0;
    animation?.cancel();
    const stride = originals[1].offsetLeft - originals[0].offsetLeft;
    const distance = stride * originals.length;
    cycle = distance / pixelsPerSecond * 1000;
    animation = track.animate(
      [{ transform: 'translateX(0)' }, { transform: `translateX(-${distance}px)` }],
      { duration: cycle, iterations: Infinity, easing: 'linear' }
    );
    animation.currentTime = fraction * cycle;
    schedule();
  }
  new ResizeObserver(measure).observe(viewport);
  function advance(direction) {
    if (!animation) return;
    const cardTime = cycle / originals.length;
    const position = Number(animation.currentTime) / cardTime;
    const index = direction > 0 ? Math.floor(position + .01) + 1 : Math.ceil(position - .01) - 1;
    animation.currentTime = ((index % originals.length + originals.length) % originals.length) * cardTime;
  }
  previous.onclick = () => advance(-1);
  next.onclick = () => advance(1);
  function setPaused(value) {
    paused = value;
    toggle.firstElementChild.textContent = paused ? '▷' : 'Ⅱ';
    toggle.ariaLabel = paused ? 'Play slideshow' : 'Pause slideshow';
    schedule();
  }
  toggle.onclick = () => setPaused(!paused);
  motion.addEventListener('change', () => setPaused(motion.matches));
  setPaused(paused);
  for (const event of ['pointerenter','pointerleave']) viewport.addEventListener(event, () => requestAnimationFrame(schedule));
  document.addEventListener('visibilitychange', schedule);
  new IntersectionObserver(([entry]) => {visible = entry.isIntersecting; schedule();}).observe(viewport);

  let start;
  let swiped = false;
  viewport.addEventListener('pointerdown', e => {start = e.clientX; swiped = false; schedule();});
  viewport.addEventListener('pointercancel', () => {start = undefined; schedule();});
  viewport.addEventListener('pointerup', e => {
    if (start !== undefined && Math.abs(e.clientX-start) > 32) {
      swiped = true;
      advance(e.clientX < start ? 1 : -1);
    } else schedule();
    start = undefined;
  });
  // Touch screens: tap a card to show its details (and pause), tap elsewhere to close
  const openCard = (card) => {
    track.querySelectorAll('.active-mobile').forEach((c) => {
      if (c !== card) c.classList.remove('active-mobile');
    });
    if (card) card.classList.toggle('active-mobile');
    schedule();
  };

  track.addEventListener('click', (e) => {
    if (swiped) {swiped = false; return;}
    if (window.innerWidth > 1024 || e.target.closest('.explore-btn')) return;
    const card = e.target.closest('.carousel-card');
    if (!card) return;
    e.preventDefault();
    e.stopPropagation();
    openCard(card);
  });
  document.addEventListener('click', () => openCard(null));
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCarousel);
} else {
  initCarousel();
}

// ------------------- Back to Top Button -------------------
const initBackToTop = () => {
  // Create button element
  const backToTopBtn = document.createElement('button');
  backToTopBtn.id = 'backToTopBtn';
  backToTopBtn.className = 'back-to-top-btn';
  backToTopBtn.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
  backToTopBtn.setAttribute('aria-label', 'Back to top');
  document.body.appendChild(backToTopBtn);

  // Monitor scroll to show/hide button
  window.addEventListener('scroll', () => {
    // Show when scrolled past 350px (e.g. past hero section)
    if (window.scrollY > 350) {
      backToTopBtn.classList.add('visible');
    } else {
      backToTopBtn.classList.remove('visible');
    }
  });

  // Smooth scroll back to top on click
  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initBackToTop);
} else {
  initBackToTop();
}

// ------------------- Terminal Dynamic Typing Effect -------------------
const initTerminalTyping = () => {
  const terminal = document.querySelector('.cmd-terminal');
  if (!terminal) return;

  const body = terminal.querySelector('.cmd-body');
  const para2 = document.getElementById('cmd-para-2');
  const para3 = document.getElementById('cmd-para-3');
  if (!para2 || !para3) return;

  const text2 = para2.getAttribute('data-text') || '';
  const text3 = para3.getAttribute('data-text') || '';

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    para2.textContent = text2;
    para3.textContent = text3;
    return;
  }
  // Clear initially
  para2.innerHTML = '';
  para3.innerHTML = '';

  let started = false;

  const typeText = (element, text, callback) => {
    let index = 0;
    // Create cursor using the red premium class
    const cursor = document.createElement('span');
    cursor.className = 'cmd-cursor';
    element.appendChild(cursor);

    const typeNextChar = () => {
      if (index < text.length) {
        const char = text.charAt(index);
        const charNode = document.createTextNode(char);
        element.insertBefore(charNode, cursor);
        index++;

        // Auto-scroll body so typed text is always visible
        if (body) {
          body.scrollTop = body.scrollHeight;
        }

        // Determine dynamic, natural typing speed delay (human-like cadence)
        let delay = 20 + Math.random() * 25; // base delay of 20-45ms (natural, pleasant speed)

        // Add pauses at punctuation
        if (char === '.' || char === '!' || char === '?') {
          delay += 250 + Math.random() * 150; // human pause at end of sentence
        } else if (char === ',') {
          delay += 120 + Math.random() * 80;  // pause at comma
        } else if (char === ' ') {
          if (Math.random() < 0.15) {
            delay += 40 + Math.random() * 40; // natural space pause
          }
        }

        // Introduce random slight hesitations
        if (Math.random() < 0.03) {
          delay += 200 + Math.random() * 100;
        }

        setTimeout(typeNextChar, delay);
      } else {
        if (callback) {
          cursor.remove();
          callback();
        }
      }
    };

    // Kickoff typing
    typeNextChar();
  };

  const startTyping = () => {
    if (started) return;
    started = true;

    // Start with para 2
    typeText(para2, text2, () => {
      // Then type para 3
      typeText(para3, text3, null); // Keep the red cursor blinking at the end of para 3
    });
  };

  // IntersectionObserver to start typing on scroll
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        startTyping();
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15
  });

  observer.observe(terminal);
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initTerminalTyping);
} else {
  initTerminalTyping();
}

