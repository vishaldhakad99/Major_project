import { Fragment, useEffect } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from 'react-leaflet';
import {
  BHOPAL_CENTER,
  createPinIcon,
  createVehicleIcon,
  toLatLng,
} from './MapIcons';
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

export function LiveFleetMap({
  vehicles = [],
  routes = [],
  dumps = [],
  height = '440px',
  center = BHOPAL_CENTER,
  zoom = 13,
}) {
  return (
    <div
      className="rounded-2xl overflow-hidden border border-[#E2E8F0] dark:border-[#1E2E26]"
      style={{ height }}
    >
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={true}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <SyncMapCenter center={center} />

        {/* Route polylines & stop pins */}
        {routes.map((route) => {
          const pts = (route.stops || []).map((s) => toLatLng(s.location));
          return (
            <Fragment key={route._id}>
              {pts.length >= 2 && (
                <Polyline
                  positions={pts}
                  pathOptions={{
                    color: route.status === 'in_progress' ? '#15803D' : '#0B3B2E',
                    weight: 4,
                    dashArray: route.status === 'in_progress' ? undefined : '6 6',
                  }}
                />
              )}
              {(route.stops || []).map((stop) => {
                const color =
                  stop.status === 'completed'
                    ? '#15803D'
                    : stop.status === 'reached'
                    ? '#D97706'
                    : '#0B3B2E';
                return (
                  <Marker
                    key={stop._id || `${route._id}-${stop.order}`}
                    position={toLatLng(stop.location)}
                    icon={createPinIcon(color, String(stop.order))}
                  >
                    <Popup>
                      <div className="text-slate-900 space-y-1 min-w-[180px]">
                        <p className="text-xs font-bold text-[#0B3B2E]">
                          {route.name} · Stop #{stop.order}
                        </p>
                        <p className="text-xs">{stop.address}</p>
                        <StatusBadge status={stop.status} />
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </Fragment>
          );
        })}

        {/* Active Fleet Vehicles */}
        {vehicles.map((v) => (
          <Marker
            key={v._id}
            position={toLatLng(v.currentLocation)}
            icon={createVehicleIcon(v.status, v.regNumber)}
          >
            <Popup>
              <div className="text-slate-900 space-y-1 min-w-[180px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-xs text-[#0B3B2E]">
                    {v.regNumber}
                  </span>
                  <StatusBadge status={v.status} />
                </div>
                <p className="text-xs capitalize text-slate-600">
                  Type: {v.type?.replace('_', ' ')}
                </p>
                {v.driver?.name && (
                  <p className="text-xs text-slate-600">Driver: {v.driver.name}</p>
                )}
                {v.ward?.name && (
                  <p className="text-xs text-slate-500">{v.ward.name}</p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Optional Dump Hotspots overlay */}
        {dumps.map((d) => (
          <Marker
            key={`dump-${d._id}`}
            position={toLatLng(d.location)}
            icon={createPinIcon(d.status === 'cleared' ? '#15803D' : '#DC2626', '!')}
          >
            <Popup>
              <div className="text-slate-900 space-y-1 min-w-[180px]">
                <p className="text-xs font-bold text-[#DC2626]">Dump Hotspot</p>
                <p className="text-xs">{d.address}</p>
                <StatusBadge status={d.status} />
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
