import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import { LocateFixed } from 'lucide-react';
import toast from 'react-hot-toast';
import { BHOPAL_CENTER, createPinIcon } from './MapIcons';

function MapClickHandler({ onSelect }) {
  useMapEvents({
    click(e) {
      onSelect({
        type: 'Point',
        coordinates: [
          Number(e.latlng.lng.toFixed(6)),
          Number(e.latlng.lat.toFixed(6)),
        ],
      });
    },
  });
  return null;
}

function RecenterView({ coords }) {
  const map = useMap();
  useEffect(() => {
    if (coords) {
      map.setView([coords[1], coords[0]], Math.max(map.getZoom(), 14));
    }
  }, [coords, map]);
  return null;
}

export function MapPicker({ value, onChange, height = '280px' }) {
  const [locating, setLocating] = useState(false);
  const coords = value?.coordinates || [BHOPAL_CENTER[1], BHOPAL_CENTER[0]];
  const position = [coords[1], coords[0]];

  const handleLocate = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported in this browser');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange({
          type: 'Point',
          coordinates: [
            Number(pos.coords.longitude.toFixed(6)),
            Number(pos.coords.latitude.toFixed(6)),
          ],
        });
        setLocating(false);
        toast.success('GPS coordinates pinned');
      },
      () => {
        setLocating(false);
        toast.error('Could not access GPS; click directly on the Bhopal map');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-[#475569] dark:text-slate-400">
          Click anywhere on the map to pin exact pickup/hotspot location.
        </p>
        <button
          type="button"
          onClick={handleLocate}
          disabled={locating}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#F1F5F2] hover:bg-emerald-50 text-[#0B3B2E] border border-[#E2E8F0] dark:bg-[#192820] dark:text-emerald-300 dark:border-[#253A2F] transition"
        >
          <LocateFixed className="w-3.5 h-3.5" />
          {locating ? 'Locating...' : 'Use My GPS'}
        </button>
      </div>

      <div
        className="rounded-xl overflow-hidden border border-[#E2E8F0] dark:border-[#1E2E26]"
        style={{ height }}
      >
        <MapContainer
          center={position}
          zoom={13}
          scrollWheelZoom={true}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapClickHandler onSelect={onChange} />
          <RecenterView coords={coords} />
          <Marker position={position} icon={createPinIcon('#15803D')} />
        </MapContainer>
      </div>

      <p className="text-[11px] font-mono text-[#64748B] dark:text-slate-400 tabular-nums">
        Pinned Coordinates: {position[0].toFixed(5)}° N, {position[1].toFixed(5)}° E
      </p>
    </div>
  );
}
