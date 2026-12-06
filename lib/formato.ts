import type { Lugar, TipoLugar } from "./tipos";

const num1 = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 1 });
const num0 = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 });

export const fmtNum = (n: number) => num1.format(n);
export const fmtPct = (n: number) => `${num1.format(n)} %`;
export const fmtDist = (m: number) => (m >= 1000 ? `${num1.format(m / 1000)} km` : `${num0.format(m)} m`);

export function fmtFecha(iso: string) {
  return new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );
}

export const TIPO: Record<TipoLugar, string> = { alumbrado: "Alumbrado", centro_comercial: "Alumbrado en centro comercial", mirador: "Mirador", comida: "Antojo" };

export function estadoTexto(l: Lugar) {
  if (l.estado2026 === "confirmado") return "Confirmado 2026";
  if (l.estado2026 === "por_confirmar") return "Por confirmar 2026";
  return "";
}

export const claveEstacion = (e: { nombre: string; linea: string }) => `${e.nombre}|${e.linea}`;
