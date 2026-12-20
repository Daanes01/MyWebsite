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

// Vibration wave: sum of two sine waves, drawn as an SVG path
const wave = document.getElementById("wave");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function drawWave(t) {
  let d = "";
  for (let x = 0; x <= 400; x += 4) {
    const y = 80 + 28 * Math.sin(x / 18 + t) + 12 * Math.sin(x / 5 + t * 3);
    d += (x === 0 ? "M" : "L") + x + " " + y.toFixed(1);
  }
  wave.setAttribute("d", d);
}
if (reduceMotion) {
  drawWave(0);
} else {
  (function loop(ms) { drawWave(ms / 700); requestAnimationFrame(loop); })(0);
}
