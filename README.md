# Ruta de Alumbrados 2026 · Valle de Aburrá

MVP web que muestra en un mapa 3D los alumbrados navideños 2026 de Medellín y el valle, qué tan cerca quedan del
transporte público masivo y arma una ruta de la noche que termina en un mirador. **Sin IA en el producto.**

**URL:** https://ruta-alumbrados-2026.vercel.app · **Video:** _(pendiente)_ · **Autor:** Yhan Carlos Jaramillo Diaz · Cátedra Industria TI · Reto «De los datos abiertos al MVP con IA»  
**Repositorio:** https://github.com/YHANJARAMILLOD/ruta-alumbrados-2026

## Problema y pregunta
Cada diciembre miles de personas salen a ver los alumbrados, pero no hay un lugar que muestre todos los puntos 2026 del
valle ni qué tan fácil es llegar a ellos sin carro.

**Pregunta:** ¿Qué tan accesibles en transporte público masivo (Metro, Metroplús, tranvía, Metrocable) están los
alumbrados 2026 de Medellín?

**Usuario y decisión:** familias, turistas y adultos mayores que deciden a qué alumbrados ir esta noche y cómo llegar.

## Hallazgo
**15 de 26 alumbrados confirmados de Medellín (57,7 %) quedan a 800 m o menos, en línea recta, de una de las 81
estaciones del sistema masivo (≈ 13 min caminando).** La mediana es 620 m.
La Navidad rural es otra historia: los 5 corregimientos quedan entre 2,4 km (Altavista) y 10,7 km (San Sebastián de
Palmitas) de la estación más cercana. En todo el valle, contando Envigado y Sabaneta: 18 de 32 (56,2 %).

Honestidad sobre la cifra: dos alumbrados están en el borde del umbral (Parque Gaitán a 796 m, Parque de El Poblado a
819 m); con ±25 m de error de ubicación la cifra estaría entre 14 y 16. Todas las cifras salen de
`public/data/metricas.json`, que genera `scripts/build_data.py`.

## Qué hace la app
1. **Mapa 3D** del valle (MapLibre + OpenFreeMap, edificios 3D y relieve): alumbrados confirmados, por confirmar
   (atenuados), alumbrados en 5 centros comerciales (El Tesoro, Santafé, Unicentro, Los Molinos y Viva Envigado,
   según El Colombiano, 19 nov 2026), miradores, antojos, 81 estaciones y límites de comunas. Capas que se prenden y
   apagan. Los centros comerciales no cuentan en el hallazgo (que mide el alumbrado público) y solo entran a la ruta
   si los incluyes.
2. **Ficha de lugar:** estado 2026, fuente con enlace, estación más cercana, distancia y minutos caminando, nota de
   «ubicación aproximada» cuando aplica, y botón «Incluir en mi ruta».
3. **Armar mi ruta (sin IA):** estación de salida, hora, con quién, transporte, horas disponibles y clima → paradas
   ordenadas con hora estimada, cierre en mirador, plan B por lluvia y enlace a Google Maps. El pronóstico real de
   Open-Meteo solo preselecciona el chip del clima; el usuario lo puede cambiar.

## Fuentes, licencias y fecha de corte (4 dic 2026)
| Dato | Fuente | Licencia |
|---|---|---|
| Puntos de alumbrados 2026 (lista curada, fuente por fila) | Comunicados EPM/Alcaldía; El Tiempo y El Espectador (nov 2026); años previos: El Colombiano/Telemedellín | Hechos citados con enlace |
| Estaciones SITVA (81), comunas y corregimientos, inventario de parques (1.507) | GeoMedellín · Alcaldía de Medellín (ArcGIS REST) | CC BY-SA 4.0 |
| Pronóstico de lluvia | Open-Meteo | CC BY 4.0 |
| Mapa base | OpenFreeMap · © colaboradores de OpenStreetMap | ODbL |
| Relieve | AWS Terrain Tiles (Mapzen/Tilezen) | ver términos de la fuente |

> **Sobre los datos:** los datos son reales aunque no exista un gran dataset abierto y documentado: los puntos de
> alumbrados 2026 se recopilaron de comunicados oficiales y prensa (fuente por punto); estaciones, comunas y parques
> provienen de GeoMedellín (CC BY-SA 4.0). Fecha de corte: 4 de diciembre de 2026.
> MEData no tiene un conjunto de alumbrados (búsquedas «alumbrado» y «navidad»: 0 resultados, 4 dic 2026). Los lugares
> «por confirmar» tuvieron alumbrado en años anteriores sin confirmación 2026. Las distancias son en línea recta; la
> caminata usa un factor de desvío de 1,3 a 80 m/min.

