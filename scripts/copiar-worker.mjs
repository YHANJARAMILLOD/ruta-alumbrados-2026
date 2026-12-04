// Copia el worker de MapLibre a public/ para servirlo como archivo estático (lo usa setWorkerUrl en el mapa).
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const dist = path.dirname(require.resolve("maplibre-gl/package.json")) + "/dist";
const destino = path.resolve(import.meta.dirname, "../public/maplibre");
mkdirSync(destino, { recursive: true });
copyFileSync(`${dist}/maplibre-gl-worker.mjs`, `${destino}/maplibre-gl-worker.mjs`);
console.log("worker de MapLibre copiado a public/maplibre/");
