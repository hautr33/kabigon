// Kabigon farm: watering a 32 px plot. Three drops plink onto soil, each leaving a small low-angle ring and a bead hop.
// Built on pixelfx's water helpers (ring, bead) — MIT, patch-gg/pixelfx.
import { fit, clamp, ease } from "../../core/index.js";
import { ring, bead } from "./_lib.js";

export const meta = {
  name: "Kabigon water",
  desc: "Three soft drops land on a farm plot, each with a tiny ring and a bead hop, then fade.",
  tags: ["water", "farm", "one-shot"],
  size: [40, 24],
  origin: [20, 15],
  duration: 0.8,
  loop: false,
  fps: 20,
  bg: "ground",
  options: { palette: ["#3d6e9e", "#5f98c2", "#7fb8de", "#8fc7e8", "#b4def5", "#d9f2ff", "#f2fbff", "#ffffff"], seed: 4 },
};

const DROPS = [[-7, -2, 0], [6, 1, 0.12], [-1, 3, 0.24]]; // x, y, delay

export function draw(p, t, o) {
  const C = fit(o.palette, 8);
  DROPS.forEach(([x, y, d], i) => {
    const a = t - d;
    if (a < 0) {
      // falling drop just before it lands
      const h = (-a) * 120;
      if (h < 14) bead(p, x, y - h, 0, 120, 2, C);
      return;
    }
    const life = 0.5, k = clamp(1 - a / life, 0, 1);
    if (k <= 0) return;
    ring(p, x, y, 1 + 7 * ease.outCubic(a / life), 0.45, k, C, { n: 2, gap: 2.5, hot: a < 0.08, seed: i + o.seed, wob: 0.3 });
    // a bead hops up and falls back
    const b = a * 1.0, hy = 40 * b - 0.5 * 260 * b * b;
    if (hy > 0) bead(p, x + (i - 1) * 1.5, y - hy, (i - 1) * 6, 40 - 260 * b, 1, C);
  });
}
