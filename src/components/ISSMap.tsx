import { MapContainer, TileLayer, Marker, Polyline, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { ISSPosition } from '../hooks/useISSData';
import { useEffect } from 'react';

// Fix Leaflet marker icons
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface ISSMapProps {
  positions: ISSPosition[];
}

const ChangeView = ({ center }: { center: [number, number] }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center);
  }, [center, map]);
  return null;
};

export const ISSMap = ({ positions }: ISSMapProps) => {
  const current = positions[positions.length - 1];
  const center: [number, number] = current ? [current.latitude, current.longitude] : [0, 0];
  const path = positions.slice(-15).map(p => [p.latitude, p.longitude] as [number, number]);

  return (
    <div className="h-full w-full relative overflow-hidden rounded-xl border border-cyber-cyan/30">
      <MapContainer 
        center={center} 
        zoom={3} 
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {current && (
          <>
            <ChangeView center={center} />
            <Marker position={center}>
              <Tooltip permanent direction="top">
                ISS Location<br/>
                Lat: {current.latitude.toFixed(2)}<br/>
                Lng: {current.longitude.toFixed(2)}
              </Tooltip>
            </Marker>
            <Polyline positions={path} color="#22d3ee" weight={3} dashArray="5, 10" />
          </>
        )}
      </MapContainer>
      <div className="absolute top-4 right-4 z-[1000] glass-card p-3 font-orbitron text-xs text-cyber-cyan border-cyber-cyan/50">
        LIVE TRACKING ACTIVE
      </div>
    </div>
  );
};
