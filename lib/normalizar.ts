import type { Accesible, Estado2026, Lugar, TipoLugar } from "./tipos";

// Fila tal como la escribe scripts/build_data.py (los booleanos vienen como "0"/"1").
export type LugarCrudo = Record<string, string | number>;

const bool = (v: unknown) => String(v) === "1";
const txt = (v: unknown) => (v == null ? "" : String(v));

export function normalizarLugar(r: LugarCrudo): Lugar {
  return {
    id: txt(r.id),
    tipo: txt(r.tipo) as TipoLugar,
    municipio: txt(r.municipio),
    nombre: txt(r.nombre),
    lat: Number(r.lat),
    lon: Number(r.lon),
    coordFuente: txt(r.coord_fuente),
    estado2026: txt(r.estado_2026) as Estado2026,
    imperdible: bool(r.imperdible),
    necesitaCarro: bool(r.necesita_carro),
    accesible: (txt(r.accesible) || "parcial") as Accesible,
    riesgoNeblina: bool(r.riesgo_neblina),
    bajoTecho: bool(r.bajo_techo),
    descripcion: txt(r.descripcion),
    metroCercanoTexto: txt(r.metro_cercano_texto),
    fuente: txt(r.fuente),
    fuenteUrl: txt(r.fuente_url),
    fechaCorte: txt(r.fecha_corte),
    estacionCercana: txt(r.estacion_cercana),
    estacionLinea: txt(r.estacion_linea),
    estacionSistema: txt(r.estacion_sistema),
    distEstacionM: Number(r.dist_estacion_m),
    caminataMin: Number(r.caminata_min),
  };
}
