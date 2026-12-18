/* Roses clip renderer. Draws the built-in sample clips and the Roses Live Studio fallback. One canvas draws at a time from app.js. */
(function () {
  var CLIPS = [
    { id: "beats", title: "Late-night 808s" },
    { id: "gaming", title: "Open-world run" },
    { id: "print", title: "3D print timelapse" },
    { id: "studio", title: "Creator stage" }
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

  function glow(ctx, x, y, r, color, alpha) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color.replace("ALPHA", String(alpha)));
    g.addColorStop(1, color.replace("ALPHA", "0"));
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function vignette(ctx, w, h) {
    var g = ctx.createRadialGradient(w * 0.5, h * 0.45, Math.min(w, h) * 0.2, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,0.55)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  function grid(ctx, w, h, horizon, color, t, cols) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1, w / 540);
    var i;
    for (i = -cols; i <= cols; i++) {
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + i * (w / cols) * 0.12, horizon);
      ctx.lineTo(w * 0.5 + i * (w / cols) * 1.4, h);
      ctx.stroke();
    }
    for (i = 0; i < 12; i++) {
      var f = ((i + (t % 1)) / 12);
      var y = horizon + (h - horizon) * f * f;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function bars(ctx, x, y, width, height, count, t, color, mirror) {
    var gap = width / count;
    var bw = gap * 0.62;
    for (var i = 0; i < count; i++) {
      var v = 0.18 + 0.82 * Math.abs(Math.sin(i * 0.73 + t * Math.PI * 2 * 2) * Math.cos(i * 0.31 - t * Math.PI * 4));
      var bh = height * v;
      ctx.fillStyle = color;
      if (mirror) ctx.fillRect(x + i * gap, y - bh / 2, bw, bh);
      else ctx.fillRect(x + i * gap, y - bh, bw, bh);
    }
  }

  function wave(ctx, w, y, amp, t, color, lw, freq) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (var x = 0; x <= w; x += Math.max(2, w / 180)) {
      var env = Math.sin((x / w) * Math.PI);
      var yy = y + Math.sin(x * freq + t * Math.PI * 2 * 3) * amp * env * (0.6 + 0.4 * Math.sin(x * freq * 0.37 - t * Math.PI * 2));
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
    ctx.restore();
  }

  function label(ctx, text, x, y, size, color, align) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.font = "800 " + Math.round(size) + "px -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
    ctx.textAlign = align || "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function ring(ctx, x, y, r, color, lw) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function roundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* Late-night 808s: dark studio, pulsing sub, neon equalizer. */
  function drawBeats(ctx, w, h, t) {
    backdrop(ctx, w, h, "#1a0520", "#2a0633", "#05030a");
    var pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 4);
    var u = Math.min(w, h);
    glow(ctx, w * 0.5, h * 0.42, u * (0.55 + pulse * 0.08), "rgba(255,45,120,ALPHA)", 0.45);
    glow(ctx, w * 0.15, h * 0.8, u * 0.5, "rgba(120,60,255,ALPHA)", 0.35);
    grid(ctx, w, h, h * 0.66, "rgba(255,60,150,0.22)", t, 10);

    var cx = w * 0.5;
    var cy = h * 0.4;
    ring(ctx, cx, cy, u * (0.2 + pulse * 0.015), "rgba(255,80,160,0.9)", Math.max(2, u * 0.012));
    ring(ctx, cx, cy, u * (0.26 + pulse * 0.03), "rgba(150,90,255,0.55)", Math.max(1, u * 0.006));
    ctx.fillStyle = "#12081a";
    ctx.beginPath();
    ctx.arc(cx, cy, u * 0.19, 0, Math.PI * 2);
    ctx.fill();
    for (var i = 0; i < 18; i++) {
      ring(ctx, cx, cy, u * (0.07 + i * 0.0065), i % 3 === 0 ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.035)", 1);
    }
    ctx.fillStyle = "#ff3d86";
    ctx.beginPath();
    ctx.arc(cx, cy, u * 0.06, 0, Math.PI * 2);
    ctx.fill();
    label(ctx, "808", cx, cy, u * 0.045, "#ffffff");

    bars(ctx, w * 0.08, h * 0.86, w * 0.84, h * 0.16, 24, t, "rgba(255,70,150,0.9)", false);
    wave(ctx, w, h * 0.66, h * 0.03, t, "rgba(120,220,255,0.85)", Math.max(2, u * 0.006), 0.05);
    label(ctx, "LATE-NIGHT 808s", w * 0.5, h * 0.12, u * 0.06, "#ffffff");
    vignette(ctx, w, h);
  }

  /* Open-world run: neon night city skyline, road grid, speed lines. */
  function drawGaming(ctx, w, h, t) {
    backdrop(ctx, w, h, "#050a1f", "#0b1240", "#02030a");
    var u = Math.min(w, h);
    glow(ctx, w * 0.7, h * 0.3, u * 0.45, "rgba(0,220,255,ALPHA)", 0.35);
    glow(ctx, w * 0.25, h * 0.35, u * 0.4, "rgba(255,40,140,ALPHA)", 0.3);
    ctx.fillStyle = "rgba(230,245,255,0.9)";
    ctx.beginPath();
    ctx.arc(w * 0.74, h * 0.16, u * 0.05, 0, Math.PI * 2);
    ctx.fill();

    var horizon = h * 0.58;
    var x = -w * 0.05;
    var i = 0;
    while (x < w) {
      var bw = w * (0.07 + ((i * 37) % 5) * 0.012);
      var bh = h * (0.08 + ((i * 53) % 7) * 0.025);
      ctx.fillStyle = i % 2 ? "#0d1438" : "#111a48";
      ctx.fillRect(x, horizon - bh, bw, bh + 2);
      for (var wy = horizon - bh + u * 0.015; wy < horizon - u * 0.01; wy += u * 0.028) {
        for (var wx = x + u * 0.012; wx < x + bw - u * 0.012; wx += u * 0.024) {
          var lit = ((Math.floor(wx * 7 + wy * 3 + i) % 5) + 5) % 5;
          ctx.fillStyle = lit < 2 ? "rgba(0,230,255,0.75)" : lit === 2 ? "rgba(255,60,160,0.7)" : "rgba(255,255,255,0.08)";
          ctx.fillRect(wx, wy, u * 0.01, u * 0.014);
        }
      }
      if (i % 4 === 1) {
        ctx.fillStyle = "#ff3d86";
        ctx.fillRect(x + bw * 0.2, horizon - bh - u * 0.012, bw * 0.6, u * 0.008);
      }
      x += bw + w * 0.008;
      i++;
    }
    grid(ctx, w, h, horizon, "rgba(0,220,255,0.28)", t * 2, 12);

    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = Math.max(1, u * 0.004);
    for (i = 0; i < 10; i++) {
      var sy = h * (0.62 + ((i * 0.097) % 0.36));
      var sx = ((i * 0.23 + t * 1.5) % 1.2) * w - w * 0.1;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + w * 0.12, sy);
      ctx.stroke();
    }
    label(ctx, "OPEN-WORLD RUN", w * 0.5, h * 0.08, u * 0.058, "#ffffff");
    vignette(ctx, w, h);
  }

  /* 3D print timelapse: printer frame, nozzle, and stacked layers rising. */
  function drawPrint(ctx, w, h, t) {
    backdrop(ctx, w, h, "#0b0d14", "#141826", "#040507");
    var u = Math.min(w, h);
    glow(ctx, w * 0.5, h * 0.55, u * 0.6, "rgba(255,60,120,ALPHA)", 0.28);
    var fx = w * 0.14;
    var fw = w * 0.72;
    var top = h * 0.2;
    var bed = h * 0.8;
    ctx.strokeStyle = "rgba(200,210,230,0.55)";
    ctx.lineWidth = Math.max(2, u * 0.012);
    ctx.strokeRect(fx, top, fw, bed - top);
    ctx.fillStyle = "#23283a";
    ctx.fillRect(fx - w * 0.03, bed, fw + w * 0.06, h * 0.025);

    var layers = Math.floor(6 + t * 22);
    var lh = u * 0.014;
    var cx = w * 0.5;
    var base = u * 0.22;
    for (var i = 0; i < layers; i++) {
      var y = bed - (i + 1) * lh;
      var k = i / 28;
      var half = base * (0.75 + 0.25 * Math.sin(k * Math.PI * 3));
      var tone = i % 2 ? "#ff4d8d" : "#ff2f6f";
      ctx.fillStyle = tone;
      roundedRect(ctx, cx - half, y, half * 2, lh * 0.86, lh * 0.4);
      ctx.fill();
    }
    var nz = bed - layers * lh;
    var sweep = Math.sin(t * Math.PI * 2 * 6) * base * 0.7;
    ctx.strokeStyle = "rgba(200,210,230,0.7)";
    ctx.lineWidth = Math.max(2, u * 0.01);
    ctx.beginPath();
    ctx.moveTo(fx, nz - u * 0.07);
    ctx.lineTo(fx + fw, nz - u * 0.07);
    ctx.stroke();
    ctx.fillStyle = "#c9d1e6";
    ctx.beginPath();
    ctx.moveTo(cx + sweep - u * 0.035, nz - u * 0.07);
    ctx.lineTo(cx + sweep + u * 0.035, nz - u * 0.07);
    ctx.lineTo(cx + sweep + u * 0.008, nz - u * 0.008);
    ctx.lineTo(cx + sweep - u * 0.008, nz - u * 0.008);
    ctx.closePath();
    ctx.fill();
    glow(ctx, cx + sweep, nz, u * 0.08, "rgba(255,120,60,ALPHA)", 0.7);

    var pct = Math.round((layers / 28) * 100);
    label(ctx, "3D PRINT TIMELAPSE", w * 0.5, h * 0.1, u * 0.052, "#ffffff");
    label(ctx, "LAYER " + layers + " / 28  ·  " + pct + "%", w * 0.5, h * 0.9, u * 0.036, "rgba(255,255,255,0.85)");
    vignette(ctx, w, h);
  }

  /* Creator stage / live studio: spotlights, stage floor, audio waveform. */
  function drawStage(ctx, w, h, t) {
    backdrop(ctx, w, h, "#120613", "#1d0820", "#040206");
    var u = Math.min(w, h);
    var sway = Math.sin(t * Math.PI * 2) * w * 0.06;
    function beam(x0, target, color) {
      var g = ctx.createLinearGradient(x0, 0, target, h * 0.7);
      g.addColorStop(0, color.replace("ALPHA", "0.55"));
      g.addColorStop(1, color.replace("ALPHA", "0"));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x0 - w * 0.02, 0);
      ctx.lineTo(x0 + w * 0.02, 0);
      ctx.lineTo(target + w * 0.2, h * 0.74);
      ctx.lineTo(target - w * 0.2, h * 0.74);
      ctx.closePath();
      ctx.fill();
    }
    beam(w * 0.2, w * 0.42 + sway, "rgba(255,45,120,ALPHA)");
    beam(w * 0.8, w * 0.58 - sway, "rgba(140,70,255,ALPHA)");
    beam(w * 0.5, w * 0.5 + sway * 0.5, "rgba(255,255,255,ALPHA)");

    ctx.fillStyle = "#0a050c";
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.76, w * 0.46, h * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,60,140,0.8)";
    ctx.lineWidth = Math.max(2, u * 0.006);
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.76, w * 0.46, h * 0.07, 0, 0, Math.PI * 2);
    ctx.stroke();

    /* mic stand silhouette */
    ctx.strokeStyle = "rgba(230,230,240,0.75)";
    ctx.lineWidth = Math.max(2, u * 0.008);
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.75);
    ctx.lineTo(w * 0.5, h * 0.42);
    ctx.stroke();
    ctx.fillStyle = "#e6e6f0";
    roundedRect(ctx, w * 0.5 - u * 0.022, h * 0.35, u * 0.044, u * 0.075, u * 0.02);
    ctx.fill();

    var pr = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 2);
    ring(ctx, w * 0.5, h * 0.76, u * (0.3 + pr * 0.03), "rgba(255,60,140," + (0.5 - pr * 0.3).toFixed(2) + ")", Math.max(1, u * 0.004));

    bars(ctx, w * 0.1, h * 0.88, w * 0.8, h * 0.1, 32, t, "rgba(255,70,150,0.85)", true);
    label(ctx, "ROSES LIVE STUDIO", w * 0.5, h * 0.12, u * 0.058, "#ffffff");
    vignette(ctx, w, h);
  }

  function drawClipFrame(canvas, clipId, p) {
    var ctx = prepare(canvas);
    if (!ctx) return;
    var w = canvas.width;
    var h = canvas.height;
    var t = typeof p === "number" ? p : 0.4;
    if (clipId === "gaming") drawGaming(ctx, w, h, t);
    else if (clipId === "print") drawPrint(ctx, w, h, t);
    else if (clipId === "studio") drawStage(ctx, w, h, t);
    else drawBeats(ctx, w, h, t);
  }

  function drawStudio(canvas, p) {
    var ctx = prepare(canvas);
    if (!ctx) return;
    var w = canvas.width;
    var h = canvas.height;
    var t = typeof p === "number" ? p : 0.4;
    drawStage(ctx, w, h, t);
    var u = Math.min(w, h);
    ctx.fillStyle = "#ff2d55";
    roundedRect(ctx, w * 0.5 - u * 0.07, h * 0.2, u * 0.14, u * 0.05, u * 0.012);
    ctx.fill();
    label(ctx, "LIVE", w * 0.5, h * 0.225, u * 0.03, "#ffffff");
  }

  function drawImageFrame(canvas, img, p, fallbackClip) {
    if (!img) {
      drawClipFrame(canvas, fallbackClip || "beats", p);
      return;
    }
    var ctx = prepare(canvas);
    if (!ctx) return;
    var w = canvas.width;
    var h = canvas.height;
    var t = typeof p === "number" ? p : 0;
    ctx.fillStyle = "#07040a";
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
