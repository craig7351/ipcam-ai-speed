import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import type { CctvData } from '../types';

// Fix for default marker icon in Leaflet with Webpack/Vite
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface CctvMapProps {
  cctvs: CctvData[];
  selectedCctv: CctvData | null;
  onSelect: (cctv: CctvData) => void;
}

// Component to handle map view updates
function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, 16);
  }, [center, map]);
  return null;
}

export default function CctvMap({ cctvs, selectedCctv, onSelect }: CctvMapProps) {
  // Default center (Tainan City)
  const defaultCenter: [number, number] = [22.9971, 120.2126];
  const center = selectedCctv ? [selectedCctv.wgsy, selectedCctv.wgsx] as [number, number] : defaultCenter;

  return (
    <MapContainer 
      center={defaultCenter} 
      zoom={13} 
      className="h-full w-full"
      style={{ background: '#f0f0f0' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      {cctvs.map((cctv, idx) => (
        <Marker 
          key={idx} 
          position={[cctv.wgsy, cctv.wgsx]}
          eventHandlers={{
            click: () => onSelect(cctv),
          }}
        >
          <Popup>
            <div className="font-bold">{cctv.Location}</div>
            <div className="text-xs text-gray-600">
              {cctv.wgsy}, {cctv.wgsx}
            </div>
          </Popup>
        </Marker>
      ))}

      {selectedCctv && <MapUpdater center={center} />}
    </MapContainer>
  );
}
