// ^ Write your JavaScript code here
/* ==========================================================
   Portfolio — assets/js/index.js
   1) Active nav link on scroll
   2) Dark / Light theme switch
   3) Portfolio filter (tabs)
   4) Testimonials carousel
   5) Settings sidebar (fonts + theme colors)
   6) Scroll-to-top button
   ========================================================== */

/* ---------- Shared helpers ---------- */
const root = document.documentElement;
const isRtl = root.dir === "rtl";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// localStorage wrapper: never throws (private mode / blocked storage)
const storage = {
  get(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* storage not available */
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* storage not available */
    }
  },
};

/* ==========================================================
   1) Active nav link based on scroll position
   ========================================================== */
const header = document.getElementById("header");
const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
// each link -> the section it points to (same order as the links)
const navSections = Array.from(navLinks).map((link) => document.querySelector(link.getAttribute("href")));

function updateActiveLink() {
  const offset = header.offsetHeight + 40; // a section is "current" once its top passes this line
  let currentIndex = 0;

  navSections.forEach((section, i) => {
    if (section && section.getBoundingClientRect().top <= offset) {
      currentIndex = i;
    }
  });

  navLinks.forEach((link, i) => {
    link.classList.toggle("active", i === currentIndex);
  });
}

/* ==========================================================
   2) Dark / Light theme
   ========================================================== */
const themeBtn = document.getElementById("theme-toggle-button");

function applyTheme(theme) {
  const isDark = theme === "dark";
  root.classList.toggle("dark", isDark);
  themeBtn.setAttribute("aria-pressed", isDark);
}

themeBtn.addEventListener("click", () => {
  const nextTheme = root.classList.contains("dark") ? "light" : "dark";
  applyTheme(nextTheme);
  storage.set("theme", nextTheme);
});

// first load: saved choice, otherwise keep whatever the HTML starts with (dark)
applyTheme(storage.get("theme") || (root.classList.contains("dark") ? "dark" : "light"));

/* ==========================================================
   3) Portfolio filter (tabs)
   ========================================================== */
const filterButtons = document.querySelectorAll(".portfolio-filter");
const portfolioItems = document.querySelectorAll(".portfolio-item");

// classes that differ between the active and the inactive tab button
const FILTER_ACTIVE = [
  "bg-linear-to-r",
  "from-primary",
  "to-secondary",
  "text-white",
  "hover:shadow-lg",
  "hover:shadow-primary/50",
];
const FILTER_INACTIVE = [
  "bg-white",
  "dark:bg-slate-800",
  "text-slate-600",
  "dark:text-slate-300",
  "hover:bg-slate-100",
  "dark:hover:bg-slate-700",
  "border",
  "border-slate-300",
  "dark:border-slate-700",
];

function setActiveFilter(activeBtn) {
  filterButtons.forEach((btn) => {
    const isActive = btn === activeBtn;
    btn.classList.remove(...(isActive ? FILTER_INACTIVE : FILTER_ACTIVE));
    btn.classList.add(...(isActive ? FILTER_ACTIVE : FILTER_INACTIVE));
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-pressed", isActive);
  });
}

function filterItems(category) {
  portfolioItems.forEach((item) => {
    const show = category === "all" || item.dataset.category === category;
    item.classList.toggle("hidden", !show);

    if (show && !reduceMotion) {
      item.animate(
        [
          { opacity: 0, transform: "scale(0.95)" },
          { opacity: 1, transform: "scale(1)" },
        ],
        { duration: 300, easing: "ease-out" },
      );
    }
  });
}

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    setActiveFilter(btn);
    filterItems(btn.dataset.filter);
  });
});

/* ==========================================================
   4) Testimonials carousel
   ========================================================== */
const track = document.getElementById("testimonials-carousel");
const cards = track.querySelectorAll(".testimonial-card");
const prevBtn = document.getElementById("prev-testimonial");
const nextBtn = document.getElementById("next-testimonial");
const indicatorsWrap = document.querySelector(".carousel-indicator").parentElement;

const AUTOPLAY_DELAY = 5000;
let currentIndex = 0;
let autoplayId = null;

// same breakpoints as the card widths in the HTML: w-full / sm:w-1/2 / lg:w-1/3
function getVisibleCount() {
  if (window.matchMedia("(min-width: 64rem)").matches) return 3;
  if (window.matchMedia("(min-width: 40rem)").matches) return 2;
  return 1;
}

function getMaxIndex() {
  return cards.length - getVisibleCount();
}

