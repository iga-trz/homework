// Warsaw date and clock, the INFO / WORK switch, the cursor and the loading screen.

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

  // 4. Loading screen: big logo, photos stack up and disappear, logo glides to its corner.
  //    Plays on every load. Click anywhere to skip.
  //    TO CHANGE THE PHOTOS: put them in images/loader/ and edit the names here.
  //    Sizes, positions and rhythm are measured from the reference video.
  //    Each photo: name, left, top, width, height (from the middle of the screen).
  var PHOTOS = [
    ["test1.png", -68,  -77, 106, 152],
    ["test2.png", -38,  -57, 110, 153],
    ["test3.png", -17,  -86, 118, 167],
    ["test4.png", -48, -108, 102, 141],
    ["test5.png", -87,  -65, 129, 151],
    ["test6.png",   2,  -97, 125, 156],
    ["test7.png", -63,  -45, 126, 156]
  ];
  var LOGO_WIDTH = 235;       // in the same units as the photos
  var STACK_SIZE = 0.75;      // size of the photo stack: 1 = as big as in the reference video
  // Timings in milliseconds
  var LOGO_ALONE = 600;       // before the first photo
  var STEPS_IN = [167, 167, 100, 100, 100, 167];     // pauses between photos appearing
  var STACK_HOLD = 1066;      // the full stack stays
  var STEPS_OUT = [167, 100, 100, 100, 100, 167];    // pauses between photos disappearing
  var LOGO_AGAIN = 250;       // logo alone again
  var GLIDE = 900;            // logo travels to its corner

  var root = document.documentElement;
  if (!root.classList.contains("is-loading")) return;

  var logo = document.querySelector(".logo");
  var small = logo.getBoundingClientRect();
  // One unit = how many pixels: as big as fits the window
  var unit = Math.min((innerWidth - 2 * small.left) / LOGO_WIDTH, innerHeight / 270, 3.4);
  var bigWidth = LOGO_WIDTH * unit;
  var scale = bigWidth / small.width;
  var bigLeft = (innerWidth - bigWidth) / 2;
  var bigTransform = "translate(" + (bigLeft - small.left) + "px," +
    ((innerHeight - small.height * scale) / 2 - small.top) + "px) scale(" + scale + ")";
  logo.style.transform = bigTransform;

  var photoUnit = unit * STACK_SIZE;
  var images = PHOTOS.map(function (photo) {
    var img = new Image();
    img.src = "images/loader/" + photo[0];
    img.alt = "";
    img.className = "loader-photo";
    img.style.left = innerWidth / 2 + photo[1] * photoUnit + "px";
    img.style.top = innerHeight / 2 + photo[2] * photoUnit + "px";
    img.style.width = photo[3] * photoUnit + "px";
    img.style.height = photo[4] * photoUnit + "px";
    document.body.appendChild(img);
    return img;
  });

  var timers = [], done = false;
  function at(time, action) { timers.push(setTimeout(action, time)); }

  function finish() {
    if (done) return;
    done = true;
    timers.forEach(clearTimeout);
    document.removeEventListener("click", finish);
    images.forEach(function (img) { img.remove(); });
    logo.style.transform = "";
    logo.animate([{ transform: bigTransform }, { transform: "none" }],
      { duration: GLIDE, easing: "cubic-bezier(.7,0,.2,1)" });
    setTimeout(function () {
      root.classList.remove("is-loading");
      logo.classList.remove("is-big");
    }, GLIDE * 0.55);
  }

  function play() {
    if (done) return;
    var time = LOGO_ALONE;
    images.forEach(function (img, i) {
      at(time, function () { img.classList.add("is-shown"); });
      time += STEPS_IN[i] || 0;
    });
    time += STACK_HOLD;
    images.slice().reverse().forEach(function (img, i) {
      at(time, function () { img.classList.remove("is-shown"); });
      time += STEPS_OUT[i] || 0;
    });
    at(time + LOGO_AGAIN, finish);
  }

  logo.classList.add("is-big");
  document.addEventListener("click", finish);
  // Wait until the photos are ready, but never longer than 3 seconds
  Promise.race([
    Promise.all(images.map(function (img) { return img.decode().catch(function () { img.remove(); }); })),
    new Promise(function (resolve) { setTimeout(resolve, 3000); })
  ]).then(play);
})();
