import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export function useLeafletMap(containerRef, { center, zoom, onReady } = {}) {
  const mapRef = useRef(null);
  const callbackRef = useRef(onReady);

  useEffect(() => {
    callbackRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const map = L.map(containerRef.current, {
      center: center || [3.139, 101.6869],
      zoom: zoom || 6,
      scrollWheelZoom: false,
      zoomControl: false,
    });
    mapRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);
    L.control.zoom({ position: "bottomright" }).addTo(map);
    callbackRef.current?.(map, L);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [containerRef, center, zoom]);

  return mapRef;
}
