// Tipos de los datos que generan scripts/build_data.py (public/data/*.json).

export type TipoLugar = "alumbrado" | "centro_comercial" | "mirador" | "comida";
export type Estado2026 = "confirmado" | "por_confirmar" | "no_aplica";
export type Accesible = "si" | "parcial" | "no";

export interface Lugar {
  id: string;
  tipo: TipoLugar;
  municipio: string;
  nombre: string;
  lat: number;
  lon: number;
  coordFuente: string; // "aproximada" | "geomedellin_parque" | "manual_verificada"
  estado2026: Estado2026;
  imperdible: boolean;
  necesitaCarro: boolean;
  accesible: Accesible;
  riesgoNeblina: boolean;
  bajoTecho: boolean;
  descripcion: string;
  metroCercanoTexto: string;
  fuente: string;
  fuenteUrl: string;
  fechaCorte: string;
  estacionCercana: string;
  estacionLinea: string;
  estacionSistema: string;
  distEstacionM: number;
  caminataMin: number;
}

export interface Estacion {
  nombre: string;
  linea: string;
  tipo_est: string;
  lat: number;
  lon: number;
  sistema: string; // Metro | Metroplús | Tranvía | Metrocable
}

export interface ResumenHallazgo {
  total: number;
  a_menos_de_800m: number;
  porcentaje: number;
  mediana_m: number | null;
  mas_lejanos: { id: string; nombre: string; dist_m: number }[];
}

export interface Metricas {
  generado: string;
  umbral_m: number;
  umbral_caminata_min: number;
  desvio: number;
  caminata_m_min: number;
  supuestos: string;
  fuente_estaciones: string;
  estaciones: number;
  coordenadas_oficiales: number;
  alumbrados_confirmados_valle: ResumenHallazgo;
  alumbrados_confirmados_medellin: ResumenHallazgo;
}

export interface DatoTemporada {
  clave: string;
  titulo: string;
  texto: string;
  fuente: string;
  fuente_url: string;
}

export interface Temporada {
  fecha_corte: string;
  datos: DatoTemporada[];
}

export type Zona = "centro" | "oriente";

export interface Clima {
  fuente: "open-meteo" | "respaldo";
  consultado: string | null;
  nota?: string;
  zonas: Record<Zona, { lat: number; lon: number; prob_lluvia_3h: number | null; mm_3h: number | null }>;
  sugerencia: "despejado" | "oriente" | "todo";
}
