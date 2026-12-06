/* Cosmic Cowboy generative art.
 * One seed always makes the same picture. Change the seed, get a new night sky.
 * Layers, back to front: sky gradient, nebula clouds, stars, moon / planet / sun,
 * far mesas, flying saucers and beams, nearer mesas, cacti, a cowboy hat on a fence post, ground.
 */
(function (root) {
  "use strict";

  // ---------- seeded random numbers ----------
  function xmur3(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return function () { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^= h >>> 16) >>> 0; };
  }
  function mulberry32(a) {
    return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function makeRng(seed) {
    var next = mulberry32(xmur3(String(seed))());
    var rng = {
      r: next,
      range: function (a, b) { return a + (b - a) * next(); },
      int: function (a, b) { return Math.floor(a + (b + 1 - a) * next()); },
      pick: function (arr) { return arr[Math.floor(next() * arr.length)]; },
      chance: function (p) { return next() < p; }
    };
    return rng;
  }

  // ---------- themes ----------
  var THEMES = [
    { name: "Neon dusk", sky: ["#0b0630", "#3b0f6e", "#c2257a", "#ff6a3d", "#ffc15a"], mesas: ["#6a1f72", "#451262", "#280b44", "#14072c"], nebula: ["#ff2d95", "#7a2cff", "#00e5ff"], body: ["#ffe08a", "#ff7a3d"], glow: "#ff5fa8", ufo: ["#8fe9ff", "#ff5fd0", "#fff06a"] },
    { name: "Desert midnight", sky: ["#02030f", "#0a1445", "#1b2a7a", "#4b3a8f", "#d27a6b"], mesas: ["#2e2255", "#1d1640", "#110d2b", "#080618"], nebula: ["#4cc9f0", "#7209b7", "#f72585"], body: ["#f4f1de", "#aab4d4"], glow: "#7ad7ff", ufo: ["#7dffb2", "#7ad7ff", "#ffffff"] },
    { name: "Teal aurora", sky: ["#020b14", "#053a4a", "#0b7a75", "#46c9a0", "#e8f7c8"], mesas: ["#0e5560", "#083a45", "#04252f", "#02131b"], nebula: ["#00ffa3", "#00b3ff", "#b967ff"], body: ["#e8fff4", "#7ee8c8"], glow: "#5affc0", ufo: ["#b0ff7a", "#5affc0", "#ffffff"] },
    { name: "Sunrise rodeo", sky: ["#2b1055", "#7a2d7a", "#ff6b6b", "#ffb347", "#fff1b8"], mesas: ["#933f5e", "#63284c", "#3d1839", "#220e24"], nebula: ["#ff9e7a", "#ff4d8d", "#7a4dff"], body: ["#fff6c8", "#ffb347"], glow: "#ffb86b", ufo: ["#ffe36a", "#ff7ab0", "#ffffff"] },
    { name: "Synth sun", vapor: true, sky: ["#10002b", "#240046", "#5a189a", "#c77dff", "#ff9e00"], mesas: ["#3c0f6e", "#280a50", "#170636", "#0b031f"], nebula: ["#ff00c8", "#6a00ff", "#00d9ff"], body: ["#ffe45e", "#ff2e93"], glow: "#ff3cc8", ufo: ["#00f0ff", "#ff3cc8", "#ffe45e"] },
    { name: "Cactus candy", sky: ["#1a0b3b", "#5a2d9c", "#ff5fa2", "#ffd1e8", "#fff7e6"], mesas: ["#9c4a8f", "#6c2f72", "#401a52", "#220d33"], nebula: ["#ff7ac8", "#8a6bff", "#6bf0ff"], body: ["#ffffff", "#ffd1e8"], glow: "#ff9bd6", ufo: ["#9bf0ff", "#ffe56b", "#ffffff"] }
  ];

  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")"; }
  function mix(h1, h2, t) {
    var a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16), c = [];
    [16, 8, 0].forEach(function (s) { var x = (a >> s) & 255, y = (b >> s) & 255; c.push(Math.round(x + (y - x) * t)); });
    return "rgb(" + c.join(",") + ")";
  }

  // ---------- drawing pieces ----------
  function sky(g, W, H, th, horizon) {
    var gr = g.createLinearGradient(0, 0, 0, horizon);
    th.sky.forEach(function (c, i) { gr.addColorStop(i / (th.sky.length - 1), c); });
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }

  function nebula(g, W, H, th, rng, horizon) {
    g.save(); g.globalCompositeOperation = "screen";
    var n = rng.int(3, 6);
    for (var i = 0; i < n; i++) {
      var x = rng.range(0, W), y = rng.range(0, horizon * 0.8), r = rng.range(W * 0.2, W * 0.5), c = rng.pick(th.nebula);
      var gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, rgba(c, rng.range(0.18, 0.4))); gr.addColorStop(0.5, rgba(c, 0.08)); gr.addColorStop(1, rgba(c, 0));
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
    g.restore();
  }

  function stars(g, W, H, rng, horizon) {
    var n = Math.round(rng.range(220, 520) * (W * H) / (1200 * 1200));
    for (var i = 0; i < n; i++) {
      var x = rng.range(0, W), y = Math.pow(rng.r(), 1.6) * horizon, s = rng.chance(0.9) ? rng.range(0.5, 1.6) : rng.range(1.8, 3);
      g.fillStyle = "rgba(255,255,255," + rng.range(0.35, 1) * (1 - 0.6 * y / horizon) + ")";
      g.beginPath(); g.arc(x, y, s * W / 1200, 0, 6.2832); g.fill();
    }
    var sparkles = rng.int(3, 8);
    for (var k = 0; k < sparkles; k++) {
      var sx = rng.range(0, W), sy = rng.range(0, horizon * 0.7), L = rng.range(8, 22) * W / 1200;
      g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 1.2 * W / 1200;
      g.beginPath(); g.moveTo(sx - L, sy); g.lineTo(sx + L, sy); g.moveTo(sx, sy - L); g.lineTo(sx, sy + L); g.stroke();
      var gl = g.createRadialGradient(sx, sy, 0, sx, sy, L); gl.addColorStop(0, "rgba(255,255,255,0.5)"); gl.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gl; g.fillRect(sx - L, sy - L, 2 * L, 2 * L);
    }
  }

  function shootingStars(g, W, H, rng, horizon) {
    var n = rng.int(0, 3);
    for (var i = 0; i < n; i++) {
      var x = rng.range(W * 0.1, W * 0.9), y = rng.range(0, horizon * 0.5), len = rng.range(W * 0.08, W * 0.2), a = rng.range(0.35, 0.6);
      var gr = g.createLinearGradient(x, y, x - Math.cos(a) * len, y - Math.sin(a) * len);
      gr.addColorStop(0, "rgba(255,255,255,0.95)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.strokeStyle = gr; g.lineWidth = 2.2 * W / 1200; g.lineCap = "round";
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(a) * len, y - Math.sin(a) * len); g.stroke();
    }
  }

  function glowDisc(g, x, y, r, color, strength) {
    var gr = g.createRadialGradient(x, y, r * 0.6, x, y, r * 3.2);
    gr.addColorStop(0, rgba(color, strength)); gr.addColorStop(1, rgba(color, 0));
    g.fillStyle = gr; g.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);
  }

  function celestial(g, W, H, th, rng, horizon) {
    var kind = th.vapor ? "sun" : rng.pick(["moon", "planet", "planet", "sun", "moon"]);
    var r = rng.range(W * 0.07, W * 0.17), x = rng.range(W * 0.2, W * 0.8), y = rng.range(r * 1.6, horizon * 0.62);
    if (kind === "sun") y = Math.min(horizon - r * 0.4, rng.range(horizon * 0.5, horizon * 0.85));
    glowDisc(g, x, y, r, th.glow, 0.35);
    if (kind === "moon") {
      var gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
      gr.addColorStop(0, th.body[0]); gr.addColorStop(1, th.body[1]);
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
      g.save(); g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.clip();
      var cr = rng.int(5, 9);
      for (var i = 0; i < cr; i++) {
        var a = rng.range(0, 6.28), d = Math.sqrt(rng.r()) * r * 0.8, cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d, s = rng.range(r * 0.05, r * 0.2);
        g.fillStyle = "rgba(60,40,90,0.18)"; g.beginPath(); g.arc(cx, cy, s, 0, 6.2832); g.fill();
        g.fillStyle = "rgba(255,255,255,0.18)"; g.beginPath(); g.arc(cx - s * 0.15, cy - s * 0.15, s * 0.85, 0, 6.2832); g.fill();
      }
      g.restore();
    } else if (kind === "planet") {
      var pg = g.createLinearGradient(x, y - r, x, y + r);
      pg.addColorStop(0, th.body[0]); pg.addColorStop(1, th.body[1]);
      var tilt = rng.range(-0.45, 0.45), ring = rng.chance(0.75);
      if (ring) { g.save(); g.translate(x, y); g.rotate(tilt); g.strokeStyle = rgba(th.body[0], 0.55); g.lineWidth = r * 0.16; g.beginPath(); g.ellipse(0, 0, r * 1.75, r * 0.45, 0, Math.PI, 2 * Math.PI); g.stroke(); g.restore(); }
      g.fillStyle = pg; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
      g.save(); g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.clip();
      for (var b = 0; b < rng.int(3, 6); b++) { g.fillStyle = "rgba(" + (rng.chance(0.5) ? "255,255,255" : "40,10,70") + "," + rng.range(0.06, 0.16) + ")"; g.fillRect(x - r, y - r + rng.range(0, 2 * r), 2 * r, rng.range(r * 0.06, r * 0.2)); }
      var sh = g.createRadialGradient(x - r * 0.5, y - r * 0.5, r * 0.2, x + r * 0.2, y + r * 0.2, r * 1.3);
      sh.addColorStop(0, "rgba(255,255,255,0.18)"); sh.addColorStop(1, "rgba(10,0,40,0.55)"); g.fillStyle = sh; g.fillRect(x - r, y - r, 2 * r, 2 * r);
      g.restore();
      if (ring) { g.save(); g.translate(x, y); g.rotate(tilt); g.strokeStyle = rgba(th.body[0], 0.8); g.lineWidth = r * 0.16; g.beginPath(); g.ellipse(0, 0, r * 1.75, r * 0.45, 0, 0, Math.PI); g.stroke(); g.restore(); }
    } else {
      var sg = g.createLinearGradient(x, y - r, x, y + r);
      sg.addColorStop(0, th.body[0]); sg.addColorStop(1, th.body[1]);
      g.save(); g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.clip(); g.fillStyle = sg; g.fillRect(x - r, y - r, 2 * r, 2 * r);
      if (th.vapor || rng.chance(0.5)) {   // retro stripes cut into the lower half
        g.globalCompositeOperation = "destination-out";
        for (var s = 0; s < 7; s++) { var yy = y + r * (0.05 + s * 0.14), hh = r * (0.02 + s * 0.018); g.fillRect(x - r, yy, 2 * r, hh); }
      }
      g.restore();
    }
  }

  function mesaLayer(g, W, H, base, color, topColor, rng, scale, dunes) {
    var pts = [], x = -50, amp = scale;
    if (dunes) {
      var ph = rng.range(0, 6), f1 = rng.range(0.003, 0.006), f2 = rng.range(0.009, 0.016);
      for (x = 0; x <= W + 20; x += 8) pts.push([x, base - (Math.sin(x * f1 + ph) * 0.6 + Math.sin(x * f2 + ph * 2) * 0.4) * amp]);
    } else {
      while (x < W + 60) {
        var w = rng.range(W * 0.07, W * 0.2), h = rng.range(amp * 0.25, amp), slope = Math.min(rng.range(0.02, 0.06) * W, w * 0.3);
        if (rng.chance(0.25)) { // gentle gap
          pts.push([x, base]); x += rng.range(W * 0.03, W * 0.12); continue;
        }
        var top = base - h, step = rng.chance(0.5);
        pts.push([x, base]); pts.push([x + slope, top]);
        if (step) { pts.push([x + w * 0.5, top]); pts.push([x + w * 0.5 + slope * 0.4, top + h * 0.18]); pts.push([x + w - slope, top + h * 0.18]); }
        else pts.push([x + w - slope, top]);
        pts.push([x + w, base]); x += w;
      }
    }
    var gr = g.createLinearGradient(0, base - amp, 0, base + 10);
    gr.addColorStop(0, topColor); gr.addColorStop(1, color);
    g.fillStyle = gr; g.beginPath(); g.moveTo(-50, H); g.lineTo(pts[0][0], pts[0][1]);
    pts.forEach(function (p) { g.lineTo(p[0], p[1]); }); g.lineTo(W + 60, H); g.closePath(); g.fill();
  }

  function ufo(g, cx, cy, s, th, rng, beamTo) {
    g.save(); g.translate(cx, cy); g.rotate(rng.range(-0.18, 0.18));
    if (beamTo != null) {
      var bh = beamTo - cy, bw = s * rng.range(1.4, 2.2);
      var bg = g.createLinearGradient(0, 0, 0, bh);
      bg.addColorStop(0, rgba(th.ufo[2], 0.55)); bg.addColorStop(1, rgba(th.ufo[0], 0.0));
      g.fillStyle = bg; g.beginPath(); g.moveTo(-s * 0.35, s * 0.2); g.lineTo(s * 0.35, s * 0.2); g.lineTo(bw, bh); g.lineTo(-bw, bh); g.closePath(); g.fill();
    }
    glowDisc(g, 0, 0, s * 0.5, th.ufo[0], 0.3);
    var dome = g.createRadialGradient(-s * 0.1, -s * 0.28, 0, 0, -s * 0.15, s * 0.42);
    dome.addColorStop(0, rgba(th.ufo[0], 0.95)); dome.addColorStop(1, rgba(th.ufo[0], 0.35));
    g.fillStyle = dome; g.beginPath(); g.ellipse(0, -s * 0.1, s * 0.38, s * 0.36, 0, Math.PI, 2 * Math.PI); g.fill();
    var body = g.createLinearGradient(0, -s * 0.15, 0, s * 0.2);
    body.addColorStop(0, "#d9dcf0"); body.addColorStop(0.5, "#8890b8"); body.addColorStop(1, "#3a3f66");
    g.fillStyle = body; g.beginPath(); g.ellipse(0, 0, s, s * 0.22, 0, 0, 6.2832); g.fill();
    g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.ellipse(-s * 0.25, -s * 0.06, s * 0.55, s * 0.05, 0, 0, 6.2832); g.fill();
    var lights = 7;
    for (var i = 0; i < lights; i++) {
      var lx = -s * 0.75 + (i / (lights - 1)) * s * 1.5, ly = s * 0.06 + Math.abs(lx / s) * s * 0.03, c = th.ufo[i % th.ufo.length];
      glowDisc(g, lx, ly, s * 0.05, c, 0.7);
      g.fillStyle = c; g.beginPath(); g.arc(lx, ly, s * 0.045, 0, 6.2832); g.fill();
    }
    g.restore();
  }

  function saguaro(g, x, ground, h, color, rng) {
    var w = h * 0.09; g.fillStyle = color; g.strokeStyle = color; g.lineCap = "round"; g.lineJoin = "round";
    function limb(x1, y1, x2, y2, lw) { g.lineWidth = lw; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
    g.lineWidth = w * 2; g.beginPath(); g.moveTo(x, ground); g.lineTo(x, ground - h); g.stroke();
    var arms = rng.int(1, 3);
    for (var i = 0; i < arms; i++) {
      var side = i % 2 === 0 ? -1 : 1, ay = ground - h * rng.range(0.28, 0.6), reach = h * rng.range(0.18, 0.3), up = h * rng.range(0.18, 0.32), lw = w * 1.5;
      limb(x, ay, x + side * reach, ay, lw); limb(x + side * reach, ay, x + side * reach, ay - up, lw);
    }
  }

  function hatOnPost(g, x, ground, s, color) {
    var postH = s * 1.9, top = ground - postH;
    g.fillStyle = color;
    g.fillRect(x - s * 0.06, top, s * 0.12, postH);                      // post
    g.beginPath();                                                       // crown with a center dent
    g.moveTo(x - s * 0.3, top);
    g.bezierCurveTo(x - s * 0.34, top - s * 0.35, x - s * 0.25, top - s * 0.55, x - s * 0.05, top - s * 0.5);
    g.quadraticCurveTo(x, top - s * 0.42, x + s * 0.05, top - s * 0.5);
    g.bezierCurveTo(x + s * 0.25, top - s * 0.55, x + s * 0.34, top - s * 0.35, x + s * 0.3, top);
    g.closePath(); g.fill();
    g.beginPath();                                                       // brim, curled up at both ends
    g.moveTo(x - s * 0.9, top - s * 0.22);
    g.quadraticCurveTo(x - s * 0.7, top + s * 0.02, x, top + s * 0.06);
    g.quadraticCurveTo(x + s * 0.7, top + s * 0.02, x + s * 0.9, top - s * 0.22);
    g.quadraticCurveTo(x + s * 0.55, top - s * 0.06, x, top - s * 0.06);
    g.quadraticCurveTo(x - s * 0.55, top - s * 0.06, x - s * 0.9, top - s * 0.22);
    g.closePath(); g.fill();
  }

  function fence(g, W, ground, color, rng) {
    var x0 = rng.range(0, W * 0.5), n = rng.int(3, 7), gap = W * rng.range(0.05, 0.08), h = W * 0.065;
    g.fillStyle = color;
    for (var i = 0; i < n; i++) g.fillRect(x0 + i * gap, ground - h, W * 0.006, h);
    g.fillRect(x0, ground - h * 0.8, (n - 1) * gap + W * 0.006, W * 0.004);
    g.fillRect(x0, ground - h * 0.45, (n - 1) * gap + W * 0.006, W * 0.004);
  }

  // ---------- the whole picture ----------
  var SIZES = { square: [1200, 1200], wide: [1600, 900], tall: [1080, 1350] };

  /**
   * opts: { size: "square"|"wide"|"tall", theme: -1 for auto or an index,
   *         ufos, cacti, hat, nebula, stars, shooting, grain (booleans, default true) }
   * returns { theme: <theme name> }
   */
  function render(canvas, seed, opts) {
    opts = opts || {};
    var dim = SIZES[opts.size] || SIZES.square, W = dim[0], H = dim[1];
    canvas.width = W; canvas.height = H;
    var g = canvas.getContext("2d"), rng = makeRng(seed);
    var on = function (k) { return opts[k] !== false; };
    var ti = opts.theme != null && opts.theme >= 0 ? opts.theme % THEMES.length : rng.int(0, THEMES.length - 1);
    // draw the random choices in a fixed order so toggles never change the rest of the picture
    var th = THEMES[ti], horizon = H * rng.range(0.62, 0.76);
    var rNeb = makeRng(seed + "|neb"), rStar = makeRng(seed + "|star"), rBody = makeRng(seed + "|body"), rUfo = makeRng(seed + "|ufo"),
        rMesa = makeRng(seed + "|mesa"), rProp = makeRng(seed + "|prop"), rShoot = makeRng(seed + "|shoot");

    sky(g, W, H, th, horizon);
    if (on("nebula")) nebula(g, W, H, th, rNeb, horizon);
    if (on("stars")) stars(g, W, H, rStar, horizon);
    if (on("shooting")) shootingStars(g, W, H, rShoot, horizon);
    celestial(g, W, H, th, rBody, horizon);

    // horizon glow, so the desert feels lit by the sky
    var hg = g.createLinearGradient(0, horizon - H * 0.12, 0, horizon + H * 0.02);
    hg.addColorStop(0, rgba(th.glow, 0)); hg.addColorStop(1, rgba(th.glow, 0.4)); g.fillStyle = hg; g.fillRect(0, horizon - H * 0.12, W, H * 0.14);

    var layers = 4, step = (H - horizon) * 0.2;
    var bases = [], i;
    for (i = 0; i < layers; i++) bases.push(horizon + step * i + H * 0.02);
    var amps = [H * 0.1, H * 0.12, H * 0.09, H * 0.05];
    mesaLayer(g, W, H, bases[0], th.mesas[0], mix(th.mesas[0], th.sky[th.sky.length - 2], 0.35), rMesa, amps[0], false);

    if (on("ufos")) {
      var n = rUfo.int(1, 3);
      for (i = 0; i < n; i++) {
        var s = rUfo.range(W * 0.035, W * (i === 0 ? 0.11 : 0.06)), x = rUfo.range(W * 0.12, W * 0.88), y = rUfo.range(H * 0.1, horizon * 0.75);
        ufo(g, x, y, s, th, rUfo, i === 0 && rUfo.chance(0.7) ? bases[1] : null);
      }
    }

    mesaLayer(g, W, H, bases[1], th.mesas[1], mix(th.mesas[1], th.mesas[0], 0.35), rMesa, amps[1], false);
    mesaLayer(g, W, H, bases[2], th.mesas[2], mix(th.mesas[2], th.mesas[1], 0.3), rMesa, amps[2], true);

    var ink = th.mesas[3], cactusX = [];
    if (on("cacti")) {
      var cn = rProp.int(2, 5); cactusX = [];
      for (i = 0; i < cn; i++) { var cy = bases[3] + rProp.range(0, H * 0.04); var cxp = rProp.range(W * 0.04, W * 0.96); cactusX.push(cxp); saguaro(g, cxp, cy + H * 0.03, rProp.range(H * 0.1, H * 0.3), ink, rProp); }
    }
    mesaLayer(g, W, H, bases[3] + H * 0.015, ink, mix(ink, th.mesas[2], 0.2), rMesa, amps[3], true);
    if (on("hat")) {
      fence(g, W, bases[3] + H * 0.06, ink, rProp);
      var hx = rProp.range(W * 0.15, W * 0.85);
      for (var tries = 0; tries < 12 && cactusX.some(function (c) { return Math.abs(c - hx) < W * 0.12; }); tries++) hx = rProp.range(W * 0.1, W * 0.9);
      hatOnPost(g, hx, bases[3] + H * 0.06, W * 0.07, ink);
    }

    // soft vignette and grain
    var vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,10,0.45)"); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    if (on("grain")) {
      var gr = makeRng(seed + "|grain"), count = Math.round(W * H / 90);
      for (i = 0; i < count; i++) { g.fillStyle = gr.chance(0.5) ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.05)"; g.fillRect(gr.r() * W, gr.r() * H, 1.3, 1.3); }
    }
    return { theme: th.name, themeIndex: ti };
  }

  var WORDS_A = ["dusty", "neon", "lonesome", "electric", "silver", "velvet", "crimson", "howdy", "midnight", "wild", "turquoise", "sleepy", "golden", "cosmic"];
  var WORDS_B = ["comet", "mesa", "saucer", "cactus", "moon", "rodeo", "nebula", "canyon", "coyote", "horizon", "lasso", "meteor", "prairie", "spur"];
  function randomSeed() {
    var a = WORDS_A[Math.floor(Math.random() * WORDS_A.length)], b = WORDS_B[Math.floor(Math.random() * WORDS_B.length)];
    return a + "-" + b + "-" + Math.floor(Math.random() * 900 + 100);
  }

  var api = { render: render, randomSeed: randomSeed, THEMES: THEMES, SIZES: SIZES, makeRng: makeRng };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.CosmicArt = api;
})(typeof window !== "undefined" ? window : globalThis);
