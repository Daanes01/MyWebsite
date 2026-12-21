// Mobile menu
const menuBtn = document.querySelector(".menu-btn");
const nav = document.getElementById("nav");
menuBtn.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
});
nav.addEventListener("click", (e) => {
  if (e.target.tagName === "A") {
    nav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", false);
  }
});

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Highlight the nav link of the section on screen
const links = document.querySelectorAll("nav a");
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + entry.target.id));
    }
  });
}, { rootMargin: "-40% 0px -55% 0px" });
document.querySelectorAll("main section[id]").forEach((s) => observer.observe(s));

// Vibration wave (live background of the first screen)
const wave = document.getElementById("wave");
const hero = document.querySelector(".hero");
const svg = wave.ownerSVGElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Easy settings you can edit
const WAVE = {
  speed: 1800,       // slow gentle movement: bigger number = slower
  swing: 26,         // height of the big wave
  ripple: 10,        // height of the small ripples
  shakeSize: 14,     // how strong the vibration is when the cursor touches the line
  shakeRadius: 60,   // how far from the line the cursor starts to shake it
  fadeOut: 0.025,    // how slowly the vibration fades: smaller = slower
  pixelSize: 3.2,    // size of each pixel in the theme-switch explosion
  explodeMs: 700,    // how long the pixels fly apart
  returnMs: 1000     // how long they take to come back and form the wave
};

let mouseX = 200;
let mouseY = 80;
let shake = 0;   // 0 = calm, 1 = full vibration
let target = 0;
let lastMs = 0;

const NS = "http://www.w3.org/2000/svg";
const pixelGroup = document.createElementNS(NS, "g");
pixelGroup.setAttribute("class", "pixels");
pixelGroup.style.display = "none";
svg.appendChild(pixelGroup);
let pixels = [];
let burstState = null; // null, "explode" or "return"
let burstT0 = 0;

function waveY(x, ms) {
  const t = ms / WAVE.speed;
  return 80 + WAVE.swing * Math.sin(x / 22 + t) + WAVE.ripple * Math.sin(x / 7 + t * 2.3);
}
function wake(e) {
  const m = svg.getScreenCTM();
  if (!m) return;
  const pt = svg.createSVGPoint();
  pt.x = e.clientX;
  pt.y = e.clientY;
  const p = pt.matrixTransform(m.inverse());
  mouseX = p.x;
  mouseY = p.y;
  target = 1;
}
function drawWave(ms) {
  let d = "";
  for (let x = 0; x <= 400; x += 2) {
    let y = waveY(x, ms);
    if (shake > 0.01) {
      // the closer the cursor is to this point of the line, the stronger it vibrates
      const dx = x - mouseX;
      const dy = y - mouseY;
      const near = Math.exp(-(dx * dx + dy * dy) / (WAVE.shakeRadius * WAVE.shakeRadius));
      y += WAVE.shakeSize * shake * near * Math.sin(x * 0.9 + ms * 0.09);
    }
    d += (x === 0 ? "M" : "L") + x + " " + y.toFixed(1);
  }
  wave.setAttribute("d", d);
}

// Theme switch effect: the wave explodes into pixels, then the pixels return and merge into the wave
function startBurst(ms) {
  pixelGroup.replaceChildren();
  pixels = [];
  for (let x = 0; x <= 400; x += 5) {
    const rect = document.createElementNS(NS, "rect");
    rect.setAttribute("width", WAVE.pixelSize);
    rect.setAttribute("height", WAVE.pixelSize);
    pixelGroup.appendChild(rect);
    pixels.push({
      rect, tx: x, x: x, y: waveY(x, ms), sx: 0, sy: 0,
      vx: (x - 200) * 0.9 + (Math.random() - 0.5) * 140,
      vy: (Math.random() - 0.5) * 320
    });
  }
  burstState = "explode";
  burstT0 = ms;
  target = 0;
  pixelGroup.style.display = "";
  pixelGroup.style.opacity = 1;
  wave.style.opacity = 0;
}
function updateBurst(ms) {
  if (!burstState) return;
  const dt = Math.min((ms - lastMs) / 1000, 0.05);
  if (burstState === "explode") {
    const drag = Math.pow(0.05, dt);
    pixels.forEach((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= drag;
      p.vy *= drag;
    });
    if (ms - burstT0 >= WAVE.explodeMs) {
      burstState = "return";
      burstT0 = ms;
      pixels.forEach((p) => { p.sx = p.x; p.sy = p.y; });
    }
  } else {
    const k = Math.min((ms - burstT0) / WAVE.returnMs, 1);
    const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    pixels.forEach((p) => {
      p.x = p.sx + (p.tx - p.sx) * e;
      p.y = p.sy + (waveY(p.tx, ms) - p.sy) * e;
    });
    const f = k > 0.8 ? (k - 0.8) / 0.2 : 0;
    wave.style.opacity = f;
    pixelGroup.style.opacity = 1 - f;
    if (k >= 1) {
      burstState = null;
      pixelGroup.style.display = "none";
      wave.style.opacity = "";
    }
  }
  pixels.forEach((p) => {
    p.rect.setAttribute("x", (p.x - WAVE.pixelSize / 2).toFixed(1));
    p.rect.setAttribute("y", (p.y - WAVE.pixelSize / 2).toFixed(1));
  });
}

if (reduceMotion) {
  drawWave(0);
} else {
  hero.addEventListener("pointermove", wake);
  hero.addEventListener("pointerdown", wake);
  hero.addEventListener("pointerleave", () => { target = 0; });
  ["pointerup", "pointercancel"].forEach((name) =>
    hero.addEventListener(name, (e) => { if (e.pointerType !== "mouse") target = 0; })
  );
  (function loop(ms) {
    shake += (target - shake) * (target > shake ? 0.2 : WAVE.fadeOut);
    drawWave(ms);
    updateBurst(ms);
    lastMs = ms;
    requestAnimationFrame(loop);
  })(0);
}

// Light / dark mode switch
const root = document.documentElement;
const toggle = document.querySelector(".theme-toggle");
const themeMeta = document.querySelector('meta[name="theme-color"]');
function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  toggle.setAttribute("aria-checked", theme === "dark");
  if (themeMeta) themeMeta.content = theme === "dark" ? "#141414" : "#ebebeb";
}
applyTheme(root.getAttribute("data-theme") === "dark" ? "dark" : "light");
toggle.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
  try { localStorage.setItem("theme", next); } catch (err) {}
  if (!reduceMotion) startBurst(performance.now());
});
// Follow the device setting until the visitor chooses a theme themselves
window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
  let saved = null;
  try { saved = localStorage.getItem("theme"); } catch (err) {}
  if (!saved) applyTheme(e.matches ? "dark" : "light");
});
