/* ==========================================================
   NexusForge - Main script
   Handles: mobile menu, year, counters, announcement slider,
   3D citadel interactions (drag / explode / orbit / material),
   game vault rendering with filters, tournament progress,
   news grid, and scroll reveal.
   ========================================================== */

/* ---------- Content data (edit here to change games and news) ---------- */
const GAMES = [
  {
    title: "Astral Sovereign",
    genre: "RPG",
    platforms: "PC / PS5 / Xbox",
    price: "$59.99",
    description: "Claim the obsidian throne beneath a shattered purple eclipse.",
    rating: 4.85,
    votes: 342,
    art: "art-rpg",
    glyph: "🜂",
  },
  {
    title: "Eclipse Protocol",
    genre: "FPS",
    platforms: "PC / PS5",
    price: "Free to Play",
    description: "Precision 5v5 tactical gunplay in rain-soaked neon corridors.",
    rating: 4.72,
    votes: 819,
    art: "art-fps",
    glyph: "🎯",
  },
  {
    title: "Obsidian Chronicles",
    genre: "Action",
    platforms: "PC / Xbox",
    price: "$39.99",
    description: "Uncover forbidden royal runes within the sunken cathedral vault.",
    rating: 4.64,
    votes: 218,
    art: "art-action",
    glyph: "⚔️",
  },
];

const NEWS = [
  {
    category: "Patch Notes",
    title: "Eclipse Protocol Patch 4.2: Recoil Tuning & Sanctuary Map Rework",
    date: "Dec 2, 2026",
    author: "Elena Vance",
    body: "Comprehensive weapon balance adjustments, mid-lane sightline improvements on Sanctuary, and tournament spectator HUD upgrades.",
    comments: 1,
  },
  {
    category: "Esports",
    title: "Royal Crown Cup Finals: House Valkyrie Meets Obsidian Vanguard",
    date: "Dec 3, 2026",
    author: "Marcus Thorne",
    body: "Breaking down the tactical rivalries, map pool drafts, and star duelists heading into this weekend's NexusForge Arena Grand Final.",
    comments: 0,
  },
  {
    category: "Review",
    title: "Astral Sovereign Review: Dark Royal Combat Perfected",
    date: "Dec 1, 2026",
    author: "Sora Takahashi",
    body: "Why Astral Sovereign sets a high-water mark for boss choreography, obsidian worldbuilding, and responsive frame-perfect parries.",
    comments: 0,
  },
];

const MATERIALS = {
  obsidian: "Royal Eclipse",
  titanium: "Titanium Crown",
  amethyst: "Amethyst Veil",
};

document.addEventListener("DOMContentLoaded", () => {
  setupMobileMenu();
  setupYear();
  setupSlider();
  setupCounters();
  renderGames("all");
  setupFilters();
  setupShowcase();
  setupTournament();
  renderNews();
  setupScrollReveal();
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

/* ---------- Announcement slider ---------- */
function setupSlider() {
  const slides = document.querySelectorAll("#slider .slide");
  const dotsWrap = document.getElementById("sliderDots");
  if (!slides.length || !dotsWrap) return;

  let current = 0;

  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.setAttribute("aria-label", `Show slide ${i + 1}`);
    if (i === 0) dot.classList.add("active");
    dot.addEventListener("click", () => show(i));
    dotsWrap.appendChild(dot);
  });

  function show(index) {
    slides[current].classList.remove("active");
    dotsWrap.children[current].classList.remove("active");
    current = index;
    slides[current].classList.add("active");
    dotsWrap.children[current].classList.add("active");
  }

  setInterval(() => show((current + 1) % slides.length), 5000);
}

