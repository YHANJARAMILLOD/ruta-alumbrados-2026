# PLAN para hoy (1 persona) · marcar al avanzar

## A. Datos (≈30 min)
- [x] `python scripts/fetch_geomedellin.py` (guarda data/raw/*.geojson + geomedellin_meta.json)
- [x] `python scripts/build_data.py` → revisar `data/processed/geocodificacion_log.txt`
- [x] Corregir a mano coordenadas dudosas (Belén y cualquier `aproximada` lejana); `coord_fuente=manual_verificada`
- [x] Volver a correr build y anotar la cifra final del hallazgo (public/data/metricas.json): **15 de 26 (57,7 %) a ≤ 800 m**
- [x] Generar `public/data/comunas.geojson` simplificado (< 1 MB) a partir de data/raw para la capa del mapa

## B. App (≈3 h)
- [x] `npx create-next-app@latest` (TS, Tailwind, App Router) en la raíz del repo; mover datos a `public/data`
- [x] `lib/ruta.ts`: portar fallback() del prototipo (tipos, ok(), timeFill(), plan B) + tests mínimos con 2 casos
- [x] `app/api/lugares/route.ts` y `app/api/clima/route.ts` (caché + respaldo)
- [x] `components/Mapa3D.tsx`: MapLibre, OpenFreeMap, edificios 3D, relieve, capas, glow de alumbrados, estaciones, comunas
- [x] Ficha de lugar (panel/bottom sheet en móvil) con estación más cercana y "Incluir en mi ruta"
- [x] Formulario + resultado de ruta (horario, plan B, Google Maps, copiar)
- [x] Bloque del hallazgo + letra pequeña + tabla de lugares y fuentes
- [x] Probar: móvil, `/api/clima` caído, `npm run build`

## C. Publicar (≈1 h)
- [x] GitHub público (sin .env) · importar en Vercel · probar URL en celular
- [x] README completo (plantilla en README.md)
- [ ] Video 2 min: problema (15 s) → dato y su límite honesto (25 s) → demo (60 s) → hallazgo (20 s)
