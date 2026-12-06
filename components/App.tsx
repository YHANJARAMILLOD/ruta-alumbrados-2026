"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Mapa3D, { COLOR, capaDe, type Capa } from "./Mapa3D";
import FichaLugar from "./FichaLugar";
import FormRuta, { type OpcionesForm } from "./FormRuta";
import ResultadoRuta from "./ResultadoRuta";
import TablaLugares from "./TablaLugares";
import { Hallazgo, HallazgoCorto } from "./Hallazgo";
import NotaDatos from "./NotaDatos";
import Autor from "./Autor";
import { armarRuta, type ClimaChip, type Origen, type Ruta } from "@/lib/ruta";
import type { Clima, Estacion, Lugar, Metricas, Temporada } from "@/lib/tipos";
import { claveEstacion } from "@/lib/formato";

interface Props {
  lugares: Lugar[];
  estaciones: Estacion[];
  metricas: Metricas;
  temporada: Temporada;
}

const LEYENDA: { capa: Capa; texto: string }[] = [
  { capa: "confirmado", texto: "Alumbrados 2026" },
  { capa: "por_confirmar", texto: "Por confirmar 2026" },
  { capa: "centro_comercial", texto: "En centros comerciales" },
  { capa: "mirador", texto: "Miradores" },
  { capa: "comida", texto: "Antojos" },
  { capa: "estaciones", texto: "Estaciones" },
];

