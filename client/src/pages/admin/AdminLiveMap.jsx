import { useEffect, useState } from 'react';
import { Radio } from 'lucide-react';
import { PageHeader } from '../../components/UI/PageHeader';
import { LiveFleetMap } from '../../components/Map/LiveFleetMap';
import { StatusBadge } from '../../components/UI/StatusBadge';
import { getSocket } from '../../services/socket';
import api from '../../services/api';

export default function AdminLiveMap() {
  const [vehicles, setVehicles] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [dumps, setDumps] = useState([]);
  const [showDumps, setShowDumps] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/routes/live/ward?ward=all', { silent: true }),
      api.get('/dumps', { silent: true }),
    ]).then(([liveRes, dRes]) => {
      setVehicles(liveRes.data.vehicles || []);
      setRoutes(liveRes.data.routes || []);
      setDumps(dRes.data.dumps || []);
    });
  }, []);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    socket.emit('join:ward', 'all');

    const onTelemetry = (payload) => {
      setVehicles((prev) =>
        prev.map((v) =>
          String(v._id) === String(payload.vehicleId)
            ? {
                ...v,
                status: 'on_route',
                currentLocation: {
                  type: 'Point',
                  coordinates: payload.coordinates,
                },
              }
            : v
        )
      );
    };

    socket.on('vehicle:telemetry', onTelemetry);
    return () => {
      socket.emit('leave:ward', 'all');
      socket.off('vehicle:telemetry', onTelemetry);
    };
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bhopal City Fleet Live Monitor"
        subtitle="Real-time GPS positions of tipper trucks, compactors, and e-carts across all 8 pilot wards."
        actions={
          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl kb-card text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={showDumps}
              onChange={(e) => setShowDumps(e.target.checked)}
              className="rounded text-[#DC2626]"
            />
            Overlay Dump Hotspots
          </label>
        }
      />

      <LiveFleetMap
        vehicles={vehicles}
        routes={routes}
        dumps={showDumps ? dumps : []}
        zoom={12}
        height="500px"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {vehicles.map((v) => (
          <div key={v._id} className="kb-card p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-heading font-bold text-sm text-[#0F172A] dark:text-white inline-flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-[#15803D]" />
                {v.regNumber}
              </span>
              <StatusBadge status={v.status} />
            </div>
            <p className="text-xs text-[#64748B]">
              {v.ward?.name || 'Bhopal'} · {v.driver?.name || 'Unassigned'}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