/* ---------- Animated counters ---------- */
function setupCounters() {
  const counters = document.querySelectorAll("[data-count]");
  if (!("IntersectionObserver" in window)) {
    counters.forEach((el) => (el.textContent = formatStat(el, Number(el.dataset.count))));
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
  const duration = 1400;
  const start = performance.now();

  function frame(now) {
    const progress = Math.min((now - start) / duration, 1);
    const value = Math.floor(progress * target);
    el.textContent = formatStat(el, value);
    if (progress < 1) requestAnimationFrame(frame);
    else el.textContent = formatStat(el, target);
  }

  requestAnimationFrame(frame);
}

function formatStat(el, value) {
  const prefix = el.dataset.prefix || "";
  const suffix = el.dataset.suffix || "";
  return prefix + value.toLocaleString("en-US") + suffix;
}

/* ---------- Game vault ---------- */
function renderGames(filter) {
  const grid = document.getElementById("gameGrid");
  if (!grid) return;

  const list = filter === "all" ? GAMES : GAMES.filter((g) => g.genre === filter);

  grid.innerHTML = list
    .map(
      (game) => `
      <article class="game-card reveal">
        <div class="game-art ${game.art}">
          <span class="art-glyph" aria-hidden="true">${game.glyph}</span>
        </div>
        <div class="game-body">
          <div class="game-meta">
            <span class="tag">${game.genre}</span>
            <span>${game.platforms}</span>
            <span>&middot; ${game.price}</span>
          </div>
          <h3>${game.title}</h3>
          <p>${game.description}</p>
          <div class="game-footer">
            <span class="rating">&#9733; ${game.rating.toFixed(2)} <small>(${game.votes})</small></span>
            <button class="btn-inspect" data-game="${game.title}">Inspect in 3D</button>
          </div>
        </div>
      </article>`
    )
    .join("");

  grid.querySelectorAll(".btn-inspect").forEach((btn) => {
    btn.addEventListener("click", () => {
      const material = Object.keys(MATERIALS)[Math.floor(Math.random() * 3)];
      applyMaterial(material);
      document.getElementById("stage")?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });

  requestAnimationFrame(() => {
    grid.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
  });
}

function setupFilters() {
  const filters = document.getElementById("gameFilters");
  if (!filters) return;

  filters.addEventListener("click", (event) => {
    const btn = event.target.closest(".chip");
    if (!btn) return;

    filters.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
    btn.classList.add("active");
    renderGames(btn.dataset.filter);
  });
}

/* ---------- 3D showcase interactions ---------- */
function setupShowcase() {
  const stage = document.getElementById("stage");
  const citadel = document.getElementById("citadel");
  const explode = document.getElementById("explodeToggle");
  const spin = document.getElementById("spinToggle");
  if (!stage || !citadel) return;

  let rotX = -12;
  let rotY = 0;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  function updateTransform() {
    citadel.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  }

  // Drag to orbit
  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".totem")) return;
    dragging = true;
    stage.classList.add("dragging");
    lastX = e.clientX;
    lastY = e.clientY;
    citadel.classList.remove("spinning");
    stage.setPointerCapture(e.pointerId);
  });

  stage.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    rotY += (e.clientX - lastX) * 0.4;
    rotX = Math.max(-60, Math.min(20, rotX - (e.clientY - lastY) * 0.3));
    lastX = e.clientX;
    lastY = e.clientY;
    updateTransform();
  });

  const endDrag = () => {
    dragging = false;
    stage.classList.remove("dragging");
    if (spin && spin.checked) resumeSpin();
  };
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);

  // Explode toggle
  if (explode) {
    explode.addEventListener("change", () => {
      citadel.classList.toggle("explode", explode.checked);
    });
  }

  // Orbit toggle
  function resumeSpin() {
    citadel.style.transform = "";
    citadel.classList.add("spinning");
  }

  if (spin) {
    spin.addEventListener("change", () => {
      if (spin.checked) {
        resumeSpin();
      } else {
        citadel.classList.remove("spinning");
        updateTransform();
      }
    });
    if (spin.checked) resumeSpin();
  } else {
    updateTransform();
  }

  // Totem clicks change material
  citadel.querySelectorAll(".totem").forEach((totem) => {
    totem.addEventListener("click", () => applyMaterial(totem.dataset.material));
  });

  applyMaterial("obsidian");
}

function applyMaterial(material) {
  const readout = document.getElementById("materialReadout");
  if (readout) readout.textContent = MATERIALS[material] || "Royal Eclipse";

  document.querySelectorAll(".totem").forEach((t) => {
    t.classList.toggle("selected", t.dataset.material === material);
  });
}

/* ---------- Tournament join ---------- */
function setupTournament() {
  const bar = document.getElementById("squadBar");
  const count = document.getElementById("squadCount");
  const btn = document.getElementById("joinBtn");
  if (!bar || !count || !btn) return;

  let squads = 4;
  const max = 16;

  const refresh = () => {
    count.textContent = squads;
    bar.style.width = `${(squads / max) * 100}%`;
    if (squads >= max) {
      btn.textContent = "Bracket Full";
      btn.disabled = true;
    }
  };

  refresh();

  btn.addEventListener("click", () => {
    if (squads < max) {
      squads += 1;
      refresh();
    }
  });
}

/* ---------- News ---------- */
function renderNews() {
  const grid = document.getElementById("newsGrid");
  if (!grid) return;

  grid.innerHTML = NEWS.map(
    (item) => `
    <article class="news-card reveal">
      <span class="news-cat">${item.category}</span>
      <h3>${item.title}</h3>
      <p class="news-meta">${item.date} &middot; By ${item.author}</p>
      <p>${item.body}</p>
      <div class="news-foot">
        <a href="#news">Read Dispatch (${item.comments} comments)</a>
      </div>
    </article>`
  ).join("");
}

/* ---------- Scroll reveal ---------- */
function setupScrollReveal() {
  const targets = document.querySelectorAll(".stat, .section-head, .tourney-copy, .tourney-card");
  targets.forEach((el) => el.classList.add("reveal"));

  if (!("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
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
    { threshold: 0.12 }
  );

  document.querySelectorAll(".reveal:not(.visible)").forEach((el) => observer.observe(el));
}