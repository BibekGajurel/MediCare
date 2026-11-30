const data = window.AROGYAM_DATA;
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const store = {
  users: "arogyamUsers",
  session: "arogyamSession",
  appointments: "arogyamAppointments",
  savedHospitals: "arogyamSavedHospitals",
  savedDoctors: "arogyamSavedDoctors",
  theme: "arogyamTheme"
};

document.addEventListener("DOMContentLoaded", () => {
  applyTheme();
  setupNavigation();
  setupAuth();
  seedDemoAdmin();
  setupEmergencyCall();
  setupSymptomGuide();
  setupMotion();
  routePage();
});

function routePage() {
  const page = document.body.dataset.page;
  if (!guardPage(page)) return;
  if (page === "home") renderHome();
  if (page === "hospitals") renderHospitalsPage();
  if (page === "doctors") renderDoctorsPage();
  if (page === "beds") renderBedsPage();
  if (page === "emergency") renderEmergencyPage();
  if (page === "assistant") renderAssistantPage();
  if (page === "appointments") renderAppointmentsPage();
  if (page === "dashboard") renderDashboardPage();
  if (page === "admin") renderAdminPage();
  revealOnScroll();
}

function setupNavigation() {
  const toggle = $("#navToggle");
  const links = $("#navLinks");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      links.classList.toggle("open");
      toggle.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(toggle.classList.contains("open")));
    });
    $$("#navLinks a").forEach(link => link.addEventListener("click", () => {
      links.classList.remove("open");
      toggle.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }));
  }

  const current = location.pathname.split("/").pop() || "index.html";
  $$("#navLinks a").forEach(link => {
    const href = link.getAttribute("href");
    link.classList.toggle("active", href === current);
  });

  const themeButton = $("#themeToggle");
  if (themeButton) {
    themeButton.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      localStorage.setItem(store.theme, next);
      applyTheme();
      toast(`${next === "dark" ? "Dark" : "Light"} mode enabled`);
    });
  }

  document.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (!link) return;
    const href = link.getAttribute("href") || "";
    if (/^appointments\.html/.test(href) || /^dashboard\.html/.test(href)) {
      if (!requireAuth("Please login to continue.")) event.preventDefault();
    }
    if (/^admin\.html/.test(href)) {
      if (!requireAdmin()) event.preventDefault();
    }
  });
}

function setupMotion() {
  const loader = $("#appLoader");
  if (loader) setTimeout(() => loader.classList.add("loaded"), 780);

  const progress = $("#scrollProgress") || createScrollProgress();
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
  };
  addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  document.addEventListener("click", event => {
    const button = event.target.closest(".btn, .auth-trigger, .icon-button, .theme-toggle");
    if (!button) return;
    const ripple = document.createElement("span");
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    ripple.className = "ripple";
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
    ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
    button.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });

  revealOnScroll();
}

function createScrollProgress() {
  const progress = document.createElement("div");
  progress.className = "scroll-progress";
  progress.id = "scrollProgress";
  document.body.prepend(progress);
  return progress;
}

