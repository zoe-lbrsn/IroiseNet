import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const CENTRE_RADE = [48.36, -4.45];

// pick = true : un clic sur la carte appelle onPick({lat, lng}) (formulaire de création)
export default function MapView({ events, selectedId, onSelect, pick = false, onPick }) {
  const el = useRef(null);
  const map = useRef(null);
  const markers = useRef(null);
  const pin = useRef(null);

  useEffect(() => {
    map.current = L.map(el.current).setView(CENTRE_RADE, 11);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "© OpenStreetMap",
    }).addTo(map.current);
    markers.current = L.layerGroup().addTo(map.current);
    return () => map.current.remove();
  }, []);

  useEffect(() => {
    markers.current.clearLayers();
    events.forEach((e) =>
      L.circleMarker([e.lat, e.lng], {
        radius: e.id === selectedId ? 13 : 9,
        color: "#fff",
        weight: 2,
        fillColor: "#0f6b78",
        fillOpacity: 1,
      })
        .bindTooltip(e.titre)
        .on("click", () => onSelect?.(e.id))
        .addTo(markers.current)
    );
  }, [events, selectedId, onSelect]);

  useEffect(() => {
    if (!pick) return;
    const m = map.current;
    const handler = (ev) => {
      onPick({ lat: ev.latlng.lat, lng: ev.latlng.lng });
      if (pin.current) pin.current.setLatLng(ev.latlng);
      else pin.current = L.circleMarker(ev.latlng, { radius: 9, color: "#c8382c" }).addTo(m);
    };
    m.on("click", handler);
    return () => {
      m.off("click", handler);
      pin.current?.remove();
      pin.current = null;
    };
  }, [pick, onPick]);

  return <div ref={el} className="map" role="region" aria-label="Carte des collectes de la rade de Brest" />;
}
