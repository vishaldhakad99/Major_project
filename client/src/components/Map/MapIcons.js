import L from 'leaflet';

export const BHOPAL_CENTER = [23.2599, 77.4126];

export function createPinIcon(color = '#15803D', label = '') {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40">
      <path d="M16 0C7.163 0 0 7.163 0 16c0 11 16 24 16 24s16-13 16-24C32 7.163 24.837 0 16 0z" fill="${color}" stroke="#FFFFFF" stroke-width="2"/>
      <circle cx="16" cy="15" r="6" fill="#FFFFFF"/>
      ${label ? `<text x="16" y="18.5" text-anchor="middle" font-size="9" font-weight="700" fill="${color}" font-family="Inter, sans-serif">${label}</text>` : ''}
    </svg>
  `;
  return L.divIcon({
    className: 'kb-custom-marker',
    html: svg,
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -36],
  });
}

export function createVehicleIcon(status = 'on_route', reg = 'BMC') {
  const bg = status === 'on_route' ? '#0B3B2E' : status === 'maintenance' ? '#D97706' : '#475569';
  const pulse = status === 'on_route'
    ? `<circle cx="20" cy="20" r="18" fill="#15803D" opacity="0.22"/>`
    : '';
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">
      ${pulse}
      <circle cx="20" cy="20" r="13" fill="${bg}" stroke="#FFFFFF" stroke-width="2.5"/>
      <path d="M13 17h9v6h-9z M22 19h4l2 2v2h-6z" fill="#FFFFFF"/>
      <circle cx="16" cy="24.5" r="1.7" fill="#FEF3C7"/>
      <circle cx="25" cy="24.5" r="1.7" fill="#FEF3C7"/>
    </svg>
  `;
  return L.divIcon({
    className: 'kb-custom-marker',
    html: svg,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -18],
    tooltipAnchor: [0, -18],
    title: reg,
  });
}

export function toLatLng(geoPoint) {
  const coords = geoPoint?.coordinates;
  if (!Array.isArray(coords) || coords.length < 2) return BHOPAL_CENTER;
  return [coords[1], coords[0]];
}
