import type { Lugar, Metricas } from "@/lib/tipos";
import { fmtDist, fmtPct } from "@/lib/formato";

/** Cifra corta para la primera pantalla. */
export function HallazgoCorto({ m }: { m: Metricas }) {
  const med = m.alumbrados_confirmados_medellin;
  return (
    <p className="text-[15px] leading-snug sm:text-base">
      <b className="font-display text-2xl font-extrabold text-gold sm:text-3xl">
        {med.a_menos_de_800m} de {med.total}
      </b>{" "}
      alumbrados confirmados de Medellín quedan a ≤ {m.umbral_caminata_min} min caminando de una estación del Metro,
      Metroplús, tranvía o Metrocable.
    </p>
  );
}

/** Bloque completo del hallazgo, con el detalle y cómo se calculó. */
export function Hallazgo({ m, lugares }: { m: Metricas; lugares: Lugar[] }) {
  const med = m.alumbrados_confirmados_medellin;
  const valle = m.alumbrados_confirmados_valle;
  const corr = lugares.filter(
    (l) => l.tipo === "alumbrado" && l.estado2026 === "confirmado" && l.municipio === "Medellín (corregimiento)",
  );
  const corrMin = corr.length ? Math.min(...corr.map((l) => l.distEstacionM)) : null;
  const corrMax = corr.length ? Math.max(...corr.map((l) => l.distEstacionM)) : null;

  return (
    <div className="aparecer grid gap-4">
      <h2 className="text-3xl font-extrabold">¿Se llega en Metro a los alumbrados?</h2>
      <p className="max-w-[70ch] text-lg">
        <b className="text-gold">
          {med.a_menos_de_800m} de {med.total} alumbrados confirmados de Medellín ({fmtPct(med.porcentaje)})
        </b>{" "}
        quedan a {fmtDist(m.umbral_m)} o menos, en línea recta, de una de las {m.estaciones} estaciones del sistema masivo: unos{" "}
        {m.umbral_caminata_min} minutos caminando. La distancia típica (mediana) es de {med.mediana_m != null ? fmtDist(med.mediana_m) : "—"}.
      </p>
      {corrMin != null && corrMax != null && (
        <p className="max-w-[70ch] text-lg">
          La Navidad rural es otra historia: los {corr.length} corregimientos quedan entre {fmtDist(corrMin)} y {fmtDist(corrMax)} de la
          estación más cercana. Allá se llega en bus, taxi o carro.
        </p>
      )}
      <p className="max-w-[70ch] text-mute">
        En todo el valle, contando Envigado y Sabaneta: {valle.a_menos_de_800m} de {valle.total} ({fmtPct(valle.porcentaje)}).
        En Medellín, los más lejanos: {med.mas_lejanos.map((x) => `${x.nombre} (${fmtDist(x.dist_m)})`).join(", ")}.
      </p>
      <p className="max-w-[80ch] text-sm text-mute">
        Cómo se calculó: estación más cercana en línea recta (fórmula de haversine) a cada lugar; caminata = distancia × {String(m.desvio).replace(".", ",")}{" "}
        por el desvío de las calles, a {m.caminata_m_min} m por minuto. {m.coordenadas_oficiales} lugares tienen la coordenada del
        parque oficial de GeoMedellín; el resto, una ubicación aproximada.
      </p>
    </div>
  );
}
