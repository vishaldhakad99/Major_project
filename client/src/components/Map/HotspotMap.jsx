import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { BHOPAL_CENTER, createPinIcon, toLatLng } from './MapIcons';
import { StatusBadge } from '../UI/StatusBadge';

function SyncMapCenter({ center }) {
  const map = useMap();
  useEffect(() => {
    if (Array.isArray(center) && center.length === 2) {
      map.setView(center);
    }
  }, [center, map]);
  return null;
}

export function HotspotMap({
  dumps = [],
  height = '400px',
  center = BHOPAL_CENTER,
  zoom = 12,
}) {
  const getColor = (status) => {
    if (status === 'cleared') return '#15803D';
    if (status === 'assigned') return '#D97706';
    return '#DC2626';
  };

  return (
    <div
      className="rounded-2xl overflow-hidden border border-[#E2E8F0] dark:border-[#1E2E26]"
      style={{ height }}
    >
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={false}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <SyncMapCenter center={center} />
        {dumps.map((d) => {
          const pos = toLatLng(d.location);
          return (
            <Marker
              key={d._id}
              position={pos}
              icon={createPinIcon(getColor(d.status))}
            >
              <Popup>
                <div className="min-w-[200px] space-y-1.5 text-slate-900">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0B3B2E]">
                      {d.ward?.name || 'Bhopal Ward'}
                    </span>
                    <StatusBadge status={d.status} />
                  </div>
                  <p className="text-xs font-semibold">{d.address}</p>
                  <p className="text-xs text-slate-600 line-clamp-2">
                    {d.description}
                  </p>
                  <p className="text-[11px] text-slate-500 capitalize">
                    Severity: <strong>{d.severity}</strong>
                  </p>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
