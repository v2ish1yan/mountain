import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useStore, mountains, Mountain } from '../store';

// Fix for default marker icons
const iconHtml = document.createElement('div');
iconHtml.innerHTML = `<div class="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center border-2 border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)] animate-pulse">
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="m8 3 4 8 5-5 5 15H2L8 3z"/>
  </svg>
</div>`;

const customIcon = new L.DivIcon({
  html: iconHtml.innerHTML,
  className: 'bg-transparent',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16]
});

function MapController({ selectedMountain }: { selectedMountain: Mountain | null }) {
  const map = useMap();
  
  useEffect(() => {
    if (selectedMountain) {
      map.flyTo([selectedMountain.lat, selectedMountain.lng], 6, {
        duration: 1.5
      });
    } else {
      map.flyTo([20, 0], 2, {
        duration: 1.5
      });
    }
  }, [selectedMountain, map]);

  return null;
}

export function Map2D() {
  const { setSelectedMountain, selectedMountain } = useStore();

  return (
    <div className="w-full h-full absolute inset-0 bg-[#0F172A]">
      <MapContainer
        center={[20, 0]}
        zoom={2}
        className="w-full h-full bg-[#0F172A]"
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
        />
        
        {mountains.map((mountain) => (
          <Marker
            key={mountain.id}
            position={[mountain.lat, mountain.lng]}
            icon={customIcon}
            eventHandlers={{
              click: () => setSelectedMountain(mountain)
            }}
          >
            {/* We won't use Leaflet's default popup because we have our own DetailsPopup component */}
          </Marker>
        ))}
        
        <MapController selectedMountain={selectedMountain} />
      </MapContainer>
    </div>
  );
}