// Cosmic Generative Art: the controls around art.js.
(function () {
  "use strict";
  var C = window.CosmicArt, $ = function (id) { return document.getElementById(id); };
  var state = { seed: "", history: [] };

  C.THEMES.forEach(function (t, i) { var o = document.createElement("option"); o.value = i; o.textContent = t.name; $("theme").appendChild(o); });
  var auto = document.createElement("option"); auto.value = -1; auto.textContent = "Auto (from the seed)"; $("theme").insertBefore(auto, $("theme").firstChild); $("theme").value = -1;

  function opts() {
    var o = { size: $("size").value, theme: +$("theme").value };
    document.querySelectorAll("#layers input").forEach(function (c) { o[c.dataset.k] = c.checked; });
    return o;
  }

  function draw(record) {
    var seed = $("seed").value.trim() || C.randomSeed(); $("seed").value = seed; state.seed = seed;
    var info = C.render($("art"), seed, opts());
    $("themeName").textContent = info.theme; $("seedOut").textContent = "seed: " + seed;
    var h = "#seed=" + encodeURIComponent(seed) + "&size=" + $("size").value + "&theme=" + $("theme").value;
    history.replaceState(null, "", h);
    if (record) pushHistory(seed);
    document.querySelectorAll(".history button").forEach(function (b) { b.classList.toggle("on", b.dataset.seed === seed); });
  }

  function pushHistory(seed) {
    state.history = state.history.filter(function (s) { return s !== seed; }); state.history.unshift(seed); state.history = state.history.slice(0, 10);
    var box = $("history"); box.innerHTML = "";
    state.history.forEach(function (s) {
      var b = document.createElement("button"); b.dataset.seed = s; b.title = s;
      var c = document.createElement("canvas"), tmp = document.createElement("canvas");
      C.render(tmp, s, { size: "square", theme: +$("theme").value, grain: false }); c.width = c.height = 168; c.getContext("2d").drawImage(tmp, 0, 0, 168, 168);
      b.appendChild(c); b.addEventListener("click", function () { $("seed").value = s; draw(false); }); box.appendChild(b);
    });
  }

  function toast(m) { $("toast").textContent = m; clearTimeout(toast.t); toast.t = setTimeout(function () { $("toast").textContent = ""; }, 2500); }
  function fresh() { $("seed").value = C.randomSeed(); draw(true); }

  $("newSeed").addEventListener("click", fresh);
  $("seed").addEventListener("change", function () { draw(true); });
  ["size", "theme"].forEach(function (id) { $(id).addEventListener("change", function () { draw(false); }); });
  $("layers").addEventListener("change", function () { draw(false); });
  document.addEventListener("keydown", function (e) { if (e.code === "Space" && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); fresh(); } });

  $("dlPng").addEventListener("click", function () {
    $("art").toBlob(function (b) {
      var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "cosmic-" + state.seed + ".png"; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); toast("Saved " + a.download);
    }, "image/png");
  });
  $("copyLink").addEventListener("click", function () {
    var url = location.href; (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { toast("Link copied. Anyone who opens it sees this exact picture."); }, function () { toast("Copy this address from your browser bar."); });
  });

  // open from a shared link like #seed=dusty-comet-123&size=wide&theme=2
  var p = new URLSearchParams(location.hash.slice(1));
  if (p.get("seed")) $("seed").value = p.get("seed");
  if (p.get("size") && C.SIZES[p.get("size")]) $("size").value = p.get("size");
  if (p.get("theme") != null && p.get("theme") !== "") $("theme").value = p.get("theme");
  if (!$("seed").value) $("seed").value = C.randomSeed();
  draw(true);
  window.__art = { draw: draw, state: state };
})();
