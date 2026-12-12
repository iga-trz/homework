// Small details: a live Warsaw clock, a custom cursor and service hover images.

(function () {
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Live Warsaw clock with seconds, e.g. "15:31:51 WAW", and today's date, e.g. "12.12.2026"
  var clock = document.querySelector("[data-clock]");
  var date = document.querySelector("[data-date]");
  function tick() {
    var now = new Date();
    clock.textContent = now.toLocaleTimeString("en-GB", {
      hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Europe/Warsaw"
    });
    date.textContent = now.toLocaleDateString("en-GB", {
      day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Warsaw"
    }).replace(/\//g, ".");
  }
  tick();
  setInterval(tick, 1000);

  // 1b. Loading screen: a small 000 → 100 in the centre, then the page fades in.
  //     (Started by the small script in the <head>.) Click anywhere to skip.
  var root = document.documentElement;
  if (root.classList.contains("is-loading")) {
    var count = document.createElement("p");
    count.className = "loader-count";
    count.textContent = "000";
    document.body.appendChild(count);

    var done = false;
    var finish = function () {
      if (done) return;
      done = true;
      count.classList.add("is-done");
      setTimeout(function () { root.classList.remove("is-loading"); }, 300);
      setTimeout(function () { count.remove(); }, 800);
    };
    document.addEventListener("click", finish, { once: true });

    var start = performance.now(), LENGTH = 1700;
    (function step(now) {
      if (done) return;
      var t = Math.min((now - start) / LENGTH, 1);
      var eased = 1 - Math.pow(1 - t, 3);                     // fast, then slowing down
      count.textContent = String(Math.round(eased * 100)).padStart(3, "0");
      if (t < 1) requestAnimationFrame(step);
      else setTimeout(finish, 250);
    })(start);
  }

  // Mouse position, shared by the cursor and the "follow" image
  var mouseX = innerWidth / 2, mouseY = innerHeight / 2;
  document.addEventListener("mousemove", function (e) { mouseX = e.clientX; mouseY = e.clientY; });

  // 2. Service hover images: a small image floats just above the cursor.
  //    On phones (no cursor) it appears in the space under the services instead.
  var list = document.querySelector(".services");
  var items = document.querySelectorAll(".services [data-img]");
  var preview = document.querySelector(".preview");
  var contact = document.querySelector(".contact");

  // load the images early so they appear instantly on hover
  items.forEach(function (li) { new Image().src = li.dataset.img; });

  // phones: centre the image in the empty space between the services and the contact
  function placeFixed() {
    var s = list.getBoundingClientRect();
    var c = contact.getBoundingClientRect();
    var w = preview.offsetWidth, h = preview.offsetHeight;
    var top = s.bottom + (c.top - s.bottom - h) / 2;
    preview.style.transform = "translate(" + (innerWidth - w) / 2 + "px," + top + "px)";
  }

  var hideTimer;
  function show(li) {
    // no hover images while the loading counter is still running
    if (document.documentElement.classList.contains("is-loading")) return;
    clearTimeout(hideTimer);
    items.forEach(function (x) { x.classList.toggle("is-active", x === li); });
    list.classList.add("is-hovering");
    preview.src = li.dataset.img;
    if (!canHover) placeFixed();
    preview.classList.add("is-on");
  }
  function hide() {
    list.classList.remove("is-hovering");
    items.forEach(function (x) { x.classList.remove("is-active"); });
    preview.classList.remove("is-on");
  }

  items.forEach(function (li) {
    li.addEventListener("mouseenter", function () { show(li); });
    li.addEventListener("mouseleave", hide);
    // phones: tap a service to see its image for a moment
    li.addEventListener("click", function () {
      if (canHover) return;
      show(li);
      hideTimer = setTimeout(hide, 1800);
    });
  });

  // 3. Custom cursor: a dot that glides after the mouse and becomes a ring over links
  var cursor = document.querySelector(".cursor");
  if (!canHover) return;

  var glow = document.querySelector(".glow");
  document.addEventListener("mousemove", function () { cursor.classList.add("is-on"); glow.classList.add("is-on"); });
  document.addEventListener("mouseleave", function () { glow.classList.remove("is-on"); });
  document.addEventListener("mouseleave", function () { cursor.classList.remove("is-on"); });
  document.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("mouseenter", function () { cursor.classList.add("is-link"); });
    a.addEventListener("mouseleave", function () { cursor.classList.remove("is-link"); });
  });

  // 4. Crosshair: guide lines through the cursor, like guides in a design program
  var root = document.documentElement;
  document.addEventListener("mousemove", function () { root.classList.add("has-mouse"); });
  document.addEventListener("mouseleave", function () { root.classList.remove("has-mouse"); });

  // crosshair: guide lines through the cursor, with a small X / Y readout
  var crossX = document.querySelector(".cross-x");
  var crossY = document.querySelector(".cross-y");
  var crossLabel = document.querySelector(".cross-label");
  function pad4(n) { return String(Math.max(0, Math.round(n))).padStart(4, "0"); }
  function drawCrosshair(cx, cy) {
    crossX.style.transform = "translateY(" + cy + "px)";
    crossY.style.transform = "translateX(" + cx + "px)";
    crossLabel.textContent = "X " + pad4(cx) + "  Y " + pad4(cy);
    var lx = cx + 12, ly = cy + 10;
    if (lx + 120 > innerWidth) lx = cx - 130;        // keep the readout on screen
    if (ly + 24 > innerHeight) ly = cy - 26;
    crossLabel.style.transform = "translate(" + lx + "px," + ly + "px)";
  }

  var x = mouseX, y = mouseY, px = mouseX, py = mouseY, gx = mouseX, gy = mouseY;
  function frame() {
    // ease part of the way each frame, for a slight, smooth lag
    x += (mouseX - x) * (still ? 1 : 0.25);
    y += (mouseY - y) * (still ? 1 : 0.25);
    cursor.style.transform = "translate(" + x + "px," + y + "px)";

    // the cursor light drifts after the mouse, slower than the dot
    gx += (mouseX - gx) * (still ? 1 : 0.08);
    gy += (mouseY - gy) * (still ? 1 : 0.08);
    glow.style.setProperty("--gx", gx + "px");
    glow.style.setProperty("--gy", gy + "px");

    drawCrosshair(x, y);

    // the image follows a little more slowly, sitting just above the cursor
    px += (mouseX - px) * (still ? 1 : 0.18);
    py += (mouseY - py) * (still ? 1 : 0.18);
    var w = preview.offsetWidth, h = preview.offsetHeight;
    preview.style.transform = "translate(" + (px - w / 2) + "px," + (py - h - 18) + "px)";
    requestAnimationFrame(frame);
  }
  frame();
})();