export default function App({ lugares, estaciones, metricas, temporada }: Props) {
  const origenInicial = estaciones.find((e) => e.nombre === "Parque Berrío") ?? estaciones[0];
  const [capas, setCapas] = useState<Record<Capa, boolean>>({
    confirmado: true,
    por_confirmar: true,
    centro_comercial: true,
    mirador: true,
    comida: true,
    estaciones: true,
  });
  const [sel, setSel] = useState<string | null>(null);
  const [foco, setFoco] = useState<{ id: string; n: number } | null>(null);
  const [incluir, setIncluir] = useState<string[]>([]);
  const [op, setOp] = useState<OpcionesForm>({
    origen: claveEstacion(origenInicial),
    hora: "19:00",
    quien: "mayores",
    trans: "metro",
    clima: "despejado",
    horas: 3,
  });
  const [climaTocado, setClimaTocado] = useState(false);
  const [clima, setClima] = useState<Clima | null>(null);
  const [resultado, setResultado] = useState<{ ruta: Ruta; origen: Origen } | null>(null);
  const mapaRef = useRef<HTMLDivElement>(null);
  const resultadoRef = useRef<HTMLElement>(null);

  // El pronóstico solo preselecciona el chip del clima; si el usuario lo toca, manda su elección.
  useEffect(() => {
    let vivo = true;
    fetch("/api/clima")
      .then((r) => r.json() as Promise<Clima>)
      .then((c) => vivo && setClima(c))
      .catch(() => vivo && setClima({ fuente: "respaldo", consultado: null, zonas: {} as Clima["zonas"], sugerencia: "despejado" }));
    return () => {
      vivo = false;
    };
  }, []);
  const climaElegido: ClimaChip = climaTocado || clima?.fuente !== "open-meteo" ? op.clima : clima.sugerencia;

  useEffect(() => {
    if (resultado) resultadoRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [resultado]);

  const conteo = useMemo(() => {
    const c: Record<Capa, number> = { confirmado: 0, por_confirmar: 0, centro_comercial: 0, mirador: 0, comida: 0, estaciones: estaciones.length };
    for (const l of lugares) c[capaDe(l)]++;
    return c;
  }, [lugares, estaciones]);

  const lugarSel = sel ? lugares.find((l) => l.id === sel) : undefined;

  function alternarIncluir(id: string) {
    setIncluir((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id]));
  }
  function verLugar(id: string) {
    setSel(id);
    setFoco((f) => ({ id, n: (f?.n ?? 0) + 1 }));
    mapaRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function armar() {
    const e = estaciones.find((x) => claveEstacion(x) === op.origen) ?? origenInicial;
    const origen: Origen = { id: claveEstacion(e), nombre: `estación ${e.nombre}`, lat: e.lat, lon: e.lon };
    const ruta = armarRuta(lugares, { ...op, clima: climaElegido, origen, incluir });
    setSel(null);
    setResultado({ ruta, origen });
  }

  return (
    <>
      <header className="px-4 pt-4 pb-3 sm:px-[4vw] sm:pt-7">
        <div className="mx-auto max-w-[1320px]">
          <h1 className="text-[28px] font-extrabold sm:text-5xl">
            Ruta de <em className="not-italic text-gold">Alumbrados</em> 2026 · Valle de Aburrá
          </h1>
          <div className="mt-2 max-w-[80ch]">
            <HallazgoCorto m={metricas} />
          </div>
        </div>
      </header>

      <main className="px-2 sm:px-[4vw]">
        <div className="mx-auto grid max-w-[1320px] gap-4 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
          <section aria-label="Mapa de los alumbrados">
            <div ref={mapaRef} className="h-[58svh] min-h-[380px] overflow-hidden rounded-2xl border border-line lg:h-[74vh]">
              <Mapa3D
                lugares={lugares}
                estaciones={estaciones}
                capas={capas}
                incluir={incluir}
                ruta={resultado?.ruta ?? null}
                origen={resultado?.origen ?? null}
                foco={foco}
                onSeleccionar={setSel}
              >
                {lugarSel && (
                  <FichaLugar
                    lugar={lugarSel}
                    incluido={incluir.includes(lugarSel.id)}
                    onIncluir={alternarIncluir}
                    onCerrar={() => setSel(null)}
                  />
                )}
              </Mapa3D>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2" role="group" aria-label="Capas del mapa">
              {LEYENDA.map(({ capa, texto }) => (
                <button
                  key={capa}
                  type="button"
                  aria-pressed={capas[capa]}
                  onClick={() => setCapas((c) => ({ ...c, [capa]: !c[capa] }))}
                  className={`btn text-sm ${capas[capa] ? "" : "opacity-45"}`}
                >
                  <i
                    className="inline-block h-3 w-3 rounded-full"
                    style={{ background: capa === "estaciones" ? "#efe4f7" : COLOR[capa] }}
                    aria-hidden
                  />
                  {texto} ({conteo[capa]})
                </button>
              ))}
            </div>
            <p className="mt-2 px-1 text-sm text-mute">
              Toca un punto para ver su ficha. Arrastra para moverte; con dos dedos (o clic derecho) giras e inclinas el valle.
            </p>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 px-1 text-[15px] text-mute">
              {temporada.datos.map((d) => (
                <li key={d.clave}>
                  <b className="text-ink">{d.titulo}:</b> {d.texto}{" "}
                  <a href={d.fuente_url} target="_blank" rel="noopener noreferrer" className="text-sm text-teal">
                    ({d.fuente})
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <FormRuta
            estaciones={estaciones}
            lugares={lugares}
            op={op}
            climaElegido={climaElegido}
            clima={clima}
            incluir={incluir}
            onCambiar={(c) => setOp((o) => ({ ...o, ...c }))}
            onClima={(c) => {
              setClimaTocado(true);
              setOp((o) => ({ ...o, clima: c }));
            }}
            onQuitar={alternarIncluir}
            onArmar={armar}
          />
        </div>
      </main>

      {resultado && (
        <section ref={resultadoRef} className="mt-8 scroll-mt-4 border-t border-line px-4 py-8 sm:px-[4vw]" aria-live="polite">
          <div className="mx-auto max-w-[1320px]">
            <ResultadoRuta ruta={resultado.ruta} onVerLugar={verLugar} />
          </div>
        </section>
      )}

      <section className="mt-8 border-t border-line px-4 py-8 sm:px-[4vw]">
        <div className="mx-auto grid max-w-[1320px] gap-8">
          <Hallazgo m={metricas} lugares={lugares} />
          <TablaLugares lugares={lugares} onVerLugar={verLugar} />
        </div>
      </section>

      <Autor />
      <NotaDatos fechaCorte={temporada.fecha_corte} m={metricas} />
    </>
  );
}
