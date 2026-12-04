// GET /api/lugares → lugares (con estación más cercana), estaciones SITVA y métricas del hallazgo.
// Los datos salen de public/data/*.json (scripts/build_data.py). Caché de 1 hora.
import { cacheLife } from "next/cache";
import { estaciones, lugares, metricas, temporada } from "@/lib/datos";

async function datos() {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });
  return {
    fecha_corte: temporada.fecha_corte,
    licencias: {
      lugares: "Lista curada con fuente por fila (prensa y comunicados oficiales)",
      estaciones: "GeoMedellín · Alcaldía de Medellín · CC BY-SA 4.0",
    },
    lugares,
    estaciones,
    metricas,
  };
}

export async function GET() {
  return Response.json(await datos());
}
