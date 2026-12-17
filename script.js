/* ===== SETTINGS: paste your photo URLs here (between the quotes) ===== */
const HERO_BG_URL      = "";  // banner background photo of the couple
const COUPLE_PHOTO_URL = "";  // optional arch-shaped photo in "Our Families"
const MARRIAGE_DATE    = "2026-12-31T10:30:00+05:30";
/* ===================================================================== */

const $ = id => document.getElementById(id);
const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const r = (a, b) => a + Math.random() * (b - a);
const url = u => 'url("' + u.replace(/"/g, "%22") + '")';

if (HERO_BG_URL) $("hero-bg").style.backgroundImage = url(HERO_BG_URL);
if (COUPLE_PHOTO_URL) { const a = $("arch"); a.style.backgroundImage = url(COUPLE_PHOTO_URL); a.style.display = "block"; }

/* bunting flags */
for (let i = 0; i < 17; i++) {
  const f = document.createElement("i"); f.className = "flag";
  f.style.animationDelay = -r(0, 3) + "s"; $("bunting").appendChild(f);
}

/* envelope intro */
$("openBtn").addEventListener("click", () => {
  $("openBtn").disabled = true; $("env").classList.add("opening");
  setTimeout(() => { document.body.classList.add("open"); burst(innerWidth / 2, innerHeight / 2, 26); }, 1100);
});
$("openBtn").focus({ preventScroll: true });

/* animated names */
let n = 0;
document.querySelectorAll(".names .w[data-t]").forEach(w => {
  const s = document.createElement("span"); s.className = "l"; s.style.setProperty("--i", n++);
  s.textContent = w.dataset.t; w.appendChild(s);
});

/* floating hearts, petals, sparkles */
(function () {
  if (rm) return;
  const fx = $("fx"), cols = ["#a8325a", "#d9708f", "#c8963e", "#e8a0b0", "#7a1f3d"];
  const add = (cls, txt, i) => {
    const e = document.createElement("span"); e.className = cls; e.textContent = txt;
    e.style.left = r(0, 98) + "%"; e.style.fontSize = r(12, 28) + "px"; e.style.color = cols[i % cols.length];
    e.style.setProperty("--sw", r(-60, 60) + "px");
    e.style.animationDuration = r(11, 20) + "s"; e.style.animationDelay = r(0, 14) + "s"; fx.appendChild(e);
  };
  for (let i = 0; i < 14; i++) add("heart", "♥", i);
  for (let i = 0; i < 12; i++) add("petal", i % 2 ? "❀" : "✿", i);
  for (let i = 0; i < 18; i++) {
    const s = document.createElement("span"); s.className = "spark"; s.textContent = "✦";
    s.style.left = r(0, 98) + "%"; s.style.top = r(0, 96) + "%"; s.style.fontSize = r(10, 20) + "px";
    s.style.animationDuration = r(3, 6) + "s"; s.style.animationDelay = r(0, 6) + "s"; fx.appendChild(s);
  }
})();

/* sparkle trail + heart bursts */
function puff(x, y, ch, big) {
  const e = document.createElement("span"); e.className = "trail"; e.textContent = ch;
  e.style.left = x + "px"; e.style.top = y + "px"; e.style.fontSize = r(10, big ? 30 : 18) + "px";
  e.style.color = ["#a8325a", "#c8963e", "#d9708f", "#7a1f3d"][Math.floor(r(0, 4))];
  e.style.setProperty("--dx", r(-70, 70) + "px"); e.style.setProperty("--dy", r(big ? -110 : -40, 30) + "px");
  document.body.appendChild(e); setTimeout(() => e.remove(), 950);
}
function burst(x, y, k) { if (!rm) for (let i = 0; i < k; i++) puff(x, y, i % 3 ? "♥" : "✦", true); }
let lastT = 0;
addEventListener("pointermove", e => {
  if (rm || e.pointerType === "touch" || e.target.id === "cv") return;
  const t = performance.now(); if (t - lastT < 60) return; lastT = t; puff(e.clientX, e.clientY, "✦", false);
});
addEventListener("pointerdown", e => { if (e.target.id !== "cv" && e.target.id !== "openBtn") burst(e.clientX, e.clientY, 9); });

