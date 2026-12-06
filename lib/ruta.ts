// Armado de la ruta de la noche. Algoritmo determinista, sin IA: es el fallback() del
// prototipo (reference/prototipo_artifact.html) pasado a TypeScript.
import type { Lugar, TipoLugar } from "./tipos";

export const QUIEN = {
  solo: "Solo o sola",
  pareja: "En pareja",
  ninos: "Con niños",
  mayores: "Con adultos mayores",
  parche: "En parche",
} as const;
export const TRANS = { metro: "Metro y a pie", carro: "Carro", taxi: "Taxi o app" } as const;
export const CLIMA = {
  despejado: "Despejado",
  oriente: "Lluvia en el oriente",
  todo: "Lluvia en todo el valle",
} as const;

export type Quien = keyof typeof QUIEN;
export type Trans = keyof typeof TRANS;
export type ClimaChip = keyof typeof CLIMA;

// Supuestos del modelo de tiempos (no son datos medidos; se explican en el README).
export const SUPUESTOS = {
  velocidadKmH: { metro: 18, carro: 15, taxi: 15 } as Record<Trans, number>,
  minutosFijosPorTramo: 8, // esperar, subir, bajar, parquear
  tramoMinimoMin: 10,
  estanciaMin: { alumbrado: 35, centro_comercial: 40, comida: 30, mirador: 40 } as Record<TipoLugar, number>,
  penalizacionPorConfirmar: 1.6, // un "por confirmar" cuenta como si estuviera 1,6 veces más lejos
};

export interface Punto {
  lat: number;
  lon: number;
}
export interface Origen extends Punto {
  id: string;
  nombre: string;
}
export interface Opciones {
  origen: Origen;
  hora: string; // "HH:MM"
  quien: Quien;
  trans: Trans;
  clima: ClimaChip;
  horas: number;
  incluir: string[]; // ids marcados con "Incluir en mi ruta"
}
export interface Parada {
  lugar: Lugar;
  hora: string; // "HH:MM" estimada
  consejo: string;
  comoLlegarUrl: string;
}
export interface Ruta {
  titulo: string;
  resumen: string;
  paradas: Parada[];
  planB: string;
  mapsUrl: string;
}

