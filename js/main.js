// Warsaw date and clock, the loading counter, and the INFO / WORK switch.

(function () {
  // 1. Warsaw date ("21 / 12 / 2026") and clock ("15:31:51 WAW")
  var clock = document.querySelector("[data-clock]");
  var date = document.querySelector("[data-date]");
  function tick() {
    var now = new Date();
    clock.textContent = now.toLocaleTimeString("en-GB", {
      hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Europe/Warsaw"
    });
    date.textContent = now.toLocaleDateString("en-GB", {
      day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Warsaw"
    }).replace(/\//g, " / ");
  }
  tick();
  setInterval(tick, 1000);

  // 2. INFO / WORK: clicking one shows its page instantly, and the black dot travels to its circle
  var buttons = document.querySelectorAll("[data-page]");
  var switchDot = document.querySelector(".switch-dot");
  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      switchDot.style.transform = "translateX(" + button.offsetLeft + "px)";
      buttons.forEach(function (b) {
        var isActive = b === button;
        b.setAttribute("aria-pressed", isActive);
        document.getElementById(b.dataset.page).hidden = !isActive;
      });
    });
  });

  // 3. Cursor: a black dot that glides after the mouse
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    var dot = document.querySelector(".cursor");
    var ease = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0.25;
    var mouseX, mouseY, x, y;
    document.addEventListener("mousemove", function (e) {
      mouseX = e.clientX; mouseY = e.clientY;
      if (x === undefined) {                                // first move: start at the mouse
        x = mouseX; y = mouseY;
        document.documentElement.classList.add("has-dot");  // hide the normal arrow
        requestAnimationFrame(glide);
      }
      dot.classList.add("is-on");
    });
    document.documentElement.addEventListener("mouseleave", function () { dot.classList.remove("is-on"); });
    function glide() {
      x += (mouseX - x) * ease;
      y += (mouseY - y) * ease;
      dot.style.transform = "translate(" + x + "px," + y + "px)";
      requestAnimationFrame(glide);
    }
  }

  // 4. Loading screen: 000 → 100 in the centre, then the page fades in.
  //    (Started by the small script in the <head>.) Click anywhere to skip.
  var root = document.documentElement;
  if (!root.classList.contains("is-loading")) return;

  var count = document.createElement("p");
  count.className = "loader-count";
  count.textContent = "000";
  document.body.appendChild(count);

  var done = false;
  function finish() {
    if (done) return;
    done = true;
    count.classList.add("is-done");
    setTimeout(function () { root.classList.remove("is-loading"); }, 300);
    setTimeout(function () { count.remove(); }, 800);
  }
  document.addEventListener("click", finish, { once: true });

  var start = performance.now(), LENGTH = 1700;
  (function step(now) {
    if (done) return;
    var t = Math.max(0, Math.min((now - start) / LENGTH, 1));
    var eased = 1 - Math.pow(1 - t, 3);                     // fast, then slowing down
    count.textContent = String(Math.round(eased * 100)).padStart(3, "0");
    if (t < 1) requestAnimationFrame(step);
    else setTimeout(finish, 250);
  })(start);
})();
