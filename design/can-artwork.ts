/**
 * Source artwork for the can labels, droplets and fruit faces. The site does not load
 * this file: it uses the finished images in public/images/textures. Keep it to redraw
 * those images if a label ever changes.
 */
import * as THREE from "three";
import { flavours, type FlavourKey } from "@/config/flavours";
import { LOGO_BUBBLES, LOGO_PATHS } from "@/lib/brand/logo-paths";
import { flavourFruits, fruitSvgs, svgToDataUrl, type FruitName } from "@/lib/brand/fruit-svgs";

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Label artwork failed to load"));
    img.src = src;
  });

/** Art direction per can: background, liquid, lettering. */
const art: Record<FlavourKey, { body: string; deep: string; wave: string; letters: string; bubble: [string, string]; name: string; rays: string }> = {
  strawberry: { body: "#FF5CA8", deep: "#F0338B", wave: "#7025CB", letters: "#FFF8F0", bubble: ["#A855F7", "#5B16B0"], name: "#32105C", rays: "#FFC533" },
  mango: { body: "#FFD23F", deep: "#FFBA14", wave: "#FF6B4A", letters: "#32105C", bubble: ["#A855F7", "#5B16B0"], name: "#32105C", rays: "#FF4E9F" },
  blueberry: { body: "#8A35E8", deep: "#6A1FCB", wave: "#7ED957", letters: "#FFF8F0", bubble: ["#FF9CCB", "#FF4E9F"], name: "#32105C", rays: "#7ED957" },
};