export function km(a: Punto, b: Punto): number {
  const r = Math.PI / 180;
  const dla = (b.lat - a.lat) * r;
  const dlo = (b.lon - a.lon) * r;
  const h = Math.sin(dla / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dlo / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/** ¿El lugar sirve para este grupo, transporte y clima? */
export function ok(p: Lugar, f: Pick<Opciones, "trans" | "quien" | "clima">): boolean {
  if (f.trans === "metro" && p.necesitaCarro) return false;
  if (f.quien === "mayores" && p.accesible !== "si") return false;
  if (f.quien === "ninos" && p.accesible === "no") return false;
  if (f.clima !== "despejado" && p.riesgoNeblina) return false;
  return true;
}

export const toMin = (h: string) => {
  const [a, b] = h.split(":").map(Number);
  return (a || 0) * 60 + (b || 0);
};
export const hhmm = (m: number) => {
  m = Math.round(m / 5) * 5;
  return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
export const h12 = (h: string) => {
  const [a, b] = h.split(":").map(Number);
  return `${((a + 11) % 12) + 1}:${String(b).padStart(2, "0")} ${a >= 12 ? "p. m." : "a. m."}`;
};

export const minutosTramo = (a: Punto, b: Punto, trans: Trans) =>
  Math.max(SUPUESTOS.tramoMinimoMin, (km(a, b) / SUPUESTOS.velocidadKmH[trans]) * 60 + SUPUESTOS.minutosFijosPorTramo);

export function consejo(p: Lugar, f: Pick<Opciones, "quien">): string {
  const pre = p.estado2026 === "por_confirmar" ? "Por confirmar en 2026: verifica antes de ir. " : "";
  if (p.tipo === "alumbrado")
    return (
      pre +
      (p.imperdible
        ? "Es lo imperdible de este año; ve con calma y sin afán."
        : f.quien === "ninos"
          ? "Antes de las 8 p. m. hay menos gente para coches y niños."
          : "Entre semana y temprano suele haber menos gente.")
    );
  if (p.tipo === "centro_comercial")
    return "Es bajo techo: buen refugio si llueve. Revisa el horario de cierre del centro comercial.";
  if (p.tipo === "comida") return "Pide para compartir y sigue: el mirador es la última parada.";
  return p.bajoTecho ? "Súbete del lado del valle para la mejor vista." : "Lleva chaqueta: arriba hace más frío.";
}

function cercano<T extends Punto>(arr: T[], desde: Punto, peso?: (x: T) => number): T | undefined {
  let mejor: T | undefined;
  let d = Infinity;
  for (const x of arr) {
    const v = km(desde, x) * (peso ? peso(x) : 1);
    if (v < d) {
      d = v;
      mejor = x;
    }
  }
  return mejor;
}

const coord = (p: Punto) => `${p.lat},${p.lon}`;
const modoMaps = (t: Trans) => (t === "metro" ? "transit" : "driving");

export function urlComoLlegar(desde: Punto, hasta: Punto, trans: Trans) {
  return `https://www.google.com/maps/dir/?api=1&origin=${coord(desde)}&destination=${coord(hasta)}&travelmode=${modoMaps(trans)}`;
}

/** Ruta completa. Google Maps no admite paradas intermedias en transporte público, así que con Metro no se fija el modo. */
export function urlRutaCompleta(origen: Punto, paradas: Punto[], trans: Trans) {
  if (!paradas.length) return "https://www.google.com/maps";
  const destino = paradas[paradas.length - 1];
  const medio = paradas.slice(0, -1).map(coord).join("|");
  let u = `https://www.google.com/maps/dir/?api=1&origin=${coord(origen)}&destination=${coord(destino)}`;
  if (medio) u += `&waypoints=${encodeURIComponent(medio)}`;
  if (trans !== "metro") u += `&travelmode=driving`;
  return u;
}

const PLAN_B: Record<ClimaChip, string> = {
  despejado:
    "Si empieza a llover, cambia el mirador por un Metrocable (línea K o J): vas bajo techo y sigues viendo el valle.",
  oriente:
    "Dejamos por fuera Las Palmas y Santa Elena por la neblina. Si se despeja y vas en carro, Las Palmas es la mejor vista del valle.",
  todo: "Ruta corta y pegada al Metro. Si arrecia, quédate en el alumbrado más cercano a una estación y cierra en un Metrocable, que va bajo techo.",
};

export function armarRuta(lugares: Lugar[], f: Opciones): Ruta {
  const porId = new Map(lugares.map((p) => [p.id, p]));
  const necesito = f.horas <= 2 ? 1 : f.horas >= 4 ? 3 : 2;
  const marcados = f.incluir.map((id) => porId.get(id)).filter((p): p is Lugar => !!p);

  // 1. Alumbrados: los marcados (también los de centros comerciales, que solo entran si el usuario los incluye),
  //    el imperdible más cercano (si hay 3 h o más) y los alumbrados públicos más cercanos que falten.
  const sel = marcados.filter((p) => p.tipo === "alumbrado" || p.tipo === "centro_comercial");
  const tiene = (id: string) => sel.some((p) => p.id === id);
  if (f.horas >= 3 && !sel.some((p) => p.imperdible)) {
    const s = cercano(lugares.filter((p) => p.imperdible && p.tipo === "alumbrado" && ok(p, f)), sel.at(-1) ?? f.origen);
    if (s) sel.push(s);
  }
  let cur: Punto = sel.at(-1) ?? f.origen;
  while (sel.length < necesito) {
    const c = cercano(
      lugares.filter((p) => p.tipo === "alumbrado" && ok(p, f) && !tiene(p.id)),
      cur,
      (p) => (p.estado2026 === "por_confirmar" ? SUPUESTOS.penalizacionPorConfirmar : 1),
    );
    if (!c) break;
    sel.push(c);
    cur = c;
  }

  // 2. Orden: siempre al más cercano desde donde voy.
  const orden: Lugar[] = [];
  const resto = sel.slice();
  let en: Punto = f.origen;
  while (resto.length) {
    resto.sort((a, b) => km(en, a) - km(en, b));
    const sig = resto.shift()!;
    orden.push(sig);
    en = sig;
  }

  // 3. Un antojo y 4. el cierre en mirador.
  const antojo =
    marcados.find((p) => p.tipo === "comida") ?? cercano(lugares.filter((p) => p.tipo === "comida" && ok(p, f)), en);
  if (antojo) {
    orden.push(antojo);
    en = antojo;
  }
  const miradoresMarcados = marcados.filter((p) => p.tipo === "mirador");
  if (miradoresMarcados.length) {
    const pend = miradoresMarcados.slice();
    while (pend.length) {
      pend.sort((a, b) => km(en, a) - km(en, b));
      const m = pend.shift()!;
      orden.push(m);
      en = m;
    }
  } else {
    let mi = lugares.filter((p) => p.tipo === "mirador" && ok(p, f));
    if (f.clima === "todo") {
      const techo = mi.filter((p) => p.bajoTecho);
      if (techo.length) mi = techo;
    }
    const m = cercano(mi, en);
    if (m) orden.push(m);
  }

  // 5. Horas estimadas.
  let t = toMin(f.hora);
  let prev: Punto = f.origen;
  const paradas: Parada[] = orden.map((p) => {
    t += minutosTramo(prev, p, f.trans);
    const parada = { lugar: p, hora: hhmm(t), consejo: consejo(p, f), comoLlegarUrl: urlComoLlegar(prev, p, f.trans) };
    t += SUPUESTOS.estanciaMin[p.tipo];
    prev = p;
    return parada;
  });

  const ultimo = orden.at(-1);
  return {
    titulo: `De ${f.origen.nombre} a ${ultimo ? ultimo.nombre : "tu mirador"}`,
    resumen: `${paradas.length} paradas pensadas para ir ${QUIEN[f.quien].toLowerCase()}, en ${TRANS[f.trans].toLowerCase()}.`,
    paradas,
    planB: PLAN_B[f.clima],
    mapsUrl: urlRutaCompleta(f.origen, orden, f.trans),
  };
}
