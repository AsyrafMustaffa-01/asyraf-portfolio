import { useEffect, useRef, useState } from "react";
import { AlertCircle, LoaderCircle, MapPin } from "lucide-react";
import L from "leaflet";
import { useLeafletMap } from "../../hooks/useLeafletMap.js";

const layerColors = { euclidean_5km: "#6d9c84", walk_30min: "#d59d55" };

export default function MapLayersRenderer({ project }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const [geojson, setGeojson] = useState(null);
  const [summary, setSummary] = useState(null);
  const [activeLayer, setActiveLayer] = useState("walk_30min");
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch(project.dataAssets.geojsonUrl).then((response) => { if (!response.ok) throw new Error("GeoJSON unavailable"); return response.json(); }),
      fetch(project.dataAssets.summaryUrl).then((response) => { if (!response.ok) throw new Error("Summary unavailable"); return response.json(); }),
    ]).then(([mapData, summaryData]) => {
      if (!active) return;
      setGeojson(mapData);
      setSummary(summaryData);
      setStatus("ready");
    }).catch(() => active && setStatus("missing"));
    return () => { active = false; };
  }, [project.dataAssets.geojsonUrl, project.dataAssets.summaryUrl]);

  useLeafletMap(containerRef, {
    center: project.map?.center,
    zoom: project.map?.zoom,
    onReady: (map, leaflet) => {
      mapRef.current = map;
      layerRef.current = leaflet.layerGroup().addTo(map);
    },
  });

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer || !geojson || !summary) return;
    layer.clearLayers();
    const activeFeatures = geojson.features.filter((feature) => feature.properties.layer_type === activeLayer);
    const overlay = L.geoJSON(activeFeatures, {
      style: { color: layerColors[activeLayer], weight: 1.5, fillColor: layerColors[activeLayer], fillOpacity: 0.2 },
    });
    overlay.addTo(layer);

    const siteGroup = L.layerGroup();
    summary.selected_mobile_sites?.forEach((site) => {
      L.circleMarker([site.coordinates[1], site.coordinates[0]], {
        radius: 7, color: "#283b34", fillColor: "#f4d078", fillOpacity: 1, weight: 2,
      }).bindTooltip(`${site.label} · +${Math.round(site.marginal_gain_pop).toLocaleString()} people`).addTo(siteGroup);
    });
    siteGroup.addTo(layer);
    const bounds = overlay.getBounds();
    if (bounds?.isValid() && !map._portfolioBoundsSet) {
      map.fitBounds(bounds, { padding: [20, 20] });
      map._portfolioBoundsSet = true;
    }
  }, [geojson, summary, activeLayer]);

  if (status === "missing") return <div className="data-notice"><AlertCircle size={18} /><div><strong>ACCESSMY data unavailable</strong><p>Check that <code>klang_accessmy.geojson</code> and <code>klang_summary.json</code> exist in <code>public/data/accessmy/</code>.</p></div></div>;
  const metrics = summary?.metrics || {};
  const coverage = activeLayer === "euclidean_5km" ? metrics.euclidean_5km_cov_pct : metrics.walk_30min_cov_pct;
  const underserved = activeLayer === "euclidean_5km" ? metrics.euclidean_5km_pop_underserved : metrics.walk_30min_pop_underserved;

  return (
    <div className="map-renderer map-layer-renderer">
      <div className="map-panel">
        <div className="map-overlay map-overlay-top">
          <span className="map-label"><MapPin size={14} /> Klang · healthcare access</span>
          <div className="segmented-control layer-toggle" aria-label="Coverage layer">
            <button className={activeLayer === "euclidean_5km" ? "active" : ""} onClick={() => setActiveLayer("euclidean_5km")}>5 km radius</button>
            <button className={activeLayer === "walk_30min" ? "active" : ""} onClick={() => setActiveLayer("walk_30min")}>30 min walk</button>
          </div>
        </div>
        <div className="leaflet-map" ref={containerRef} />
        {status === "loading" && <div className="map-loading"><LoaderCircle className="spin" size={18} /> Loading Klang coverage</div>}
        <div className="map-legend"><span><i style={{ background: layerColors[activeLayer] }} /> Coverage area</span><span><i className="site-dot" /> Candidate mobile sites</span></div>
      </div>
      <aside className="inspector-panel access-inspector">
        <p className="eyebrow">Coverage snapshot</p>
        <h3>{summary?.area || "Klang"}</h3>
        <div className="coverage-kpi"><strong>{coverage ?? "—"}<small>%</small></strong><span>population covered</span></div>
        <div className="coverage-meter"><i style={{ width: `${coverage || 0}%`, background: layerColors[activeLayer] }} /></div>
        <div className="inspector-stat"><span>Population underserved</span><strong>{Math.round(underserved || 0).toLocaleString()}</strong></div>
        <div className="inspector-stat"><span>Access gap</span><strong>{metrics.coverage_gap_pct_points ?? "—"} pts</strong></div>
        <div className="mobile-gain"><MapPin size={15} /><span>Two mobile sites could reach</span><strong>+{Math.round(metrics.selected_mobile_site_gain_pop || 0).toLocaleString()}</strong></div>
      </aside>
    </div>
  );
}
