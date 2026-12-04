/* ==========================================================
   CodeFaiz Starter - Main script (mirror copy)
   Handles: mobile menu, footer year, counters, scroll reveal,
   and contact form validation (saved to localStorage).
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
  setupMobileMenu();
  setupYear();
  setupCounters();
  setupScrollReveal();
  setupContactForm();
});

/* ---------- Mobile menu ---------- */
function setupMobileMenu() {
  const toggle = document.getElementById("menuToggle");
  const links = document.getElementById("navLinks");
  if (!toggle || !links) return;

  toggle.addEventListener("click", () => {
    const isOpen = links.classList.toggle("open");
    toggle.classList.toggle("open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  // Close the menu after clicking a link
  links.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      links.classList.remove("open");
      toggle.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* ---------- Footer year ---------- */
function setupYear() {
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
}

/* ---------- Animated counters ---------- */
function setupCounters() {
  const counters = document.querySelectorAll("[data-count]");
  if (!counters.length || !("IntersectionObserver" in window)) {
    counters.forEach((el) => (el.textContent = el.dataset.count));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCount(entry.target, Number(entry.target.dataset.count));
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((el) => observer.observe(el));
}

function animateCount(el, target) {
  const duration = 1200;
  const start = performance.now();

  function frame(now) {
    const progress = Math.min((now - start) / duration, 1);
    el.textContent = Math.floor(progress * target);
    if (progress < 1) requestAnimationFrame(frame);
    else el.textContent = target;
  }

  requestAnimationFrame(frame);
}

/* ---------- Scroll reveal ---------- */
function setupScrollReveal() {
  const cards = document.querySelectorAll(".card, .stat, .about > div");
  cards.forEach((el) => el.classList.add("reveal"));

  if (!("IntersectionObserver" in window)) {
    cards.forEach((el) => el.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  cards.forEach((el) => observer.observe(el));
}

/* ---------- Contact form ---------- */
function setupContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  const status = document.getElementById("formStatus");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors(form);

    const data = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      message: form.message.value.trim(),
    };

    const errors = validate(data);

    if (Object.keys(errors).length > 0) {
      showErrors(form, errors);
      setStatus(status, "Please fix the highlighted fields.", false);
      return;
    }

    saveMessage({ ...data, date: new Date().toISOString() });
    form.reset();
    setStatus(status, "Thanks! Your message has been sent.", true);
  });
}

function validate({ name, email, message }) {
  const errors = {};
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (name.length < 2) errors.name = "Name must be at least 2 characters.";
  if (!emailPattern.test(email)) errors.email = "Please enter a valid email address.";
  if (message.length < 10) errors.message = "Message must be at least 10 characters.";

  return errors;
}

function showErrors(form, errors) {
  Object.entries(errors).forEach(([field, text]) => {
    const wrapper = form[field].closest(".field");
    const msg = form.querySelector(`small[data-for="${field}"]`);
    wrapper.classList.add("invalid");
    if (msg) msg.textContent = text;
  });
}

function clearErrors(form) {
  form.querySelectorAll(".field").forEach((f) => f.classList.remove("invalid"));
  form.querySelectorAll(".error").forEach((e) => (e.textContent = ""));
}

function setStatus(el, text, ok) {
  el.textContent = text;
  el.classList.remove("ok", "fail");
  el.classList.add(ok ? "ok" : "fail");
}

/* Stores messages in localStorage so the form works without a backend. */
function saveMessage(message) {
  const key = "codefaiz_messages";
  const existing = JSON.parse(localStorage.getItem(key) || "[]");
  existing.push(message);
  localStorage.setItem(key, JSON.stringify(existing));
}