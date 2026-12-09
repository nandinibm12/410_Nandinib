"use client";

import { useEffect, useRef } from "react";

type Flower = {
  x: number;
  y: number;
  scale: number;
  rotation: number;
  delay: number;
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
  canvas.width = 420;
  canvas.height = 420;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const cx = 210;
  const cy = 210;
  ctx.translate(cx, cy);

  if (closed) {
    ctx.save();
    ctx.rotate(-0.12);
    const bud = ctx.createLinearGradient(-28, -105, 30, 90);
    bud.addColorStop(0, "#f8a0c9");
    bud.addColorStop(0.48, "#d72d78");
    bud.addColorStop(1, "#671b49");
    ctx.fillStyle = bud;
    ctx.beginPath();
    ctx.moveTo(0, 95);
    ctx.bezierCurveTo(-53, 35, -58, -52, -9, -112);
    ctx.bezierCurveTo(5, -128, 20, -120, 30, -102);
    ctx.bezierCurveTo(68, -45, 49, 42, 0, 95);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(255,220,238,.7)";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
    return canvas;
  }

  // Six curled, overlapping petals.
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((Math.PI * 2 * i) / 6 + (i % 2 ? 0.12 : -0.08));
    const petal = ctx.createLinearGradient(0, -150, 0, 80);
    petal.addColorStop(0, "#f7a1ca");
    petal.addColorStop(0.24, "#ed5b9d");
    petal.addColorStop(0.66, "#c51c68");
    petal.addColorStop(1, "#681742");
    ctx.fillStyle = petal;
    ctx.beginPath();
    ctx.moveTo(0, 18);
    ctx.bezierCurveTo(-68, -24, -92, -104, -30, -158);
    ctx.bezierCurveTo(-12, -174, 15, -170, 30, -150);
    ctx.bezierCurveTo(91, -91, 64, -24, 0, 18);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(255,224,241,.78)";
    ctx.stroke();

    // Luminous midrib and fine veins.
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.bezierCurveTo(8, -42, -10, -103, 0, -157);
    ctx.strokeStyle = "rgba(255,222,239,.52)";
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let vein = 0; vein < 5; vein++) {
      const yy = -28 - vein * 22;
      ctx.beginPath();
      ctx.moveTo(0, yy);
      ctx.quadraticCurveTo((vein % 2 ? 1 : -1) * (22 + vein * 3), yy - 17, (vein % 2 ? 1 : -1) * (38 + vein * 4), yy - 31);
      ctx.strokeStyle = "rgba(255,194,222,.2)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Dark freckles, seeded so the flower stays visually stable.
    for (let dot = 0; dot < 19; dot++) {
      const yy = -35 - random() * 92;
      const spread = (1 - Math.abs(yy + 85) / 125) * 28 + 5;
      const xx = (random() - 0.5) * spread * 2;
      ctx.beginPath();
      ctx.ellipse(xx, yy, 1.3 + random() * 1.8, 2 + random() * 2.2, random(), 0, Math.PI * 2);
      ctx.fillStyle = "rgba(70,12,43,.72)";
      ctx.fill();
    }

    // Tiny stitched grain and white-lavender edge hairs.
    for (let stitch = 0; stitch < 30; stitch++) {
      const yy = -18 - random() * 132;
      const side = random() > 0.5 ? 1 : -1;
      const xx = side * (18 + random() * 31);
      ctx.beginPath();
      ctx.moveTo(xx, yy);
      ctx.lineTo(xx + side * 2, yy - 3);
      ctx.strokeStyle = "rgba(255,220,239,.2)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    for (let hair = 0; hair < 18; hair++) {
      const yy = -26 - hair * 7;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * (40 + Math.sin(hair) * 8), yy);
        ctx.quadraticCurveTo(side * 58, yy - 8, side * 66, yy - 15);
        ctx.strokeStyle = "rgba(231,222,255,.8)";
        ctx.lineWidth = 1.1;
        ctx.shadowColor = "#d9caff";
        ctx.shadowBlur = 7;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
    }
    ctx.restore();
  }

  // Yellow-green throat and six stamens with warm anthers.
  const throat = ctx.createRadialGradient(0, 0, 2, 0, 0, 48);
  throat.addColorStop(0, "#eff7a0");
  throat.addColorStop(0.4, "#a9c84d");
  throat.addColorStop(1, "rgba(107,137,43,0)");
  ctx.fillStyle = throat;
  ctx.beginPath();
  ctx.arc(0, 0, 48, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI * 2 * i) / 6 + 0.2;
    const sx = Math.cos(angle) * 9;
    const sy = Math.sin(angle) * 9;
    const ex = Math.cos(angle) * (54 + (i % 2) * 9);
    const ey = Math.sin(angle) * (54 + (i % 2) * 9) - 12;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(ex * 0.72, ey * 0.72 - 15, ex, ey);
    ctx.strokeStyle = "#d5d58a";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(ex, ey, 6, 10, angle, 0, Math.PI * 2);
    ctx.fillStyle = "#a64d25";
    ctx.fill();
    ctx.strokeStyle = "#e9a05a";
    ctx.lineWidth = 1.2;
    ctx.stroke();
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
        { x: 0.28, y: 0.32, scale: 0.72, rotation: -0.32, delay: 1.2, cache: makeFlowerCanvas(false, random) },
        { x: 0.51, y: 0.22, scale: 0.86, rotation: 0.08, delay: 0.2, cache: makeFlowerCanvas(false, random) },
        { x: 0.73, y: 0.34, scale: 0.7, rotation: 0.38, delay: 2.1, cache: makeFlowerCanvas(false, random) },
        { x: 0.82, y: 0.57, scale: 0.4, rotation: 0.55, delay: 3.4, closed: true, cache: makeFlowerCanvas(true, random) },
      ];
    };

    const drawStem = (x: number, y: number, sway: number, bud = false) => {
      const baseX = width * 0.5 + sway * 12;
      const baseY = height * 0.94;
      const tipX = width * x + sway * 18;
      const tipY = height * y + 25;
      ctx.beginPath();
      ctx.moveTo(baseX, baseY);
      ctx.bezierCurveTo(baseX + (tipX - baseX) * 0.2 - 55, baseY - 95, tipX + 45, tipY + 115, tipX, tipY);
      ctx.strokeStyle = "#426b42";
      ctx.lineWidth = bud ? 5 : 6;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(baseX - 25, baseY - 85, 12, 42, -0.8, 0, Math.PI * 2);
      ctx.fillStyle = "#315b3c";
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(baseX + 24, baseY - 145, 10, 34, 0.9, 0, Math.PI * 2);
      ctx.fill();
    };

    const draw = (now: number) => {
      const elapsed = (now - start) / 1000;
      const reveal = Math.min(1, elapsed / 10);
      const sway = elapsed > 10 ? Math.sin((elapsed - 10) * 0.65) * 0.65 : 0;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#09080f";
      ctx.fillRect(0, 0, width, height);

      // Subtle horizontal atmospheric streaks.
      for (let i = 0; i < 9; i++) {
        const yy = height * (0.12 + i * 0.085);
        ctx.fillStyle = "rgba(198,170,222,.025)";
        ctx.fillRect(0, yy, width, 1);
      }

      flowers.forEach((flower, index) => {
        const progress = Math.max(0, Math.min(1, (elapsed - flower.delay) / 2.1));
        const visible = Math.min(1, Math.max(0, (reveal * 1.25 - flower.delay * 0.06)));
        if (progress <= 0 && elapsed < flower.delay) return;
        const x = flower.x + sway * (0.006 + index * 0.001);
        drawStem(x, flower.y, sway, flower.closed);
      });

      flowers.forEach((flower, index) => {
        const progress = Math.max(0, Math.min(1, (elapsed - flower.delay) / 2.1));
        if (progress <= 0) return;
        const x = width * (flower.x + sway * (0.006 + index * 0.001));
        const y = height * flower.y;
        const bloom = Math.min(1, progress * 1.25);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(flower.rotation + sway * 0.045);
        ctx.globalAlpha = bloom;
        const size = flower.scale * Math.min(width / 900, height / 540, 1.15) * 1.55;
        ctx.drawImage(flower.cache, -210 * size, -210 * size, 420 * size, 420 * size);
        ctx.restore();
      });

      // Final soft halo comes in after the drawing sequence.
      const glow = Math.max(0, Math.min(1, (elapsed - 7.5) / 2.5));
      if (glow > 0) {
        const halo = ctx.createRadialGradient(width * 0.52, height * 0.34, 8, width * 0.52, height * 0.34, width * 0.42);
        halo.addColorStop(0, `rgba(207,165,235,${0.11 * glow})`);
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
    <div style={{ width: "100%", height: "min(430px, 65vw)", minHeight: 290, overflow: "hidden", borderRadius: 8, background: "#09080f" }}>
      <canvas
        ref={canvasRef}
        aria-label="Animated bouquet of pink Stargazer lilies. Tap to replay the drawing."
        role="img"
        style={{ display: "block", width: "100%", height: "100%", cursor: "pointer", touchAction: "manipulation" }}
      />
    </div>
  );
}
