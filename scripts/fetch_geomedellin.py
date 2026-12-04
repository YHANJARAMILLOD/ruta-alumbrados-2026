"""Descarga capas oficiales de GeoMedellín (ArcGIS REST) a data/raw/ en GeoJSON (EPSG:4326).

Solo usa la librería estándar. Uso:  python scripts/fetch_geomedellin.py
Licencia de las capas: CC BY-SA 4.0 (Alcaldía de Medellín · GeoMedellín). Citar la fuente.
"""
import json, time, urllib.parse, urllib.request, datetime, pathlib, sys

BASE = "https://www.medellin.gov.co/servidormapas/rest/services"
LAYERS = {
    # nombre_archivo: (ruta del servicio, campos, simplificación en grados o None)
    "estaciones_sitva": ("transporte/VC_Infraest_Gestion_Transporte/MapServer/11", "objectid,nombre,linea,estado,tipo,tipo_est", None),
    "comunas_corregimientos": ("mapas_nacionales/VC_Limite_Politico_Admtivo/MapServer/1", "*", 0.0002),
    "parques_espacio_publico": ("mapas_nacionales/VC_Infraestructura_Fisica/MapServer/2", "objectid,nombre,categoria,subcategor,cod_comuna,nom_barrio", 0.00005),
    "poblacion_comunas": ("mapas_nacionales/VC_Distribucion_Poblacional/MapServer/1", "*", 0.0005),
}
OUT = pathlib.Path(__file__).resolve().parent.parent / "data" / "raw"
OUT.mkdir(parents=True, exist_ok=True)


def get(url, tries=3):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "alumbrados-mvp (tarea academica)"})
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.loads(r.read().decode("utf-8"))
        except Exception as e:  # red inestable: reintenta
            print(f"  intento {i+1} falló: {e}", file=sys.stderr)
            time.sleep(2 * (i + 1))
    raise RuntimeError(f"No se pudo descargar {url}")


def fetch_layer(path, fields, simplify):
    feats, offset, page = [], 0, 1000
    while True:
        params = {"where": "1=1", "outFields": fields, "returnGeometry": "true", "outSR": "4326",
                  "f": "geojson", "resultOffset": offset, "resultRecordCount": page, "geometryPrecision": 6}
        if simplify:
            params["maxAllowableOffset"] = simplify
        data = get(f"{BASE}/{path}/query?" + urllib.parse.urlencode(params))
        if "error" in data:  # ArcGIS responde 200 con {"error": ...} si un campo no existe
            raise RuntimeError(f"ArcGIS devolvió error en {path}: {data['error']}")
        batch = data.get("features", [])
        feats += batch
        if len(batch) < page and not data.get("exceededTransferLimit"):
            break
        offset += len(batch)
    return feats


meta = {"descargado": datetime.datetime.now().isoformat(timespec="seconds"), "fuente": "GeoMedellín · Alcaldía de Medellín", "licencia": "CC BY-SA 4.0", "capas": {}}
for name, (path, fields, simp) in LAYERS.items():
    print(f"Descargando {name}…")
    try:
        feats = fetch_layer(path, fields, simp)
    except RuntimeError as e:
        print(f"  ⚠ {e}. Se conserva la copia anterior si existe.")
        continue
    (OUT / f"{name}.geojson").write_text(json.dumps({"type": "FeatureCollection", "features": feats}, ensure_ascii=False), encoding="utf-8")
    meta["capas"][name] = {"url": f"{BASE}/{path}", "registros": len(feats)}
    print(f"  {len(feats)} registros")
(OUT / "geomedellin_meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
print("Listo →", OUT)