// number of dots depends on how many cards fit on screen, so we build them in JS
function renderIndicators() {
  indicatorsWrap.innerHTML = "";
  for (let i = 0; i <= getMaxIndex(); i++) {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className =
      "carousel-indicator w-3 h-3 rounded-full transition-all duration-300 hover:scale-125 cursor-pointer";
    dot.dataset.index = i;
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", `التوصية ${i + 1}`);
    indicatorsWrap.appendChild(dot);
  }
}

function updateIndicators() {
  indicatorsWrap.querySelectorAll(".carousel-indicator").forEach((dot, i) => {
    const isActive = i === currentIndex;
    dot.classList.toggle("bg-accent", isActive);
    dot.classList.toggle("bg-slate-400", !isActive);
    dot.classList.toggle("dark:bg-slate-600", !isActive);
    dot.setAttribute("aria-selected", isActive);
  });
}

function goTo(index) {
  currentIndex = Math.min(Math.max(index, 0), getMaxIndex()); // clamp between 0 and max
  const step = 100 / getVisibleCount(); // one card width, as % of the track width
  // RTL: the first card is on the right and the rest overflow to the left,
  // so to reveal them we move the track to the RIGHT (positive X)
  const direction = isRtl ? 1 : -1;
  track.style.transform = `translateX(${direction * currentIndex * step}%)`;
  updateIndicators();
}

function showNext() {
  goTo(currentIndex >= getMaxIndex() ? 0 : currentIndex + 1);
}

function showPrev() {
  goTo(currentIndex <= 0 ? getMaxIndex() : currentIndex - 1);
}

function stopAutoplay() {
  clearInterval(autoplayId);
}

function startAutoplay() {
  if (reduceMotion) return;
  stopAutoplay();
  autoplayId = setInterval(showNext, AUTOPLAY_DELAY);
}

nextBtn.addEventListener("click", () => {
  showNext();
  startAutoplay(); // restart the timer after a manual move
});

prevBtn.addEventListener("click", () => {
  showPrev();
  startAutoplay();
});

indicatorsWrap.addEventListener("click", (e) => {
  const dot = e.target.closest(".carousel-indicator");
  if (!dot) return;
  goTo(Number(dot.dataset.index));
  startAutoplay();
});

// pause while the mouse is over the cards
track.addEventListener("mouseenter", stopAutoplay);
track.addEventListener("mouseleave", startAutoplay);

// swipe support (arrow buttons are hidden on mobile)
let touchStartX = 0;
track.addEventListener(
  "touchstart",
  (e) => {
    touchStartX = e.touches[0].clientX;
    stopAutoplay();
  },
  { passive: true },
);
track.addEventListener(
  "touchend",
  (e) => {
    const diff = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(diff) > 50) {
      const swipedRight = diff > 0;
      // RTL: swiping right drags the track right -> reveals the next cards
      swipedRight === isRtl ? showNext() : showPrev();
    }
    startAutoplay();
  },
  { passive: true },
);

window.addEventListener("resize", () => {
  if (getMaxIndex() + 1 !== indicatorsWrap.children.length) renderIndicators();
  goTo(currentIndex);
});

renderIndicators();
goTo(0);
startAutoplay();

/* ==========================================================
   5) Settings sidebar (fonts + theme colors)
   ========================================================== */
const settingsToggle = document.getElementById("settings-toggle");
const settingsSidebar = document.getElementById("settings-sidebar");
const closeSettingsBtn = document.getElementById("close-settings");
const resetBtn = document.getElementById("reset-settings");
const fontOptions = document.querySelectorAll(".font-option");
const colorsGrid = document.getElementById("theme-colors-grid");

/* --- open / close --- */
settingsSidebar.inert = true; // closed sidebar must not be reachable with Tab

function isSettingsOpen() {
  return !settingsSidebar.classList.contains("translate-x-full");
}

function openSettings() {
  settingsSidebar.classList.remove("translate-x-full");
  settingsSidebar.inert = false;
  settingsSidebar.setAttribute("aria-hidden", "false");
  settingsToggle.setAttribute("aria-expanded", "true");
  settingsToggle.classList.add("hidden"); // the gear would cover the sidebar content
  closeSettingsBtn.focus();
}

function closeSettings() {
  settingsToggle.classList.remove("hidden");
  settingsToggle.setAttribute("aria-expanded", "false");
  settingsToggle.focus(); // move focus out BEFORE hiding the sidebar
  settingsSidebar.classList.add("translate-x-full");
  settingsSidebar.inert = true;
  settingsSidebar.setAttribute("aria-hidden", "true");
}

settingsToggle.addEventListener("click", openSettings);
closeSettingsBtn.addEventListener("click", closeSettings);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && isSettingsOpen()) closeSettings();
});

