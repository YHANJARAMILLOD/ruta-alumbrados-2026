# Fase 0 · Evaluación (hecha el 4 dic 2026)

## 1. ¿Existe un dato abierto de alumbrados?
**No.** MEData (API DKAN) → búsqueda `alumbrado`: 0 resultados; `navidad`: 0 resultados. El catálogo solo menciona
"alumbrado" como palabra clave de ReportesMED (reportes ciudadanos, tablero Tableau).
La lista oficial 2026 solo existe en comunicados de EPM/Alcaldía y prensa → se construyó una **lista curada con fuente por fila**.

Datos 2026 verificados en prensa:
- Edición 59, "Un mundo de experiencias en Navidad", 27 nov 2026 – 11 ene 2027, 6 p. m. – 12 a. m. (Medellín).
- Recorrido principal 1,5 km por el río entre el puente de Guayaquil y el Edificio EPM; 14 carrozas, 9 pabellones.
- 28 puntos en Medellín: La Playa, Las Palmas, Carrera 70, 16 parques de comuna, 5 corregimientos (El Tiempo, El Espectador).
- Envigado "Donde nace la Navidad" (hasta 17 ene 2027) y Sabaneta (cierres viales hasta 15 ene 2027): El Espectador.
- Itagüí, Bello, La Estrella, Caldas, Copacabana, Girardota, Barbosa: solo información de años anteriores → `por_confirmar`.

## 2. Datos abiertos oficiales que SÍ sirven (GeoMedellín, ArcGIS REST, consultas `f=geojson&outSR=4326`)
| Capa | Servicio | Uso |
|---|---|---|
| Estaciones Sistema de Transporte Masivo (81, puntos) | `transporte/VC_Infraest_Gestion_Transporte/MapServer/11` | hallazgo + capa del mapa |
| Comunas y corregimientos (polígonos) | `mapas_nacionales/VC_Limite_Politico_Admtivo/MapServer/1` | capa del mapa |
| Inventario espacio público de esparcimiento 2023 (polígonos) | `mapas_nacionales/VC_Infraestructura_Fisica/MapServer/2` | coordenadas oficiales de parques |
| Población proyección 2018–2030 por comuna | `mapas_nacionales/VC_Distribucion_Poblacional/MapServer/1` | opcional |
Base: `https://www.medellin.gov.co/servidormapas/rest/services/`. Licencia GeoMedellín: CC BY-SA 4.0 (citar).
Nota: el campo `fecha_actualizacion` de estaciones viene vacío en todos los registros (dato sobre los datos para el README).

MEData con relación a diciembre (opcional, desactualizado): pasajeros Metro mensual (última modificación 19-12-2023),
ocupación hotelera mensual (14-12-2023).

## 3. Mapa tipo PULSO
pulsomedellin.com: mapa base OpenFreeMap/OSM, MapLibre + deck.gl, sin llaves. Decisión: MapLibre + OpenFreeMap +
edificios 3D (fill-extrusion) + relieve AWS Terrain Tiles (terrarium). deck.gl solo si hace falta.

## 4. IA
Decisión del autor: **la app no usa IA.** La IA (Claude) se usó para investigar, perfilar datos, prototipar y programar → README.

## 5. Hallazgo preliminar (coordenadas aproximadas + 81 estaciones oficiales)
- Medellín: **14 de 26 alumbrados confirmados (53,8 %) a ≤ 800 m** de una estación; mediana 784 m.
- Los 5 corregimientos: 2,4 km (Altavista) a 10,7 km (Palmitas).
- Más cercanos: Santo Domingo (33 m, Metrocable K), Avenida La Playa (215 m, tranvía), río (≈250–270 m).
- Recalcular después de `fetch_geomedellin.py` (coordenadas oficiales de parques). Error conocido: Belén ~800 m corrido.

## 6. Riesgos y mitigación
- GeoMedellín lento/caído → CSV de 81 estaciones ya incluido; datos se sirven estáticos desde `public/data`.
- Open-Meteo caído → `/api/clima` devuelve respaldo.
- Terrain tiles no cargan → mapa sin relieve, con edificios 3D e inclinación.

## Condición para seguir: ✅ cumplida
Dato de estaciones descargable y citable · hallazgo con cifra clara · stack sin llaves.
