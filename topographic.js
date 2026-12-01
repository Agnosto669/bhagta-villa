/* ---------------------------------------------------------------------------
 * Topographic Lines — animated marching-squares contour background.
 * Vanilla JS port of the PrequelUI Animate effect. Draws a breathing
 * topographic field on a full-page fixed canvas behind the content.
 * Pointer movement raises a local peak; clicks send out contour ripples.
 * ------------------------------------------------------------------------- */

(function () {
  const CELL = 15;

  function contour(path, x, y, size, a, b, c, d, level) {
    const at = (from, to) =>
      from === to ? 0.5 : (level - from) / (to - from);
    const line = (x1, y1, x2, y2) => {
      path.moveTo(x1, y1);
      path.lineTo(x2, y2);
    };
    const top = () => [x + at(a, b) * size, y];
    const right = () => [x + size, y + at(b, c) * size];
    const bottom = () => [x + at(d, c) * size, y + size];
    const left = () => [x, y + at(a, d) * size];

    const code =
      (a > level ? 8 : 0) |
      (b > level ? 4 : 0) |
      (c > level ? 2 : 0) |
      (d > level ? 1 : 0);

    switch (code) {
      case 0:
      case 15:
        return;
      case 1:
      case 14: {
        const p = left();
        const q = bottom();
        line(p[0], p[1], q[0], q[1]);
        return;
      }
      case 2:
      case 13: {
        const p = bottom();
        const q = right();
        line(p[0], p[1], q[0], q[1]);
        return;
      }
      case 3:
      case 12: {
        const p = left();
        const q = right();
        line(p[0], p[1], q[0], q[1]);
        return;
      }
      case 4:
      case 11: {
        const p = top();
        const q = right();
        line(p[0], p[1], q[0], q[1]);
        return;
      }
      case 6:
      case 9: {
        const p = top();
        const q = bottom();
        line(p[0], p[1], q[0], q[1]);
        return;
      }
      case 7:
      case 8: {
        const p = left();
        const q = top();
        line(p[0], p[1], q[0], q[1]);
        return;
      }
      default: {
        const center = (a + b + c + d) / 4;
        const p1 = left();
        const p2 = top();
        const p3 = bottom();
        const p4 = right();
        if ((code === 5) === center > level) {
          line(p1[0], p1[1], p2[0], p2[1]);
          line(p3[0], p3[1], p4[0], p4[1]);
        } else {
          line(p1[0], p1[1], p3[0], p3[1]);
          line(p2[0], p2[1], p4[0], p4[1]);
        }
      }
    }
  }

  function initTopographic(canvas) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let time = 0;
    let raf = 0;
    let pointer = { x: 0, y: 0, sx: 0, sy: 0, raise: 0, target: 0 };
    let ripples = [];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function resize() {
      dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
      width = Math.max(1, Math.round(window.innerWidth * dpr));
      height = Math.max(1, Math.round(window.innerHeight * dpr));
      canvas.width = width;
      canvas.height = height;
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
    }

    function draw(t) {
      if (!ctx) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w < 2 || h < 2) return;
      if (canvas.width !== width || canvas.height !== height) resize();

      const cols = Math.ceil(w / CELL) + 1;
      const rows = Math.ceil(h / CELL) + 1;
      const field = new Float32Array(cols * rows);
      const feature = 170;
      const tz = time * 0.00008;
      const state = pointer;

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = col * CELL;
          const y = row * CELL;
          const nx = x / feature;
          const ny = y / feature;
          let value =
            Math.sin(nx * 1.7 + tz) * 0.55 +
            Math.sin(ny * 2.1 - tz * 0.8) * 0.45 +
            Math.sin((nx + ny) * 1.15 + tz * 0.55) * 0.3 +
            Math.sin(nx * 3.1 - ny * 2.3 + tz * 1.3) * 0.18;
          value /= 1.48;

          if (state.raise > 0.001) {
            const dist = Math.hypot(x - state.sx, y - state.sy);
            value += state.raise * 0.95 * Math.exp(-dist / 105);
          }

          for (const ripple of ripples) {
            const progress = Math.min(
              1,
              Math.max(0, (t - ripple.start) / 2600),
            );
            if (progress >= 1) continue;
            const reach = Math.hypot(w, h) * 0.8;
            const dist =
              Math.hypot(x - ripple.x, y - ripple.y) - progress * reach;
            value +=
              0.72 *
              (1 - progress) *
              Math.cos((dist / 58) * 1.8) *
              Math.exp(-(dist * dist) / (2 * 58 * 58));
          }

          field[row * cols + col] = value;
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const color = getComputedStyle(document.documentElement).color || "#1b1b1f";
      const count = 13;
      const step = 1.8 / count;
      const minor = new Path2D();
      const major = new Path2D();

      for (let li = -count; li <= count; li++) {
        const level = li * step;
        const path = li % 5 === 0 ? major : minor;
        for (let row = 0; row < rows - 1; row++) {
          for (let col = 0; col < cols - 1; col++) {
            const a = field[row * cols + col];
            const b = field[row * cols + col + 1];
            const c = field[(row + 1) * cols + col + 1];
            const d = field[(row + 1) * cols + col];
            const lo = Math.min(a, b, c, d);
            const hi = Math.max(a, b, c, d);
            if (level < lo || level > hi) continue;
            contour(path, col * CELL, row * CELL, CELL, a, b, c, d, level);
          }
        }
      }

      ctx.strokeStyle = color;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 1;
      ctx.stroke(minor);
      ctx.globalAlpha = 0.66;
      ctx.lineWidth = 1.4;
      ctx.stroke(major);
      ctx.globalAlpha = 1;
    }

    function loop(now) {
      if (reduce) {
        draw(0);
        return;
      }
      const delta = Math.min(64, now - (loop.last || now));
      loop.last = now;
      time += delta;
      const state = pointer;
      state.sx += (state.x - state.sx) * 0.14;
      state.sy += (state.y - state.sy) * 0.14;
      state.raise += ((state.target) - state.raise) * 0.09;
      ripples = ripples.filter((r) => time - r.start < 2700);
      draw(time);
      raf = requestAnimationFrame(loop);
    }
    loop.last = 0;

    function onMove(e) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.target = 1;
    }
    function onLeave() {
      pointer.target = 0;
    }
    function onDown(e) {
      ripples = [
        ...ripples.slice(-3),
        { x: e.clientX, y: e.clientY, start: time },
      ];
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("resize", resize);

    resize();
    if (!reduce) raf = requestAnimationFrame(loop);

    return {
      destroy() {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerleave", onLeave);
        window.removeEventListener("pointerdown", onDown);
        window.removeEventListener("resize", resize);
        cancelAnimationFrame(raf);
      },
    };
  }

  function initAll() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.querySelectorAll("canvas.topographic-bg").forEach((canvas) => {
      initTopographic(canvas);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();