Datos sobre los datos: en la capa de estaciones el campo `fecha_actualizacion` viene vacío en todos los registros.

## Limpieza y procesamiento
1. `scripts/fetch_geomedellin.py` (solo librería estándar): descarga las capas oficiales en GeoJSON (EPSG:4326), con
   paginación, reintentos y error explícito si ArcGIS responde un error (antes, un nombre de campo mal escrito devolvía
   0 parques sin avisar).
2. `scripts/build_data.py` (solo librería estándar):
   - Reemplaza coordenadas aproximadas por el centroide del parque oficial. En `data/curated/alumbrados_2026.csv` la
     columna `parque_busqueda` tiene el **nombre oficial exacto**, revisado a mano contra los candidatos de la capa:
     buscar solo una palabra («Belén») escogía zonas verdes equivocadas. Resultado: 14 lugares con coordenada oficial
     (Belén quedó a 125 m de la parada Metroplús «Parque Belén»); Santa Cruz, Bulevar de Castilla y Doce de Octubre se
     dejan aproximados porque ningún parque oficial corresponde. Registro en `data/processed/geocodificacion_log.txt`.
   - Estación más cercana a cada lugar (haversine), caminata estimada y métricas del hallazgo.
   - Normaliza nombres (la fuente trae «La  Aurora» con doble espacio) y simplifica comunas para el mapa.
   - Salidas: `public/data/{lugares,estaciones,metricas,temporada}.json`, `public/data/comunas.geojson`,
     `data/processed/lugares_enriquecidos.csv`.

## Cómo correrlo
```bash
python3 scripts/fetch_geomedellin.py && python3 scripts/build_data.py   # datos (o: npm run datos)
npm install && npm run dev                                             # app en http://localhost:3000
npm test                                                               # pruebas del armado de ruta
npm run build                                                          # build de producción
```
Si GeoMedellín no responde, `build_data.py` usa `data/raw/estaciones_sitva_geomedellin.csv` (81 estaciones).
Para probar el respaldo del clima: `OPEN_METEO_URL=http://127.0.0.1:9 npm run dev`.
No hay `.env` ni llaves: ningún servicio usado las pide.

## Arquitectura
```
GeoMedellín (ArcGIS REST) + lista curada (prensa) ──► scripts Python reproducibles ──► public/data/*.json
                                                                                         │
Open-Meteo ──► /api/clima (caché 10 min, respaldo) ─┐                                    ▼
                                                     ├─► Next.js 16 en Vercel ──► MapLibre (OpenFreeMap,
                       /api/lugares (caché 1 h) ─────┘    (App Router, TS,          edificios 3D, relieve)
                                                          Tailwind)
```
- `lib/ruta.ts`: algoritmo determinista de la ruta (filtra por transporte, grupo y neblina; agrega el imperdible;
  ordena por cercanía; cierra con antojo y mirador; con lluvia en todo el valle prefiere miradores bajo techo).
  Supuestos de tiempo: 18 km/h en Metro, 15 km/h en carro o taxi, 8 min fijos por tramo, 35/30/40 min por
  alumbrado/antojo/mirador. Pruebas en `lib/ruta.test.mts` (`node --test`).
- `app/api/lugares/route.ts` y `app/api/clima/route.ts`: API propia con Cache Components (`'use cache'` + `cacheLife`).
- `components/Mapa3D.tsx`: MapLibre GL 6 con el estilo oscuro de OpenFreeMap recoloreado, `fill-extrusion` sobre
  `building` (render_height), `raster-dem` terrarium ×1,4 + hillshade (si las teselas fallan, sigue sin relieve).

## Cómo usé la IA
- **Claude (chat):** investigación de fuentes 2026, evaluación de MEData/GeoMedellín (fase 0), prototipo de UX.
- **Claude Code:** corrió y depuró los scripts de datos (detectó el campo mal escrito y los emparejamientos de parques
  equivocados), construyó la app a partir de `CLAUDE.md`, `BRIEF.md` y `PLAN.md`; revisión y pruebas mías.
- El producto no llama a ningún modelo: la ruta la arma un algoritmo determinista y cada cifra sale de los datos.

## Versión 2 (no hoy)
Confirmar alumbrados de los otros municipios, rutas reales a pie (OSRM), horarios nocturnos de los cables, reportes
ciudadanos.
