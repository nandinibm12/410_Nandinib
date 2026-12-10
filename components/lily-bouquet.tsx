"use client";

import { useEffect, useRef } from "react";

type Flower = {
  x: number;
  y: number;
  rotation: number;
  tilt: number;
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
  canvas.width = 560;
  canvas.height = 560;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.translate(280, 280);
  const R = 180;

  if (closed) {
    ctx.save();
    ctx.rotate(-0.12);
    const bud = ctx.createLinearGradient(-36, -R, 38, R * 0.68);
    bud.addColorStop(0, "#d9e59a");
    bud.addColorStop(0.38, "#b8c96e");
    bud.addColorStop(0.7, "#d98c9d");
    bud.addColorStop(1, "#8e0f45");
    ctx.fillStyle = bud;
    ctx.beginPath();
    ctx.moveTo(0, R * 0.68);
    ctx.bezierCurveTo(-58, 72, -63, -105, -25, -R * 0.82);
    ctx.quadraticCurveTo(0, -R, 25, -R * 0.82);
    ctx.bezierCurveTo(66, -105, 57, 72, 0, R * 0.68);
    ctx.closePath();
    ctx.fill();
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 7, R * 0.62);
      ctx.bezierCurveTo(i * 11 - 10, 5, i * 10, -R * 0.55, i * 8, -R * 0.8);
      ctx.strokeStyle = i === 0 ? "rgba(245,244,179,.72)" : "rgba(61,92,44,.45)";
      ctx.lineWidth = i === 0 ? 2 : 4;
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(247,168,204,.6)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    return canvas;
  }

  // Six petals share a tight base. Three broad and three narrow petals
  // alternate, with independent foreshortening and curl.
  const foreshorten = [0.78, 0.94, 0.68, 0.84, 0.72, 1];
  const curls = [-0.1, 0.12, -0.16, 0.08, 0.14, -0.08];
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((Math.PI * 2 * i) / 6 + curls[i]);
    ctx.scale(i % 2 === 0 ? 1 : 0.86, foreshorten[i]);
    const half = R * 0.275;
    const tipX = (i % 2 === 0 ? -0.035 : 0.045) * R;

    // Contact shadow creates depth where the petals overlap at the throat.
    ctx.beginPath();
    ctx.moveTo(-4, 15);
    ctx.bezierCurveTo(-half * 0.7, -R * 0.18, -half, -R * 0.45, -half * 0.48, -R * 0.78);
    ctx.quadraticCurveTo(tipX - 8, -R * 1.08, tipX, -R);
    ctx.quadraticCurveTo(tipX + 12, -R * 1.05, half * 0.52, -R * 0.77);
    ctx.bezierCurveTo(half, -R * 0.43, half * 0.72, -R * 0.16, 4, 15);
    ctx.closePath();
    ctx.fillStyle = "rgba(40,3,24,.68)";
    ctx.shadowColor = "#260219";
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.shadowBlur = 0;

    const fill = ctx.createLinearGradient(-half, -R, half, 22);
    fill.addColorStop(0, "#8e0f45");
    fill.addColorStop(0.48, "#e0286e");
    fill.addColorStop(0.82, "#b91b5b");
    fill.addColorStop(1, "#8e0f45");
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(0, 18);
    ctx.bezierCurveTo(-half * 0.72, -R * 0.16, -half, -R * 0.45, -half * 0.48, -R * 0.78);
    ctx.quadraticCurveTo(tipX - 8, -R * 1.08, tipX, -R);
    ctx.quadraticCurveTo(tipX + 12, -R * 1.05, half * 0.52, -R * 0.77);
    ctx.bezierCurveTo(half, -R * 0.43, half * 0.72, -R * 0.16, 0, 18);
    ctx.closePath();
    ctx.fill();

    // Narrow tapered yellow-green stripe from the petal base to 55% of R.
    const stripe = ctx.createLinearGradient(0, 0, 0, -R * 0.55);
    stripe.addColorStop(0, "#d7dc69");
    stripe.addColorStop(0.7, "rgba(183,198,75,.9)");
    stripe.addColorStop(1, "rgba(183,198,75,0)");
    ctx.beginPath();
    ctx.moveTo(-1.5, 8);
    ctx.quadraticCurveTo(-5, -R * 0.23, -1, -R * 0.55);
    ctx.quadraticCurveTo(3, -R * 0.28, 1.5, 8);
    ctx.closePath();
    ctx.fillStyle = stripe;
    ctx.fill();

    // Thin pale edge and raised, shadowed midrib.
    ctx.beginPath();
    ctx.moveTo(-half * 0.48, -R * 0.78);
    ctx.quadraticCurveTo(-half, -R * 0.45, -half * 0.72, -R * 0.16);
    ctx.moveTo(half * 0.52, -R * 0.77);
    ctx.quadraticCurveTo(half, -R * 0.43, half * 0.72, -R * 0.16);
    ctx.strokeStyle = "#f7a8cc";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.bezierCurveTo(-3, -R * 0.24, 4, -R * 0.62, tipX, -R);
    ctx.strokeStyle = "rgba(65,3,34,.72)";
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(3, 5);
    ctx.quadraticCurveTo(8, -R * 0.28, tipX + 3, -R * 0.68);
    ctx.strokeStyle = "rgba(255,211,222,.48)";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Round, high-contrast freckles, heavier near the lower half.
    for (let dot = 0; dot < 165; dot++) {
      const t = Math.pow(random(), 0.72);
      const yy = -8 - t * R * 0.76;
      const widthAt = half * Math.sin(Math.PI * (0.08 + t * 0.84));
      const xx = (random() - 0.5) * widthAt * 1.8;
      const radius = 0.8 + random() * (t < 0.5 ? 1.8 : 1.2);
      ctx.beginPath();
      ctx.arc(xx, yy, radius, 0, Math.PI * 2);
      ctx.fillStyle = "#6d0a2e";
      ctx.fill();
    }

    // Random grain stitches and short, translucent hairs at the margins.
    for (let stitch = 0; stitch < 1050; stitch++) {
      const t = random();
      const yy = -6 - t * R * 0.92;
      const spread = half * (0.12 + 0.82 * Math.sin(Math.PI * t));
      const xx = (random() - 0.5) * spread * 2;
      ctx.beginPath();
      ctx.moveTo(xx, yy);
      ctx.lineTo(xx + (random() - 0.5) * 2, yy - 1.5 - random() * 4);
      ctx.strokeStyle = random() > 0.5 ? "rgba(255,220,235,.13)" : "rgba(49,2,28,.2)";
      ctx.lineWidth = 0.35;
      ctx.stroke();
    }
    for (let hair = 0; hair < 250; hair++) {
      const t = random();
      const yy = -8 - t * R * 0.88;
      const edge = half * (0.12 + 0.82 * Math.sin(Math.PI * t));
      const side = random() > 0.5 ? 1 : -1;
      const xx = side * (edge + random() * 2);
      const length = 1.5 + random() * 6;
      ctx.beginPath();
      ctx.moveTo(xx, yy);
      ctx.quadraticCurveTo(xx + side * length * 0.5, yy - length * 0.3, xx + side * length, yy - length * 0.65);
      ctx.strokeStyle = "rgba(239,225,255,.28)";
      ctx.lineWidth = 0.35;
      ctx.stroke();
    }

    // Back-curled pointed tip.
    ctx.beginPath();
    ctx.moveTo(tipX - 7, -R * 0.94);
    ctx.quadraticCurveTo(tipX + 16, -R * 1.1, tipX + 2, -R);
    ctx.strokeStyle = "rgba(255,220,235,.58)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  // No central yellow radial glow. Six filaments all sweep toward one side.
  for (let i = 0; i < 6; i++) {
    const startX = (i - 2.5) * 3;
    const startY = 1 + i * 1.2;
    const endX = 34 + i * 8;
    const endY = -R * (0.48 + (i % 3) * 0.035);
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.bezierCurveTo(startX + 22, -20, endX - 20, endY - 20, endX, endY);
    ctx.strokeStyle = "#c9d16d";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.save();
    ctx.translate(endX, endY);
    ctx.rotate(-0.32);
    ctx.beginPath();
    ctx.ellipse(0, 0, R * 0.06, R * 0.0175, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#a95a32";
    ctx.fill();
    ctx.strokeStyle = "#e7ad6c";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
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
    let motes: { x: number; y: number; radius: number; speed: number; phase: number; alpha: number }[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      flowers = [
        { x: 0.29, y: 0.19, rotation: -0.61, tilt: 0.76, delay: 0.2, cache: makeFlowerCanvas(false, random) },
        { x: 0.71, y: 0.2, rotation: 0.61, tilt: 0.76, delay: 1.1, cache: makeFlowerCanvas(false, random) },
        { x: 0.5, y: 0.43, rotation: 0.05, tilt: 0.92, delay: 2.0, cache: makeFlowerCanvas(false, random) },
        { x: 0.82, y: 0.46, rotation: 0.1, tilt: 0.78, delay: 3.0, closed: true, cache: makeFlowerCanvas(true, random) },
      ];
      motes = Array.from({ length: 54 }, () => ({
        x: random(),
        y: random(),
        radius: 0.45 + random() * 1.5,
        speed: 0.012 + random() * 0.035,
        phase: random() * Math.PI * 2,
        alpha: 0.12 + random() * 0.34,
      }));
    };

    const drawStem = (flower: Flower, sway: number, bloomSize: number) => {
      const baseX = width * (0.5 + sway * 0.008);
      const baseY = height * 0.79;
      const tipX = width * flower.x + sway * 10;
      const tipY = height * flower.y + (flower.closed ? 122 : 12) * bloomSize;
      ctx.beginPath();
      ctx.moveTo(baseX, baseY);
      ctx.bezierCurveTo(baseX - 18, baseY - 58, tipX + 28, tipY + 52, tipX, tipY);
      ctx.strokeStyle = "#426b42";
      ctx.lineWidth = 9;
      ctx.lineCap = "round";
      ctx.stroke();

      for (let leaf = 0; leaf < 2; leaf++) {
        const side = leaf === 0 ? -1 : 1;
        const lx = baseX + side * (22 + leaf * 8);
        const ly = baseY - 45 - leaf * 45;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(side * 0.42);
        const leafFill = ctx.createLinearGradient(-7, 0, 8, -90);
        leafFill.addColorStop(0, "#244b35");
        leafFill.addColorStop(0.5, "#65934c");
        leafFill.addColorStop(1, "#294b36");
        ctx.fillStyle = leafFill;
        ctx.beginPath();
        ctx.moveTo(0, 8);
        ctx.bezierCurveTo(-17, -20, -9, -70, 0, -94);
        ctx.bezierCurveTo(12, -67, 17, -22, 0, 8);
        ctx.fill();
        ctx.restore();
      }
    };

    const draw = (now: number) => {
      const elapsed = (now - start) / 1000;
      const sway = elapsed > 10 ? Math.sin((elapsed - 10) * 0.65) * 0.65 : 0;
      ctx.clearRect(0, 0, width, height);

      // Deep ink backdrop with a restrained plum atmosphere behind the blooms.
      const backdrop = ctx.createLinearGradient(0, 0, width * 0.12, height);
      backdrop.addColorStop(0, "#100b18");
      backdrop.addColorStop(0.48, "#09080f");
      backdrop.addColorStop(1, "#05070b");
      ctx.fillStyle = backdrop;
      ctx.fillRect(0, 0, width, height);

      const atmosphere = ctx.createRadialGradient(width * 0.5, height * 0.34, 0, width * 0.5, height * 0.34, width * 0.72);
      atmosphere.addColorStop(0, "rgba(118,30,78,0.17)");
      atmosphere.addColorStop(0.48, "rgba(74,35,91,0.08)");
      atmosphere.addColorStop(1, "rgba(8,7,15,0)");
      ctx.fillStyle = atmosphere;
      ctx.fillRect(0, 0, width, height);

      // Fine drifting pollen gives the dark negative space a sense of scale.
      motes.forEach((mote) => {
        const driftY = (mote.y - elapsed * mote.speed + 1) % 1;
        const driftX = mote.x + Math.sin(elapsed * 0.22 + mote.phase) * 0.009;
        const pulse = 0.72 + Math.sin(elapsed * 0.8 + mote.phase) * 0.28;
        ctx.beginPath();
        ctx.arc(driftX * width, driftY * height, mote.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,207,225,${mote.alpha * pulse})`;
        ctx.fill();
      });

      const bloomSize = (width * 0.3) / 180;
      flowers.forEach((flower) => {
        if (elapsed >= flower.delay) drawStem(flower, sway, bloomSize);
      });

      flowers.forEach((flower, index) => {
        const progress = Math.max(0, Math.min(1, (elapsed - flower.delay) / 2.1));
        if (progress <= 0) return;
        const x = width * (flower.x + sway * (0.006 + index * 0.001));
        const y = height * flower.y;
        ctx.save();
        ctx.translate(x, y);
        const breathing = Math.sin(elapsed * 0.52 + index * 1.7) * 0.012;
        ctx.rotate(flower.rotation + sway * 0.045 + breathing);
        ctx.scale(flower.tilt, 1);
        ctx.globalAlpha = Math.min(1, progress * 1.25);
        ctx.drawImage(flower.cache, -280 * bloomSize, -280 * bloomSize, 560 * bloomSize, 560 * bloomSize);
        ctx.restore();
      });

      // A soft edge vignette keeps attention on the luminous petals.
      const vignette = ctx.createRadialGradient(width * 0.5, height * 0.42, width * 0.2, width * 0.5, height * 0.42, width * 0.78);
      vignette.addColorStop(0, "rgba(0,0,0,0)");
      vignette.addColorStop(1, "rgba(0,0,0,0.48)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);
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
        aria-label="Animated bouquet of pink Stargazer lilies. Tap to replay the drawing."
        role="img"
        style={{ display: "block", width: "100%", height: "100%", cursor: "pointer", touchAction: "manipulation" }}
      />
    </div>
  );
}
