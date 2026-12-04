"use client";

import type { FormEvent } from "react";
import { CLIMA, QUIEN, TRANS, type ClimaChip, type Quien, type Trans } from "@/lib/ruta";
import type { Clima, Estacion, Lugar } from "@/lib/tipos";
import { claveEstacion, fmtNum } from "@/lib/formato";

export interface OpcionesForm {
  origen: string; // clave de estación "nombre|línea"
  hora: string;
  quien: Quien;
  trans: Trans;
  clima: ClimaChip;
  horas: number;
}

interface Props {
  estaciones: Estacion[];
  lugares: Lugar[];
  op: OpcionesForm;
  climaElegido: ClimaChip;
  clima: Clima | null;
  incluir: string[];
  onCambiar: (cambio: Partial<OpcionesForm>) => void;
  onClima: (c: ClimaChip) => void;
  onQuitar: (id: string) => void;
  onArmar: () => void;
}

const SISTEMAS = ["Metro", "Tranvía", "Metrocable", "Metroplús"];

function Chips<K extends string>(p: {
  nombre: string;
  opciones: Record<K, string>;
  valor: K;
  onCambio: (k: K) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {(Object.entries(p.opciones) as [K, string][]).map(([k, v]) => (
        <label key={k} className="chip">
          <input type="radio" name={p.nombre} value={k} checked={p.valor === k} onChange={() => p.onCambio(k)} />
          <span>{v}</span>
        </label>
      ))}
    </div>
  );
}

function textoClima(c: Clima | null) {
  if (!c) return "Consultando el pronóstico…";
  if (c.fuente !== "open-meteo") return "Sin pronóstico en vivo en este momento: elige tú el clima.";
  const z = (n: "centro" | "oriente") => {
    const d = c.zonas[n];
    return `${d.prob_lluvia_3h ?? "—"} % de probabilidad de lluvia (${d.mm_3h != null ? fmtNum(d.mm_3h) : "—"} mm)`;
  };
  return `Pronóstico de Open-Meteo para las próximas 3 horas · centro: ${z("centro")} · oriente: ${z("oriente")}. Puedes cambiarlo.`;
}

export default function FormRuta(p: Props) {
  const porSistema = SISTEMAS.map((s) => ({
    sistema: s,
    estaciones: p.estaciones.filter((e) => e.sistema === s).sort((a, b) => a.nombre.localeCompare(b.nombre, "es")),
  }));
  const marcados = p.incluir.map((id) => p.lugares.find((l) => l.id === id)).filter((l): l is Lugar => !!l);

  function enviar(e: FormEvent) {
    e.preventDefault();
    p.onArmar();
  }

  return (
    <form onSubmit={enviar} className="grid gap-4 rounded-2xl border border-line bg-card p-4 sm:p-5" aria-labelledby="titulo-form">
      <h2 id="titulo-form" className="text-2xl font-extrabold">
        Arma tu ruta de la noche
      </h2>

      <div className="grid grid-cols-[minmax(0,1fr)_112px] gap-3">
        <div>
          <label htmlFor="origen" className="mb-1.5 block text-[15px] font-bold">
            Salgo de la estación
          </label>
          <select id="origen" className="campo" value={p.op.origen} onChange={(e) => p.onCambiar({ origen: e.target.value })}>
            {porSistema.map((g) => (
              <optgroup key={g.sistema} label={g.sistema}>
                {g.estaciones.map((e) => (
                  <option key={claveEstacion(e)} value={claveEstacion(e)}>
                    {e.nombre} ({e.linea})
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="hora" className="mb-1.5 block text-[15px] font-bold">
            A las
          </label>
          <input id="hora" type="time" className="campo" value={p.op.hora} onChange={(e) => p.onCambiar({ hora: e.target.value })} />
        </div>
      </div>

      <fieldset>
        <legend className="mb-1.5 text-[15px] font-bold">Voy</legend>
        <Chips nombre="quien" opciones={QUIEN} valor={p.op.quien} onCambio={(quien) => p.onCambiar({ quien })} />
      </fieldset>
      <fieldset>
        <legend className="mb-1.5 text-[15px] font-bold">Me muevo en</legend>
        <Chips nombre="trans" opciones={TRANS} valor={p.op.trans} onCambio={(trans) => p.onCambiar({ trans })} />
      </fieldset>
      <fieldset>
        <legend className="mb-1.5 text-[15px] font-bold">El clima</legend>
        <Chips nombre="clima" opciones={CLIMA} valor={p.climaElegido} onCambio={p.onClima} />
        <p className="mt-1.5 text-sm text-mute" aria-live="polite">
          {textoClima(p.clima)}
        </p>
      </fieldset>

      <div>
        <span className="mb-1.5 block text-[15px] font-bold">Quiero pasar por</span>
        {marcados.length ? (
          <ul className="flex flex-wrap gap-1.5">
            {marcados.map((l) => (
              <li key={l.id} className="inline-flex items-center gap-1 rounded-full border border-gold bg-bg2 py-0.5 pl-3 text-sm font-bold">
                {l.nombre}
                <button
                  type="button"
                  onClick={() => p.onQuitar(l.id)}
                  aria-label={`Quitar ${l.nombre}`}
                  className="grid h-11 w-11 place-items-center rounded-full text-lg"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-mute">Toca un punto del mapa y elige «Incluir en mi ruta». Si no marcas nada, elegimos por ti.</p>
        )}
      </div>

      <div>
        <label htmlFor="horas" className="mb-1.5 block text-[15px] font-bold">
          Tengo
        </label>
        <select id="horas" className="campo" value={p.op.horas} onChange={(e) => p.onCambiar({ horas: Number(e.target.value) })}>
          <option value={2}>2 horas</option>
          <option value={3}>3 horas</option>
          <option value={4}>4 horas o más</option>
        </select>
      </div>

      <button type="submit" className="btn btn-pri w-full text-lg">
        Armar mi ruta
      </button>
    </form>
  );
}
