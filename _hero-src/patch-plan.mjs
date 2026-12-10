// After `refkit plan --brief`: what a brief cannot say. The sky is two boxes: above, and a glow at the horizon.
// A sky box is painted in 7 tones round its body tone, toward its ramp's neighbours (blockout.js skyTones).
//   node patch-plan.mjs [plan.json | plan-light.json]
import { readFileSync, writeFileSync } from 'node:fs';
const file = process.argv[2] ?? 'plan.json', light = /light/.test(file);
const p = JSON.parse(readFileSync(file, 'utf8'));
const SET = light
  ? { sky: [0x9c9a84, 0xb7b59c, 0xcbc6ac], skyglow: [0xcbc6ac, 0xd6d0b6, 0xf2ecd4] }
  : { sky: [0x0c1320, 0x182b40, 0x244553], skyglow: [0x244553, 0x3a6065, 0xd8a56c] };
for (const [id, ramp] of Object.entries(SET)) {
  const s = p.shapes.find((x) => x.id === id);
  p.palette.ramps[s.material.ramp] = ramp; s.material.body = 1; s.tone = ramp[1];
}
p.palette.colors = [...new Set([...p.palette.colors, ...Object.values(SET).flat()])];
writeFileSync(file, JSON.stringify(p, null, 1));
console.log(`patch-plan: ${file}: sky ramps set,`, p.palette.colors.length, 'plan colours');
