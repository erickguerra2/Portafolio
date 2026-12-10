// Genera lib/landmask.ts: una máscara de tierra/agua equirectangular (W×H bits)
// a partir de world-atlas/land-110m (ISC, derivado de Natural Earth, dominio público).
// Uso: node scripts/build-landmask.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { feature } from "topojson-client";
import { geoContains } from "d3-geo";

const require = createRequire(import.meta.url);
const topo = JSON.parse(readFileSync(require.resolve("world-atlas/land-110m.json"), "utf8"));
const land = feature(topo, topo.objects.land);

const W = 360;
const H = 180;
const bytes = new Uint8Array((W * H) / 8);
let count = 0;

for (let y = 0; y < H; y++) {
  const lat = 90 - (y + 0.5) * (180 / H);
  for (let x = 0; x < W; x++) {
    const lng = -180 + (x + 0.5) * (360 / W);
    if (geoContains(land, [lng, lat])) {
      const i = y * W + x;
      bytes[i >> 3] |= 1 << (i & 7);
      count++;
    }
  }
}

const b64 = Buffer.from(bytes).toString("base64");
const out = `// Archivo generado por scripts/build-landmask.mjs. No editar a mano.
// Máscara de tierra ${W}×${H} (equirectangular, 1 bit por celda), derivada de Natural Earth.
export const LANDMASK_W = ${W};
export const LANDMASK_H = ${H};
export const LANDMASK_B64 =
  "${b64}";
`;
writeFileSync(new URL("../lib/landmask.ts", import.meta.url), out);
console.log(`landmask: ${count} celdas de tierra (${((count / (W * H)) * 100).toFixed(1)}%), ${b64.length} chars`);
