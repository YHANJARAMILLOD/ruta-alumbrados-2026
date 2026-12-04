// GET /api/clima → probabilidad y mm de lluvia de las próximas 3 h en el centro y el oriente (Open-Meteo, sin llave).
// Caché de 10 min. Si Open-Meteo falla, responde data/clima_respaldo.json con fuente "respaldo".
import { cacheLife } from "next/cache";
import { connection } from "next/server";
import respaldo from "@/data/clima_respaldo.json";
import type { Clima, Zona } from "@/lib/tipos";

const ZONAS: Record<Zona, { lat: number; lon: number }> = {
  centro: { lat: 6.25, lon: -75.57 },
  oriente: { lat: 6.21, lon: -75.5 },
};
// Se puede cambiar para probar el respaldo: OPEN_METEO_URL=http://127.0.0.1:9 npm run dev
const BASE = process.env.OPEN_METEO_URL || "https://api.open-meteo.com/v1/forecast";

// Regla de la preselección del chip (el usuario lo puede cambiar).
const PROB_LLUVIA = 50; // %
const MM_LLUVIA = 1; // mm en 3 h
const llueve = (z: { prob_lluvia_3h: number | null; mm_3h: number | null }) =>
  (z.prob_lluvia_3h ?? 0) >= PROB_LLUVIA || (z.mm_3h ?? 0) >= MM_LLUVIA;

interface RespuestaOpenMeteo {
  hourly?: { precipitation_probability?: (number | null)[]; precipitation?: (number | null)[] };
}

async function climaOpenMeteo(): Promise<Clima> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 600, expire: 3600 });

  const zonas = Object.keys(ZONAS) as Zona[];
  const q = new URLSearchParams({
    latitude: zonas.map((z) => ZONAS[z].lat).join(","),
    longitude: zonas.map((z) => ZONAS[z].lon).join(","),
    hourly: "precipitation_probability,precipitation",
    forecast_hours: "3",
    timezone: "America/Bogota",
  });
  const res = await fetch(`${BASE}?${q}`, { signal: AbortSignal.timeout(6000) });
  if (!res.ok) throw new Error(`Open-Meteo respondió ${res.status}`);
  const datos = (await res.json()) as RespuestaOpenMeteo[];
  if (!Array.isArray(datos) || datos.length !== zonas.length) throw new Error("Respuesta inesperada de Open-Meteo");

  const out = {} as Clima["zonas"];
  zonas.forEach((z, i) => {
    const prob = (datos[i].hourly?.precipitation_probability ?? []).filter((v): v is number => v != null);
    const mm = (datos[i].hourly?.precipitation ?? []).filter((v): v is number => v != null);
    out[z] = {
      ...ZONAS[z],
      prob_lluvia_3h: prob.length ? Math.max(...prob) : null,
      mm_3h: mm.length ? Math.round(mm.reduce((a, b) => a + b, 0) * 10) / 10 : null,
    };
  });
  const sugerencia: Clima["sugerencia"] = llueve(out.centro) ? "todo" : llueve(out.oriente) ? "oriente" : "despejado";
  return { fuente: "open-meteo", consultado: new Date().toISOString(), zonas: out, sugerencia };
}

export async function GET() {
  await connection(); // se resuelve en cada visita; la consulta a Open-Meteo queda en caché 10 min
  try {
    return Response.json(await climaOpenMeteo());
  } catch (e) {
    console.error("[api/clima] usando respaldo:", e instanceof Error ? e.message : e);
    return Response.json({ ...respaldo, consultado: null } as Clima);
  }
}
