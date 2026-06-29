import React from 'react';
import { MapPin, TrendingUp, TrendingDown, Minus } from 'lucide-react';

const CityInsights = ({ activeLayer }) => {
  const cities = [
    { name: 'Delhi', aqi: 412, hcho: 14.2, trend: 'up', type: 'Severe' },
    { name: 'Kanpur', aqi: 315, hcho: 11.5, trend: 'stable', type: 'Very Poor' },
    { name: 'Patna', aqi: 280, hcho: 9.8, trend: 'down', type: 'Poor' },
    { name: 'Ludhiana', aqi: 350, hcho: 12.1, trend: 'up', type: 'Very Poor' }
  ];

  const getColor = (aqi) => {
    if (aqi > 400) return 'var(--aqi-severe)';
    if (aqi > 300) return 'var(--aqi-very-poor)';
    if (aqi > 200) return 'var(--aqi-poor)';
    if (aqi > 100) return 'var(--aqi-moderate)';
    if (aqi > 50) return 'var(--aqi-satisfactory)';
    return 'var(--aqi-good)';
  };

  return (
    <div className="glass-panel" style={{ marginTop: '1.5rem', width: '100%', pointerEvents: 'auto' }}>
      <div className="panel-header" style={{ marginBottom: '0.75rem' }}>
        <div className="panel-title" style={{ fontSize: '0.875rem' }}>
          <MapPin size={16} color="var(--accent)" />
          Regional Hotspots
        </div>
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {cities.map((city, idx) => (
          <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: '0.5rem', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-main)' }}>{city.name}</span>
              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                {activeLayer === 'aqi' ? city.type : 'Biomass Burning'}
              </span>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '1rem', fontWeight: 700, color: activeLayer === 'aqi' ? getColor(city.aqi) : '#ec4899' }}>
                  {activeLayer === 'aqi' ? city.aqi : `${city.hcho}`}
                </span>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                  {activeLayer === 'aqi' ? 'AQI' : 'x10¹⁵ molec/cm²'}
                </span>
              </div>
              
              {city.trend === 'up' && <TrendingUp size={14} color="#ef4444" />}
              {city.trend === 'down' && <TrendingDown size={14} color="#22c55e" />}
              {city.trend === 'stable' && <Minus size={14} color="var(--text-muted)" />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CityInsights;