function revealOnScroll() {
  const items = $$(".stat-card, .feature-card, .doctor-card, .hospital-card, .bed-card, .dashboard-card, .category-card, .timeline-step");
  if (!("IntersectionObserver" in window)) {
    items.forEach(item => item.classList.add("reveal-visible"));
    return;
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("reveal-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: .12 });
  items.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index % 8, 7) * 55}ms`;
    observer.observe(item);
  });
}

function currentSession() {
  return JSON.parse(localStorage.getItem(store.session) || "null");
}

function isAuthenticated() {
  return Boolean(currentSession());
}

function isAdmin() {
  return currentSession()?.role === "admin";
}

function requireAuth(message = "Please login to continue.") {
  if (isAuthenticated()) return true;
  toast(message);
  openAuthModal("login", message);
  return false;
}

function requireAdmin() {
  if (isAdmin()) return true;
  if (!isAuthenticated()) return requireAuth("Please login to continue.");
  showUnauthorized("Unauthorized Access");
  return false;
}

function guardPage(page) {
  const protectedPages = ["appointments", "dashboard"];
  if (protectedPages.includes(page) && !requireAuth("Please login to continue.")) {
    showProtectedState("Please login to continue.");
    return false;
  }
  if (page === "admin" && !requireAdmin()) {
    showProtectedState(isAuthenticated() ? "Unauthorized Access" : "Please login to continue.");
    if (isAuthenticated()) setTimeout(() => { location.href = "index.html"; }, 1200);
    return false;
  }
  return true;
}

function showProtectedState(message) {
  const target = $("main .container") || $("main") || document.body;
  target.innerHTML = `
    <section class="card dashboard-card auth-required-state">
      <div class="section-kicker">${message === "Unauthorized Access" ? "Restricted area" : "Login required"}</div>
      <h2>${message}</h2>
      <p>${message === "Unauthorized Access" ? "Only admin users can review local appointment requests and directory scope." : "Sign in or create an account to use this healthcare feature."}</p>
      <div class="inline-actions">
        ${message === "Unauthorized Access" ? `<a class="btn btn-primary" href="index.html">Go home</a>` : `<button class="btn btn-primary" type="button" data-auth-open="login">Login</button><button class="btn btn-outline" type="button" data-auth-open="signup">Sign Up</button>`}
      </div>
    </section>
  `;
  bindAuthOpenButtons();
}

function showUnauthorized(message) {
  toast(message);
}

function applyTheme() {
  const saved = localStorage.getItem(store.theme) || "light";
  document.documentElement.dataset.theme = saved;
  const button = $("#themeToggle");
  if (button) {
    button.setAttribute("aria-label", `Switch to ${saved === "dark" ? "light" : "dark"} mode`);
    button.title = `Switch to ${saved === "dark" ? "light" : "dark"} mode`;
  }
}

function setupAuth() {
  const navbar = $(".navbar");
  if (!navbar || $(".nav-auth")) return;

  const auth = document.createElement("div");
  auth.className = "nav-auth";
  auth.innerHTML = `
    <button class="auth-trigger" data-auth-open="login">Login</button>
    <button class="auth-trigger primary" data-auth-open="signup">Sign Up</button>
    <div class="auth-user" id="authUser">
      <span class="auth-avatar" id="authAvatar">A</span>
      <a href="dashboard.html" id="authName">Account</a>
      <button class="auth-trigger btn-sm" id="logoutBtn">Logout</button>
    </div>
  `;
  navbar.appendChild(auth);

  const modal = document.createElement("div");
  modal.className = "auth-modal";
  modal.id = "authModal";
  modal.innerHTML = `
    <div class="auth-backdrop" data-auth-close></div>
    <div class="auth-panel" role="dialog" aria-modal="true" aria-labelledby="authTitle">
      <button class="auth-close" data-auth-close aria-label="Close">x</button>
      <div class="auth-brand">
        <img src="assets/logo.jpg" alt="MediCare logo" />
        <div>
          <h2 id="authTitle">Welcome to MediCare</h2>
          <p>Save facilities, keep local visit requests, and personalize emergency preferences.</p>
        </div>
      </div>
      <div class="auth-tabs">
        <button class="auth-tab active" data-auth-tab="login">Login</button>
        <button class="auth-tab" data-auth-tab="signup">Sign Up</button>
      </div>
      <form class="auth-form active" id="loginForm">
        <div class="auth-field"><label for="loginEmail">Email</label><input id="loginEmail" type="email" required /></div>
        <div class="auth-field"><label for="loginPassword">Password</label><input id="loginPassword" type="password" required /></div>
        <button class="btn btn-primary" type="submit">Login</button>
      </form>
      <form class="auth-form" id="signupForm">
        <div class="auth-field"><label for="signupName">Full Name</label><input id="signupName" type="text" required /></div>
        <div class="auth-field"><label for="signupEmail">Email</label><input id="signupEmail" type="email" required /></div>
        <div class="auth-field"><label for="signupRole">I am using MediCare as</label><select id="signupRole"><option value="user">Patient</option><option value="user">Family Member</option><option value="user">Healthcare Worker</option><option value="admin">Admin</option></select></div>
        <div class="auth-field"><label for="signupPassword">Password</label><input id="signupPassword" type="password" minlength="4" required /></div>
        <button class="btn btn-primary" type="submit">Create Account</button>
      </form>
      <p class="auth-message" id="authMessage"></p>
    </div>
  `;
  document.body.appendChild(modal);

  const message = $("#authMessage");
  const users = () => JSON.parse(localStorage.getItem(store.users) || "[]");
  const saveUsers = value => localStorage.setItem(store.users, JSON.stringify(value));
  const session = () => JSON.parse(localStorage.getItem(store.session) || "null");
  const setMessage = (text, type = "") => {
    message.textContent = text;
    message.className = `auth-message ${type}`;
  };
  const setMode = mode => {
    $$(".auth-tab").forEach(tab => tab.classList.toggle("active", tab.dataset.authTab === mode));
    $("#loginForm").classList.toggle("active", mode === "login");
    $("#signupForm").classList.toggle("active", mode === "signup");
  };
  window.openAuthModal = (mode = "login", prompt = "") => {
    modal.classList.add("open");
    document.body.classList.add("modal-open");
    setMode(mode);
    setMessage(prompt);
  };
  const close = () => {
    modal.classList.remove("open");
    document.body.classList.remove("modal-open");
  };
  const render = () => {
    const user = session();
    const loginBtn = $('[data-auth-open="login"]');
    const signupBtn = $('[data-auth-open="signup"]');
    const box = $("#authUser");
    updateAdminNavLink(user);
    if (user) {
      loginBtn.style.display = "none";
      signupBtn.style.display = "none";
      box.style.display = "flex";
      $("#authName").textContent = user.role === "admin" ? "Admin" : user.name.split(" ")[0];
      $("#authAvatar").textContent = user.name.charAt(0).toUpperCase();
    } else {
      loginBtn.style.display = "";
      signupBtn.style.display = "";
      box.style.display = "none";
    }
    updateHomeAuthState();
  };

  bindAuthOpenButtons();
  $$("[data-auth-close]").forEach(button => button.addEventListener("click", close));
  $$(".auth-tab").forEach(tab => tab.addEventListener("click", () => { setMode(tab.dataset.authTab); setMessage(""); }));
  $("#signupForm").addEventListener("submit", event => {
    event.preventDefault();
    const all = users();
    const roleSelect = $("#signupRole");
    const user = {
      name: $("#signupName").value.trim(),
      email: $("#signupEmail").value.trim().toLowerCase(),
      role: roleSelect.value,
      roleLabel: roleSelect.options[roleSelect.selectedIndex].text,
      password: $("#signupPassword").value
    };
    if (all.some(item => item.email === user.email)) {
      setMessage("An account with this email already exists.", "error");
      return;
    }
    all.push(user);
    saveUsers(all);
    localStorage.setItem(store.session, JSON.stringify({ name: user.name, email: user.email, role: user.role, roleLabel: user.roleLabel }));
    render();
    setMessage("Account created. Dashboard unlocked.", "success");
    toast("Welcome to MediCare");
    setTimeout(close, 650);
  });
  $("#loginForm").addEventListener("submit", event => {
    event.preventDefault();
    const email = $("#loginEmail").value.trim().toLowerCase();
    const password = $("#loginPassword").value;
    const user = users().find(item => item.email === email && item.password === password);
    if (!user) {
      setMessage("Email or password is incorrect.", "error");
      return;
    }
    localStorage.setItem(store.session, JSON.stringify({ name: user.name, email: user.email, role: user.role, roleLabel: user.roleLabel || user.role }));
    render();
    setMessage("Logged in successfully.", "success");
    toast("Logged in successfully");
    setTimeout(close, 550);
  });
  $("#logoutBtn").addEventListener("click", () => {
    localStorage.removeItem(store.session);
    render();
    toast("Logged out");
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") close();
  });
  render();
}

function updateAdminNavLink(user = currentSession()) {
  const links = $("#navLinks");
  if (!links) return;
  const existing = $("#adminNavItem");
  if (user?.role === "admin") {
    if (existing) return;
    const item = document.createElement("li");
    item.id = "adminNavItem";
    item.innerHTML = `<a href="admin.html">Admin</a>`;
    links.appendChild(item);
    const current = location.pathname.split("/").pop() || "index.html";
    $("a", item).classList.toggle("active", current === "admin.html");
    return;
  }
  existing?.remove();
}

function setupEmergencyCall() {
  const button = document.createElement("a");
  button.className = "emergency-call";
  button.href = "tel:102";
  button.innerHTML = '<span class="emergency-call-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M7 3h3l2 5-2 2a16 16 0 0 0 4 4l2-2 5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 5 5a2 2 0 0 1 2-2Z" /></svg></span><span>Call 102</span>';
  button.setAttribute("aria-label", "Call ambulance service on 102");
  document.body.appendChild(button);
}

function setupSymptomGuide() {
  const button = document.createElement("button");
  button.className = "symptom-guide-float";
  button.type = "button";
  button.setAttribute("aria-label", "Open symptom guide");
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-controls", "symptomGuideWidget");
  button.innerHTML = `
    <span class="symptom-guide-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" focusable="false"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-6.5A7.5 7.5 0 1 1 20 11.5Z" /><path d="M12.5 7.5v8M8.5 11.5h8" /></svg>
    </span>
    <span>Symptom Guide</span>
  `;

  const panel = document.createElement("section");
  panel.className = "symptom-guide-widget";
  panel.id = "symptomGuideWidget";
  panel.hidden = true;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-labelledby", "symptomGuideTitle");
  panel.innerHTML = `
    <header class="symptom-guide-header">
      <div>
        <h2 id="symptomGuideTitle">Symptom Guide</h2>
        <p>Local guidance · No AI API</p>
      </div>
      <button class="symptom-guide-close" type="button" aria-label="Close symptom guide">×</button>
    </header>
    <div class="symptom-guide-messages" id="symptomGuideMessages" role="log" aria-live="polite" aria-relevant="additions"></div>
    <form class="symptom-guide-form" id="symptomGuideForm">
      <label class="sr-only" for="symptomGuideInput">Describe your symptoms</label>
      <textarea id="symptomGuideInput" rows="2" maxlength="1500" required placeholder="Describe your symptoms…"></textarea>
      <button class="btn btn-primary" type="submit">Get guidance</button>
    </form>
    <p class="symptom-guide-note">Not a diagnosis. Call 102 for severe, sudden, or worsening symptoms.</p>
  `;
  document.body.append(button, panel);

  const messages = $("#symptomGuideMessages", panel);
  const input = $("#symptomGuideInput", panel);
  const addMessage = (content, fromUser = false) => {
    const bubble = document.createElement("div");
    bubble.className = `symptom-guide-message${fromUser ? " user" : ""}`;
    if (typeof content === "string") {
      bubble.textContent = content;
    } else {
      bubble.append(content);
    }
    messages.appendChild(bubble);
    messages.scrollTop = messages.scrollHeight;
  };

  const addRecommendations = (container, title, records, kind) => {
    const section = document.createElement("section");
    section.className = "symptom-guide-recommendations";
    const heading = document.createElement("h3");
    heading.textContent = title;
    section.appendChild(heading);
    if (!records.length) {
      const empty = document.createElement("p");
      empty.textContent = "No matching entry is listed in this sample directory.";
      section.appendChild(empty);
    }
    records.forEach(record => {
      const item = document.createElement("div");
      item.className = "symptom-guide-recommendation";
      const name = document.createElement("a");
      name.href = record.sourceUrl;
      name.target = "_blank";
      name.rel = "noreferrer";
      name.textContent = record.name;
      item.appendChild(name);
      const detail = document.createElement("p");
      detail.textContent = kind === "hospital"
        ? record.location
        : `${record.specialty} · ${record.hospital}`;
      item.appendChild(detail);
      if (kind === "hospital") {
        const directions = document.createElement("a");
        directions.href = mapUrl(record);
        directions.target = "_blank";
        directions.rel = "noreferrer";
        directions.textContent = "Directions";
        item.appendChild(directions);
      }
      section.appendChild(item);
    });
    container.appendChild(section);
  };

  const addGuideResponse = result => {
    const response = document.createElement("div");
    const heading = document.createElement("strong");
    heading.textContent = `${result.urgency} · ${result.department}`;
    response.appendChild(heading);
    const summary = document.createElement("p");
    summary.textContent = result.summary;
    response.appendChild(summary);
    const advice = document.createElement("p");
    advice.textContent = result.advice;
    response.appendChild(advice);

    const steps = document.createElement("ul");
    result.steps.slice(0, 3).forEach(step => {
      const item = document.createElement("li");
      item.textContent = step;
      steps.appendChild(item);
    });
    response.appendChild(steps);

    if (/high urgency/i.test(result.urgency)) {
      const emergencyLink = document.createElement("a");
      emergencyLink.className = "btn btn-primary btn-sm";
      emergencyLink.href = "tel:102";
      emergencyLink.textContent = "Call ambulance 102";
      response.appendChild(emergencyLink);
    }

    addRecommendations(response, "Suggested hospitals", getHospitals()
      .filter(hospital => hospital.specialties.includes(result.department))
      .slice(0, 2), "hospital");
    addRecommendations(response, "Suggested doctors", data.doctors
      .filter(doctor => doctor.specialty === result.department)
      .slice(0, 2), "doctor");
    addMessage(response);
  };

  const openPanel = () => {
    panel.hidden = false;
    button.setAttribute("aria-expanded", "true");
    input.focus();
  };
  const closePanel = () => {
    panel.hidden = true;
    button.setAttribute("aria-expanded", "false");
    button.focus();
  };

  button.addEventListener("click", () => {
    if (panel.hidden) openPanel();
    else closePanel();
  });
  $(".symptom-guide-close", panel).addEventListener("click", closePanel);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !panel.hidden) closePanel();
  });
  $("#symptomGuideForm", panel).addEventListener("submit", event => {
    event.preventDefault();
    const symptoms = input.value.trim();
    if (!symptoms) return;
    addMessage(symptoms, true);
    input.value = "";
    addGuideResponse(analyzeSymptoms(symptoms));
  });

  addMessage("Describe your symptoms and I’ll suggest general next steps and matching doctors or hospitals from our directory.");
}

function bindAuthOpenButtons() {
  $$("[data-auth-open]").forEach(button => {
    if (button.dataset.authBound) return;
    button.dataset.authBound = "true";
    button.addEventListener("click", () => openAuthModal(button.dataset.authOpen));
  });
}

function seedDemoAdmin() {
  const users = JSON.parse(localStorage.getItem(store.users) || "[]");
  if (users.some(user => user.email === "admin@arogyam.local")) return;
  users.push({
    name: "MediCare Admin",
    email: "admin@arogyam.local",
    role: "admin",
    roleLabel: "Admin",
    password: "admin123"
  });
  localStorage.setItem(store.users, JSON.stringify(users));
}

function getHospitals() {
  return data.hospitals;
}

function mapUrl(h) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${h.name} ${h.location}`)}`;
}

function hospitalCard(h, options = {}) {
  return `
    <article class="card hospital-card fade-up">
      <div class="card-top">
        <div>
          <span class="pill">${h.type}</span>
          <h3>${h.name}</h3>
          <p>${h.location}</p>
        </div>
        ${h.emergency ? `<span class="badge badge-red">24/7 emergency</span>` : ""}
      </div>
      ${h.description ? `<p class="hospital-description">${h.description}</p>` : ""}
      ${h.specialties.length ? `<div class="specialty-row">${h.specialties.slice(0, 6).map(s => `<span class="badge">${s}</span>`).join("")}</div>` : ""}
      <p class="meta">${h.source}</p>
      <div class="inline-actions">
        ${h.phone ? `<a class="btn btn-primary btn-sm" href="tel:${h.phone.replace(/[^+\d]/g, "")}">Call</a>` : ""}
        <a class="btn btn-outline btn-sm" href="${h.sourceUrl}" target="_blank" rel="noreferrer">Official source</a>
        <a class="btn btn-outline btn-sm" target="_blank" rel="noreferrer" href="${mapUrl(h)}">View Directions</a>
        <a class="btn btn-primary btn-sm" href="appointments.html?hospital=${encodeURIComponent(h.name)}">Request appointment</a>
        <button class="btn btn-outline btn-sm" data-save-hospital="${h.id}">Save</button>
        ${options.compare ? `<label class="btn btn-outline btn-sm"><input type="checkbox" data-compare="${h.id}" /> Compare</label>` : ""}
      </div>
    </article>
  `;
}

function doctorCard(d) {
  return `
    <article class="card doctor-card fade-up">
      <div class="card-top">
        <div style="display:flex;gap:.9rem;align-items:center">
          <div>
            <h3>${d.name}</h3>
            <p>${d.designation}</p>
          </div>
        </div>
      </div>
      <div class="specialty-row">
        <span class="badge">${d.specialty}</span>
      </div>
      <p><strong>${d.hospital}</strong></p>
      <div class="inline-actions">
        <a class="btn btn-primary btn-sm" href="appointments.html?doctor=${d.id}">Request appointment</a>
        <a class="btn btn-outline btn-sm" href="${d.sourceUrl}" target="_blank" rel="noreferrer">Official source</a>
        <button class="btn btn-outline btn-sm" data-save-doctor="${d.id}">Save</button>
      </div>
    </article>
  `;
}

function updateHomeAuthState() {
  const guest = $("#guestHero");
  const logged = $("#loggedHero");
  if (!guest || !logged) return;
  const user = currentSession();
  guest.hidden = Boolean(user);
  logged.hidden = !user;
  if (!user) return;

  $("#homeGreeting").textContent = `Hello, ${user.name.split(" ")[0]}`;
  const actions = [
    ["Find Hospitals", "hospitals.html", "H"],
    ["Find Doctors", "doctors.html", "D"],
    ["Emergency", "emergency.html", "E"],
    ["Book Appointment", "appointments.html", "B"],
    ["Health Dashboard", "dashboard.html", "HD"]
  ];
  $("#homeActionCards").innerHTML = actions.map(([label, href, icon], index) => `
    <a class="action-card" href="${href}" style="animation-delay:${index * 80}ms">
      <span>${icon}</span>
      <strong>${label}</strong>
    </a>
  `).join("");
}

function renderHome() {
  updateHomeAuthState();
  animateCounters();
  renderCategories("#categoryGrid", category => renderDiseaseResults(category));
  $("#heroSearch")?.addEventListener("submit", event => {
    event.preventDefault();
    const q = $("#heroSearchInput").value.trim();
    location.href = `hospitals.html?q=${encodeURIComponent(q)}`;
  });
  $("#nearbyHome").innerHTML = getHospitals().slice(0, 3).map(hospitalCard).join("");
  $("#featuredDoctors").innerHTML = data.doctors.slice(0, 4).map(doctorCard).join("");
  $("#testimonials").innerHTML = data.testimonials.map(t => `
    <article class="card feature-card"><p>"${t.quote}"</p><h3>${t.name}</h3><span class="meta">${t.role}</span></article>
  `).join("");
  bindSaveButtons();
  renderDiseaseResults(data.categories[0]);
  revealOnScroll();
}

function renderCategories(selector, callback) {
  const node = $(selector);
  if (!node) return;
  node.innerHTML = data.categories.map((c, index) => `
    <button class="category-card ${index === 0 ? "active" : ""}" data-category="${c.key}">
      <span class="icon-chip">${c.icon}</span>
      <strong>${c.name}</strong>
      <span class="meta">${c.symptoms}</span>
    </button>
  `).join("");
  $$(".category-card", node).forEach(button => {
    button.addEventListener("click", () => {
      $$(".category-card", node).forEach(item => item.classList.remove("active"));
      button.classList.add("active");
      callback(data.categories.find(c => c.key === button.dataset.category));
    });
  });
}

function renderDiseaseResults(category) {
  const target = $("#diseaseResults");
  if (!target) return;
  const hospitals = getHospitals().filter(h => h.specialties.includes(category.department)).slice(0, 3);
  const doctors = data.doctors.filter(d => d.specialty === category.department).slice(0, 3);
  target.innerHTML = `
    <div class="section-head">
      <div><div class="section-kicker">Smart disease finder</div><h2>${category.name} care options</h2><p>${category.symptoms}</p></div>
      <a class="btn btn-outline" href="hospitals.html?specialty=${encodeURIComponent(category.department)}">Open full search</a>
    </div>
    <div class="cards-grid">${hospitals.map(hospitalCard).join("") || `<div class="card feature-card">No hospital match yet.</div>`}</div>
    <div class="cards-grid" style="margin-top:1rem">${doctors.map(doctorCard).join("") || `<div class="card feature-card">No doctor match yet.</div>`}</div>
  `;
  bindSaveButtons();
}

function animateCounters() {
  $$(".stat-value[data-count]").forEach(node => {
    const end = Number(node.dataset.count);
    let current = 0;
    const step = Math.max(1, Math.ceil(end / 42));
    const timer = setInterval(() => {
      current = Math.min(end, current + step);
      node.textContent = current.toLocaleString();
      if (current >= end) clearInterval(timer);
    }, 24);
  });
}

function renderHospitalsPage() {
  const params = new URLSearchParams(location.search);
  $("#searchInput").value = params.get("q") || "";
  if (params.get("specialty")) $("#specialtyFilter").value = params.get("specialty");
  const render = () => {
    let list = getHospitals();
    const q = $("#searchInput").value.toLowerCase();
    const district = $("#districtFilter").value;
    const specialty = $("#specialtyFilter").value;
    const emergency = $("#emergencyFilter").value;
    list = list.filter(h =>
      (!q || `${h.name} ${h.location} ${h.specialties.join(" ")}`.toLowerCase().includes(q)) &&
      (!district || h.district === district) &&
      (!specialty || h.specialties.includes(specialty)) &&
      (!emergency || String(h.emergency) === emergency)
    );
    $("#resultsInfo").innerHTML = `Showing <strong>${list.length}</strong> source-linked hospitals`;
    $("#hospitalsGrid").innerHTML = list.map(h => hospitalCard(h, { compare: true })).join("") || emptyState("No hospitals match this search.");
    bindSaveButtons();
    bindComparison();
  };
  ["searchInput", "districtFilter", "specialtyFilter", "emergencyFilter"].forEach(id => $(`#${id}`).addEventListener("input", render));
  render();
}

