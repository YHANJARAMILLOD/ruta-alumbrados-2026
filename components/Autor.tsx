// Datos del autor, sobre la nota de los datos. La guirnalda se enciende bombillo por bombillo con el scroll
// (animaciones CSS ligadas al scroll; si el navegador no las soporta o el usuario pide menos movimiento, se ve quieta).

const AUTOR = {
  nombre: "Yhan Carlos",
  apellidos: "Jaramillo Diaz",
  correo: "yhancarlosjaramillodiaz@gmail.com",
  telefono: "302 431 9717",
  telefonoHref: "tel:+573024319717",
  github: "YHANJARAMILLOD",
};

const COLORES = ["#ffc94d", "#3fd9cf", "#ff6b9a"];

// Cuatro tramos de cable (curvas cuadráticas) con tres bombillos colgando en cada uno.
function puntos() {
  const out: { x: number; y: number }[] = [];
  for (let s = 0; s < 4; s++) {
    const x0 = s * 300;
    for (const t of [0.25, 0.5, 0.75]) {
      const x = x0 + 300 * t;
      const y = 30 * (1 - t) ** 2 + 2 * 100 * (1 - t) * t + 30 * t ** 2;
      out.push({ x, y });
    }
  }
  return out;
}

function Guirnalda() {
  const bombillos = puntos();
  return (
    // Cable en SVG; bombillos en HTML (los elementos internos de un SVG no sirven como sujeto de view()).
    <div className="flex justify-center" aria-hidden>
    <div className="parallax-lento pointer-events-none relative aspect-[1200/170] w-[max(100%,640px)] max-w-[1100px] shrink-0">
      <svg viewBox="0 0 1200 170" className="absolute inset-0 h-full w-full">
        <path
          d="M0 30 Q150 100 300 30 Q450 100 600 30 Q750 100 900 30 Q1050 100 1200 30"
          fill="none"
          stroke="#4b3461"
          strokeWidth="3"
        />
      </svg>
      {bombillos.map((b, i) => (
        <span
          key={i}
          className="bombillo absolute flex -translate-x-1/2 flex-col items-center"
          style={{ left: `${(b.x / 1200) * 100}%`, top: `${(b.y / 170) * 100}%`, color: COLORES[i % 3], ["--i" as string]: i }}
        >
          <span className="block h-[clamp(5px,0.8vw,9px)] w-[clamp(6px,0.9vw,10px)] rounded-sm bg-[#6b5384]" />
          <span className="block h-[clamp(16px,2.6vw,30px)] w-[clamp(11px,1.7vw,20px)] rounded-full bg-current" />
        </span>
      ))}
    </div>
    </div>
  );
}

const icono = "h-5 w-5 flex-none";

export default function Autor() {
  return (
    <section aria-labelledby="autor-titulo" className="relative overflow-clip border-t border-line px-4 pb-14 pt-6 sm:px-[4vw]">
      <Guirnalda />
      <div className="aparecer relative mx-auto max-w-[920px] rounded-3xl border border-gold/40 bg-card px-5 py-8 text-center shadow-[0_0_70px_rgba(255,201,77,0.14)] sm:px-10 sm:py-10">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-mute">Hecho en Medellín por</p>
        <h2 id="autor-titulo" className="mt-2 text-4xl font-extrabold sm:text-6xl">
          <span className="text-gold [text-shadow:0_0_28px_rgba(255,201,77,0.45)]">{AUTOR.nombre}</span> {AUTOR.apellidos}
        </h2>
        <p className="mx-auto mt-3 max-w-[56ch] text-mute">
          ¿Preguntas sobre los datos, el mapa o el proyecto? Escríbeme.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a href={`mailto:${AUTOR.correo}`} className="btn btn-pri max-w-full text-left text-[14px] [overflow-wrap:anywhere] sm:text-base">
            <svg className={icono} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" />
            </svg>
            {AUTOR.correo}
          </a>
          <a href={AUTOR.telefonoHref} className="btn">
            <svg className={icono} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
            </svg>
            {AUTOR.telefono}
          </a>
          <a href={`https://github.com/${AUTOR.github}`} target="_blank" rel="noopener noreferrer" className="btn">
            <svg className={icono} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
            </svg>
            github.com/{AUTOR.github}
          </a>
        </div>
      </div>
    </section>
  );
}
