import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPinOff } from 'lucide-react';
import { useThemeStore } from '../../../store/themeStore.js';
import { text, border, bg, CHART_SEMANTIC } from '../../../utils/theme.js';
import 'leaflet/dist/leaflet.css';

const TILE_URLS = {
  light: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  dark: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
};

function makeIcon(color) {
  return L.divIcon({
    className: '',
    html: `<div style="background:${color};width:16px;height:16px;border-radius:50%;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.45)"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
}

const sourceIcon = makeIcon(CHART_SEMANTIC.success);
const destIcon = makeIcon(CHART_SEMANTIC.info);

function FitBounds({ points }) {
  const map = useMap();

  useEffect(() => {
    if (!points?.length) return;
    const bounds = L.latLngBounds(points);
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 12 });
  }, [map, points]);

  return null;
}

function hasCoordinates(sourceLat, sourceLng, destinationLat, destinationLng) {
  return [sourceLat, sourceLng, destinationLat, destinationLng].every((v) => v != null && !Number.isNaN(Number(v)));
}

export default function TripMap({
  source,
  destination,
  sourceLat,
  sourceLng,
  destinationLat,
  destinationLng,
  height = 280,
  className = '',
}) {
  const theme = useThemeStore((s) => s.theme);
  const isDark = theme === 'dark';

  const ready = hasCoordinates(sourceLat, sourceLng, destinationLat, destinationLng);

  const points = useMemo(() => {
    if (!ready) return [];
    return [
      [sourceLat, sourceLng],
      [destinationLat, destinationLng],
    ];
  }, [ready, sourceLat, sourceLng, destinationLat, destinationLng]);

  if (!ready) {
    return (
      <div
        className={`flex items-center gap-3 rounded-xl border p-4 ${border.default} ${bg.surfaceMuted} ${className}`}
        style={{ minHeight: height }}
      >
        <MapPinOff size={20} className={text.muted} />
        <div>
          <p className={`text-sm font-medium ${text.primary}`}>Map unavailable for this location</p>
          <p className={`text-xs ${text.muted}`}>Geocoding could not resolve one or both addresses.</p>
        </div>
      </div>
    );
  }

  const center = [(sourceLat + destinationLat) / 2, (sourceLng + destinationLng) / 2];

  return (
    <div
      className={`overflow-hidden rounded-xl border ${border.default} ${className}`}
      style={{ height }}
    >
      <MapContainer
        center={center}
        zoom={6}
        scrollWheelZoom={false}
        style={{ height: '100%', width: '100%' }}
        attributionControl
      >
        <TileLayer
          url={isDark ? TILE_URLS.dark : TILE_URLS.light}
          attribution={isDark
            ? '&copy; OpenStreetMap &copy; CARTO'
            : '&copy; OpenStreetMap contributors'}
        />
        <FitBounds points={points} />
        <Marker position={[sourceLat, sourceLng]} icon={sourceIcon}>
          <Popup><strong>Source</strong><br />{source}</Popup>
        </Marker>
        <Marker position={[destinationLat, destinationLng]} icon={destIcon}>
          <Popup><strong>Destination</strong><br />{destination}</Popup>
        </Marker>
        <Polyline
          positions={points}
          pathOptions={{ color: CHART_SEMANTIC.info, weight: 3, dashArray: '8 8', opacity: 0.85 }}
        />
      </MapContainer>
    </div>
  );
}

export { hasCoordinates };
