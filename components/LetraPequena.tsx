import type { Metricas } from "@/lib/tipos";
import { fmtFecha } from "@/lib/formato";

export default function LetraPequena({ fechaCorte, m }: { fechaCorte: string; m: Metricas }) {
  return (
    <footer className="border-t border-line px-4 py-8 text-[13px] leading-relaxed text-mute sm:px-[4vw]">
      <div className="mx-auto grid max-w-[1320px] gap-2">
        <p>
          <b className="text-ink">Letra pequeña.</b> Los datos son reales aunque no exista un gran dataset abierto y documentado: los
          puntos de alumbrados 2026 se recopilaron de comunicados oficiales y prensa (fuente por punto); estaciones, comunas y parques
          provienen de GeoMedellín (CC BY-SA 4.0). Fecha de corte: {fmtFecha(fechaCorte)}.
        </p>
        <p>
          Los lugares «por confirmar 2026» tuvieron alumbrado en años anteriores, sin confirmación para este año. Las distancias son en
          línea recta; la caminata usa un desvío de {String(m.desvio).replace(".", ",")} a {m.caminata_m_min} m por minuto. Las horas de la
          ruta son estimadas.
        </p>
        <p>
          Sin IA: la ruta la arma un algoritmo con reglas fijas. Pronóstico: Open-Meteo (CC BY 4.0). Mapa base: OpenFreeMap ·
          © colaboradores de OpenStreetMap (ODbL). Relieve: AWS Terrain Tiles.
        </p>
      </div>
    </footer>
  );
}
