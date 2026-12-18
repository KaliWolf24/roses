/* Rose clip renderer. One canvas draws at a time from app.js. No shadow blur. */
(function () {
  var CLIPS = [
    { id: "bloom", title: "Bloom" },
    { id: "drift", title: "Petal drift" },
    { id: "evening", title: "Evening garden" },
    { id: "dew", title: "Morning dew" }
  ];

  function prepare(canvas) {
    if (!canvas || !canvas.getContext) return null;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    var rect = canvas.getBoundingClientRect();
    var cssW = rect.width;
    var cssH = rect.height;
    var w;
    var h;
    if (cssW < 2 || cssH < 2) {
      if (canvas.width < 2) {
        w = Math.round(540 * dpr);
        h = Math.round(960 * dpr);
      } else {
        return canvas.getContext("2d", { alpha: false });
      }
    } else {
      w = Math.round(cssW * dpr);
      h = Math.round(cssH * dpr);
    }
    if (Math.abs(canvas.width - w) > 2 || Math.abs(canvas.height - h) > 2) {
      canvas.width = w;
      canvas.height = h;
    }
    return canvas.getContext("2d", { alpha: false });
  }

  function backdrop(ctx, w, h, c0, c1, c2) {
    var g = ctx.createLinearGradient(0, 0, w * 0.2, h);
    g.addColorStop(0, c0);
    g.addColorStop(0.48, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  function bokeh(ctx, w, h, t, alpha) {
    var unit = Math.max(w, h) / 960;
    for (var i = 0; i < 9; i++) {
      var px = (0.12 + 0.76 * ((Math.sin(i * 2.1 + 1.7) + 1) / 2)) * w + Math.sin(t * Math.PI * 2 + i) * 10 * unit;
      var py = (0.08 + 0.78 * ((Math.cos(i * 1.7 + 0.4) + 1) / 2)) * h + Math.cos(t * Math.PI * 2 + i * 0.8) * 12 * unit;
      ctx.beginPath();
      ctx.fillStyle = "rgba(255, 226, 218, " + alpha + ")";
      ctx.arc(px, py, (16 + (i % 4) * 12) * unit, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function vignette(ctx, w, h) {
    var g = ctx.createRadialGradient(w * 0.5, h * 0.42, Math.min(w, h) * 0.2, w * 0.5, h * 0.48, Math.max(w, h) * 0.72);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,0.32)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  function petal(ctx, x, y, rx, ry, rot, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function rose(ctx, x, y, s, rot, petalColor, coreColor) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    var ring;
    for (ring = 0; ring < 2; ring++) {
      var count = ring === 0 ? 5 : 7;
      var rad = s * (0.2 + ring * 0.26);
      var pr = s * (0.36 - ring * 0.05);
      var i;
      for (i = 0; i < count; i++) {
        var a = (i / count) * Math.PI * 2 + ring * 0.45;
        petal(ctx, Math.cos(a) * rad, Math.sin(a) * rad * 0.7, pr, pr * 0.62, a, petalColor, ring === 0 ? 0.95 : 0.82);
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = coreColor;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,248,244,0.55)";
    ctx.beginPath();
    ctx.arc(-s * 0.06, -s * 0.07, s * 0.07, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function stem(ctx, x, y, len, bend, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(3, len * 0.035);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + bend, y + len * 0.45, x + bend * 0.3, y + len);
    ctx.stroke();
    ctx.restore();
  }

  function leaf(ctx, x, y, s, rot, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(s * 0.55, -s * 0.42, s, 0);
    ctx.quadraticCurveTo(s * 0.55, s * 0.42, 0, 0);
    ctx.fill();
    ctx.strokeStyle = "rgba(20, 40, 28, 0.25)";
    ctx.lineWidth = Math.max(1, s * 0.04);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(s * 0.92, 0);
    ctx.stroke();
    ctx.restore();
  }

  function ground(ctx, w, h, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.9, w * 0.42, h * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawBloom(ctx, w, h, t) {
    backdrop(ctx, w, h, "#5c2434", "#8e2f45", "#14080c");
    bokeh(ctx, w, h, t, 0.09);
    var breathe = 1 + Math.sin(t * Math.PI * 2) * 0.03;
    var cx = w * 0.5;
    var cy = h * 0.44;
    var s = Math.min(w, h) * 0.2 * breathe;
    stem(ctx, cx, cy + s * 0.2, h * 0.36, w * 0.03, "#3e5c48");
    leaf(ctx, cx - w * 0.02, cy + h * 0.16, Math.min(w, h) * 0.12, 2.6, "#6e8b74");
    leaf(ctx, cx + w * 0.04, cy + h * 0.2, Math.min(w, h) * 0.1, 0.5, "#5f7f68");
    ground(ctx, w, h, "rgba(62, 92, 72, 0.35)");
    rose(ctx, cx, cy, s, Math.sin(t * Math.PI * 2) * 0.08, "#f0c3cb", "#f7e4dc");
    rose(ctx, w * 0.22, h * 0.62, s * 0.42, -0.4, "#e7a8b4", "#f3d5cb");
    rose(ctx, w * 0.78, h * 0.58, s * 0.34, 0.5, "#d9899a", "#f6e7e1");
    vignette(ctx, w, h);
  }

  function drawDrift(ctx, w, h, t) {
    backdrop(ctx, w, h, "#6a3040", "#a14b60", "#1a0c10");
    bokeh(ctx, w, h, t, 0.08);
    var s = Math.min(w, h) * 0.16;
    stem(ctx, w * 0.5, h * 0.62, h * 0.22, -w * 0.02, "#4d6b58");
    rose(ctx, w * 0.5, h * 0.58, s, 0.1, "#f6d5dc", "#fff6f3");
    var unit = Math.max(w, h) / 960;
    var i;
    for (i = 0; i < 14; i++) {
      var fall = (t + i / 14) % 1;
      var x = ((i * 0.137 + 0.06) % 1) * w + Math.sin(fall * 6.2 + i) * 18 * unit;
      var y = fall * (h + 60) - 30;
      petal(ctx, x, y, 16 * unit, 9 * unit, fall * 4 + i, i % 2 ? "#f7e1e4" : "#e7a0ad", 0.88);
    }
    vignette(ctx, w, h);
  }

  function drawEvening(ctx, w, h, t) {
    backdrop(ctx, w, h, "#24182e", "#3a2848", "#100c14");
    bokeh(ctx, w, h, t, 0.06);
    var moonX = w * 0.74;
    var moonY = h * 0.16 + Math.sin(t * Math.PI * 2) * 4;
    ctx.fillStyle = "rgba(246, 239, 228, 0.92)";
    ctx.beginPath();
    ctx.arc(moonX, moonY, Math.min(w, h) * 0.055, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2a2038";
    ctx.beginPath();
    ctx.arc(moonX + Math.min(w, h) * 0.02, moonY - 2, Math.min(w, h) * 0.046, 0, Math.PI * 2);
    ctx.fill();
    var s = Math.min(w, h) * 0.18;
    stem(ctx, w * 0.42, h * 0.5, h * 0.32, w * 0.04, "#2f4a38");
    leaf(ctx, w * 0.4, h * 0.66, Math.min(w, h) * 0.11, 2.4, "#3e5c48");
    leaf(ctx, w * 0.48, h * 0.7, Math.min(w, h) * 0.09, 0.6, "#5f7f68");
    rose(ctx, w * 0.46, h * 0.48, s, -0.12 + Math.sin(t * Math.PI * 2) * 0.05, "#c46b80", "#f0d2cb");
    rose(ctx, w * 0.68, h * 0.72, s * 0.45, 0.4, "#8e4a62", "#e7c3cf");
    vignette(ctx, w, h);
  }

  function drawDew(ctx, w, h, t) {
    backdrop(ctx, w, h, "#1c3330", "#3e5c48", "#121816");
    bokeh(ctx, w, h, t, 0.07);
    var s = Math.min(w, h) * 0.19 * (1 + Math.sin(t * Math.PI * 2) * 0.02);
    var cx = w * 0.48;
    var cy = h * 0.46;
    stem(ctx, cx, cy + s * 0.15, h * 0.3, -w * 0.02, "#6e8b74");
    leaf(ctx, cx - w * 0.01, cy + h * 0.14, Math.min(w, h) * 0.13, 2.7, "#8eae93");
    leaf(ctx, cx + w * 0.06, cy + h * 0.18, Math.min(w, h) * 0.1, 0.4, "#6e8b74");
    rose(ctx, cx, cy, s, 0.06, "#f4d5dc", "#fffaf6");
    var unit = Math.max(8, Math.min(w, h) / 70);
    var drops = [
      [0.34, 0.3],
      [0.62, 0.28],
      [0.28, 0.5],
      [0.7, 0.48],
      [0.56, 0.36],
      [0.4, 0.62]
    ];
    var i;
    for (i = 0; i < drops.length; i++) {
      var dx = drops[i][0] * w + Math.sin(t * Math.PI * 2 + i) * 3;
      var dy = drops[i][1] * h;
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.beginPath();
      ctx.arc(dx, dy, unit * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.beginPath();
      ctx.arc(dx - unit * 0.12, dy - unit * 0.12, unit * 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
    vignette(ctx, w, h);
  }

  function drawClipFrame(canvas, clipId, p) {
    var ctx = prepare(canvas);
    if (!ctx) return;
    var w = canvas.width;
    var h = canvas.height;
    var t = typeof p === "number" ? p : 0.4;
    if (clipId === "drift") drawDrift(ctx, w, h, t);
    else if (clipId === "evening") drawEvening(ctx, w, h, t);
    else if (clipId === "dew") drawDew(ctx, w, h, t);
    else drawBloom(ctx, w, h, t);
  }

  function drawStudio(canvas, p) {
    var ctx = prepare(canvas);
    if (!ctx) return;
    var w = canvas.width;
    var h = canvas.height;
    var t = typeof p === "number" ? p : 0.4;
    drawBloom(ctx, w, h, t);
    ctx.fillStyle = "rgba(255, 246, 243, 0.92)";
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.2, Math.min(w, h) * 0.012, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawImageFrame(canvas, img, p, fallbackClip) {
    if (!img) {
      drawClipFrame(canvas, fallbackClip || "bloom", p);
      return;
    }
    var ctx = prepare(canvas);
    if (!ctx) return;
    var w = canvas.width;
    var h = canvas.height;
    var t = typeof p === "number" ? p : 0;
    ctx.fillStyle = "#14080c";
    ctx.fillRect(0, 0, w, h);
    var scale = 1.06 + t * 0.06;
    var ir = img.width / img.height;
    var cr = w / h;
    var dw;
    var dh;
    if (ir > cr) {
      dh = h * scale;
      dw = dh * ir;
    } else {
      dw = w * scale;
      dh = dw / ir;
    }
    var x = (w - dw) / 2 + Math.sin(t * Math.PI * 2) * w * 0.015;
    var y = (h - dh) / 2;
    ctx.drawImage(img, x, y, dw, dh);
    vignette(ctx, w, h);
  }

  window.RosesClips = {
    CLIPS: CLIPS,
    drawClipFrame: drawClipFrame,
    drawStudio: drawStudio,
    drawImageFrame: drawImageFrame
  };
})();
