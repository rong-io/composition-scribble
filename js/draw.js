/* composition-scribble — drawing. Independent implementation. MIT. */

(function (root) {
  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function randInt(min, max) {
    return Math.floor(rand(min, max + 1));
  }

  function clamp(n, lo, hi) {
    return Math.max(lo, Math.min(hi, n));
  }

  function coin(p) {
    return Math.random() < p;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function hexLuma(hex) {
    const n = String(hex || "").replace("#", "");
    if (n.length < 6) return 128;
    const r = parseInt(n.slice(0, 2), 16);
    const g = parseInt(n.slice(2, 4), 16);
    const b = parseInt(n.slice(4, 6), 16);
    return (r * 299 + g * 587 + b * 114) / 1000;
  }

  function paperIsDark(hex) {
    return hexLuma(hex) < 140;
  }

  function contrastInk(ink, paper) {
    if (ink === "random") {
      const hue = rand(0, 360);
      const light = paperIsDark(paper) ? rand(68, 90) : rand(10, 36);
      return "hsl(" + hue + " " + rand(18, 62) + "% " + light + "%)";
    }
    if (paperIsDark(paper) && hexLuma(ink) < 140) return "#efe7d8";
    if (!paperIsDark(paper) && hexLuma(ink) > 210) return "#1a1612";
    return ink;
  }

  function edgePoint(w, h, edge) {
    const m = 0.04;
    const which = edge == null ? randInt(0, 3) : edge;
    if (which === 0) return { x: rand(w * m, w * (1 - m)), y: h * m, edge: 0 };
    if (which === 1) return { x: w * (1 - m), y: rand(h * m, h * (1 - m)), edge: 1 };
    if (which === 2) return { x: rand(w * m, w * (1 - m)), y: h * (1 - m), edge: 2 };
    return { x: w * m, y: rand(h * m, h * (1 - m)), edge: 3 };
  }

  function interior(w, h, pad) {
    const p = pad == null ? 0.1 : pad;
    return {
      x: rand(w * p, w * (1 - p)),
      y: rand(h * p, h * (1 - p)),
    };
  }

  function pickKind(mode) {
    if (mode !== "mix") return mode;
    const bag = [
      "doodle",
      "doodle",
      "spline",
      "spline",
      "bow",
      "stroke",
      "stroke",
      "form",
    ];
    return bag[randInt(0, bag.length - 1)];
  }

  function applyPen(ctx, settings, ink) {
    const lo = Math.min(settings.weightLo, settings.weightHi);
    const hi = Math.max(settings.weightLo, settings.weightHi);
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.globalAlpha = settings.inkAlpha * rand(0.82, 1);
    ctx.lineWidth = rand(lo, hi);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }

  function drawDoodle(ctx, w, h, tangle) {
    const steps = 10 + tangle * 7;
    const pts = [];
    let x = rand(w * 0.14, w * 0.86);
    let y = rand(h * 0.14, h * 0.86);
    let heading = rand(0, Math.PI * 2);
    for (let i = 0; i < steps; i++) {
      pts.push({ x: x, y: y });
      heading += rand(-1.1, 1.1) * (0.45 + tangle * 0.18);
      if (coin(0.1 + tangle * 0.03)) heading += rand(-Math.PI, Math.PI);
      const step = Math.min(w, h) * rand(0.028, 0.07 + tangle * 0.018);
      x = clamp(x + Math.cos(heading) * step, w * 0.05, w * 0.95);
      y = clamp(y + Math.sin(heading) * step, h * 0.05, h * 0.95);
    }
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length - 1; i++) {
      const xc = (pts[i].x + pts[i + 1].x) / 2;
      const yc = (pts[i].y + pts[i + 1].y) / 2;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.stroke();
  }

  function drawSpline(ctx, w, h, tangle) {
    const a = edgePoint(w, h);
    let b = edgePoint(w, h);
    if (b.edge === a.edge) b = edgePoint(w, h, (a.edge + 2) % 4);
    const pull = 0.25 + tangle * 0.12;
    const c1 = {
      x: lerp(a.x, w / 2, rand(0.2, 0.9)) + rand(-w * pull, w * pull),
      y: lerp(a.y, h / 2, rand(0.2, 0.9)) + rand(-h * pull, h * pull),
    };
    const c2 = {
      x: lerp(b.x, w / 2, rand(0.2, 0.9)) + rand(-w * pull, w * pull),
      y: lerp(b.y, h / 2, rand(0.2, 0.9)) + rand(-h * pull, h * pull),
    };
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, b.x, b.y);
    ctx.stroke();
  }

  function drawBow(ctx, w, h, tangle) {
    const c = interior(w, h, 0.18);
    const minSide = Math.min(w, h);
    const rx = minSide * rand(0.08, 0.22 + tangle * 0.06);
    const ry = rx * rand(0.45, 1.35);
    const rot = rand(0, Math.PI);
    const start = rand(0, Math.PI * 2);
    const sweep = rand(0.7, Math.PI * (1.1 + tangle * 0.25));
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, rx, ry, rot, start, start + sweep, coin(0.5));
    ctx.stroke();
  }

  function drawStroke(ctx, w, h) {
    let a;
    let b;
    if (coin(0.55)) {
      a = edgePoint(w, h);
      b = edgePoint(w, h, (a.edge + 2) % 4);
      a.x += rand(-w * 0.08, w * 0.08);
      a.y += rand(-h * 0.08, h * 0.08);
      b.x += rand(-w * 0.08, w * 0.08);
      b.y += rand(-h * 0.08, h * 0.08);
    } else {
      a = interior(w, h, 0.06);
      b = interior(w, h, 0.06);
    }
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  function drawForm(ctx, w, h, tangle) {
    const c = interior(w, h, 0.2);
    const minSide = Math.min(w, h);
    const r = minSide * rand(0.07, 0.18 + tangle * 0.04);
    const rot = rand(0, Math.PI);
    const choice = randInt(0, 3);
    ctx.beginPath();
    if (choice === 0) {
      ctx.ellipse(c.x, c.y, r, r * rand(0.55, 1.2), rot, 0, Math.PI * 2);
    } else if (choice === 1) {
      const n = 3;
      for (let i = 0; i < n; i++) {
        const a = rot + (i * Math.PI * 2) / n + rand(-0.18, 0.18);
        const rr = r * rand(0.75, 1.2);
        const x = c.x + Math.cos(a) * rr;
        const y = c.y + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    } else if (choice === 2) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(rot);
      const hw = r * rand(0.7, 1.4);
      const hh = r * rand(0.45, 1.1);
      ctx.rect(-hw, -hh, hw * 2, hh * 2);
      ctx.restore();
    } else {
      const n = randInt(5, 8);
      for (let i = 0; i < n; i++) {
        const a = rot + (i * Math.PI * 2) / n;
        const rr = r * rand(0.55, 1.25);
        const x = c.x + Math.cos(a) * rr;
        const y = c.y + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    }
    ctx.stroke();
  }

  function paintScene(ctx, w, h, settings) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = settings.paper;
    ctx.fillRect(0, 0, w, h);

    const count = settings.count;
    for (let i = 0; i < count; i++) {
      const kind = pickKind(settings.kind);
      const ink = contrastInk(settings.ink, settings.paper);
      applyPen(ctx, settings, ink);
      if (kind === "doodle") drawDoodle(ctx, w, h, settings.tangle);
      else if (kind === "spline") drawSpline(ctx, w, h, settings.tangle);
      else if (kind === "bow") drawBow(ctx, w, h, settings.tangle);
      else if (kind === "form") drawForm(ctx, w, h, settings.tangle);
      else drawStroke(ctx, w, h);
    }
    ctx.restore();
  }

  function paintStamp(ctx, w, h, settings) {
    const text = (settings.stamp || "").trim();
    if (!text) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = settings.stampAlpha;
    ctx.fillStyle = paperIsDark(settings.paper) ? "#f3efe6" : "#1a1612";
    const size = Math.max(13, Math.min(w, h) * 0.026);
    ctx.font =
      size +
      "px 'Fira Mono', 'jf open 粉圓 2.1', ui-monospace, monospace";
    ctx.textBaseline = "alphabetic";
    const pad = Math.min(w, h) * 0.035;
    const width = ctx.measureText(text).width;
    let x = pad;
    let y = h - pad;
    const corner = settings.stampCorner;
    if (corner === "br") {
      x = w - pad - width;
      y = h - pad;
    } else if (corner === "bl") {
      x = pad;
      y = h - pad;
    } else if (corner === "tr") {
      x = w - pad - width;
      y = pad + size;
    } else {
      x = pad;
      y = pad + size;
    }
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  root.ScribbleDraw = {
    paintScene: paintScene,
    paintStamp: paintStamp,
    paperIsDark: paperIsDark,
  };
})(window);