/* scroll reveal + active nav link */
const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); rv.unobserve(e.target); } }), { threshold: .15 });
document.querySelectorAll(".rv").forEach((el, i) => { el.style.transitionDelay = (i % 3) * .12 + "s"; rv.observe(el); });
const links = [...document.querySelectorAll("nav a")];
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
}), { rootMargin: "-45% 0px -50% 0px" });
document.querySelectorAll("section[id]").forEach(s => spy.observe(s));

/* countdown */
(function () {
  const t = new Date(MARRIAGE_DATE).getTime(), pad = v => String(v).padStart(2, "0");
  function tick() {
    const s = Math.max(0, Math.floor((t - Date.now()) / 1000));
    $("cd").textContent = Math.floor(s / 86400); $("ch").textContent = pad(Math.floor(s % 86400 / 3600));
    $("cm").textContent = pad(Math.floor(s % 3600 / 60)); $("cs").textContent = pad(s % 60);
  }
  tick(); setInterval(tick, 1000);
})();

/* ===== game: Catch the Love ===== */
(function () {
  const cv = $("cv"), c = cv.getContext("2d"), W = 560, H = 420, DUR = 30;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
  let best = 0; try { best = +localStorage.getItem("ja-best") || 0; } catch (e) {}
  $("best").textContent = best;
  let run = false, score = 0, left = DUR, hs = [], ps = [], bx = W / 2, tx = W / 2, spawn = 0, last = 0, shake = 0, keys = {}, combo = 0;

  function heart(x, y, s, col, rot) {
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s / 20, s / 20); c.fillStyle = col; c.beginPath();
    c.moveTo(0, 8); c.bezierCurveTo(-22, -8, -10, -22, 0, -9); c.bezierCurveTo(10, -22, 22, -8, 0, 8); c.fill(); c.restore();
  }
  function cloud(x, y, s) {
    c.fillStyle = "#8d7a96"; c.beginPath();
    c.arc(x - s * .5, y, s * .45, 0, 7); c.arc(x, y - s * .25, s * .55, 0, 7); c.arc(x + s * .5, y, s * .45, 0, 7); c.fill();
    c.fillStyle = "#fff"; c.fillRect(x - 8, y + s * .1, 3, 4); c.fillRect(x + 5, y + s * .1, 3, 4);
  }
  function basket() {
    const y = H - 46; c.fillStyle = "#c8963e"; c.beginPath();
    c.moveTo(bx - 48, y); c.lineTo(bx + 48, y); c.lineTo(bx + 36, y + 34); c.lineTo(bx - 36, y + 34); c.closePath(); c.fill();
    c.strokeStyle = "#a9733a"; c.lineWidth = 3; c.beginPath(); c.moveTo(bx - 42, y + 11); c.lineTo(bx + 42, y + 11); c.moveTo(bx - 39, y + 22); c.lineTo(bx + 39, y + 22); c.stroke();
    c.beginPath(); c.arc(bx, y, 34, Math.PI, 0); c.stroke();
    c.fillStyle = "#fff"; c.font = "16px sans-serif"; c.textAlign = "center"; c.fillText("J ♥ A", bx, y + 29);
  }
  function pop(x, y, col, k) { for (let i = 0; i < k; i++) ps.push({ x, y, vx: r(-130, 130), vy: r(-190, -20), l: 1, col, s: r(5, 11) }); }

  function frame(t) {
    const dt = Math.min((t - last) / 1000 || 0, .05); last = t;
    if (run) {
      left -= dt; if (left <= 0) return end();
      const k = (keys.ArrowLeft ? -1 : 0) + (keys.ArrowRight ? 1 : 0);
      if (k) tx = Math.max(40, Math.min(W - 40, tx + k * 480 * dt));
      bx += (tx - bx) * Math.min(1, dt * 16);
      spawn -= dt;
      if (spawn <= 0) {
        spawn = r(.28, .6) * (1 - (DUR - left) / DUR * .45);
        const q = Math.random(), type = q < .14 ? "g" : q < .3 ? "x" : "h";
        hs.push({ x: r(30, W - 30), y: -30, v: r(130, 210) + (DUR - left) * 4, type, rot: r(-.4, .4), w: r(0, 6) });
      }
      for (const h of hs) { h.y += h.v * dt; if (h.type !== "x") h.rot += dt * .4 * Math.sin(h.w + h.y / 40); }
      hs = hs.filter(h => {
        const by = H - 46;
        if (h.y > by - 14 && h.y < by + 24 && Math.abs(h.x - bx) < 46) {
          if (h.type === "x") { score = Math.max(0, score - 3); shake = .3; combo = 0; pop(h.x, h.y, "#8d7a96", 10); }
          else { combo++; score += (h.type === "g" ? 5 : 1) + (combo >= 5 ? 1 : 0); pop(h.x, h.y, h.type === "g" ? "#e0a537" : "#c43a66", 12); }
          $("score").textContent = score; return false;
        }
        if (h.y > H + 30) { if (h.type !== "x") combo = 0; return false; }
        return true;
      });
      $("time").textContent = Math.ceil(left);
    }
    for (const p of ps) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.l -= dt * 1.6; }
    ps = ps.filter(p => p.l > 0);
    c.save(); c.clearRect(0, 0, W, H);
    if (shake > 0) { shake -= dt; c.translate(r(-5, 5), r(-3, 3)); }
    for (const h of hs) { if (h.type === "x") cloud(h.x, h.y, 22); else heart(h.x, h.y, h.type === "g" ? 34 : 28, h.type === "g" ? "#e0a537" : "#c43a66", h.rot); }
    for (const p of ps) { c.globalAlpha = Math.max(0, p.l); heart(p.x, p.y, p.s, p.col, 0); }
    c.globalAlpha = 1; basket();
    if (combo >= 3 && run) { c.fillStyle = "#7a1f3d"; c.font = "600 18px Jost,sans-serif"; c.textAlign = "left"; c.fillText("Combo x" + combo, 14, 28); }
    c.restore();
    requestAnimationFrame(frame);
  }
  function start() {
    score = 0; left = DUR; hs = []; ps = []; combo = 0; spawn = .3;
    $("score").textContent = 0; $("time").textContent = DUR; $("ov").classList.add("hide"); run = true;
  }
  function end() {
    run = false; hs = [];
    const nb = score > best; if (nb) { best = score; try { localStorage.setItem("ja-best", best); } catch (e) {} }
    $("best").textContent = best;
    $("ovT").textContent = score >= 40 ? "Made for each other!" : score >= 20 ? "Beautiful catching!" : "Sweet effort!";
    $("ovP").textContent = "You caught " + score + " points of love" + (nb && score ? " – a new best!" : ".") + " See you at the wedding!";
    $("play").textContent = "Play again"; $("ov").classList.remove("hide");
    const b = $("play").getBoundingClientRect(); burst(b.left + b.width / 2, b.top, 22);
    requestAnimationFrame(frame);
  }
  const pos = e => { const b = cv.getBoundingClientRect(); tx = Math.max(40, Math.min(W - 40, (e.clientX - b.left) * W / b.width)); };
  cv.addEventListener("pointermove", pos); cv.addEventListener("pointerdown", pos);
  addEventListener("keydown", e => { if (e.key.startsWith("Arrow")) { keys[e.key] = true; if (run) e.preventDefault(); } });
  addEventListener("keyup", e => { delete keys[e.key]; });
  $("play").addEventListener("click", start);
  requestAnimationFrame(frame);
})();