function drawLogo(ctx: CanvasRenderingContext2D, cx: number, cy: number, width: number, a: (typeof art)[FlavourKey]) {
  const s = width / 1370; // letter span in source units
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.translate(-1092, -330);
  ctx.fillStyle = a.rays;
  ctx.fill(new Path2D(LOGO_PATHS.rays));
  ctx.fillStyle = a.letters;
  ctx.fill(new Path2D(LOGO_PATHS.letters), "evenodd");
  ctx.fillStyle = a.bubble[0];
  ctx.fill(new Path2D(LOGO_PATHS.smile));
  for (const b of LOGO_BUBBLES) {
    ctx.save();
    ctx.translate(b.cx, b.cy);
    ctx.rotate((b.rot * Math.PI) / 180);
    const g = ctx.createLinearGradient(-b.rx, -b.ry, b.rx, b.ry);
    g.addColorStop(0, a.bubble[0]);
    g.addColorStop(1, a.bubble[1]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, b.rx, b.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineCap = "round";
    ctx.lineWidth = b.rx * 0.24;
    ctx.beginPath();
    ctx.ellipse(0, 0, b.rx * 0.66, b.ry * 0.7, 0, Math.PI * 1.12, Math.PI * 1.45);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

async function drawLabel(key: FlavourKey, W: number) {
  const H = Math.round(W * 0.735);
  const flavour = flavours.find((f) => f.key === key)!;
  const a = art[key];
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-jakarta").trim() || "sans-serif";
  await Promise.all([document.fonts.load(`800 100px ${family}`), document.fonts.load(`700 40px ${family}`)]).catch(() => {});
  const [fruitA, fruitB] = await Promise.all(flavourFruits[key].map((f) => loadImage(svgToDataUrl(fruitSvgs[f]))));

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, a.body);
  bg.addColorStop(0.55, a.body);
  bg.addColorStop(1, a.deep);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Liquid: periodic over each half so the two front panels meet cleanly.
  const P = W / 2;
  const wave = (x: number, phase: number) =>
    Math.sin((x / P) * Math.PI * 2 + phase) * 0.6 + Math.sin((x / P) * Math.PI * 4 + phase * 1.7) * 0.4;
  const pour = (level: number, amp: number, phase: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 6) ctx.lineTo(x, level * H + wave(x, phase) * amp * H);
    ctx.lineTo(W, H);
    ctx.fill();
  };
  pour(0.545, 0.05, 0.4, a.wave);
  pour(0.605, 0.045, 1.5, "#FFF8F0");

  for (const cx of [W * 0.25, W * 0.75]) {
    // carbonation
    ctx.lineWidth = W * 0.0022;
    for (let i = 0; i < 26; i++) {
      const r = W * (0.003 + ((i * 7919) % 13) / 1300);
      const x = cx + (((i * 5417) % 997) / 997 - 0.5) * P * 0.96;
      const y = H * (0.04 + (((i * 3571) % 787) / 787) * 0.47);
      ctx.strokeStyle = ctx.fillStyle = i % 3 ? "rgba(255,255,255,.5)" : "rgba(255,255,255,.22)";
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      if (i % 3) ctx.stroke();
      else ctx.fill();
    }

    drawLogo(ctx, cx + W * 0.002, H * 0.235, W * 0.272, a);

    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = a.letters;
    ctx.font = `700 ${W * 0.0118}px ${family}`;
    ctx.letterSpacing = `${W * 0.0026}px`;
    ctx.fillText("PREBIOTIC SPARKLING SODA", cx, H * 0.36);

    // fruit bobbing on the pour
    const size = W * 0.155;
    const place = (img: HTMLImageElement, x: number, y: number, s: number, rot: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.shadowColor = "rgba(50,16,92,.28)";
      ctx.shadowBlur = W * 0.008;
      ctx.shadowOffsetY = W * 0.004;
      ctx.drawImage(img, -s / 2, -s / 2, s, s);
      ctx.restore();
    };
    place(fruitB, cx + W * 0.068, H * 0.5, size * 0.95, 0.2);
    place(fruitA, cx - W * 0.058, H * 0.525, size * 1.08, -0.16);

    ctx.fillStyle = a.name;
    ctx.letterSpacing = `${-W * 0.0012}px`;
    const fit = (text: string, max: number, start: number) => {
      let px = start;
      ctx.font = `800 ${px}px ${family}`;
      const w = ctx.measureText(text).width;
      if (w > max) px *= max / w;
      ctx.font = `800 ${px}px ${family}`;
    };
    fit(flavour.lines[0], W * 0.262, W * 0.054);
    ctx.fillText(flavour.lines[0], cx, H * 0.755);
    fit(flavour.lines[1], W * 0.262, W * 0.054);
    ctx.fillText(flavour.lines[1], cx, H * 0.825);

    ctx.fillStyle = key === "mango" ? "#D93A7F" : "#7025CB";
    ctx.font = `700 ${W * 0.0118}px ${family}`;
    ctx.letterSpacing = `${W * 0.0022}px`;
    ctx.fillText("GOOD VIBES. HAPPY GUTS.", cx, H * 0.885);
  }
  return canvas;
}

const labelCache = new Map<string, Promise<THREE.CanvasTexture>>();

export function getLabelTexture(key: FlavourKey, width: number) {
  const id = `${key}:${width}`;
  let entry = labelCache.get(id);
  if (!entry) {
    entry = drawLabel(key, width).then((canvas) => {
      const t = new THREE.CanvasTexture(canvas);
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = THREE.RepeatWrapping;
      t.anisotropy = 8;
      return t;
    });
    labelCache.set(id, entry);
  }
  return entry;
}

const fruitCache = new Map<FruitName, Promise<THREE.CanvasTexture>>();
export function getFruitTexture(name: FruitName) {
  let entry = fruitCache.get(name);
  if (!entry) {
    entry = loadImage(svgToDataUrl(fruitSvgs[name])).then((img) => {
      const c = document.createElement("canvas");
      c.width = c.height = 512;
      c.getContext("2d")!.drawImage(img, 0, 0, 512, 512);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    });
    fruitCache.set(name, entry);
  }
  return entry;
}

let condensation: THREE.DataTexture | null = null;
/** Normal map of cold-can droplets, built from a field of spherical caps. */
export function getCondensationMap() {
  if (condensation) return condensation;
  const N = 512;
  const h = new Float32Array(N * N);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 620; i++) {
    const big = rnd() > 0.93;
    const r = big ? 8 + rnd() * 6 : 1.8 + rnd() * 3.4;
    const cx = rnd() * N;
    const cy = rnd() * N;
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++) {
        const d = ((x - cx) ** 2 + (y - cy) ** 2) / (r * r);
        if (d >= 1) continue;
        const idx = ((y + N) % N) * N + ((x + N) % N);
        h[idx] = Math.max(h[idx], Math.sqrt(1 - d) * r * 0.62);
      }
  }
  const data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const at = (dx: number, dy: number) => h[((y + dy + N) % N) * N + ((x + dx + N) % N)];
      const nx = (at(-1, 0) - at(1, 0)) * 0.5;
      const ny = (at(0, -1) - at(0, 1)) * 0.5;
      const l = Math.hypot(nx, ny, 1);
      data.set([(nx / l) * 127 + 128, (ny / l) * 127 + 128, (1 / l) * 127 + 128, 255], (y * N + x) * 4);
    }
  condensation = new THREE.DataTexture(data, N, N);
  condensation.wrapS = condensation.wrapT = THREE.RepeatWrapping;
  condensation.repeat.set(5, 3.6);
  condensation.magFilter = THREE.LinearFilter;
  condensation.minFilter = THREE.LinearMipmapLinearFilter;
  condensation.generateMipmaps = true;
  condensation.needsUpdate = true;
  return condensation;
}
