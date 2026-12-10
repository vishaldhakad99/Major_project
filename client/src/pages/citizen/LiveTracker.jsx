import { useEffect, useState } from 'react';
import { Truck, Radio, Gauge } from 'lucide-react';
import { PageHeader } from '../../components/UI/PageHeader';
import { LiveFleetMap } from '../../components/Map/LiveFleetMap';
import { StatusBadge } from '../../components/UI/StatusBadge';
import { CardSkeleton } from '../../components/UI/Skeleton';
import { useAuthStore } from '../../store/useAuthStore';
import { getSocket } from '../../services/socket';
import api from '../../services/api';

export default function LiveTracker() {
  const { user } = useAuthStore();
  const [vehicles, setVehicles] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [telemetryMap, setTelemetryMap] = useState({});
  const [loading, setLoading] = useState(true);

  const wardId = user?.ward?._id || user?.ward;
  const mapCenter = user?.ward?.center?.coordinates
    ? [user.ward.center.coordinates[1], user.ward.center.coordinates[0]]
    : undefined;

  useEffect(() => {
    api
      .get(`/routes/live/ward?ward=${wardId || 'all'}`, { silent: true })
      .then((res) => {
        setVehicles(res.data.vehicles || []);
        setRoutes(res.data.routes || []);
      })
      .finally(() => setLoading(false));
  }, [wardId]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleTelemetry = (payload) => {
      setTelemetryMap((prev) => ({
        ...prev,
        [payload.vehicleId]: payload,
      }));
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

    socket.on('vehicle:telemetry', handleTelemetry);
    return () => {
      socket.off('vehicle:telemetry', handleTelemetry);
    };
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Live Ward Truck Tracker"
        subtitle={`Real-time GPS telemetry & active collection loops in ${
          user?.ward?.name || 'your Bhopal ward'
        }.`}
        badge="500m Proximity Alerts Active"
      />

      {loading ? (
        <CardSkeleton lines={6} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8">
            <LiveFleetMap
              vehicles={vehicles}
              routes={routes}
              center={mapCenter}
              zoom={14}
              height="460px"
            />
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="kb-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-heading font-bold text-base text-[#0F172A] dark:text-white flex items-center gap-2">
                  <Radio className="w-4 h-4 text-[#15803D] animate-pulse" />
                  Ward Fleet Status
                </h2>
                <span className="text-xs text-[#64748B] tabular-nums">
                  {vehicles.length} vehicles
                </span>
              </div>

              <div className="space-y-3">
                {vehicles.map((v) => {
                  const live = telemetryMap[String(v._id)];
                  return (
                    <div
                      key={v._id}
                      className="p-3.5 rounded-xl bg-[#F8FAF8] dark:bg-[#16231D] border border-[#E2E8F0] dark:border-[#1E2E26] space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-heading font-bold text-sm text-[#0F172A] dark:text-white inline-flex items-center gap-1.5">
                          <Truck className="w-4 h-4 text-[#0B3B2E] dark:text-emerald-400" />
                          {v.regNumber}
                        </span>
                        <StatusBadge status={v.status} />
                      </div>
                      <p className="text-xs text-[#475569] dark:text-slate-400 capitalize">
                        {v.type?.replace('_', ' ')} · Driver: {v.driver?.name || 'BMC Crew'}
                      </p>
                      <div className="flex items-center justify-between text-[11px] text-[#64748B] pt-1">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Gauge className="w-3.5 h-3.5 text-[#15803D]" />
                          {live ? `${live.speed} km/h` : v.status === 'on_route' ? 'En route' : 'Parked'}
                        </span>
                        <span>
                          {v.status === 'on_route' ? 'ETA ~8–15 mins' : 'Standby'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {routes.length > 0 && (
              <div className="kb-card p-5 space-y-3">
                <h3 className="font-heading font-bold text-sm text-[#0F172A] dark:text-white">
                  Active Loop Stops
                </h3>
                {routes.map((r) => (
                  <div key={r._id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-[#0B3B2E] dark:text-emerald-400">
                        {r.name}
                      </p>
                      <StatusBadge status={r.status} />
                    </div>
                    <div className="space-y-1.5">
                      {(r.stops || []).map((s) => (
                        <div
                          key={s._id}
                          className="flex items-center justify-between text-xs py-1 border-b border-[#E2E8F0] dark:border-[#1E2E26] last:border-0"
                        >
                          <span className="truncate pr-2 text-[#475569] dark:text-slate-300">
                            #{s.order} {s.address}
                          </span>
                          <StatusBadge status={s.status} />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
