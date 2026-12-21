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
  fadeOut: 0.025     // how slowly the vibration fades: smaller = slower
};

let mouseX = 200;
let mouseY = 80;
let shake = 0;   // 0 = calm, 1 = full vibration
let target = 0;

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
  const t = ms / WAVE.speed;
  let d = "";
  for (let x = 0; x <= 400; x += 2) {
    let y = 80 + WAVE.swing * Math.sin(x / 22 + t) + WAVE.ripple * Math.sin(x / 7 + t * 2.3);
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
    requestAnimationFrame(loop);
  })(0);
}
