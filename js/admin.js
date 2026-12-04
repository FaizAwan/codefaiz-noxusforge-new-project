/* ==========================================================
   NexusForge - Admin panel script
   Demo login (admin / admin123), panel switching, and CRUD
   for games, news and tournament settings stored in localStorage.
   ========================================================== */

const ADMIN_USER = "admin";
const ADMIN_PASS = "admin123";
const SESSION_KEY = "nexusforge_admin_session";
const DATA_KEY = "nexusforge_admin_data";

const PANEL_TITLES = {
  overview: "Overview",
  games: "Games",
  news: "News",
  tournament: "Tournament",
};

const DEFAULT_DATA = {
  games: [
    { id: 1, title: "Astral Sovereign", genre: "RPG", platforms: "PC / PS5 / Xbox", price: "$59.99" },
    { id: 2, title: "Eclipse Protocol", genre: "FPS", platforms: "PC / PS5", price: "Free to Play" },
    { id: 3, title: "Obsidian Chronicles", genre: "Action", platforms: "PC / Xbox", price: "$39.99" },
  ],
  news: [
    { id: 1, title: "Royal Crown Cup Finals: House Valkyrie Meets Obsidian Vanguard", category: "Esports" },
    { id: 2, title: "Eclipse Protocol Patch 4.2: Recoil Tuning & Sanctuary Map Rework", category: "Patch Notes" },
  ],
  tournament: { prize: 50000, squads: 4 },
  activity: [],
};

let data = loadData();

document.addEventListener("DOMContentLoaded", () => {
  setupLogin();
  setupLogout();
  setupSideNav();
  setupGameForm();
  setupNewsForm();
  setupTourneyForm();

  if (isLoggedIn()) {
    showDashboard();
  } else {
    showLogin();
  }
});

/* ---------- Storage helpers ---------- */
function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(DATA_KEY));
    if (saved && Array.isArray(saved.games)) return saved;
  } catch (err) {
    // ignore and fall back to defaults
  }
  return JSON.parse(JSON.stringify(DEFAULT_DATA));
}

function saveData() {
  localStorage.setItem(DATA_KEY, JSON.stringify(data));
}

function logActivity(text) {
  data.activity.unshift({ text, time: new Date().toLocaleString() });
  data.activity = data.activity.slice(0, 8);
  saveData();
}

function nextId(list) {
  return list.length ? Math.max(...list.map((item) => item.id)) + 1 : 1;
}

/* ---------- Auth ---------- */
function isLoggedIn() {
  return sessionStorage.getItem(SESSION_KEY) === "true";
}

function setupLogin() {
  const form = document.getElementById("loginForm");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormErrors(form);

    const user = document.getElementById("adminUser").value.trim();
    const pass = document.getElementById("adminPass").value;
    const status = document.getElementById("loginStatus");

    if (!user) {
      showFieldError(form, "adminUser", "Username is required.");
      return;
    }
    if (!pass) {
      showFieldError(form, "adminPass", "Password is required.");
      return;
    }

    if (user === ADMIN_USER && pass === ADMIN_PASS) {
      sessionStorage.setItem(SESSION_KEY, "true");
      form.reset();
      setStatus(status, "Signed in. Loading dashboard...", true);
      showDashboard();
    } else {
      setStatus(status, "Invalid username or password.", false);
    }
  });
}

function setupLogout() {
  const btn = document.getElementById("logoutBtn");
  if (!btn) return;
  btn.addEventListener("click", () => {
    sessionStorage.removeItem(SESSION_KEY);
    showLogin();
  });
}

function showLogin() {
  document.getElementById("loginView").hidden = false;
  document.getElementById("dashboardView").hidden = true;
}

function showDashboard() {
  document.getElementById("loginView").hidden = true;
  document.getElementById("dashboardView").hidden = false;
  document.getElementById("whoAmI").textContent = ADMIN_USER;
  renderAll();
  switchPanel("overview");
}

/* ---------- Navigation ---------- */
function setupSideNav() {
  document.querySelectorAll(".side-link").forEach((btn) => {
    btn.addEventListener("click", () => switchPanel(btn.dataset.panel));
  });
}

function switchPanel(name) {
  document.querySelectorAll(".side-link").forEach((b) =>
    b.classList.toggle("active", b.dataset.panel === name)
  );
  document.querySelectorAll(".panel").forEach((p) =>
    p.classList.toggle("active", p.id === `panel-${name}`)
  );
  document.getElementById("panelTitle").textContent = PANEL_TITLES[name] || "Overview";
}

/* ---------- Rendering ---------- */
function renderAll() {
  renderKpis();
  renderActivity();
  renderGames();
  renderNews();
  renderTournament();
}

function renderKpis() {
  document.getElementById("kpiGames").textContent = data.games.length;
  document.getElementById("kpiNews").textContent = data.news.length;
  document.getElementById("kpiPrize").textContent = `$${Number(data.tournament.prize).toLocaleString("en-US")}`;
  document.getElementById("kpiSquads").textContent = `${data.tournament.squads} / 16`;
}

function renderActivity() {
  const list = document.getElementById("activityList");
  if (!data.activity.length) {
    list.innerHTML = `<li>No activity yet. Add a game or post news to see updates here.</li>`;
    return;
  }
  list.innerHTML = data.activity
    .map((a) => `<li><span>${escapeHtml(a.text)}</span><time>${escapeHtml(a.time)}</time></li>`)
    .join("");
}

