"use client";

import { useState } from "react";
import { h12, type Ruta } from "@/lib/ruta";
import { TIPO, estadoTexto, fmtDist } from "@/lib/formato";

const PUNTO: Record<string, string> = { alumbrado: "bg-gold", centro_comercial: "bg-[#c9a2ff]", mirador: "bg-teal", comida: "bg-rose" };

interface Props {
  ruta: Ruta;
  onVerLugar: (id: string) => void;
}

function comoTexto(r: Ruta) {
  return [
    r.titulo,
    r.resumen,
    "",
    ...r.paradas.map((p, i) => `${i + 1}. ${h12(p.hora)} · ${p.lugar.nombre} (${p.lugar.municipio})`),
    "",
    `Plan B: ${r.planB}`,
    `Mapa: ${r.mapsUrl}`,
  ].join("\n");
}

export default function ResultadoRuta({ ruta, onVerLugar }: Props) {
  const [copiado, setCopiado] = useState<"" | "ok" | "error">("");

  async function copiar() {
    try {
      await navigator.clipboard.writeText(comoTexto(ruta));
      setCopiado("ok");
    } catch {
      setCopiado("error");
    }
  }

  return (
    <div>
      <span className="inline-block rounded-full border border-line bg-bg2 px-3 py-1 text-sm font-bold text-mute">
        Ruta armada con reglas fijas, sin IA
      </span>
      <h2 className="mt-3 text-3xl font-extrabold">{ruta.titulo}</h2>
      <p className="mt-2 max-w-[72ch] text-mute">{ruta.resumen}</p>

      <ol className="mt-6">
        {ruta.paradas.map((p, i) => {
          const l = p.lugar;
          const estado = estadoTexto(l);
          return (
            <li key={l.id} className="aparecer grid gap-1 border-t border-dashed border-line py-4 sm:grid-cols-[124px_minmax(0,1fr)] sm:gap-4">
              <div className="font-display text-2xl font-extrabold leading-tight whitespace-nowrap text-gold sm:text-[28px]">
                {h12(p.hora)}
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <span className={`grid h-8 w-8 flex-none place-items-center rounded-full text-[15px] font-extrabold text-bg ${PUNTO[l.tipo]}`}>
                    {i + 1}
                  </span>
                  <h3 className="text-xl font-semibold">{l.nombre}</h3>
                </div>
                <p className="mt-1 text-sm text-mute">
                  {TIPO[l.tipo]} · {l.municipio}
                  {estado && ` · ${estado}`}
                  {l.coordFuente === "aproximada" && " · ubicación aproximada"}
                </p>
                <p className="mt-1 max-w-[70ch]">{l.descripcion}</p>
                <p className="mt-1 max-w-[70ch] text-[#ffe3a3]">{p.consejo}</p>
                <p className="mt-1 text-sm text-mute">
                  Estación más cercana: {l.estacionCercana} ({l.estacionSistema}), {fmtDist(l.distEstacionM)} · ≈ {l.caminataMin} min caminando
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <a href={p.comoLlegarUrl} target="_blank" rel="noopener noreferrer" className="btn text-sm">
                    Cómo llegar desde la parada anterior
                  </a>
                  <button type="button" className="btn text-sm" onClick={() => onVerLugar(l.id)}>
                    Ver en el mapa
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="mt-6 grid max-w-[840px] gap-1.5 rounded-2xl border border-line bg-card p-5">
        <h3 className="text-xl font-semibold text-teal">Plan B si llueve o se nubla</h3>
        <p>{ruta.planB}</p>
      </div>

      <div className="mt-6 flex flex-wrap gap-2.5">
        <a className="btn btn-pri" href={ruta.mapsUrl} target="_blank" rel="noopener noreferrer">
          Abrir la ruta en Google Maps
        </a>
        <button type="button" className="btn" onClick={copiar}>
          Copiar la ruta
        </button>
        <span className="self-center text-sm text-mute" aria-live="polite">
          {copiado === "ok" ? "Copiada." : copiado === "error" ? "No se pudo copiar en este navegador." : ""}
        </span>
      </div>
      <p className="mt-4 max-w-[84ch] text-[13px] text-mute">
        Las horas son estimadas: tramos en línea recta, a velocidad promedio por tipo de transporte, más el tiempo de estar en cada lugar.
        Revisa el estado de cada lugar antes de salir.
      </p>
    </div>
  );
}
