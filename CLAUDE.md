# CLAUDE.md · Ruta de Alumbrados 2026 (MVP · Cátedra Industria TI)

Lee esto completo antes de tocar código. Luego lee BRIEF.md, FASE0.md y PLAN.md.

## Contexto
- Tarea individual (1 persona) para el reto "De los datos abiertos al MVP con IA" (Cátedra Industria TI, Medellín).
- **Se entrega HOY**: URL pública en Vercel + repo GitHub con README + video de 2 min.
- Rúbrica: Uso del dato 25 % · Producto 25 % · Hallazgo 20 % · Calidad técnica 15 % · Video y README 15 %.
- Referencia visual: https://pulsomedellin.com (MapLibre + deck.gl, mapa base OpenFreeMap, sin llaves).
- Prototipo previo (funciona, solo como referencia de UX, textos, paleta y lógica de ruta): `reference/prototipo_artifact.html`.
  NO portar su mapa Three.js: se reemplaza por MapLibre con mapa real.

## Reglas del producto (no negociables)
1. **La app NO usa IA.** Nada de llamadas a modelos ni llaves de API de IA. La ruta se arma con un algoritmo
   determinista (portar `fallback()` del prototipo a TypeScript, en `lib/ruta.ts`).
2. **Ninguna cifra inventada.** Toda cifra en pantalla sale de `public/data/*.json` (generado por scripts) o de la API de clima.
3. **Letra pequeña obligatoria** (pie del mapa y README), con este sentido:
   "Los datos son reales aunque no exista un gran dataset abierto y documentado: los puntos de alumbrados 2026 se
   recopilaron de comunicados oficiales y prensa (fuente por punto); estaciones, comunas y parques provienen de
   GeoMedellín (CC BY-SA 4.0). Fecha de corte: 4 de diciembre de 2026."
4. Lugares con `estado_2026 = por_confirmar` se muestran atenuados y con la etiqueta "Por confirmar 2026".
5. Coordenadas con `coord_fuente = aproximada` llevan nota "ubicación aproximada" en su ficha.
6. Solo datos agregados/públicos. Sin datos personales.

## Stack
- Next.js (App Router) + TypeScript + Tailwind. Sin base de datos (Supabase NO hace falta).
- Mapa: `maplibre-gl` (sin llaves). Mapa base OpenFreeMap (verificar estilos disponibles en openfreemap.org; preferir uno oscuro
  o `positron` con colores sobrescritos a noche). Edificios 3D con `fill-extrusion` sobre la capa `building` (render_height).
  Relieve: `raster-dem` con AWS Terrain Tiles (encoding `terrarium`), exageración ~1.4 + hillshade; si no carga, seguir sin relieve.
  deck.gl es opcional; no agregarlo si MapLibre alcanza.
- API propia (route handlers, se exige en la rúbrica):
  - `GET /api/lugares` → lee `public/data/lugares.json`, `estaciones.json`, `metricas.json`; `revalidate` 3600.
  - `GET /api/clima` → Open-Meteo (sin llave) para centro (6.25,-75.57) y oriente (6.21,-75.50): probabilidad y mm de lluvia
    próximas 3 h. Caché 10 min (`next: { revalidate: 600 }`). Si falla: devolver `data/clima_respaldo.json` con `fuente:"respaldo"`.
    El clima solo PRESELECCIONA el chip (despejado / lluvia en el oriente / lluvia en todo el valle); el usuario puede cambiarlo.

## Datos
- `scripts/fetch_geomedellin.py` (stdlib) baja capas oficiales a `data/raw/*.geojson`.
- `scripts/build_data.py` (stdlib) geocodifica parques con la capa oficial, calcula estación más cercana y métricas → `public/data/`.
- Correr: `python scripts/fetch_geomedellin.py && python scripts/build_data.py`. Revisar `data/processed/geocodificacion_log.txt`.
- Si GeoMedellín no responde, `build_data.py` funciona igual con `data/raw/estaciones_sitva_geomedellin.csv` (81 estaciones ya transcritas).
- Corrección conocida: el parque de Belén en la lista curada está ~800 m al occidente (real ≈ junto a la parada Metroplús "Parque Belén",
  6.2314, -75.5967). Si la geocodificación oficial no lo arregla, corregir a mano en `data/curated/alumbrados_2026.csv`
  y poner `coord_fuente=manual_verificada`.

## Diseño
- Noche paisa: fondo ciruela #1b0f26, oro bombillo #ffc94d (alumbrados), turquesa #3fd9cf (miradores), rosa #ff6b9a (antojos),
  tipografía Baloo 2 (títulos) + Nunito Sans (texto). Ver CSS del prototipo.
- Primera pantalla: mapa 3D inclinado (pitch ~60) sobre el río, con el hallazgo visible ("X de 26 alumbrados de Medellín a
  menos de 10–13 min caminando de una estación").
- Móvil primero: mapa arriba, formulario abajo; controles ≥ 44 px.

## Cómo trabajar
- Primero muestra un plan corto y espera aprobación. Commits pequeños cada vez que algo funcione.
- Probar: `npm run build`, local en móvil (DevTools), y con `/api/clima` caído (debe usar respaldo).
- No subir `.env` ni llaves (no debería haber ninguna).
