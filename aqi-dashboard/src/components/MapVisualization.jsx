import React, { useMemo, useState, useEffect } from 'react';
import { MapContainer, TileLayer, Circle, Tooltip, useMap } from 'react-leaflet';
import { initEarthEngine, getHCHOMapId, getAQIMapId } from '../earthEngineHelper';
import 'leaflet/dist/leaflet.css';

import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const generateGridData = (layer) => {
  const data = [];
  const latStart = 24.0;
  const latEnd = 32.0;
  const lngStart = 74.0;
  const lngEnd = 88.0;
  const step = 0.4;

  const hotspots = [
    { lat: 28.6, lng: 77.2, intensity: 1.0 }, 
    { lat: 30.5, lng: 75.5, intensity: 0.8 }, 
    { lat: 26.5, lng: 80.3, intensity: 0.7 }, 
    { lat: 25.6, lng: 85.1, intensity: 0.6 }, 
  ];

  for (let lat = latStart; lat <= latEnd; lat += step) {
    for (let lng = lngStart; lng <= lngEnd; lng += step) {
      let maxImpact = 0;
      hotspots.forEach(hs => {
        const dist = Math.sqrt(Math.pow(lat - hs.lat, 2) + Math.pow(lng - hs.lng, 2));
        const impact = hs.intensity / (dist + 0.5);
        if (impact > maxImpact) maxImpact = impact;
      });
      maxImpact = maxImpact * (0.8 + Math.random() * 0.4);
      
      if (layer === 'aqi') {
        const aqi = Math.min(500, Math.max(20, maxImpact * 300));
        let color = '#22c55e';
        if (aqi > 50) color = '#eab308';
        if (aqi > 100) color = '#f97316';
        if (aqi > 200) color = '#ef4444';
        if (aqi > 300) color = '#b91c1c';
        if (aqi > 400) color = '#7f1d1d';
        data.push({ lat, lng, value: aqi, color, type: 'aqi' });
      } else {
        const hcho = maxImpact * 12;
        if (hcho > 4) {
          let opacity = Math.min(1, hcho / 15);
          data.push({ lat, lng, value: hcho, color: '#ec4899', opacity, type: 'hcho' });
        }
      }
    }
  }
  return data;
};

const MapEffect = ({ activeLayer }) => {
  const map = useMap();
  useEffect(() => {
    map.invalidateSize();
  }, [activeLayer, map]);
  return null;
};

const MapVisualization = ({ activeLayer }) => {
  const gridData = useMemo(() => generateGridData(activeLayer), [activeLayer]);
  
  const [geeMode, setGeeMode] = useState(false);
  const [geeTileUrl, setGeeTileUrl] = useState(null);
  const [geeError, setGeeError] = useState(null);

  useEffect(() => {
    const setupGEE = async () => {
      try {
        await initEarthEngine();
        setGeeMode(true);
        const url = activeLayer === 'aqi' ? await getAQIMapId() : await getHCHOMapId();
        setGeeTileUrl(url);
        setGeeError(null);
      } catch (err) {
        setGeeMode(false);
        setGeeError(err.message);
      }
    };
    setupGEE();
  }, [activeLayer]);

  const center = [23.5, 80.0];

  return (
    <div style={{ height: '100%', width: '100%', position: 'relative' }}>
      {geeError && (
        <div style={{ position: 'absolute', top: 10, left: '50%', transform: 'translateX(-50%)', zIndex: 1000, background: 'rgba(239, 68, 68, 0.9)', color: 'white', padding: '8px 16px', borderRadius: '4px', fontSize: '12px' }}>
          GEE: {geeError}. Using Simulated Data. Add Client ID in earthEngineHelper.js
        </div>
      )}
      <MapContainer center={center} zoom={5} style={{ height: '100%', width: '100%', zIndex: 1 }} zoomControl={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        
        {geeMode && geeTileUrl && (
          <TileLayer url={geeTileUrl} opacity={0.7} />
        )}

        <MapEffect activeLayer={activeLayer} />
        
        {!geeMode && gridData.map((cell, idx) => (
          <Circle
            key={`${activeLayer}-${idx}`}
            center={[cell.lat, cell.lng]}
            radius={20000}
            pathOptions={{ 
              fillColor: cell.color, 
              fillOpacity: activeLayer === 'hcho' ? cell.opacity : 0.6, 
              weight: 0 
            }}
          >
            <Tooltip>
              <div style={{ padding: '4px', fontSize: '12px' }}>
                <strong>{activeLayer === 'aqi' ? 'AQI' : 'HCHO'}:</strong> {cell.value.toFixed(1)}
                <br />
                <strong>Lat:</strong> {cell.lat.toFixed(2)}, <strong>Lng:</strong> {cell.lng.toFixed(2)}
              </div>
            </Tooltip>
          </Circle>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapVisualization;
