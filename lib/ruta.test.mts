// Pruebas mínimas del armado de ruta. Correr con: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { armarRuta, toMin, type Origen } from "./ruta.ts";
import { normalizarLugar, type LugarCrudo } from "./normalizar.ts";

const crudos = JSON.parse(readFileSync(new URL("../public/data/lugares.json", import.meta.url), "utf8")) as LugarCrudo[];
const lugares = crudos.map(normalizarLugar);
const estaciones = JSON.parse(readFileSync(new URL("../public/data/estaciones.json", import.meta.url), "utf8")) as {
  nombre: string;
  lat: number;
  lon: number;
}[];
const est = (n: string): Origen => {
  const e = estaciones.find((x) => x.nombre === n);
  assert.ok(e, `no está la estación ${n}`);
  return { id: n, nombre: `estación ${n}`, lat: e.lat, lon: e.lon };
};

test("adultos mayores en Metro con lluvia en el oriente: sin carro, accesible, sin neblina, cierra en mirador", () => {
  const r = armarRuta(lugares, {
    origen: est("Parque Berrío"),
    hora: "19:00",
    quien: "mayores",
    trans: "metro",
    clima: "oriente",
    horas: 3,
    incluir: [],
  });
  assert.ok(r.paradas.length >= 3);
  for (const { lugar } of r.paradas) {
    assert.equal(lugar.necesitaCarro, false, lugar.nombre);
    assert.equal(lugar.accesible, "si", lugar.nombre);
    assert.equal(lugar.riesgoNeblina, false, lugar.nombre);
  }
  assert.ok(r.paradas.some((p) => p.lugar.imperdible), "incluye un imperdible con 3 horas");
  assert.equal(r.paradas.at(-1)!.lugar.tipo, "mirador");
  const horas = r.paradas.map((p) => toMin(p.hora));
  assert.deepEqual(horas, [...horas].sort((a, b) => a - b), "las horas avanzan");
  assert.ok(horas[0] >= toMin("19:00"));
});

test("en carro con cielo despejado respeta lo marcado y cierra en el mirador marcado", () => {
  const r = armarRuta(lugares, {
    origen: est("Poblado"),
    hora: "20:00",
    quien: "pareja",
    trans: "carro",
    clima: "despejado",
    horas: 4,
    incluir: ["k4", "m3"],
  });
  const ids = r.paradas.map((p) => p.lugar.id);
  assert.ok(ids.includes("k4"), "incluye Santa Elena");
  assert.equal(ids.at(-1), "m3", "termina en el Mirador de Las Palmas");
  assert.equal(r.paradas.filter((p) => p.lugar.tipo === "alumbrado").length, 3);
  assert.equal(new Set(ids).size, ids.length, "sin paradas repetidas");
  assert.match(r.mapsUrl, /travelmode=driving/);
});

test("los centros comerciales solo entran a la ruta si el usuario los incluye", () => {
  const base = { origen: est("Poblado"), hora: "19:00", quien: "ninos", trans: "metro", clima: "despejado", horas: 3 } as const;
  const sin = armarRuta(lugares, { ...base, incluir: [] });
  assert.ok(!sin.paradas.some((p) => p.lugar.tipo === "centro_comercial"));
  const con = armarRuta(lugares, { ...base, incluir: ["cc2"] });
  assert.ok(con.paradas.some((p) => p.lugar.id === "cc2"), "incluye Santafé");
  assert.equal(con.paradas.at(-1)!.lugar.tipo, "mirador");
});
