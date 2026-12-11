import { useEffect, useState } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import { Plus, Trash2, Route as RouteIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/UI/PageHeader';
import { StatusBadge } from '../../components/UI/StatusBadge';
import { BHOPAL_CENTER, createPinIcon, toLatLng } from '../../components/Map/MapIcons';
import api from '../../services/api';

function SyncRouteCenter({ center }) {
  const map = useMap();
  useEffect(() => {
    if (Array.isArray(center) && center.length === 2) {
      map.setView(center);
    }
  }, [center, map]);
  return null;
}

function RouteClickCapture({ onAddStop }) {
  useMapEvents({
    click(e) {
      onAddStop({
        location: {
          type: 'Point',
          coordinates: [
            Number(e.latlng.lng.toFixed(6)),
            Number(e.latlng.lat.toFixed(6)),
          ],
        },
        address: `Map Stop (${e.latlng.lat.toFixed(4)}, ${e.latlng.lng.toFixed(4)})`,
      });
    },
  });
  return null;
}

export default function AdminRoutes() {
  const [routes, setRoutes] = useState([]);
  const [wards, setWards] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [pendingPickups, setPendingPickups] = useState([]);

  const [name, setName] = useState('');
  const [ward, setWard] = useState('');
  const [vehicle, setVehicle] = useState('');
  const [worker, setWorker] = useState('');
  const [stops, setStops] = useState([]);
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    const [rRes, wRes, vRes, uRes, pRes] = await Promise.all([
      api.get('/routes', { silent: true }),
      api.get('/wards', { silent: true }),
      api.get('/vehicles', { silent: true }),
      api.get('/admin/users?role=worker', { silent: true }),
      api.get('/pickups?status=pending', { silent: true }),
    ]);
    setRoutes(rRes.data.routes || []);
    const wList = wRes.data.wards || [];
    const vList = vRes.data.vehicles || [];
    const uList = uRes.data.users || [];
    setWards(wList);
    setVehicles(vList);
    setWorkers(uList);
    setPendingPickups(pRes.data.pickups || []);
    if (!ward && wList[0]) setWard(wList[0]._id);
    if (!vehicle && vList[0]) setVehicle(vList[0]._id);
    if (!worker && uList[0]) setWorker(uList[0]._id);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const addStop = (stopObj) => {
    setStops((prev) => [
      ...prev,
      { ...stopObj, order: prev.length + 1 },
    ]);
  };

  const addPickupAsStop = (p) => {
    if (stops.some((s) => s.request === p._id)) return;
    addStop({
      request: p._id,
      location: p.location,
      address: p.address,
    });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (stops.length === 0) {
      toast.error('Click the map or add a pending pickup to create stops');
      return;
    }
    setSaving(true);
    try {
      await api.post('/routes', { name, ward, vehicle, worker, stops });
      toast.success('Collection route dispatched');
      setName('');
      setStops([]);
      loadAll();
    } catch {
      // handled by axios interceptor
    } finally {
      setSaving(false);
    }
  };

  const selectedWardObj = wards.find((w) => w._id === ward);
  const center = selectedWardObj ? toLatLng(selectedWardObj.center) : BHOPAL_CENTER;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Multi-Stop Route Builder"
        subtitle="Click on the Bhopal map or attach pending citizen pickups to build ordered collection loops."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive Map Builder */}
        <div className="lg:col-span-7 kb-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-bold text-base text-[#0F172A] dark:text-white">
              Click Map to Add Route Stops
            </h2>
            {stops.length > 0 && (
              <button
                type="button"
                onClick={() => setStops([])}
                className="text-xs font-semibold text-[#DC2626] hover:underline"
              >
                Clear Stops ({stops.length})
              </button>
            )}
          </div>

          <div className="h-[360px] rounded-2xl overflow-hidden border border-[#E2E8F0] dark:border-[#1E2E26]">
            <MapContainer
              center={center}
              zoom={13}
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <SyncRouteCenter center={center} />
              <RouteClickCapture onAddStop={addStop} />
              {stops.length >= 2 && (
                <Polyline
                  positions={stops.map((s) => toLatLng(s.location))}
                  pathOptions={{ color: '#15803D', weight: 4 }}
                />
              )}
              {stops.map((s, idx) => (
                <Marker
                  key={idx}
                  position={toLatLng(s.location)}
                  icon={createPinIcon('#0B3B2E', String(idx + 1))}
                />
              ))}
            </MapContainer>
          </div>

          {pendingPickups.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#475569] dark:text-slate-300">
                Quick-Add Pending Citizen Pickups:
              </p>
              <div className="flex flex-wrap gap-2">
                {pendingPickups.slice(0, 6).map((p) => (
                  <button
                    key={p._id}
                    type="button"
                    onClick={() => addPickupAsStop(p)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F1F5F2] hover:bg-emerald-50 border border-[#E2E8F0] text-xs font-medium text-[#0B3B2E]"
                  >
                    <Plus className="w-3 h-3" />
                    {p.address.slice(0, 34)}...
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Route Form */}
        <form onSubmit={handleCreate} className="lg:col-span-5 kb-card p-5 space-y-4">
          <h2 className="font-heading font-bold text-base text-[#0F172A] dark:text-white flex items-center gap-2">
            <RouteIcon className="w-4 h-4 text-[#15803D]" />
            Dispatch Route Details
          </h2>

          <div>
            <label className="block text-xs font-semibold mb-1">Route Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Arera E-4 Afternoon Loop"
              className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Ward</label>
              <select
                value={ward}
                onChange={(e) => setWard(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-xs"
              >
                {wards.map((w) => (
                  <option key={w._id} value={w._id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Vehicle</label>
              <select
                value={vehicle}
                onChange={(e) => setVehicle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-xs"
              >
                {vehicles.map((v) => (
                  <option key={v._id} value={v._id}>
                    {v.regNumber}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Assigned Worker</label>
            <select
              value={worker}
              onChange={(e) => setWorker(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-xs"
            >
              {workers.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2 max-h-44 overflow-y-auto">
            <p className="text-xs font-semibold text-[#64748B]">
              Ordered Stops ({stops.length})
            </p>
            {stops.map((s, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F8FAF8] dark:bg-[#16231D] border border-[#E2E8F0] dark:border-[#1E2E26] text-xs"
              >
                <span className="truncate">
                  <strong>#{idx + 1}</strong> {s.address}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setStops((prev) =>
                      prev
                        .filter((_, i) => i !== idx)
                        .map((item, i) => ({ ...item, order: i + 1 }))
                    )
                  }
                  className="text-[#DC2626] p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold"
          >
            {saving ? 'Creating Route...' : 'Create & Dispatch Route'}
          </button>
        </form>
      </div>

      {/* Existing Routes Table */}
      <div className="kb-card p-5 space-y-3">
        <h3 className="font-heading font-bold text-base text-[#0F172A] dark:text-white">
          Dispatched Routes
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {routes.map((r) => (
            <div
              key={r._id}
              className="p-4 rounded-xl bg-[#F8FAF8] dark:bg-[#16231D] border border-[#E2E8F0] dark:border-[#1E2E26] flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-sm font-bold text-[#0F172A] dark:text-white">
                  {r.name}
                </p>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {r.ward?.code} · {r.vehicle?.regNumber} · Crew: {r.worker?.name} ·{' '}
                  {r.stops?.length || 0} stops
                </p>
              </div>
              <StatusBadge status={r.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
