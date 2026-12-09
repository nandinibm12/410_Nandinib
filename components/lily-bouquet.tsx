"use client";

import { useEffect, useRef } from "react";

type Flower = {
  x: number;
  y: number;
  scale: number;
  rotation: number;
  delay: number;
  tilt: number;
  closed?: boolean;
  cache: HTMLCanvasElement;
};

function seededRandom(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function makeFlowerCanvas(closed: boolean, random: () => number) {
  const canvas = document.createElement("canvas");
  canvas.width = 560;
  canvas.height = 560;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const cx = 280;
  const cy = 280;
  ctx.translate(cx, cy);

  if (closed) {
    ctx.save();
    ctx.rotate(-0.16);
    const bud = ctx.createLinearGradient(-42, -135, 44, 125);
    bud.addColorStop(0, "#f4d69a");
    bud.addColorStop(0.35, "#c7d47a");
    bud.addColorStop(0.68, "#d58a91");
    bud.addColorStop(1, "#6c3549");
    ctx.fillStyle = bud;
    ctx.beginPath();
    ctx.moveTo(0, 122);
    ctx.bezierCurveTo(-62, 60, -72, -64, -26, -142);
    ctx.quadraticCurveTo(0, -178, 27, -142);
    ctx.bezierCurveTo(75, -62, 58, 60, 0, 122);
    ctx.closePath();
    ctx.fill();
    for (let ridge = -2; ridge <= 2; ridge++) {
      ctx.beginPath();
      ctx.moveTo(ridge * 7, 105);
      ctx.bezierCurveTo(ridge * 15 - 15, 15, ridge * 12 - 10, -95, ridge * 8, -145);
      ctx.strokeStyle = ridge === 0 ? "rgba(255,238,190,.72)" : "rgba(91,83,48,.34)";
      ctx.lineWidth = ridge === 0 ? 3 : 5;
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(255,219,204,.68)";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
    return canvas;
  }

  // Three broad outer petals and three narrower inner petals. Each is
  // individually foreshortened and curled, rather than forming a flat star.
  for (let i = 0; i < 6; i++) {
    ctx.save();
    const angle = (Math.PI * 2 * i) / 6 + (i % 2 ? 0.16 : -0.12);
    ctx.rotate(angle);
    const wide = i % 2 === 0;
    const half = wide ? 34 : 25;
    const length = wide ? 178 : 163;
    const perspective = [0.78, 1.0, 0.66, 0.9, 0.72, 1.0][i];
    ctx.scale(1, perspective);

    // Soft contact shadow underneath each overlapping petal.
    ctx.save();
    ctx.translate(0, 5);
    ctx.beginPath();
    ctx.moveTo(-8, 22);
    ctx.bezierCurveTo(-half * 1.2, -22, -half * 1.45, -length * 0.68, -8, -length);
    ctx.quadraticCurveTo(half * 0.45, -length * 0.91, half * 0.55, -length * 0.72);
    ctx.bezierCurveTo(half * 1.25, -length * 0.35, half * 0.85, -35, 8, 22);
    ctx.closePath();
    ctx.fillStyle = "rgba(38,4,26,.78)";
    ctx.shadowColor = "#28051d";
    ctx.shadowBlur = 15;
    ctx.fill();
    ctx.restore();

    const petal = ctx.createLinearGradient(-half, -length, half, 38);
    petal.addColorStop(0, "#6f123d");
    petal.addColorStop(0.18, "#a20d50");
    petal.addColorStop(0.48, "#c20b5a");
    petal.addColorStop(0.74, "#8e0b49");
    petal.addColorStop(1, "#390a2c");
    ctx.fillStyle = petal;
    ctx.beginPath();
    ctx.moveTo(0, 28);
    ctx.bezierCurveTo(-half * 0.72, -8, -half * 1.16, -length * 0.55, -half * 0.34, -length * 0.91);
    ctx.quadraticCurveTo(-half * 0.08, -length * 1.12, 3, -length);
    ctx.quadraticCurveTo(half * 0.08, -length * 1.15, half * 0.38, -length * 0.94);
    ctx.bezierCurveTo(half * 1.2, -length * 0.53, half * 0.75, -8, 0, 28);
    ctx.closePath();
    ctx.fill();

    // Yellow throat streak, dark midrib and its fine luminous ridge.
    const streak = ctx.createLinearGradient(0, 4, 0, -length * 0.58);
    streak.addColorStop(0, "rgba(248,218,105,.95)");
    streak.addColorStop(0.45, "rgba(235,190,89,.76)");
    streak.addColorStop(1, "rgba(242,195,116,0)");
    ctx.beginPath();
    ctx.moveTo(-4, 3);
    ctx.quadraticCurveTo(-9, -length * 0.25, -2, -length * 0.59);
    ctx.quadraticCurveTo(8, -length * 0.3, 4, 3);
    ctx.closePath();
    ctx.fillStyle = streak;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, 20);
    ctx.bezierCurveTo(-5, -length * 0.28, 4, -length * 0.68, 0, -length * 0.98);
    ctx.strokeStyle = "rgba(46,3,30,.8)";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(4, 12);
    ctx.bezierCurveTo(9, -length * 0.25, 7, -length * 0.66, 5, -length * 0.94);
    ctx.strokeStyle = "rgba(255,203,185,.62)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Pale, narrow edge piping.
    ctx.beginPath();
    ctx.moveTo(-half * 0.34, -length * 0.91);
    ctx.quadraticCurveTo(-half * 1.16, -length * 0.55, -half * 0.72, -8);
    ctx.moveTo(half * 0.38, -length * 0.94);
    ctx.quadraticCurveTo(half * 1.2, -length * 0.53, half * 0.75, -8);
    ctx.strokeStyle = "rgba(255,211,220,.76)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Dense, irregular freckles, concentrated toward the petal throat.
    for (let dot = 0; dot < 190; dot++) {
      const t = Math.pow(random(), 0.72);
      const yy = -12 - t * length * 0.76;
      const envelope = Math.sin(Math.PI * (t * 0.83 + 0.08));
      const xx = (random() - 0.5) * half * 1.55 * envelope;
      const radius = 0.55 + random() * (t < 0.48 ? 2.3 : 1.3);
      ctx.beginPath();
      ctx.ellipse(xx, yy, radius, radius * (0.7 + random()), random() * Math.PI, 0, Math.PI * 2);
      ctx.fillStyle = random() > 0.2 ? "rgba(48,3,29,.82)" : "rgba(245,158,183,.72)";
      ctx.fill();
    }

    // Fine, random grain and stitched micro-strokes across the petal surface.
    for (let stitch = 0; stitch < 1450; stitch++) {
      const t = random();
      const yy = -8 - t * length * 0.91;
      const spread = half * (0.12 + 0.65 * Math.sin(Math.PI * t));
      const xx = (random() - 0.5) * spread * 2;
      const len = 1.5 + random() * 5.5;
      ctx.beginPath();
      ctx.moveTo(xx, yy);
      ctx.lineTo(xx + (random() - 0.5) * 2.2, yy - len);
      ctx.strokeStyle = random() > 0.48 ? "rgba(255,203,221,.16)" : "rgba(35,2,25,.22)";
      ctx.lineWidth = 0.35 + random() * 0.55;
      ctx.stroke();
    }

    // Thousands of fine, individually randomized cilia along both margins.
    for (let hair = 0; hair < 360; hair++) {
      const t = random();
      const yy = -10 - t * length * 0.86;
      const edge = half * (0.34 + 0.54 * Math.sin(Math.PI * (t * 0.9 + 0.04)));
      const side = random() > 0.5 ? 1 : -1;
      const xx = side * (edge + (random() - 0.5) * 4);
      const out = 2 + random() * 13;
      ctx.beginPath();
      ctx.moveTo(xx, yy);
      ctx.quadraticCurveTo(xx + side * out * 0.45, yy - out * 0.35, xx + side * out, yy - out * (0.45 + random() * 0.8));
      ctx.strokeStyle = random() > 0.35 ? "rgba(238,225,255,.62)" : "rgba(255,186,217,.48)";
      ctx.lineWidth = 0.35 + random() * 0.55;
      ctx.shadowColor = "#e8caff";
      ctx.shadowBlur = random() * 3.5;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // Wavy, backward-flicked tip and curled rim highlight.
    ctx.beginPath();
    ctx.moveTo(-half * 0.34, -length * 0.91);
    ctx.quadraticCurveTo(-half * 0.12, -length * 1.13, 3, -length);
    ctx.quadraticCurveTo(half * 0.48, -length * 1.18, half * 0.38, -length * 0.94);
    ctx.strokeStyle = "rgba(255,220,229,.62)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  const throat = ctx.createRadialGradient(0, 0, 2, 0, 0, 58);
  throat.addColorStop(0, "#f7f0a0");
  throat.addColorStop(0.32, "#c6cf63");
  throat.addColorStop(0.72, "rgba(154,169,65,.68)");
  throat.addColorStop(1, "rgba(107,137,43,0)");
  ctx.fillStyle = throat;
  ctx.beginPath();
  ctx.arc(0, 0, 58, 0, Math.PI * 2);
  ctx.fill();

  // Long arching filaments with prominent pollen-heavy anthers.
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI * 2 * i) / 6 + 0.18;
    const sx = Math.cos(angle) * 8;
    const sy = Math.sin(angle) * 8;
    const reach = 108 + (i % 3) * 16;
    const ex = Math.cos(angle + (i - 2.5) * 0.025) * reach;
    const ey = Math.sin(angle) * reach - 20;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.bezierCurveTo(ex * 0.3 - 8, ey * 0.45 - 22, ex * 0.82 + 14, ey * 0.78 - 16, ex, ey);
    ctx.strokeStyle = "#e4d69a";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(ex, ey, 9, 17, angle + 0.2, 0, Math.PI * 2);
    ctx.fillStyle = "#8f3b22";
    ctx.fill();
    ctx.strokeStyle = "#e7a65c";
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let grain = 0; grain < 18; grain++) {
      ctx.beginPath();
      ctx.arc(ex + (random() - 0.5) * 12, ey + (random() - 0.5) * 23, 0.8, 0, Math.PI * 2);
      ctx.fillStyle = "#f0bd70";
      ctx.fill();
    }
  }
  return canvas;
}

