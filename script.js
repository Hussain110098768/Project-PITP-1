const qs = (selector, parent = document) => parent.querySelector(selector);
const qsa = (selector, parent = document) => [...parent.querySelectorAll(selector)];

const initIcons = () => {
  if (window.lucide) window.lucide.createIcons();
};

const initLoader = () => {
  const loader = qs(".preloader");
  if (!loader) return;
  window.addEventListener("load", () => {
    setTimeout(() => loader.classList.add("hide"), 350);
  });
};

const initNav = () => {
  const toggle = qs(".nav-toggle");
  const links = qs(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => links.classList.toggle("open"));
  }

  const current = location.pathname.split("/").pop() || "index.html";
  qsa(".nav-links a").forEach((link) => {
    const target = link.getAttribute("href");
    if (target === current) link.classList.add("active");
    link.addEventListener("click", (event) => {
      if (target && !target.startsWith("http") && !target.startsWith("#")) {
        event.preventDefault();
        qs(".page-transition")?.classList.add("active");
        setTimeout(() => {
          location.href = target;
        }, 280);
      }
    });
  });
};

const initTyping = () => {
  const el = qs("[data-typing]");
  if (!el) return;
  const words = el.dataset.typing.split("|");
  let wordIndex = 0;
  let charIndex = 0;
  let deleting = false;

  const tick = () => {
    const word = words[wordIndex];
    el.textContent = word.slice(0, charIndex);
    if (!deleting && charIndex < word.length) {
      charIndex += 1;
      setTimeout(tick, 65);
    } else if (!deleting) {
      deleting = true;
      setTimeout(tick, 1300);
    } else if (charIndex > 0) {
      charIndex -= 1;
      setTimeout(tick, 38);
    } else {
      deleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      setTimeout(tick, 280);
    }
  };
  tick();
};

const initReveal = () => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        qsa(".bar span", entry.target).forEach((bar) => {
          bar.style.width = `${bar.dataset.width || 80}%`;
        });
        qsa("[data-count]", entry.target).forEach(animateCounter);
      }
    });
  }, { threshold: 0.16 });
  qsa(".reveal").forEach((el) => observer.observe(el));
};

const animateCounter = (el) => {
  if (el.dataset.done) return;
  el.dataset.done = "true";
  const target = Number(el.dataset.count);
  const suffix = el.dataset.suffix || "";
  const duration = 1200;
  const start = performance.now();
  const step = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = `${Math.round(target * eased)}${suffix}`;
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

const initTilt = () => {
  qsa(".tilt").forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const rotateY = ((x / rect.width) - 0.5) * 9;
      const rotateX = ((0.5 - y / rect.height)) * 9;
      card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
      card.style.setProperty("--mx", `${(x / rect.width) * 100}%`);
      card.style.setProperty("--my", `${(y / rect.height) * 100}%`);
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
};

const initCursorGlow = () => {
  const glow = qs(".cursor-glow");
  if (!glow) return;
  window.addEventListener("pointermove", (event) => {
    glow.style.left = `${event.clientX}px`;
    glow.style.top = `${event.clientY}px`;
  });
};

const initParticles = () => {
  const canvas = qs("#particles");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let particles = [];
  const resize = () => {
    canvas.width = innerWidth * devicePixelRatio;
    canvas.height = innerHeight * devicePixelRatio;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    particles = Array.from({ length: Math.min(90, Math.floor(innerWidth / 16)) }, () => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.7 + 0.6
    }));
  };
  const draw = () => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    particles.forEach((p, i) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > innerWidth) p.vx *= -1;
      if (p.y < 0 || p.y > innerHeight) p.vy *= -1;
      ctx.beginPath();
      ctx.fillStyle = "rgba(54, 228, 255, 0.62)";
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      for (let j = i + 1; j < particles.length; j += 1) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 130) {
          ctx.strokeStyle = `rgba(168, 85, 247, ${0.12 * (1 - dist / 130)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }
    });
    requestAnimationFrame(draw);
  };
  resize();
  draw();
  addEventListener("resize", resize);
};

const initMailForm = () => {
  const form = qs("#contactForm");
    const toEmail = "muhammadhussainmari1@gmail.com";
  const openGmail = (subject, body) => {
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${toEmail}&su=${subject}&body=${body}`;
    const fallbackUrl = `mailto:${toEmail}?subject=${subject}&body=${body}`;
    const composeWindow = window.open(gmailUrl, "_blank", "noopener,noreferrer");
    if (!composeWindow) window.location.href = fallbackUrl;
  };
  qsa(".gmail-link").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      openGmail(
        encodeURIComponent("Portfolio Contact"),
        encodeURIComponent("Hello Muhammad Hussain,\n\nI visited your portfolio website and want to contact you.\n\n")
      );
    });
  })
  if (!form) return;
  // Form will submit directly to FormSpree via HTML form action attribute
  form.addEventListener("submit", (event) => {
    // Allow default form submission to FormSpree
    // Just let it proceed naturally
  });
};

const initThemeToggle = () => {
  const themeToggle = qs(".theme-toggle");
  if (!themeToggle) return;

  // Check for saved theme preference or default to dark mode
  const savedTheme = localStorage.getItem("theme") || "dark";
  applyTheme(savedTheme);

  // Add click listener to theme toggle button
  themeToggle.addEventListener("click", () => {
    const currentTheme = document.documentElement.classList.contains("light-mode") ? "light" : "dark";
    const newTheme = currentTheme === "dark" ? "light" : "dark";
    applyTheme(newTheme);
    localStorage.setItem("theme", newTheme);
  });
};

const applyTheme = (theme) => {
  const html = document.documentElement;
  const themeToggle = qs(".theme-toggle");
  
  if (theme === "light") {
    html.classList.add("light-mode");
    if (themeToggle) {
      const icon = qs("i", themeToggle);
      if (icon) icon.setAttribute("data-lucide", "sun");
    }
  } else {
    html.classList.remove("light-mode");
    if (themeToggle) {
      const icon = qs("i", themeToggle);
      if (icon) icon.setAttribute("data-lucide", "moon");
    }
  }
  // Reinitialize lucide icons after updating data-lucide attribute
  if (window.lucide) window.lucide.createIcons();
};

document.addEventListener("DOMContentLoaded", () => {
  initIcons();
  initLoader();
  initNav();
  initThemeToggle();
  initTyping();
  initReveal();
  initTilt();
  initCursorGlow();
  initParticles();
  initMailForm();
});