import { useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, LoaderCircle, MapPin } from "lucide-react";
import L from "leaflet";
import { useLeafletMap } from "../../hooks/useLeafletMap.js";

const formatPercent = (value) => `${(Number(value || 0) * (Number(value) <= 1 ? 100 : 1)).toFixed(1)}%`;

export default function MapPointsRenderer({ project }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerLayerRef = useRef(null);
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("loading");
  const [horizon, setHorizon] = useState("24h");
  const [selectedId, setSelectedId] = useState("");

  useEffect(() => {
    let active = true;
    fetch(project.dataAssets.primaryJson)
      .then((response) => {
        if (!response.ok) throw new Error(`Data request failed (${response.status})`);
        return response.json();
      })
      .then((json) => {
        if (!active) return;
        setData(json);
        setSelectedId(json.districts?.[0]?.id || "");
        setStatus("ready");
      })
      .catch(() => active && setStatus("missing"));
    return () => { active = false; };
  }, [project.dataAssets.primaryJson]);

  useLeafletMap(containerRef, {
    center: project.map?.center,
    zoom: project.map?.zoom,
    onReady: (map, leaflet) => {
      mapRef.current = map;
      markerLayerRef.current = leaflet.layerGroup().addTo(map);
    },
  });

  const districts = data?.districts || [];
  const selected = districts.find((district) => district.id === selectedId) || districts[0];
  const shapValues = selected?.top_shap_24h || selected?.top_shap || [];
  const maxImpact = Math.max(1, ...shapValues.map((feature) => Math.abs(feature.shap_impact || 0)));
  const maxDispatch = Math.max(1, selected?.milp_units || 0, selected?.reactive_units || 0);

  useEffect(() => {
    const map = mapRef.current;
    const layer = markerLayerRef.current;
    if (!map || !layer || !data) return;
    layer.clearLayers();
    const bounds = [];
    districts.forEach((district) => {
      if (!Number.isFinite(district.lat) || !Number.isFinite(district.lon)) return;
      const value = Number(district[`prob_${horizon}`] || 0);
      const breach = Boolean(district[`breach_${horizon}`]);
      const point = [district.lat, district.lon];
      bounds.push(point);
      const circle = L.circleMarker(point, {
          radius: selectedId === district.id ? 9 : 6,
          color: breach ? "#d95d39" : value >= 0.1 ? "#d3a23d" : "#488b73",
          fillColor: breach ? "#d95d39" : value >= 0.1 ? "#e4bd67" : "#82ae98",
          fillOpacity: 0.82,
          weight: selectedId === district.id ? 3 : 1,
        });
      circle.bindTooltip(`${district.name} · ${formatPercent(value)}`);
      circle.on("click", () => setSelectedId(district.id));
      circle.addTo(layer);
    });
    if (bounds.length && !map._portfolioBoundsSet) {
      map.fitBounds(bounds, { padding: [24, 24] });
      map._portfolioBoundsSet = true;
    }
  }, [data, districts, horizon, selectedId]);

  const count = useMemo(() => districts.length, [districts]);

  if (status === "missing") return <div className="data-notice"><AlertCircle size={18} /><div><strong>Resilience data not found</strong><p>Copy <code>districts_resilience.json</code> to <code>public/data/my-resilience-ew/</code> to enable this map.</p></div></div>;

  return (
    <div className="map-renderer">
      <div className="map-panel">
        <div className="map-overlay map-overlay-top">
          <span className="map-label"><MapPin size={14} /> Malaysia · district risk</span>
          <div className="segmented-control" aria-label="Forecast horizon">
            {["12h", "24h"].map((item) => <button key={item} className={horizon === item ? "active" : ""} onClick={() => setHorizon(item)}>{item}</button>)}
          </div>
        </div>
        <div className="leaflet-map" ref={containerRef} />
        {status === "loading" && <div className="map-loading"><LoaderCircle className="spin" size={18} /> Loading district data</div>}
        {status === "ready" && <div className="map-legend"><span><i className="low-dot" /> Lower risk</span><span><i className="mid-dot" /> Elevated</span><span><i className="high-dot" /> Breach</span><b>{count} districts</b></div>}
      </div>
      <aside className="inspector-panel">
        {selected ? (
          <>
            <div className="inspector-title"><div><p className="eyebrow">District inspector</p><h3>{selected.name}</h3><span>{selected.state}</span></div><span className="risk-score">{formatPercent(selected[`prob_${horizon}`])}</span></div>
            <label className="select-label" htmlFor="district-select">Explore district</label>
            <select id="district-select" value={selected.id} onChange={(event) => setSelectedId(event.target.value)}>{districts.map((district) => <option key={district.id} value={district.id}>{district.name}, {district.state}</option>)}</select>
            <div className="inspector-stat"><span>Vulnerability index</span><strong>{selected.vulnerability_index ?? "—"}</strong></div>
            <div className="dispatch-comparison">
              <div className="feature-heading"><span>Dispatch comparison</span><small>MILP vs reactive</small></div>
              {[["MILP", selected.milp_units], ["Reactive", selected.reactive_units]].map(([label, units]) => (
                <div className="dispatch-row" key={label}>
                  <span>{label}</span><div className="dispatch-track"><i className={label === "MILP" ? "milp-bar" : "reactive-bar"} style={{ width: `${(Number(units || 0) / maxDispatch) * 100}%` }} /></div><strong>{units ?? 0}</strong>
                </div>
              ))}
            </div>
            <div className="feature-heading"><span>Top SHAP drivers</span><small>{horizon} forecast</small></div>
            <div className="shap-list">{shapValues.slice(0, 4).map((feature) => <div className="shap-row" key={feature.feature}><span>{feature.feature.replaceAll("_", " ")}</span><div className="shap-track"><i style={{ width: `${Math.max(4, Math.abs(feature.shap_impact || 0) / maxImpact * 100)}%` }} /></div></div>)}</div>
          </>
        ) : <div className="inspector-empty">District details will appear here.</div>}
      </aside>
    </div>
  );
}