export function LilyBouquet() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let frame = 0;
    let start = performance.now();
    let width = 0;
    let height = 0;
    let dpr = 1;
    const random = seededRandom(4102026);
    let flowers: Flower[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      flowers = [
        { x: 0.18, y: 0.39, scale: 0.9, rotation: -0.56, tilt: -0.22, delay: 1.1, cache: makeFlowerCanvas(false, random) },
        { x: 0.5, y: 0.31, scale: 1.02, rotation: 0.12, tilt: 0.12, delay: 0.2, cache: makeFlowerCanvas(false, random) },
        { x: 0.82, y: 0.4, scale: 0.88, rotation: 0.64, tilt: 0.3, delay: 2.0, cache: makeFlowerCanvas(false, random) },
        { x: 0.72, y: 0.61, scale: 0.5, rotation: 0.9, tilt: 0.1, delay: 3.2, closed: true, cache: makeFlowerCanvas(true, random) },
      ];
    };

    const drawStem = (flower: Flower, sway: number) => {
      const baseX = width * 0.5 + sway * 10;
      const baseY = height * 0.94;
      const tipX = width * flower.x + sway * 14;
      const tipY = height * flower.y + 42;
      ctx.beginPath();
      ctx.moveTo(baseX, baseY);
      ctx.bezierCurveTo(baseX - 24, baseY - 90, tipX + 34, tipY + 80, tipX, tipY);
      ctx.strokeStyle = "#426b42";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.stroke();

      // Long, narrow leaves branching from the compact, thick stems.
      for (let leaf = 0; leaf < 2; leaf++) {
        const direction = leaf === 0 ? -1 : 1;
        const lx = baseX + direction * (32 + leaf * 5);
        const ly = baseY - 72 - leaf * 70;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(direction * (leaf === 0 ? -0.48 : 0.5));
        const leafFill = ctx.createLinearGradient(-9, 0, 10, -112);
        leafFill.addColorStop(0, "#244b35");
        leafFill.addColorStop(0.5, "#5e8b4b");
        leafFill.addColorStop(1, "#294b36");
        ctx.fillStyle = leafFill;
        ctx.beginPath();
        ctx.moveTo(0, 12);
        ctx.bezierCurveTo(-24, -24, -13, -88, 0, -118);
        ctx.bezierCurveTo(17, -82, 24, -30, 0, 12);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, 8);
        ctx.quadraticCurveTo(2, -54, 0, -112);
        ctx.strokeStyle = "rgba(190,211,125,.55)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }
    };

    const draw = (now: number) => {
      const elapsed = (now - start) / 1000;
      const reveal = Math.min(1, elapsed / 10);
      const sway = elapsed > 10 ? Math.sin((elapsed - 10) * 0.65) * 0.65 : 0;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#09080f";
      ctx.fillRect(0, 0, width, height);

      flowers.forEach((flower) => {
        if (elapsed >= flower.delay) drawStem(flower, sway);
      });

      flowers.forEach((flower, index) => {
        const progress = Math.max(0, Math.min(1, (elapsed - flower.delay) / 2.1));
        if (progress <= 0) return;
        const x = width * (flower.x + sway * (0.006 + index * 0.001));
        const y = height * flower.y;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(flower.rotation + sway * 0.045);
        ctx.globalAlpha = Math.min(1, progress * 1.25);
        const size = flower.scale * Math.min(width / 780, height / 590, 1.1) * 1.28;
        ctx.drawImage(flower.cache, -280 * size, -280 * size, 560 * size, 560 * size);
        ctx.restore();
      });

      const glow = Math.max(0, Math.min(1, (elapsed - 7.5) / 2.5));
      if (glow > 0) {
        const halo = ctx.createRadialGradient(width * 0.5, height * 0.39, 8, width * 0.5, height * 0.39, width * 0.48);
        halo.addColorStop(0, `rgba(207,165,235,${0.14 * glow})`);
        halo.addColorStop(1, "rgba(207,165,235,0)");
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, width, height);
      }
      frame = requestAnimationFrame(draw);
    };

    const replay = () => {
      start = performance.now();
    };
    resize();
    window.addEventListener("resize", resize);
    canvas.addEventListener("pointerdown", replay);
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointerdown", replay);
    };
  }, []);

  return (
    <div style={{ width: "100%", height: "100svh", minHeight: "100vh", overflow: "hidden", background: "#09080f" }}>
      <canvas
        ref={canvasRef}
        aria-label="Animated bouquet of richly textured pink Stargazer lilies. Tap to replay the drawing."
        role="img"
        style={{ display: "block", width: "100%", height: "100%", cursor: "pointer", touchAction: "manipulation" }}
      />
    </div>
  );
}