document.addEventListener("click", (e) => {
  if (isSettingsOpen() && !settingsSidebar.contains(e.target) && !settingsToggle.contains(e.target)) {
    closeSettings();
  }
});

/* --- fonts --- */
const FONTS = ["alexandria", "tajawal", "cairo"];
const DEFAULT_FONT = "tajawal";

function applyFont(name) {
  FONTS.forEach((f) => document.body.classList.remove(`font-${f}`));
  document.body.classList.add(`font-${name}`);

  fontOptions.forEach((btn) => {
    const isActive = btn.dataset.font === name;
    btn.classList.toggle("active", isActive); // shows the check icon (group-[.active])
    btn.setAttribute("aria-checked", isActive);
  });
}

fontOptions.forEach((btn) => {
  btn.addEventListener("click", () => {
    applyFont(btn.dataset.font);
    storage.set("font", btn.dataset.font);
  });
});

/* --- theme colors --- */
const COLOR_THEMES = [
  { name: "نيلي", primary: "#6366f1", secondary: "#8b5cf6", accent: "#a855f7" }, // default
  { name: "بنفسجي", primary: "#7c3aed", secondary: "#6366f1", accent: "#ec4899" },
  { name: "فوشيا", primary: "#d946ef", secondary: "#a855f7", accent: "#ec4899" },
  { name: "وردي", primary: "#f43f5e", secondary: "#ec4899", accent: "#f97316" },
  { name: "برتقالي", primary: "#f97316", secondary: "#f59e0b", accent: "#ef4444" },
  { name: "أخضر", primary: "#10b981", secondary: "#14b8a6", accent: "#22c55e" },
  { name: "سماوي", primary: "#06b6d4", secondary: "#0ea5e9", accent: "#8b5cf6" },
  { name: "أزرق", primary: "#0ea5e9", secondary: "#3b82f6", accent: "#06b6d4" },
];

const SWATCH_ACTIVE = ["ring-2", "ring-primary", "ring-offset-2", "ring-offset-white", "dark:ring-offset-slate-900"];
const swatches = [];

function buildSwatches() {
  COLOR_THEMES.forEach((theme, i) => {
    const swatch = document.createElement("button");
    swatch.type = "button";
    swatch.className =
      "w-12 h-12 mx-auto rounded-full cursor-pointer shadow-md transition-all duration-300 hover:scale-110";
    swatch.style.background = `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`;
    swatch.setAttribute("aria-label", theme.name);
    swatch.setAttribute("aria-pressed", "false");

    swatch.addEventListener("click", () => {
      applyColorTheme(i);
      storage.set("colorTheme", i);
    });

    colorsGrid.appendChild(swatch);
    swatches.push(swatch);
  });
}

function applyColorTheme(index) {
  const theme = COLOR_THEMES[index] || COLOR_THEMES[0];

  // the compiled Tailwind CSS reads these variables (bg-primary, text-secondary, ...)
  root.style.setProperty("--color-primary", theme.primary);
  root.style.setProperty("--color-secondary", theme.secondary);
  root.style.setProperty("--color-accent", theme.accent);

  swatches.forEach((swatch, i) => {
    const isActive = COLOR_THEMES[i] === theme;
    swatch.classList.toggle("is-active", isActive);
    SWATCH_ACTIVE.forEach((cls) => swatch.classList.toggle(cls, isActive));
    swatch.setAttribute("aria-pressed", isActive);
  });
}

/* --- reset (fonts + colors only) --- */
resetBtn.addEventListener("click", () => {
  storage.remove("font");
  storage.remove("colorTheme");
  applyFont(DEFAULT_FONT);
  applyColorTheme(0);
});

/* --- restore saved settings on load --- */
buildSwatches();
const savedFont = storage.get("font");
applyFont(FONTS.includes(savedFont) ? savedFont : DEFAULT_FONT);
applyColorTheme(Number(storage.get("colorTheme")) || 0);

/* ==========================================================
   6) Scroll-to-top button
   ========================================================== */
const scrollTopBtn = document.getElementById("scroll-to-top");

function toggleScrollTopButton() {
  const show = window.scrollY > 400;
  scrollTopBtn.classList.toggle("opacity-0", !show);
  scrollTopBtn.classList.toggle("invisible", !show);
  scrollTopBtn.classList.toggle("opacity-100", show);
  scrollTopBtn.classList.toggle("visible", show);
}

scrollTopBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* ==========================================================
   One scroll listener for (1) and (6)
   ========================================================== */
function onScroll() {
  updateActiveLink();
  toggleScrollTopButton();
}

window.addEventListener("scroll", onScroll, { passive: true });
onScroll(); // set the correct state on first load
