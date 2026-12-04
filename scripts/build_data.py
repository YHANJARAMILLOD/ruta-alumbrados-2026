"""Limpia y enriquece los datos y genera los JSON que consume la web (public/data/).

1. Lee data/curated/alumbrados_2026.csv (lista curada con fuente por fila).
2. Si existe data/raw/parques_espacio_publico.geojson, reemplaza coordenadas aproximadas
   por el centroide del parque oficial que coincide por nombre (columna parque_busqueda).
3. Calcula la estación SITVA más cercana a cada lugar (GeoMedellín) y la caminata estimada.
4. Escribe public/data/{lugares,estaciones,metricas}.json y data/processed/lugares_enriquecidos.csv.

Solo librería estándar. Uso:  python scripts/build_data.py
"""
import csv, json, math, pathlib, unicodedata, datetime, statistics

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW, CUR, PROC = ROOT / "data/raw", ROOT / "data/curated", ROOT / "data/processed"
PUB = ROOT / "public/data"
for d in (PROC, PUB):
    d.mkdir(parents=True, exist_ok=True)

WALK_M_PER_MIN = 80      # caminata urbana ~4,8 km/h
DETOUR = 1.3             # factor de desvío de la red vial sobre la línea recta
UMBRAL_M = 800           # ~10 min caminando en línea recta x desvío ≈ 13 min


def norm(s):
    s = unicodedata.normalize("NFD", str(s or "")).encode("ascii", "ignore").decode().lower()
    return " ".join(s.replace("-", " ").split())


def hav(lat1, lon1, lat2, lon2):
    r = math.pi / 180
    a = math.sin((lat2 - lat1) * r / 2) ** 2 + math.cos(lat1 * r) * math.cos(lat2 * r) * math.sin((lon2 - lon1) * r / 2) ** 2
    return 12742000 * math.asin(math.sqrt(a))


def ring_centroid(ring):
    a = cx = cy = 0.0
    for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1]):
        f = x1 * y2 - x2 * y1
        a += f; cx += (x1 + x2) * f; cy += (y1 + y2) * f
    if abs(a) < 1e-12:
        xs, ys = zip(*ring); return sum(xs) / len(xs), sum(ys) / len(ys), 0
    return cx / (3 * a), cy / (3 * a), abs(a) / 2


def geom_centroid(g):
    polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
    best = max((ring_centroid(p[0]) for p in polys), key=lambda t: t[2])
    return best[1], best[0]  # lat, lon


# --- estaciones ---
est = []
gj = RAW / "estaciones_sitva.geojson"
if gj.exists():
    for f in json.loads(gj.read_text(encoding="utf-8"))["features"]:
        p, (lon, lat) = f["properties"], f["geometry"]["coordinates"][:2]
        est.append({"nombre": p.get("nombre"), "linea": p.get("linea"), "tipo_est": p.get("tipo_est"), "lat": lat, "lon": lon})
    fuente_est = "geojson descargado de GeoMedellín"
else:
    with open(RAW / "estaciones_sitva_geomedellin.csv", encoding="utf-8") as fh:
        for r in csv.DictReader(fh):
            est.append({"nombre": r["nombre"], "linea": r["linea"], "tipo_est": r["tipo_est"], "lat": float(r["lat"]), "lon": float(r["lon"])})
    fuente_est = "CSV transcrito de la consulta a GeoMedellín (fase 0)"

def sistema(linea):
    l = linea or ""
    if l in ("Línea A", "Línea B"): return "Metro"
    if l in ("Línea 1", "Línea 2"): return "Metroplús"
    if l.startswith("Línea T"): return "Tranvía"
    return "Metrocable"
for e in est:
    e["sistema"] = sistema(e["linea"])
    e["nombre"] = " ".join(str(e["nombre"] or "").split())  # la fuente trae "La  Aurora" con doble espacio

