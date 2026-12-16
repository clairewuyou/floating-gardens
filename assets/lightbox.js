(function () {
  var photos = window.PHOTOS || [];
  var box = document.getElementById("lightbox");
  var img = document.getElementById("lb-img");
  var caption = document.getElementById("lb-caption");
  var counter = document.getElementById("lb-counter");
  var current = 0;
  var lastFocus = null;

  function show(i) {
    current = (i + photos.length) % photos.length;
    var p = photos[current];
    img.src = p.src;
    img.alt = p.caption;
    caption.textContent = p.caption;
    counter.textContent = current + 1 + " / " + photos.length;
  }

  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    box.hidden = false;
    document.body.style.overflow = "hidden";
    document.getElementById("lb-close").focus();
  }

  function close() {
    box.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }

  document.querySelectorAll(".photo-cell").forEach(function (btn) {
    btn.addEventListener("click", function () { open(parseInt(btn.dataset.index, 10)); });
  });

  document.getElementById("lb-close").addEventListener("click", close);
  document.getElementById("lb-prev").addEventListener("click", function () { show(current - 1); });
  document.getElementById("lb-next").addEventListener("click", function () { show(current + 1); });
  box.addEventListener("click", function (e) { if (e.target === box) close(); });

  document.addEventListener("keydown", function (e) {
    if (box.hidden) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(current - 1);
    else if (e.key === "ArrowRight") show(current + 1);
  });
})();
