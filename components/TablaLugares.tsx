"use client";

import type { Lugar } from "@/lib/tipos";
import { TIPO, fmtDist } from "@/lib/formato";

const ORDEN_MUNI = ["Medellín", "Medellín (corregimiento)", "Envigado", "Sabaneta", "Itagüí", "La Estrella", "Caldas", "Bello", "Copacabana", "Girardota", "Barbosa"];
const ORDEN_TIPO = ["alumbrado", "centro_comercial", "mirador", "comida"];

export default function TablaLugares({ lugares, onVerLugar }: { lugares: Lugar[]; onVerLugar: (id: string) => void }) {
  const filas = [...lugares].sort(
    (a, b) =>
      ORDEN_TIPO.indexOf(a.tipo) - ORDEN_TIPO.indexOf(b.tipo) ||
      ORDEN_MUNI.indexOf(a.municipio) - ORDEN_MUNI.indexOf(b.municipio) ||
      a.distEstacionM - b.distEstacionM,
  );
  return (
    <details className="border-t border-line pt-4">
      <summary className="flex min-h-11 cursor-pointer items-center font-display text-2xl font-extrabold">
        Todos los lugares y sus fuentes ({lugares.length})
      </summary>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-[15px]">
          <thead className="text-sm text-mute">
            <tr>
              {["Lugar", "Municipio", "Tipo", "2026", "Estación más cercana", "Distancia", "Fuente"].map((h) => (
                <th key={h} className="border-b border-line px-2.5 py-2 font-bold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filas.map((l) => (
              <tr key={l.id} className={`align-top ${l.estado2026 === "por_confirmar" ? "opacity-70" : ""}`}>
                <td className="border-b border-line px-2.5 py-2">
                  <button type="button" onClick={() => onVerLugar(l.id)} className="min-h-11 text-left font-bold text-teal underline-offset-2 hover:underline">
                    {l.nombre}
                  </button>
                  {l.coordFuente === "aproximada" && <span className="block text-xs text-mute">ubicación aproximada</span>}
                </td>
                <td className="border-b border-line px-2.5 py-2">{l.municipio}</td>
                <td className="border-b border-line px-2.5 py-2">{TIPO[l.tipo]}</td>
                <td className="border-b border-line px-2.5 py-2">
                  {l.estado2026 === "confirmado" ? "Confirmado" : l.estado2026 === "por_confirmar" ? "Por confirmar 2026" : "—"}
                </td>
                <td className="border-b border-line px-2.5 py-2">
                  {l.estacionCercana} <span className="text-mute">({l.estacionSistema})</span>
                </td>
                <td className="border-b border-line px-2.5 py-2 whitespace-nowrap">{fmtDist(l.distEstacionM)}</td>
                <td className="border-b border-line px-2.5 py-2 text-sm">
                  {l.fuenteUrl ? (
                    <a href={l.fuenteUrl} target="_blank" rel="noopener noreferrer" className="text-teal">
                      {l.fuente}
                    </a>
                  ) : (
                    <span className="text-mute">{l.fuente}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
