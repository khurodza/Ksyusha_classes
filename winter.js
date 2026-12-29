/* ============================================================
   Winter theme (Lesson 09 + homework 09): falling snow, the street
   and the garland. Call Winter.init() after KL.initLessonPage().

   <section data-scene="1"> … <div class="clue" hidden>: when every
   answer in the scene is right, bulb 1 and house 1 light up and the
   clue opens. Nothing extra is saved: it is all worked out from the
   answers, so a reload, another device or the teacher's view shows
   the same street. Extras ([data-extra]) don't count.
   ============================================================ */
const Winter = (() => {
  const COLORS = ["#ffcf5c", "#ff7a6b", "#7fd6a0", "#7cc4ff", "#ffa94d", "#e79bff"];
  const SNOW_KEY = "ksyusha_snow";
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- snow ---------- */
  function initSnow() {
    const cv = document.createElement("canvas"), cx = cv.getContext("2d");
    cv.className = "snow"; cv.setAttribute("aria-hidden", "true");
    document.body.appendChild(cv);
    let w, h, flakes = [], raf = 0, on = (localStorage.getItem(SNOW_KEY) || (calm ? "off" : "on")) === "on";
    const flake = (y) => ({ x: Math.random() * w, y, r: 1 + Math.random() * 2.4, v: 14 + Math.random() * 30, p: Math.random() * 6.3 });
    function size() {
      const d = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth; h = innerHeight; cv.width = w * d; cv.height = h * d; cx.setTransform(d, 0, 0, d, 0, 0);
      const n = Math.min(110, Math.round(w / 8) + 10);
      while (flakes.length < n) flakes.push(flake(Math.random() * h));
      flakes.length = n;
    }
    let last = 0;
    function draw(t) {
      const dt = Math.min((t - last) / 1000, 0.05); last = t;
      cx.clearRect(0, 0, w, h);
      cx.fillStyle = "rgba(255,255,255,.85)";
      // no flakes over the light boxes: white dots on dark letters make the text hard to read
      const boxes = [...document.querySelectorAll(".section, .hw-head, .t-plan")].map((b) => {
        const r = b.getBoundingClientRect(), head = b.querySelector(":scope > .part-head");
        return { l: r.left, r: r.right, t: r.top + (head ? head.offsetHeight : 0), b: r.bottom };
      }).filter((r) => r.b > 0 && r.t < h);
      flakes.forEach((f, i) => {
        f.y += f.v * dt; f.x += Math.sin(t / 1400 + f.p) * 12 * dt;
        if (f.y > h + 5) flakes[i] = f = flake(-5);
        if (f.y > 58 && boxes.some((r) => f.x > r.l && f.x < r.r && f.y > r.t && f.y < r.b)) return;
        cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.3); cx.fill();
      });
      raf = requestAnimationFrame(draw);
    }
    const btns = document.querySelectorAll(".snow-btn");
    function apply() {
      cancelAnimationFrame(raf); cx.clearRect(0, 0, w, h);
      if (on) raf = requestAnimationFrame(draw);
      btns.forEach((b) => (b.textContent = on ? "❄️ Stop the snow" : "❄️ Let it snow"));
    }
    btns.forEach((b) => b.addEventListener("click", () => { on = !on; localStorage.setItem(SNOW_KEY, on ? "on" : "off"); apply(); }));
    addEventListener("resize", size);
    size(); apply();
  }

  /* ---------- the street: six houses, six pieces of garland ---------- */
  function streetSvg() {
    const tops = [74, 58, 82, 64, 78, 60];
    let s = '<svg viewBox="0 0 600 190" role="img" aria-label="Garland Street on a snowy night">';
    s += '<circle cx="500" cy="24" r="12" fill="#f4efd9"/><circle cx="494" cy="21" r="11" fill="#14213f"/>';
    [[40, 22], [120, 14], [205, 30], [300, 12], [390, 26], [440, 14], [575, 44]].forEach(([x, y]) => (s += `<circle cx="${x}" cy="${y}" r="1.4" fill="#cfdaf2"/>`));
    tops.forEach((y, i) => {
      const x = i * 100 + 4, peak = y - 24;
      s += `<g data-lamp="${i + 1}"><path d="M${x} 176V${y}L${x + 46} ${peak}L${x + 92} ${y}V176Z" fill="${i % 2 ? "#1c2c54" : "#20325d"}"/>`;
      s += `<path d="M${x - 4} ${y + 2}L${x + 46} ${peak - 4}L${x + 96} ${y + 2}L${x + 92} ${y + 5}Q${x + 70} ${y - 4} ${x + 46} ${peak + 6}Q${x + 22} ${y - 4} ${x} ${y + 5}Z" fill="#eef3fc"/>`;
      [[16, 14], [56, 14], [16, 48]].forEach(([a, b]) => (s += `<rect class="win" x="${x + a}" y="${y + b}" width="20" height="22" rx="2"/>`));
      s += `<path d="M${x + 56} 176v-34a10 10 0 0 1 20 0v34Z" fill="#101b36"/>`;
      s += `<path d="M${i * 100} 100Q${i * 100 + 50} 134 ${i * 100 + 100} 100" fill="none" stroke="#0a1226" stroke-width="2"/>`;
      [10, 30, 50, 70, 90].forEach((dx, k) => {
        const t = dx / 100, by = 100 + 2 * t * (1 - t) * 34 + 6;
        s += `<ellipse class="bulb${k % 2 ? " alt" : ""}" style="--b:${COLORS[(i + k) % 6]};animation-delay:${(k * 0.7 + i * 0.3).toFixed(1)}s" cx="${i * 100 + dx}" cy="${by.toFixed(1)}" rx="4" ry="5.5"/>`;
      });
      s += "</g>";
    });
    s += '<path d="M0 176Q150 166 300 174T600 172V190H0Z" fill="#eef3fc"/>';
    // the culprit, on the roof of house 4 (shown only when the case is closed)
    s += '<g class="cat" transform="translate(364 36)" fill="#f0a04b"><path d="M4 20Q2 9 10 8L11 2l4 3h4l4-3v8q0 4-3 5l1 6Z"/><path d="M5 19Q-6 20-4 10" fill="none" stroke="#f0a04b" stroke-width="3" stroke-linecap="round"/></g>';
    return s + "</svg>";
  }

  /* ---------- scenes ---------- */
  const norm = (t) => t.toLowerCase().replace(/[’‘`]/g, "'").replace(/[.,!?]/g, "").replace(/\s+/g, " ").trim();
  function check(scene) {
    let total = 0, answered = 0, right = 0;
    const count = (a, r) => { total++; if (a) answered++; if (r) right++; };
    scene.querySelectorAll(".choice-group[data-correct]").forEach((g) => {
      const b = g.querySelector(".choice-btn.selected"); count(!!b, !!b && b.dataset.value === g.dataset.correct);
    });
    scene.querySelectorAll("input[data-answer]").forEach((i) => count(!!i.value.trim(), i.dataset.answer.split("|").map(norm).includes(norm(i.value))));
    scene.querySelectorAll(".match-grid").forEach((g) => { const ok = !g.querySelector(".match-item"); count(ok, ok); });
    return { total, answered, right, away: scene.classList.contains("sent-away") };
  }

  function initScenes() {
    const scenes = [...document.querySelectorAll("[data-scene]")];
    if (!scenes.length) return;
    const bar = document.querySelector(".garland"), final = document.getElementById("l9-final");
    scenes.forEach((sc, i) => {
      const status = document.createElement("div");
      status.className = "scene-status";
      sc.append(status, sc.querySelector(".clue"));      // both go under the Check buttons
      if (bar) bar.insertAdjacentHTML("beforeend", `<a href="#${sc.id}" style="--b:${COLORS[i]}" aria-label="Scene ${sc.dataset.scene}">${sc.dataset.scene}</a>`);
    });
    let first = true, before = "";
    function render() {
      const res = scenes.map(check), done = res.map((r) => r.away || r.right === r.total);
      const now = JSON.stringify(res);
      if (now === before) return;
      before = now;
      scenes.forEach((sc, i) => {
        const r = res[i], was = sc.classList.contains("lit"), wrong = r.total - r.right;
        sc.classList.toggle("lit", done[i]);
        sc.classList.toggle("just-lit", done[i] && !was && !first);
        sc.querySelector(".clue").hidden = !done[i];
        sc.querySelector(".scene-status").textContent =
          r.answered < r.total ? `🔌 ${r.answered} / ${r.total} answers. Finish the scene to turn the lights on.`
          : `💡 Almost! Press Check ✓ and fix ${wrong} answer${wrong === 1 ? "" : "s"}.`;
        if (bar) bar.children[i].classList.toggle("on", done[i]);
        document.querySelectorAll(`.street [data-lamp="${sc.dataset.scene}"]`).forEach((g) => g.classList.toggle("on", done[i]));
      });
      const lit = done.filter(Boolean).length;
      document.body.style.setProperty("--lit", lit);
      if (final) {
        const open = done[done.length - 1];
        final.querySelector(".final-body").hidden = !open;
        final.querySelector(".locked-note").hidden = open;
        const left = scenes.length - lit;
        final.querySelector(".lights-left").textContent = left ? `The case is closed, but ${left} part${left === 1 ? "" : "s"} of the street ${left === 1 ? "is" : "are"} still dark. Go back and finish.` : "All the lights are on. Well done, detective!";
        document.querySelectorAll(".street").forEach((s) => s.classList.toggle("solved", open));
      }
      first = false;
    }
    render();
    // answers can also arrive from another device or the teacher's page, so look again every second
    document.addEventListener("click", () => setTimeout(render, 0));
    document.addEventListener("input", render);
    setInterval(render, 1000);
  }

  function init() {
    document.querySelectorAll(".street").forEach((el) => (el.innerHTML = streetSvg()));
    initSnow();
    initScenes();
  }
  return { init };
})();
