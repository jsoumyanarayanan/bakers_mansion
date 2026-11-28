"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, Circle, useMap, useMapEvents } from "react-leaflet";
import { useEffect } from "react";
import { settings } from "@/data/menu";

const pin = L.divIcon({
  className: "",
  html: '<div style="width:34px;height:34px;border-radius:50% 50% 50% 0;background:#f7b500;border:3px solid #3b1e12;transform:rotate(-45deg);box-shadow:0 6px 14px rgba(0,0,0,.35)"></div>',
  iconSize: [34, 34],
  iconAnchor: [17, 34],
});
const shop = L.divIcon({
  className: "",
  html: '<div style="width:22px;height:22px;border-radius:50%;background:#3b1e12;border:3px solid #f7b500;box-shadow:0 2px 6px rgba(0,0,0,.3)"></div>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

function Click({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) });
  return null;
}
function Follow({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], Math.max(map.getZoom(), 15), { animate: true });
  }, [lat, lng, map]);
  return null;
}

/** OpenStreetMap pin picker (free, no API key). Tap the map or drag the pin. */
export default function MapPicker({ lat, lng, onChange }: { lat: number; lng: number; onChange: (lat: number, lng: number) => void }) {
  return (
    <MapContainer center={[lat, lng]} zoom={14} scrollWheelZoom={false} className="h-56 w-full sm:h-64" attributionControl>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
      <Circle center={[settings.shop.lat, settings.shop.lng]} radius={settings.radiusKm * 1000} pathOptions={{ color: "#c99a2e", weight: 1, fillColor: "#f7b500", fillOpacity: 0.06 }} />
      <Marker position={[settings.shop.lat, settings.shop.lng]} icon={shop} />
      <Marker
        position={[lat, lng]}
        icon={pin}
        draggable
        eventHandlers={{ dragend: (e) => { const p = (e.target as L.Marker).getLatLng(); onChange(p.lat, p.lng); } }}
      />
      <Click onPick={onChange} />
      <Follow lat={lat} lng={lng} />
    </MapContainer>
  );
}
