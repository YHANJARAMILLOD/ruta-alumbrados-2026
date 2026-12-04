"use client";

import type { Lugar } from "@/lib/tipos";
import { TIPO, estadoTexto, fmtDist } from "@/lib/formato";

interface Props {
  lugar: Lugar;
  incluido: boolean;
  onIncluir: (id: string) => void;
  onCerrar: () => void;
}

export default function FichaLugar({ lugar: l, incluido, onIncluir, onCerrar }: Props) {
  const estado = estadoTexto(l);
  return (
    <div
      role="dialog"
      aria-label={`Detalle de ${l.nombre}`}
      className="absolute inset-x-2 bottom-2 z-10 max-h-[72%] overflow-y-auto rounded-2xl border border-line bg-[#241434]/95 p-4 shadow-2xl backdrop-blur sm:inset-x-auto sm:left-3 sm:bottom-3 sm:w-[380px]"
    >
      <button
        type="button"
        onClick={onCerrar}
        aria-label="Cerrar ficha"
        className="btn absolute right-2 top-2 h-11 w-11 p-0 text-xl"
      >
        ×
      </button>
      <h3 className="pr-12 text-xl font-semibold">{l.nombre}</h3>
      <div className="mt-2 flex flex-wrap gap-1.5 text-[13px] font-bold">
        <span className="rounded-full border border-line bg-bg2 px-2.5 py-0.5 text-mute">{TIPO[l.tipo]}</span>
        {estado && (
          <span
            className={
              l.estado2026 === "confirmado"
                ? "rounded-full bg-teal px-2.5 py-0.5 text-[#0f2a28]"
                : "rounded-full border border-dashed border-pend px-2.5 py-0.5 text-[#e2c98a]"
            }
          >
            {estado}
          </span>
        )}
        <span className="rounded-full border border-line bg-bg2 px-2.5 py-0.5 text-mute">{l.municipio}</span>
      </div>

      <p className="mt-3 text-[15px]">{l.descripcion}</p>

      <dl className="mt-3 grid gap-1 text-[15px]">
        <div>
          <dt className="inline font-bold">Estación más cercana: </dt>
          <dd className="inline">
            {l.estacionCercana} · {l.estacionLinea} ({l.estacionSistema})
          </dd>
        </div>
        <div className="text-mute">
          {fmtDist(l.distEstacionM)} en línea recta · ≈ {l.caminataMin} min caminando
        </div>
        {l.metroCercanoTexto && (
          <div>
            <dt className="inline font-bold">Cómo llegar: </dt>
            <dd className="inline">{l.metroCercanoTexto}</dd>
          </div>
        )}
      </dl>

      {l.coordFuente === "aproximada" && (
        <p className="mt-2 text-sm text-[#ffe3a3]">Ubicación aproximada.</p>
      )}
      {l.coordFuente === "geomedellin_parque" && (
        <p className="mt-2 text-sm text-mute">Ubicación: parque oficial del inventario de GeoMedellín.</p>
      )}

      <p className="mt-2 text-sm text-mute">
        Fuente:{" "}
        {l.fuenteUrl ? (
          <a href={l.fuenteUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-teal">
            {l.fuente}
          </a>
        ) : (
          l.fuente
        )}
      </p>

      <button
        type="button"
        onClick={() => onIncluir(l.id)}
        aria-pressed={incluido}
        className={`btn mt-3 w-full ${incluido ? "" : "btn-pri"}`}
      >
        {incluido ? "Quitar de mi ruta" : "Incluir en mi ruta"}
      </button>
    </div>
  );
}