function bindComparison() {
  $$("[data-compare]").forEach(box => box.addEventListener("change", () => {
    const ids = $$("[data-compare]:checked").map(item => Number(item.dataset.compare)).slice(0, 3);
    const chosen = getHospitals().filter(h => ids.includes(h.id));
    $("#comparisonPanel").innerHTML = chosen.length < 2 ? "" : `
      <div class="card dashboard-card" style="margin-top:1rem;overflow:auto">
        <h3>Hospital comparison</h3>
        <table class="comparison-table">
          <tr><th>Hospital</th><th>Location</th><th>Emergency information</th><th>Listed services</th></tr>
          ${chosen.map(h => `<tr><td>${h.name}</td><td>${h.location}</td><td>${h.emergency ? "24/7 (officially listed)" : "Not listed"}</td><td>${h.specialties.join(", ") || "Check official source"}</td></tr>`).join("")}
        </table>
      </div>
    `;
    revealOnScroll();
  }));
}

function renderDoctorsPage() {
  const render = () => {
    const q = $("#searchInput").value.toLowerCase();
    const specialty = $("#specFilter").value;
    const hospital = $("#hospitalFilter").value;
    const list = data.doctors.filter(d =>
      (!q || `${d.name} ${d.specialty} ${d.hospital} ${d.designation}`.toLowerCase().includes(q)) &&
      (!specialty || d.specialty === specialty) &&
      (!hospital || d.hospital === hospital)
    );
    $("#resultsInfo").innerHTML = `Showing <strong>${list.length}</strong> doctors`;
    $("#doctorsGrid").innerHTML = list.map(doctorCard).join("") || emptyState("No doctors match this search.");
    bindSaveButtons();
  };
  $("#hospitalFilter").innerHTML += data.hospitals.map(h => `<option>${h.name}</option>`).join("");
  ["searchInput", "specFilter", "hospitalFilter"].forEach(id => $(`#${id}`).addEventListener("input", render));
  render();
}

