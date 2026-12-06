"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { GeoJSONSource, Map as MLMap, Marker } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Estacion, Lugar } from "@/lib/tipos";
import type { Origen, Ruta } from "@/lib/ruta";

type Filtro = Parameters<MLMap["setFilter"]>[1];

export type Capa = "confirmado" | "por_confirmar" | "centro_comercial" | "mirador" | "comida" | "estaciones";

export const COLOR: Record<Exclude<Capa, "estaciones">, string> = {
  confirmado: "#ffc94d",
  por_confirmar: "#a88a4a",
  centro_comercial: "#c9a2ff",
  mirador: "#3fd9cf",
  comida: "#ff6b9a",
};

export const capaDe = (l: Lugar): Exclude<Capa, "estaciones"> =>
  l.tipo === "alumbrado" ? (l.estado2026 === "por_confirmar" ? "por_confirmar" : "confirmado") : l.tipo;

// Vista inicial: el río y el centro, inclinado, mirando hacia el norte del valle.
const VISTA = { center: [-75.5725, 6.2445] as [number, number], zoom: 13.2, pitch: 62, bearing: -24 };
const ESTILO = "https://tiles.openfreemap.org/styles/dark";
const DEM = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png";

interface Props {
  lugares: Lugar[];
  estaciones: Estacion[];
  capas: Record<Capa, boolean>;
  incluir: string[];
  ruta: Ruta | null;
  origen: Origen | null;
  foco: { id: string; n: number } | null;
  onSeleccionar: (id: string) => void;
  children?: ReactNode;
}

const sinMovimiento = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function lugaresGeo(lugares: Lugar[], incluir: string[]): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: lugares.map((l) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: [l.lon, l.lat] },
      properties: { id: l.id, nombre: l.nombre, capa: capaDe(l), incluido: incluir.includes(l.id) },
    })),
  };
}

function estacionesGeo(estaciones: Estacion[]): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: estaciones.map((e) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: [e.lon, e.lat] },
      properties: { nombre: e.nombre, linea: e.linea, sistema: e.sistema },
    })),
  };
}

function pintar(map: MLMap, id: string, prop: Parameters<MLMap["setPaintProperty"]>[1], valor: string | number) {
  if (map.getLayer(id)) map.setPaintProperty(id, prop, valor);
}

/** Lleva el estilo oscuro de OpenFreeMap a la paleta de noche paisa y agrega relieve y edificios 3D. */
function configurarBase(map: MLMap) {
  pintar(map, "background", "background-color", "#1b0f26");
  pintar(map, "water", "fill-color", "#241a44");
  pintar(map, "waterway", "line-color", "#3a2f6b");
  pintar(map, "landuse_residential", "fill-color", "#22122f");
  pintar(map, "landuse_park", "fill-color", "#1e1a2e");
  pintar(map, "highway_minor", "line-color", "#2a1a3a");
  pintar(map, "highway_major_inner", "line-color", "#3a2550");
  pintar(map, "highway_major_casing", "line-color", "#2a1a3a");
  pintar(map, "highway_motorway_inner", "line-color", "#5a3c78"); // el estilo la pinta negra
  pintar(map, "highway_motorway_casing", "line-color", "#2a1a3a");
  pintar(map, "railway", "line-color", "#4a3366");
  // Aeropuerto Olaya Herrera: el estilo pinta la pista en negro.
  pintar(map, "aeroway-runway", "line-color", "#33234a");
  pintar(map, "aeroway-runway-casing", "line-color", "#2a1a3a");
  pintar(map, "aeroway-area", "fill-color", "#22142f");
  pintar(map, "aeroway-taxiway", "line-color", "#2a1a3a");
  pintar(map, "railway_transit", "line-color", "#5a3f7a");
  // El estilo pide un patrón "wood-pattern" que no está en su sprite: se oculta esa capa.
  if (map.getLayer("landcover_wood")) map.setLayoutProperty("landcover_wood", "visibility", "none");
  for (const id of ["place_suburb", "place_city", "place_other", "place_village", "place_town"])
    pintar(map, id, "text-color", "#a892bd");

  const primerSimbolo = map.getStyle().layers.find((l) => l.type === "symbol")?.id;

  // Edificios 3D con la altura de OpenStreetMap (render_height).
  if (map.getLayer("building")) map.setLayoutProperty("building", "visibility", "none");
  if (map.getSource("openmaptiles")) {
    map.addLayer(
      {
        id: "edificios-3d",
        type: "fill-extrusion",
        source: "openmaptiles",
        "source-layer": "building",
        minzoom: 13,
        paint: {
          "fill-extrusion-color": "#3b2754",
          "fill-extrusion-height": ["coalesce", ["get", "render_height"], 6],
          "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
          "fill-extrusion-opacity": 0.85,
        },
      },
      primerSimbolo,
    );
  }

  // Relieve (AWS Terrain Tiles, codificación terrarium). Si las teselas fallan, el mapa sigue sin relieve.
  map.addSource("dem", { type: "raster-dem", tiles: [DEM], encoding: "terrarium", tileSize: 256, maxzoom: 14 });
  map.addSource("dem-sombra", { type: "raster-dem", tiles: [DEM], encoding: "terrarium", tileSize: 256, maxzoom: 14 });
  map.addLayer(
    {
      id: "sombreado",
      type: "hillshade",
      source: "dem-sombra",
      paint: {
        "hillshade-shadow-color": "#0c0614",
        "hillshade-highlight-color": "#5b3f7c",
        "hillshade-accent-color": "#2a1a3d",
        "hillshade-exaggeration": 0.55,
      },
    },
    map.getLayer("water") ? "water" : primerSimbolo,
  );
  map.setTerrain({ source: "dem", exaggeration: 1.4 });
  let errores = 0;
  map.on("error", (e) => {
    const fuente = (e as unknown as { sourceId?: string }).sourceId;
    if (fuente?.startsWith("dem") && ++errores === 6) {
      map.setTerrain(null);
      if (map.getLayer("sombreado")) map.removeLayer("sombreado");
      console.warn("Relieve no disponible: el mapa sigue sin relieve.");
    }
  });
}