# --- comunas y corregimientos para la capa del mapa (solo atributos necesarios, coords a 5 decimales) ---
cj = RAW / "comunas_corregimientos.geojson"
if cj.exists():
    def rnd(c):
        return [rnd(x) for x in c] if isinstance(c[0], list) else [round(c[0], 5), round(c[1], 5)]
    com = {"type": "FeatureCollection", "features": [
        {"type": "Feature", "properties": {"codigo": f["properties"].get("codigo"), "nombre": f["properties"].get("nombre"),
                                           "identificacion": f["properties"].get("identificacion")},
         "geometry": {"type": f["geometry"]["type"], "coordinates": rnd(f["geometry"]["coordinates"])}}
        for f in json.loads(cj.read_text(encoding="utf-8"))["features"] if f.get("geometry")]}
    (PUB / "comunas.geojson").write_text(json.dumps(com, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

# --- parques oficiales (opcional) ---
parques = []
pj = RAW / "parques_espacio_publico.geojson"
if pj.exists():
    for f in json.loads(pj.read_text(encoding="utf-8"))["features"]:
        if f.get("geometry") and f["properties"].get("nombre"):
            lat, lon = geom_centroid(f["geometry"])
            parques.append({"n": norm(f["properties"]["nombre"]), "nombre": f["properties"]["nombre"], "lat": lat, "lon": lon})

# --- lugares ---
with open(CUR / "alumbrados_2026.csv", encoding="utf-8") as fh:
    lugares = list(csv.DictReader(fh))

log = []
for L in lugares:
    L["lat"], L["lon"] = float(L["lat"]), float(L["lon"])
    q = norm(L.get("parque_busqueda"))
    if q and parques:
        # Primero el nombre oficial exacto (revisado a mano en el CSV); si no hay, el que lo contenga.
        cands = [p for p in parques if p["n"] == q] or [p for p in parques if q in p["n"]]
        cands.sort(key=lambda p: hav(L["lat"], L["lon"], p["lat"], p["lon"]))
        if cands and hav(L["lat"], L["lon"], cands[0]["lat"], cands[0]["lon"]) < 2500:
            c = cands[0]
            log.append(f'{L["id"]}: {L["nombre"]} → "{c["nombre"]}" ({hav(L["lat"], L["lon"], c["lat"], c["lon"]):.0f} m de la aproximación)')
            L["lat"], L["lon"], L["coord_fuente"] = round(c["lat"], 6), round(c["lon"], 6), "geomedellin_parque"
        else:
            log.append(f'{L["id"]}: sin coincidencia segura para "{q}"; se deja la coordenada aproximada')
    elif L["coord_fuente"] == "aproximada":
        log.append(f'{L["id"]}: {L["nombre"]}: sin parque oficial que corresponda; coordenada aproximada')
    near = min(est, key=lambda e: hav(L["lat"], L["lon"], e["lat"], e["lon"]))
    d = hav(L["lat"], L["lon"], near["lat"], near["lon"])
    L["estacion_cercana"], L["estacion_linea"], L["estacion_sistema"] = near["nombre"], near["linea"], near["sistema"]
    L["dist_estacion_m"] = round(d)
    L["caminata_min"] = round(d * DETOUR / WALK_M_PER_MIN)

# --- métricas (hallazgo) ---
alu = [L for L in lugares if L["tipo"] == "alumbrado" and L["estado_2026"] == "confirmado"]
med = [L for L in alu if L["municipio"].startswith("Medellín")]
def resumen(rows):
    n = len(rows); cerca = [r for r in rows if r["dist_estacion_m"] <= UMBRAL_M]
    return {"total": n, "a_menos_de_800m": len(cerca), "porcentaje": round(100 * len(cerca) / n, 1) if n else 0,
            "mediana_m": round(statistics.median(r["dist_estacion_m"] for r in rows)) if n else None,
            "mas_lejanos": [{"id": r["id"], "nombre": r["nombre"], "dist_m": r["dist_estacion_m"]} for r in sorted(rows, key=lambda r: -r["dist_estacion_m"])[:5]]}
met = {"generado": datetime.datetime.now().isoformat(timespec="seconds"), "umbral_m": UMBRAL_M,
       "umbral_caminata_min": round(UMBRAL_M * DETOUR / WALK_M_PER_MIN), "desvio": DETOUR, "caminata_m_min": WALK_M_PER_MIN,
       "supuestos": f"Distancia en línea recta a la estación SITVA más cercana; caminata = distancia × {DETOUR} / {WALK_M_PER_MIN} m/min.",
       "fuente_estaciones": fuente_est, "estaciones": len(est),
       "coordenadas_oficiales": sum(1 for L in lugares if L["coord_fuente"] == "geomedellin_parque"),
       "alumbrados_confirmados_valle": resumen(alu), "alumbrados_confirmados_medellin": resumen(med)}

for name, data in (("lugares", lugares), ("estaciones", est), ("metricas", met)):
    (PUB / f"{name}.json").write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
with open(PROC / "lugares_enriquecidos.csv", "w", newline="", encoding="utf-8") as fh:
    w = csv.DictWriter(fh, fieldnames=list(lugares[0].keys())); w.writeheader(); w.writerows(lugares)
(PROC / "geocodificacion_log.txt").write_text("\n".join(log) or "Sin capa de parques: todas las coordenadas siguen aproximadas.", encoding="utf-8")
print(json.dumps(met, ensure_ascii=False, indent=1))

# --- datos de la temporada (prensa, curados a mano) → web ---
tj = CUR / "temporada.json"
if tj.exists():
    (PUB / "temporada.json").write_text(tj.read_text(encoding="utf-8"), encoding="utf-8")