function renderBedsPage() {
  const render = () => {
    const q = $("#searchInput").value.toLowerCase();
    const district = $("#districtFilter").value;
    const list = getHospitals().filter(h =>
      (!q || `${h.name} ${h.location}`.toLowerCase().includes(q)) &&
      (!district || h.district === district)
    );
    $("#resultsInfo").innerHTML = `Showing <strong>${list.length}</strong> facilities. Live capacity is not provided.`;
    $("#bedsGrid").innerHTML = list.map(hospitalCard).join("") || emptyState("No facilities match this search.");
  };
  ["searchInput", "districtFilter"].forEach(id => $(`#${id}`).addEventListener("input", render));
  render();
}

function renderEmergencyPage() {
  $("#emergencyHospitals").innerHTML = getHospitals().filter(h => h.emergency).slice(0, 4).map(hospitalCard).join("");
  const guides = {
    cpr: ["Call 102 immediately.", "Place the person flat on a firm surface.", "Push hard and fast in the center of the chest.", "Continue until professionals arrive."],
    bleeding: ["Apply firm pressure with clean cloth.", "Add more cloth if blood soaks through.", "Raise the injured area if safe.", "Do not remove deeply stuck objects."],
    stroke: ["Check face drooping.", "Check arm weakness.", "Listen for slurred speech.", "Note symptom start time and call 102."],
    burns: ["Cool with clean running water for 20 minutes.", "Remove tight items near the burn.", "Cover with clean cloth.", "Avoid toothpaste, oil, butter, or ice."]
  };
  const render = key => $("#guideContent").innerHTML = `<ol>${guides[key].map(item => `<li>${item}</li>`).join("")}</ol>`;
  $$(".guide-tab").forEach(tab => tab.addEventListener("click", () => {
    $$(".guide-tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    render(tab.dataset.guide);
  }));
  render("cpr");
}

function renderAssistantPage() {
  const results = $("#assistantResults");
  $("#symptomForm").addEventListener("submit", event => {
    event.preventDefault();
    const symptoms = $("#symptomsInput").value.trim();
    if (!symptoms) return;
    const result = analyzeSymptoms(symptoms);
    const hospitals = getHospitals().filter(h => h.specialties.includes(result.department)).slice(0, 2);
    const doctors = data.doctors.filter(d => d.specialty === result.department).slice(0, 2);
    results.hidden = false;
    results.innerHTML = `
      <div class="card dashboard-card assistant-plan">
        <div class="section-kicker">${result.urgency} · ${result.department}</div>
        <h2>${result.title}</h2>
        <p>${result.summary}</p>
        <p>${result.advice}</p>
        <div class="assistant-plan-grid">
          <div><strong>Suggested next steps</strong><ol>${result.steps.map(step => `<li>${step}</li>`).join("")}</ol></div>
          <div><strong>Get urgent help if</strong><ul>${result.redFlags.map(flag => `<li>${flag}</li>`).join("")}</ul></div>
        </div>
        <p class="meta">This self-built keyword guide is not a diagnosis. Recommendations use this sample directory only. Call 102 for severe, sudden, or worsening symptoms.</p>
      </div>
      <h3 style="margin-top:1rem">Hospitals for ${result.department}</h3>${hospitals.map(hospitalCard).join("") || emptyState("No matching hospital is listed in this sample directory.")}
      <h3 style="margin-top:1rem">Doctors for ${result.department}</h3>${doctors.map(doctorCard).join("") || emptyState("No matching doctor is listed in this sample directory.")}
    `;
    bindSaveButtons();
    revealOnScroll();
  });
}

function analyzeSymptoms(text) {
  const value = text.toLowerCase();
  const cases = [
    {
      match: /(chest pain|chest pressure|heart|cardiac|left arm|jaw pain|heavy sweating)/,
      title: "Possible heart or breathing emergency",
      urgency: "High urgency",
      department: "Cardiology",
      confidence: "High",
      summary: "Chest pressure, breathing difficulty, sweating, or pain spreading to arm or jaw should be treated seriously.",
      advice: "If symptoms are severe, sudden, or paired with breathlessness, call 102 immediately before travelling.",
      steps: ["Sit upright and avoid exertion.", "Call ambulance 102 if pain is severe or new.", "Keep current medicines and ID ready.", "Choose an emergency-ready hospital."],
      redFlags: ["Chest pain lasting more than 5 minutes", "Fainting or heavy sweating", "Blue lips or severe breathlessness"]
    },
    {
      match: /(stroke|seizure|weakness|speech|slur|face|confusion|migraine|headache|numb)/,
      title: "Possible neurological concern",
      urgency: "High urgency",
      department: "Neurology",
      confidence: "Medium-high",
      summary: "Sudden weakness, speech trouble, seizure, confusion, or severe headache needs fast evaluation.",
      advice: "Note the exact time symptoms started. For stroke-like signs, emergency care is time-sensitive.",
      steps: ["Check face, arm, and speech changes.", "Do not give food or water during confusion or seizure.", "Call 102 for sudden weakness or speech change.", "Bring prior prescriptions if available."],
      redFlags: ["One-sided weakness", "Repeated seizure", "Worst headache of life", "Loss of consciousness"]
    },
    {
      match: /(child|baby|infant|newborn|pediatric|pediatrics)/,
      title: "Child health concern",
      urgency: "Moderate to high urgency",
      department: "Pediatrics",
      confidence: "Medium",
      summary: "Children can worsen quickly, especially with fever, dehydration, breathing trouble, or unusual sleepiness.",
      advice: "Use pediatric care if the child is very young, dehydrated, breathing fast, or not responding normally.",
      steps: ["Check temperature and breathing.", "Offer small sips of fluid if awake and able.", "Track urine output and activity.", "Visit pediatric emergency care for red flags."],
      redFlags: ["Age under 3 months with fever", "Fast breathing", "No urine for 8 hours", "Unusual drowsiness"]
    },
    {
      match: /(liver|hepatitis|jaundice|yellow skin|yellow eyes)/,
      title: "Liver or digestive health concern",
      urgency: "Routine to moderate urgency",
      department: "Hepatology",
      confidence: "Medium",
      summary: "Liver-related symptoms need assessment by a qualified clinician; this text cannot determine the cause.",
      advice: "Seek prompt medical care for yellowing skin or eyes, severe abdominal pain, confusion, or worsening symptoms.",
      steps: ["Note when symptoms began.", "Bring current medicines and prior test results.", "Avoid starting new medicines without clinician advice.", "Contact a hospital to confirm the appropriate clinic."],
      redFlags: ["Confusion or fainting", "Severe abdominal pain", "Yellowing with fever", "Persistent vomiting"]
    },
    {
      match: /(severe breathlessness|difficulty breathing|shortness of breath|cannot breathe|blue lips|not able to breathe)/,
      title: "Possible breathing emergency",
      urgency: "High urgency",
      department: "Pulmonology",
      confidence: "High",
      summary: "Severe breathing difficulty can be an emergency and needs urgent professional assessment.",
      advice: "Call ambulance 102 immediately for severe breathing difficulty, blue lips, or confusion.",
      steps: ["Sit upright and avoid exertion.", "Call 102 for severe or worsening breathing difficulty.", "Use only prescribed rescue medication as directed.", "Keep current medicines and ID ready."],
      redFlags: ["Blue lips", "Cannot speak full sentences", "Confusion", "Worsening breathlessness"]
    },
    {
      match: /(eye|vision|redness|blur|glaucoma|retina|painful eye)/,
      title: "Eye or vision concern",
      urgency: "Moderate urgency",
      department: "Ophthalmology",
      confidence: "Medium",
      summary: "Eye pain, sudden blurred vision, redness with pain, or injury should be checked by an eye specialist.",
      advice: "Avoid rubbing the eye or using random drops. Sudden vision loss should be treated as urgent.",
      steps: ["Do not rub or press the eye.", "Use clean water only for chemical splash.", "Avoid contact lenses until checked.", "See ophthalmology if pain or vision change continues."],
      redFlags: ["Sudden vision loss", "Chemical injury", "Severe eye pain", "Light sensitivity after injury"]
    },
    {
      match: /(bone|joint|fracture|fall|injury|swelling|sprain|back pain)/,
      title: "Injury or bone/joint concern",
      urgency: "Moderate urgency",
      department: "Orthopedics",
      confidence: "Medium",
      summary: "Falls, deformity, swelling, or inability to bear weight may need imaging and orthopedic review.",
      advice: "Keep the injured part still. Seek urgent care for deformity, severe pain, numbness, or open wounds.",
      steps: ["Rest and immobilize the area.", "Use a cold pack wrapped in cloth.", "Avoid forceful movement.", "Visit emergency care if walking or movement is not possible."],
      redFlags: ["Visible deformity", "Numbness", "Open wound near fracture", "Severe back pain after fall"]
    },
    {
      match: /(cough|asthma|lung|wheeze|oxygen|pneumonia|breathless)/,
      title: "Breathing or lung concern",
      urgency: "Moderate to high urgency",
      department: "Pulmonology",
      confidence: "Medium",
      summary: "Cough with wheeze, asthma symptoms, or low oxygen signs should be assessed quickly.",
      advice: "Use prescribed inhalers if available. Severe breathlessness, blue lips, or confusion needs emergency help.",
      steps: ["Sit upright and loosen tight clothing.", "Use prescribed inhaler only as directed.", "Avoid smoke or dust exposure.", "Call 102 if breathing is severe or worsening."],
      redFlags: ["Blue lips", "Cannot speak full sentences", "Confusion", "Severe chest tightness"]
    },
    {
      match: /(ear|nose|throat|tonsil|sinus|hearing|voice)/,
      title: "ENT concern",
      urgency: "Routine to moderate urgency",
      department: "ENT",
      confidence: "Medium",
      summary: "Ear, nose, throat, sinus, hearing, or voice symptoms usually need ENT review if persistent or painful.",
      advice: "Avoid putting objects or oil into the ear. Seek care sooner for breathing/swallowing trouble.",
      steps: ["Drink warm fluids if throat irritation is mild.", "Avoid self-cleaning deep inside the ear.", "Track fever and pain.", "Book ENT review if symptoms persist."],
      redFlags: ["Difficulty breathing", "Trouble swallowing saliva", "Blood from ear", "Sudden hearing loss"]
    },
    {
      match: /(fever|vomit|diarrhea|stomach|diabetes|bp|weak|dizzy|body pain|infection)/,
      title: "General medicine concern",
      urgency: "Routine to moderate urgency",
      department: "General Medicine",
      confidence: "Medium",
      summary: "Fever, stomach issues, dizziness, blood pressure, diabetes, or body pain can start with general medicine care.",
      advice: "Hydrate, rest, and seek care if symptoms are worsening, persistent, or paired with red flags.",
      steps: ["Record temperature and symptom duration.", "Drink fluids if able.", "Avoid unnecessary antibiotics.", "Book general medicine review if not improving."],
      redFlags: ["Fainting", "Persistent high fever", "Blood in vomit or stool", "Severe dehydration"]
    }
  ];
  return cases.find(item => item.match.test(value)) || {
    title: "General symptom check",
    urgency: "Routine to moderate urgency",
    department: "General Medicine",
    confidence: "Low-medium",
    summary: "I could not match a specific pattern, so general medicine is the safest starting point in this demo.",
    advice: "If symptoms are severe, sudden, or worsening, use emergency care instead of waiting.",
    steps: ["Write down symptoms and when they started.", "Check temperature if feverish.", "Stay hydrated if safe.", "Book a general medicine consultation."],
    redFlags: ["Fainting", "Severe pain", "Breathing difficulty", "Confusion"]
  };
}

function renderAppointmentsPage() {
  if (!requireAuth("Please login to continue.")) return;
  const hospitalSelect = $("#bookingHospital");
  const departmentSelect = $("#bookingDepartment");
  const doctorSelect = $("#bookingDoctor");
  hospitalSelect.innerHTML = data.hospitals.map(h => `<option>${h.name}</option>`).join("");
  departmentSelect.innerHTML = data.categories.map(c => `<option>${c.department}</option>`).join("");
  const params = new URLSearchParams(location.search);
  const selectedDoctor = data.doctors.find(d => d.id === Number(params.get("doctor")));
  const selectedHospital = params.get("hospital");
  function syncDoctors() {
    const department = departmentSelect.value;
    const hospital = hospitalSelect.value;
    const doctors = data.doctors.filter(d => d.specialty === department && d.hospital === hospital);
    doctorSelect.innerHTML = `<option value="">No specific doctor</option>${doctors.map(d => `<option value="${d.id}">${d.name} - ${d.hospital}</option>`).join("")}`;
  }
  departmentSelect.addEventListener("input", syncDoctors);
  hospitalSelect.addEventListener("input", syncDoctors);
  if (selectedDoctor) {
    departmentSelect.value = selectedDoctor.specialty;
    hospitalSelect.value = selectedDoctor.hospital;
  } else if (selectedHospital) {
    hospitalSelect.value = selectedHospital;
  }
  syncDoctors();
  if (selectedDoctor) doctorSelect.value = selectedDoctor.id;
  $("#bookingForm").addEventListener("submit", event => {
    event.preventDefault();
    if (!requireAuth("Please login to continue.")) return;
    const doctor = data.doctors.find(d => d.id === Number(doctorSelect.value));
    const booking = {
      id: Date.now(),
      hospital: hospitalSelect.value,
      department: departmentSelect.value,
      doctor: doctor?.name || "Not specified",
      date: $("#bookingDate").value,
      status: "Request only - not confirmed"
    };
    const all = JSON.parse(localStorage.getItem(store.appointments) || "[]");
    all.unshift(booking);
    localStorage.setItem(store.appointments, JSON.stringify(all));
    $("#bookingConfirmation").innerHTML = `
      <div class="card dashboard-card">
        <div class="section-kicker">Booking confirmation</div>
        <h2>Appointment requested</h2>
        <p>${booking.doctor} at ${booking.hospital} for ${booking.department} on ${booking.date}. ${booking.status}. Contact the hospital directly to confirm.</p>
        <a class="btn btn-primary" href="dashboard.html">View dashboard</a>
      </div>
    `;
    revealOnScroll();
    toast("Appointment request created");
  });
}

function renderDashboardPage() {
  if (!requireAuth("Please login to continue.")) return;
  const session = JSON.parse(localStorage.getItem(store.session) || "null");
  const appointments = JSON.parse(localStorage.getItem(store.appointments) || "[]");
  const savedHospitalIds = JSON.parse(localStorage.getItem(store.savedHospitals) || "[]");
  const savedDoctorIds = JSON.parse(localStorage.getItem(store.savedDoctors) || "[]");
  $("#dashboardRoot").innerHTML = `
    <div class="dashboard-grid">
      <section class="card dashboard-card"><div class="section-kicker">Profile</div><h2>${session ? session.name : "Guest user"}</h2><p>${session ? (session.roleLabel || session.role) : "Create an account to personalize MediCare."}</p></section>
      <section class="card dashboard-card"><div class="stat-value">${savedHospitalIds.length}</div><div class="stat-label">Saved hospitals</div></section>
      <section class="card dashboard-card"><div class="stat-value">${savedDoctorIds.length}</div><div class="stat-label">Saved doctors</div></section>
      <section class="card dashboard-card"><div class="stat-value">${appointments.length}</div><div class="stat-label">Appointments</div></section>
    </div>
    <div class="cards-grid" style="margin-top:1rem">
      <section class="card dashboard-card"><h3>Appointment requests</h3>${appointments.map(a => `<p><strong>${a.doctor}</strong><br>${a.hospital} - ${a.department} - ${a.date}<br><span class="badge badge-amber">${a.status}</span></p>`).join("") || "<p>No requests yet.</p>"}</section>
      <section class="card dashboard-card"><h3>Emergency contacts</h3><p>Ambulance: <strong>102</strong><br>Police: <strong>100</strong><br>Traffic Police: <strong>103</strong></p></section>
      <section class="card dashboard-card"><h3>Health preferences</h3><p>Preferred language: Nepali / English<br>Priority: nearest emergency hospital<br>Saved specialty: General Medicine</p></section>
    </div>
  `;
}

function renderAdminPage() {
  if (!requireAdmin()) return;
  $("#adminStats").innerHTML = [
    ["Source-linked hospitals", data.hospitals.length],
    ["Source-linked clinicians", data.doctors.length],
    ["Appointment requests", JSON.parse(localStorage.getItem(store.appointments) || "[]").length]
  ].map(([label, value]) => `<div class="card stat-card"><div class="stat-value">${value}</div><div class="stat-label">${label}</div></div>`).join("");
  $("#adminBeds").innerHTML = `<div class="card dashboard-card"><h3>Capacity data not published</h3><p>MediCare does not collect or display live bed counts, availability, ratings, fees, or appointment schedules without a verified source.</p></div>`;
}

function bindSaveButtons() {
  $$("[data-save-hospital]").forEach(button => button.addEventListener("click", () => saveItem(store.savedHospitals, Number(button.dataset.saveHospital), "Hospital saved")));
  $$("[data-save-doctor]").forEach(button => button.addEventListener("click", () => saveItem(store.savedDoctors, Number(button.dataset.saveDoctor), "Doctor saved")));
}

function saveItem(key, id, message) {
  if (!requireAuth("Please login to continue.")) return;
  const all = JSON.parse(localStorage.getItem(key) || "[]");
  if (!all.includes(id)) all.push(id);
  localStorage.setItem(key, JSON.stringify(all));
  toast(message);
}

function shareLocation() {
  if (!navigator.geolocation) {
    toast("Location sharing is not supported.");
    return;
  }
  navigator.geolocation.getCurrentPosition(pos => {
    const text = `Emergency location: https://www.google.com/maps/search/?api=1&query=${pos.coords.latitude},${pos.coords.longitude}`;
    if (navigator.share) navigator.share({ title: "MediCare emergency location", text });
    navigator.clipboard?.writeText(text);
    toast("Emergency location copied for sharing");
  }, () => toast("Location permission was not granted."));
}

function emptyState(text) {
  return `<div class="card feature-card"><h3>No results</h3><p>${text}</p></div>`;
}

function toast(text) {
  let stack = $(".toast-stack");
  if (!stack) {
    stack = document.createElement("div");
    stack.className = "toast-stack";
    document.body.appendChild(stack);
  }
  const item = document.createElement("div");
  item.className = "toast";
  item.textContent = text;
  stack.appendChild(item);
  setTimeout(() => item.remove(), 2800);
}