function agregarCapasDatos(map: MLMap, props: Props) {
  map.addSource("comunas", { type: "geojson", data: "/data/comunas.geojson" });
  map.addLayer({
    id: "comunas-borde",
    type: "line",
    source: "comunas",
    paint: { "line-color": "#8a68ad", "line-width": 1, "line-opacity": 0.45, "line-dasharray": [2, 2] },
  });

  map.addSource("ruta", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
  map.addLayer({
    id: "ruta-brillo",
    type: "line",
    source: "ruta",
    layout: { "line-cap": "round", "line-join": "round" },
    paint: { "line-color": "#ffc94d", "line-width": 10, "line-opacity": 0.25, "line-blur": 6 },
  });
  map.addLayer({
    id: "ruta-linea",
    type: "line",
    source: "ruta",
    layout: { "line-cap": "round", "line-join": "round" },
    paint: { "line-color": "#ffe3a3", "line-width": 2.5, "line-dasharray": [1, 1.6] },
  });

  map.addSource("estaciones", { type: "geojson", data: estacionesGeo(props.estaciones) });
  map.addLayer({
    id: "estaciones-punto",
    type: "circle",
    source: "estaciones",
    paint: {
      "circle-radius": ["interpolate", ["linear"], ["zoom"], 10, 2.5, 15, 6],
      "circle-color": "#efe4f7",
      "circle-stroke-color": "#1b0f26",
      "circle-stroke-width": 1.5,
      "circle-opacity": 0.9,
    },
  });
  map.addLayer({
    id: "estaciones-nombre",
    type: "symbol",
    source: "estaciones",
    minzoom: 14,
    layout: {
      "text-field": ["get", "nombre"],
      "text-font": ["Noto Sans Regular"],
      "text-size": 11,
      "text-offset": [0, 1],
      "text-anchor": "top",
    },
    paint: { "text-color": "#d9c9e8", "text-halo-color": "#120a1c", "text-halo-width": 1.5 },
  });

  const color = ["match", ["get", "capa"], ...Object.entries(COLOR).flat(), "#ffffff"] as unknown as string;
  const atenuado = ["case", ["==", ["get", "capa"], "por_confirmar"], 0.45, 1] as unknown as number;
  map.addSource("lugares", { type: "geojson", data: lugaresGeo(props.lugares, props.incluir) });
  map.addLayer({
    id: "lugares-halo",
    type: "circle",
    source: "lugares",
    paint: {
      "circle-radius": ["interpolate", ["linear"], ["zoom"], 10, 12, 15, 30],
      "circle-color": color,
      "circle-blur": 1,
      "circle-opacity": ["case", ["==", ["get", "capa"], "por_confirmar"], 0.18, 0.5],
    },
  });
  map.addLayer({
    id: "lugares-incluido",
    type: "circle",
    source: "lugares",
    filter: ["==", ["get", "incluido"], true],
    paint: {
      "circle-radius": ["interpolate", ["linear"], ["zoom"], 10, 10, 15, 15],
      "circle-color": "rgba(0,0,0,0)",
      "circle-stroke-color": "#f8eefc",
      "circle-stroke-width": 2.5,
    },
  });
  map.addLayer({
    id: "lugares-punto",
    type: "circle",
    source: "lugares",
    paint: {
      "circle-radius": ["interpolate", ["linear"], ["zoom"], 10, 5, 15, 9],
      "circle-color": color,
      "circle-opacity": atenuado,
      "circle-stroke-color": "#1b0f26",
      "circle-stroke-width": 2,
      "circle-stroke-opacity": atenuado,
    },
  });
  map.addLayer({
    id: "lugares-nombre",
    type: "symbol",
    source: "lugares",
    minzoom: 12.5,
    layout: {
      "text-field": [
        "case",
        ["==", ["get", "capa"], "por_confirmar"],
        ["concat", ["get", "nombre"], "\n(por confirmar 2026)"],
        ["get", "nombre"],
      ],
      "text-font": ["Noto Sans Regular"],
      "text-size": 12,
      "text-offset": [0, 1.3],
      "text-anchor": "top",
      "text-max-width": 12,
    },
    paint: { "text-color": "#f1e6f8", "text-halo-color": "#120a1c", "text-halo-width": 1.6, "text-opacity": atenuado },
  });
}

export default function Mapa3D(props: Props) {
  const { lugares, incluir, capas, ruta, origen, foco } = props;
  const contRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const mlRef = useRef<typeof import("maplibre-gl") | null>(null);
  const marcasRef = useRef<Marker[]>([]);
  const propsRef = useRef(props);
  const [listo, setListo] = useState(false);
  const [fallo, setFallo] = useState(false);

  useEffect(() => {
    propsRef.current = props;
  });

  // Crear el mapa una sola vez.
  useEffect(() => {
    let cancelado = false;
    let map: MLMap | undefined;
    (async () => {
      const ml = await import("maplibre-gl");
      if (cancelado || !contRef.current) return;
      ml.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
      try {
        map = new ml.Map({
          container: contRef.current,
          style: ESTILO,
          ...VISTA,
          maxPitch: 75,
          attributionControl: {
            compact: true,
            customAttribution:
              "Estaciones y comunas: <a href='https://www.medellin.gov.co/geomedellin/' target='_blank' rel='noopener'>GeoMedellín</a> (CC BY-SA 4.0) · Relieve: AWS Terrain Tiles",
          },
        });
      } catch (e) {
        console.error("No se pudo crear el mapa:", e);
        setFallo(true);
        return;
      }
      mapRef.current = map;
      mlRef.current = ml;
      map.addControl(new ml.NavigationControl({ visualizePitch: true }), "top-right");
      map.on("load", () => {
        if (!map) return;
        try {
          configurarBase(map);
        } catch (e) {
          console.warn("Ajustes del mapa base incompletos:", e);
        }
        agregarCapasDatos(map, propsRef.current);
        // Toque con tolerancia de 16 px: en el celular los puntos son pequeños para el dedo.
        map.on("click", (e) => {
          const { x, y } = e.point;
          const f = map!.queryRenderedFeatures(
            [
              [x - 16, y - 16],
              [x + 16, y + 16],
            ],
            { layers: ["lugares-punto"] },
          );
          if (!f.length) return;
          f.sort((a, b) => {
            const pa = map!.project((a.geometry as GeoJSON.Point).coordinates as [number, number]);
            const pb = map!.project((b.geometry as GeoJSON.Point).coordinates as [number, number]);
            return Math.hypot(pa.x - x, pa.y - y) - Math.hypot(pb.x - x, pb.y - y);
          });
          const id = f[0].properties?.id;
          if (id) propsRef.current.onSeleccionar(String(id));
        });
        for (const capa of ["lugares-punto", "lugares-halo"]) {
          map.on("mouseenter", capa, () => (map!.getCanvas().style.cursor = "pointer"));
          map.on("mouseleave", capa, () => (map!.getCanvas().style.cursor = ""));
        }
        // Créditos plegados al inicio (siguen en el botón ⓘ y en la letra pequeña).
        map.getContainer().querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show");
        setListo(true);
      });
    })();
    return () => {
      cancelado = true;
      map?.remove();
      mapRef.current = null;
    };
  }, []);

  // Puntos e "incluido en mi ruta".
  useEffect(() => {
    const src = mapRef.current?.getSource("lugares") as GeoJSONSource | undefined;
    if (listo && src) src.setData(lugaresGeo(lugares, incluir));
  }, [listo, lugares, incluir]);

  // Capas visibles.
  useEffect(() => {
    const map = mapRef.current;
    if (!listo || !map) return;
    const activas = (Object.keys(COLOR) as Capa[]).filter((c) => capas[c]);
    const filtro = ["in", ["get", "capa"], ["literal", activas]] as unknown as Filtro;
    for (const id of ["lugares-halo", "lugares-punto", "lugares-nombre"]) map.setFilter(id, filtro);
    map.setFilter("lugares-incluido", ["all", filtro, ["==", ["get", "incluido"], true]] as unknown as Filtro);
    for (const id of ["estaciones-punto", "estaciones-nombre"])
      map.setLayoutProperty(id, "visibility", capas.estaciones ? "visible" : "none");
  }, [listo, capas]);

  // Ruta: línea, marcas numeradas y encuadre.
  useEffect(() => {
    const map = mapRef.current;
    const ml = mlRef.current;
    if (!listo || !map || !ml) return;
    for (const m of marcasRef.current) m.remove();
    marcasRef.current = [];
    const src = map.getSource("ruta") as GeoJSONSource | undefined;
    if (!ruta || !origen) {
      src?.setData({ type: "FeatureCollection", features: [] });
      return;
    }
    const puntos: [number, number][] = [[origen.lon, origen.lat], ...ruta.paradas.map((p) => [p.lugar.lon, p.lugar.lat] as [number, number])];
    src?.setData({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: puntos } });

    const o = document.createElement("div");
    o.className = "marca-origen";
    o.textContent = "Salida";
    marcasRef.current.push(new ml.Marker({ element: o }).setLngLat(puntos[0]).addTo(map));
    ruta.paradas.forEach((p, i) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "marca-parada";
      const c = COLOR[capaDe(p.lugar)];
      el.style.background = c;
      el.style.color = c;
      el.innerHTML = `<span style="color:#1b0f26">${i + 1}</span>`;
      el.setAttribute("aria-label", `Parada ${i + 1}: ${p.lugar.nombre}`);
      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        propsRef.current.onSeleccionar(p.lugar.id);
      });
      marcasRef.current.push(new ml.Marker({ element: el }).setLngLat([p.lugar.lon, p.lugar.lat]).addTo(map));
    });
    verRuta();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listo, ruta, origen]);

  // Enfocar un lugar elegido desde fuera del mapa (tabla, resultado).
  useEffect(() => {
    const map = mapRef.current;
    if (!listo || !map || !foco) return;
    const l = lugares.find((x) => x.id === foco.id);
    if (l) map.easeTo({ center: [l.lon, l.lat], zoom: Math.max(map.getZoom(), 14), duration: sinMovimiento() ? 0 : 1200 });
  }, [listo, foco, lugares]);

  function verValle() {
    mapRef.current?.easeTo({ ...VISTA, duration: sinMovimiento() ? 0 : 1400 });
  }
  function verRuta() {
    const map = mapRef.current;
    const ml = mlRef.current;
    if (!map || !ml || !ruta || !origen) return;
    const b = new ml.LngLatBounds([origen.lon, origen.lat], [origen.lon, origen.lat]);
    for (const p of ruta.paradas) b.extend([p.lugar.lon, p.lugar.lat]);
    map.fitBounds(b, { padding: { top: 70, bottom: 70, left: 50, right: 60 }, pitch: 50, maxZoom: 14.5, duration: sinMovimiento() ? 0 : 1500 });
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#120a1c]">
      {/* MapLibre pone position:relative en su contenedor: por eso va dentro de un div absoluto. */}
      <div className="absolute inset-0">
        <div ref={contRef} className="h-full w-full" aria-label="Mapa 3D del Valle de Aburrá con los alumbrados navideños 2026" role="region" />
      </div>
      {fallo && (
        <p className="absolute inset-0 grid place-items-center p-6 text-center text-mute">
          Este navegador no pudo abrir el mapa 3D. La ruta sigue funcionando con el formulario y la tabla de lugares.
        </p>
      )}
      <div className="absolute left-3 top-3 z-10 flex flex-wrap gap-2">
        <button type="button" className="btn bg-bg/85 text-sm backdrop-blur" onClick={verValle}>
          Vista del valle
        </button>
        {ruta && (
          <button type="button" className="btn bg-bg/85 text-sm backdrop-blur" onClick={verRuta}>
            Ver mi ruta
          </button>
        )}
      </div>
      {props.children}
    </div>
  );
}
