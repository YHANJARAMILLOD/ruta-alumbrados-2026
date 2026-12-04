# Ruta de Alumbrados 2026 · Valle de Aburrá

MVP web que muestra en un mapa 3D los alumbrados navideños 2026 de Medellín y el valle, qué tan cerca quedan del
transporte público masivo y arma una ruta de la noche que termina en un mirador. **Sin IA en el producto.**

**URL:** _(pendiente)_ · **Video:** _(pendiente)_ · **Autor:** _(nombre)_ · Cátedra Industria TI

## Pregunta
¿Qué tan accesibles en transporte público masivo están los alumbrados 2026 de Medellín?

## Hallazgo
_(actualizar con `public/data/metricas.json`)_ X de 26 alumbrados confirmados de Medellín (Y %) quedan a menos de 800 m
(≈13 min caminando) de una estación de Metro, Metroplús, tranvía o Metrocable. Los 5 corregimientos quedan a más de 2,4 km.

## Fuentes, licencias y fecha de corte (4 dic 2026)
| Dato | Fuente | Licencia |
|---|---|---|
| Puntos de alumbrados 2026 (lista curada, fuente por fila) | Comunicados EPM/Alcaldía; El Tiempo, El Espectador, Publimetro (nov 2026); años previos: El Colombiano/Telemedellín | Hechos citados con enlace |
| Estaciones SITVA, comunas, parques | GeoMedellín · Alcaldía de Medellín | CC BY-SA 4.0 |
| Pronóstico de lluvia | Open-Meteo | CC BY 4.0 |
| Mapa base | OpenFreeMap · © OpenStreetMap contributors | ODbL |
| Relieve | AWS Terrain Tiles (Mapzen/Tilezen) | ver términos de la fuente |

> **Letra pequeña:** los datos son reales aunque no exista un gran dataset abierto y documentado. MEData no tiene un
> conjunto de alumbrados (búsquedas "alumbrado" y "navidad": 0 resultados, 4 dic 2026), así que la lista se construyó
> a mano citando cada fuente. Los lugares "por confirmar" tuvieron alumbrado en años anteriores sin confirmación 2026.
> Las distancias son en línea recta; la caminata usa un factor de desvío de 1,3 a 80 m/min.

## Limpieza y procesamiento
1. `scripts/fetch_geomedellin.py`: descarga capas oficiales (GeoJSON, EPSG:4326), con paginación y reintentos.
2. `scripts/build_data.py`: normaliza nombres, reemplaza coordenadas aproximadas por centroides de parques oficiales,
   calcula estación más cercana (haversine) y métricas. Salidas en `public/data/` y `data/processed/`.

## Cómo correrlo
```bash
python scripts/fetch_geomedellin.py && python scripts/build_data.py   # datos (solo librería estándar)
npm install && npm run dev                                           # app en http://localhost:3000
```

## Arquitectura
Datos (GeoMedellín + lista curada) → scripts Python reproducibles → JSON estáticos → Next.js en Vercel
(`/api/lugares` con caché, `/api/clima` con caché de 10 min y respaldo) → MapLibre (edificios 3D + relieve).

## Cómo usé la IA
- **Claude (chat):** investigación de fuentes 2026, evaluación de MEData/GeoMedellín (fase 0), prototipo de UX.
- **Claude Code:** construcción de la app a partir de `CLAUDE.md`, `BRIEF.md` y `PLAN.md`; revisión y pruebas mías.
- El producto no llama a ningún modelo: la ruta la arma un algoritmo determinista y cada cifra sale de los datos.
