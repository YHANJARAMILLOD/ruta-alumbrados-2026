// Datos estáticos generados por scripts/build_data.py. Se leen en el servidor (página y /api/lugares).
import lugaresJson from "@/public/data/lugares.json";
import estacionesJson from "@/public/data/estaciones.json";
import metricasJson from "@/public/data/metricas.json";
import temporadaJson from "@/public/data/temporada.json";
import { normalizarLugar, type LugarCrudo } from "./normalizar";
import type { Estacion, Lugar, Metricas, Temporada } from "./tipos";

export const lugares: Lugar[] = (lugaresJson as LugarCrudo[]).map(normalizarLugar);
export const estaciones: Estacion[] = estacionesJson as Estacion[];
export const metricas: Metricas = metricasJson as Metricas;
export const temporada: Temporada = temporadaJson as Temporada;

export const FECHA_CORTE = temporada.fecha_corte;
