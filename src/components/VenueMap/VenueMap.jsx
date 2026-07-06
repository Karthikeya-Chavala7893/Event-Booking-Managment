import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import './VenueMap.css';

// ── Fix Leaflet default marker icon broken in Vite ─────────────────
// Vite's asset pipeline breaks Leaflet's default icon URL resolution.
// We manually reconstruct the default marker icons here.
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

/**
 * VenueMap — Interactive OpenStreetMap using react-leaflet.
 *
 * Props:
 *   lat        {number}  Latitude  — default: 13.1554 (campus)
 *   lng        {number}  Longitude — default: 80.1259 (campus)
 *   venueName  {string}  Shown in the marker popup
 *   zoom       {number}  Map zoom level (default: 16)
 *   height     {string}  CSS height of the map (default: '280px')
 *   compact    {boolean} If true, renders a smaller, simplified map
 */
const VenueMap = ({
  lat       = 13.1554,
  lng       = 80.1259,
  venueName = 'Campus Venue',
  zoom      = 16,
  height    = '280px',
  compact   = false,
}) => {
  return (
    <div className={`venue-map ${compact ? 'venue-map--compact' : ''}`} style={{ height }}>
      <MapContainer
        center={[lat, lng]}
        zoom={compact ? zoom - 1 : zoom}
        scrollWheelZoom={false}
        style={{ height: '100%', width: '100%' }}
        className="venue-map__container"
      >
        {/* OpenStreetMap tile layer */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Campus marker */}
        <Marker position={[lat, lng]}>
          <Popup className="venue-map__popup">
            <div className="venue-map__popup-content">
              <strong>📍 {venueName}</strong>
              <p>University Campus</p>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="venue-map__popup-link"
              >
                Get Directions →
              </a>
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
};

export default VenueMap;
