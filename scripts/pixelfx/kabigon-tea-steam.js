// Warm tea steam. The final curl briefly forms a small heart.
import { clamp, hex } from "../../core/index.js";

export const meta = {
  name: "Kabigon tea steam",
  desc: "Two curls of warm steam rise from a teacup.",
  tags: ["farm", "steam", "one-shot"],
  size: [16, 20],
  origin: [8, 18],
  duration: 1.6,
  loop: false,
  fps: 12,
  options: {},
};

const cream = hex("#fff4d8");
const blush = hex("#f8c8bf");
const heart = [".xx.xx.", "xxxxxxx", ".xxxxx.", "..xxx..", "...x..."];

export function draw(p, t) {
  for (const delay of [0, 0.24]) {
    const age = (t - delay) / 1.12;
    if (age <= 0 || age >= 1) continue;
    for (let step = 0; step < 6; step++) {
      const height = age * 14 - step * 0.6;
      if (height < 1) continue;
      const x = Math.sin(height * 0.53 + delay * 8) * (1 + age);
      const opacity = Math.sin(Math.PI * age) * (0.72 - step * 0.07);
      p.disc(x, -height, 0.75, step > 3 ? blush : cream, opacity);
    }
  }
  const progress = clamp((t - 0.65) / 0.85, 0, 1);
  const opacity = Math.min(1, Math.sin(Math.PI * progress) * 1.25);
  heart.forEach((row, y) => [...row].forEach((cell, x) => {
    if (cell === "x") p.dot(x - 1, y - 11 - Math.floor(5 * progress), y < 2 ? cream : blush, opacity);
  }));
}
