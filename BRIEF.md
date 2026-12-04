# BRIEF · Ruta de Alumbrados 2026

**Problema (1 frase):** cada diciembre miles de personas salen a ver los alumbrados, pero no hay un lugar que muestre todos
los puntos 2026 del valle ni qué tan fácil es llegar a ellos en transporte público.

**Pregunta:** ¿Qué tan accesibles en transporte público masivo (Metro, Metroplús, tranvía, cables) están los alumbrados 2026 de Medellín?

**Usuario y decisión:** familias, turistas y adultos mayores que deciden *a qué alumbrados ir esta noche y cómo llegar sin carro*.

**Datos:**
- Lista curada de 50 lugares (32 alumbrados confirmados 2026, 7 por confirmar, 6 miradores, 5 antojos), con fuente por fila → `data/curated/alumbrados_2026.csv`.
- GeoMedellín (CC BY-SA 4.0): estaciones SITVA (81), comunas/corregimientos, inventario de parques (para coordenadas oficiales).
- Open-Meteo (CC BY 4.0): pronóstico de lluvia, en vivo, para el plan B.

**Funcionalidades (máx. 3):**
1. **Mapa 3D** del valle con todos los lugares (capas filtrables: confirmados, por confirmar, miradores, antojos, estaciones).
2. **Ficha de lugar**: estado 2026, fuente, estación más cercana y minutos caminando; botón "Incluir en mi ruta".
3. **Armar mi ruta** (sin IA): origen, hora, con quién, transporte, horas disponibles + clima real → paradas ordenadas,
   horas estimadas, cierre en mirador, plan B por lluvia, enlace a Google Maps.

**Hallazgo a mostrar (preliminar, recalcular con coordenadas oficiales):**
14 de 26 alumbrados confirmados de Medellín (54 %) quedan a menos de 800 m de una estación del sistema masivo
(≈ 13 min caminando). Los 5 corregimientos quedan a más de 2,4 km: el Metro no lleva a la Navidad rural.

**Versión 2 (no hoy):** confirmar alumbrados de los otros municipios, rutas reales a pie (OSRM), horarios nocturnos de cables,
reportes ciudadanos.