function renderGames() {
  const body = document.getElementById("gameRows");
  if (!data.games.length) {
    body.innerHTML = `<tr><td colspan="5">No games yet.</td></tr>`;
    return;
  }
  body.innerHTML = data.games
    .map(
      (g) => `
      <tr>
        <td>${escapeHtml(g.title)}</td>
        <td>${escapeHtml(g.genre)}</td>
        <td>${escapeHtml(g.platforms)}</td>
        <td>${escapeHtml(g.price)}</td>
        <td><button class="del-btn" data-del-game="${g.id}">Delete</button></td>
      </tr>`
    )
    .join("");

  body.querySelectorAll("[data-del-game]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.delGame);
      const game = data.games.find((g) => g.id === id);
      data.games = data.games.filter((g) => g.id !== id);
      if (game) logActivity(`Removed game "${game.title}"`);
      saveData();
      renderAll();
    });
  });
}

function renderNews() {
  const list = document.getElementById("newsList");
  if (!data.news.length) {
    list.innerHTML = `<li>No posts yet.</li>`;
    return;
  }
  list.innerHTML = data.news
    .map(
      (n) => `
      <li>
        <span><strong>[${escapeHtml(n.category)}]</strong> ${escapeHtml(n.title)}</span>
        <button class="del-btn" data-del-news="${n.id}">Delete</button>
      </li>`
    )
    .join("");

  list.querySelectorAll("[data-del-news]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.delNews);
      const post = data.news.find((n) => n.id === id);
      data.news = data.news.filter((n) => n.id !== id);
      if (post) logActivity(`Deleted post "${post.title}"`);
      saveData();
      renderAll();
    });
  });
}

function renderTournament() {
  document.getElementById("tPrize").value = data.tournament.prize;
  document.getElementById("tSquads").value = data.tournament.squads;
}

/* ---------- Forms ---------- */
function setupGameForm() {
  const form = document.getElementById("gameForm");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormErrors(form);

    const game = {
      title: document.getElementById("gTitle").value.trim(),
      genre: document.getElementById("gGenre").value,
      platforms: document.getElementById("gPlatforms").value.trim(),
      price: document.getElementById("gPrice").value.trim(),
      description: document.getElementById("gDesc").value.trim(),
    };

    const errors = {};
    if (game.title.length < 2) errors.gTitle = "Title must be at least 2 characters.";
    if (!game.platforms) errors.gPlatforms = "Please list at least one platform.";
    if (!game.price) errors.gPrice = "Price is required.";
    if (game.description.length < 10) errors.gDesc = "Description must be at least 10 characters.";

    if (Object.keys(errors).length) {
      Object.entries(errors).forEach(([id, msg]) => showFieldError(form, id, msg));
      setStatus(document.getElementById("gameStatus"), "Please fix the highlighted fields.", false);
      return;
    }

    data.games.push({ id: nextId(data.games), ...game });
    logActivity(`Added game "${game.title}"`);
    saveData();
    form.reset();
    setStatus(document.getElementById("gameStatus"), "Game added successfully.", true);
    renderAll();
  });
}

function setupNewsForm() {
  const form = document.getElementById("newsForm");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormErrors(form);

    const title = document.getElementById("nTitle").value.trim();
    const category = document.getElementById("nCat").value;
    const body = document.getElementById("nBody").value.trim();

    const errors = {};
    if (title.length < 5) errors.nTitle = "Headline must be at least 5 characters.";
    if (body.length < 10) errors.nBody = "Summary must be at least 10 characters.";

    if (Object.keys(errors).length) {
      Object.entries(errors).forEach(([id, msg]) => showFieldError(form, id, msg));
      setStatus(document.getElementById("newsStatus"), "Please fix the highlighted fields.", false);
      return;
    }

    data.news.unshift({ id: nextId(data.news), title, category, body });
    logActivity(`Published "${title}"`);
    saveData();
    form.reset();
    setStatus(document.getElementById("newsStatus"), "Post published.", true);
    renderAll();
  });
}

function setupTourneyForm() {
  const form = document.getElementById("tourneyForm");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormErrors(form);

    const prize = Number(document.getElementById("tPrize").value);
    const squads = Number(document.getElementById("tSquads").value);

    const errors = {};
    if (!Number.isFinite(prize) || prize < 0) errors.tPrize = "Enter a valid prize amount.";
    if (!Number.isInteger(squads) || squads < 0 || squads > 16) errors.tSquads = "Squads must be between 0 and 16.";

    if (Object.keys(errors).length) {
      Object.entries(errors).forEach(([id, msg]) => showFieldError(form, id, msg));
      setStatus(document.getElementById("tourneyStatus"), "Please fix the highlighted fields.", false);
      return;
    }

    data.tournament = { prize, squads };
    logActivity(`Updated tournament: $${prize.toLocaleString("en-US")} pool, ${squads}/16 squads`);
    saveData();
    setStatus(document.getElementById("tourneyStatus"), "Settings saved.", true);
    renderAll();
  });
}

/* ---------- Form helpers ---------- */
function showFieldError(form, fieldId, message) {
  const input = document.getElementById(fieldId);
  const wrapper = input ? input.closest(".field") : null;
  const msg = form.querySelector(`small[data-for="${fieldId}"]`);
  if (wrapper) wrapper.classList.add("invalid");
  if (msg) msg.textContent = message;
}

function clearFormErrors(form) {
  form.querySelectorAll(".field").forEach((f) => f.classList.remove("invalid"));
  form.querySelectorAll(".error").forEach((e) => (e.textContent = ""));
}

function setStatus(el, text, ok) {
  el.textContent = text;
  el.classList.remove("ok", "fail");
  el.classList.add(ok ? "ok" : "fail");
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}