import React, { useState } from 'react';
import { Activity, Flame, Wind, Layers, Map as MapIcon, Info, Satellite, Database } from 'lucide-react';
import MapVisualization from './components/MapVisualization';
import ModelMetrics from './components/ModelMetrics';
import HCHOFireCorrelation from './components/HCHOFireCorrelation';
import DataSourcesPanel from './components/DataSourcesPanel';
import CityInsights from './components/CityInsights';
import DateSlider from './components/DateSlider';
import 'leaflet/dist/leaflet.css';

function App() {
  const [activeLayer, setActiveLayer] = useState('aqi'); // 'aqi', 'hcho', or 'sources'

  return (
    <div className="dashboard-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="brand">
          <Satellite size={28} />
          <span>GeoAI Air Quality</span>
        </div>

        <div className="nav-section">
          <h3>Data Layers</h3>
          <div className="control-group">
            <button 
              className={`toggle-btn ${activeLayer === 'aqi' ? 'active' : ''}`}
              onClick={() => setActiveLayer('aqi')}
            >
              <Wind size={20} />
              Surface AQI (CNN-LSTM)
            </button>
            <button 
              className={`toggle-btn ${activeLayer === 'hcho' ? 'active' : ''}`}
              onClick={() => setActiveLayer('hcho')}
            >
              <Flame size={20} />
              HCHO Anomalies (TROPOMI)
            </button>
          </div>
        </div>
        
        <div className="nav-section">
          <h3>Information</h3>
          <div className="control-group">
            <button 
              className={`toggle-btn ${activeLayer === 'sources' ? 'active' : ''}`}
              onClick={() => setActiveLayer('sources')}
            >
              <Database size={20} />
              Data Sources
            </button>
          </div>
        </div>

        {/* Dynamic Regional Insights in Sidebar */}
        {activeLayer !== 'sources' && (
          <div className="nav-section">
            <CityInsights activeLayer={activeLayer} />
          </div>
        )}

        <div className="nav-section" style={{ marginTop: 'auto' }}>
          <div className="control-group">
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
              <Info size={16} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'text-bottom' }} />
              Dashboard simulating CNN-LSTM surface PM2.5/NO2 predictions using INSAT-3D & Sentinel-5P data, and HCHO/Fire hotspot mapping.
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        {activeLayer === 'sources' ? (
          <DataSourcesPanel />
        ) : (
          <div className="map-container">
            <MapVisualization activeLayer={activeLayer} />
            
            {/* Floating Panels Container */}
            <div className="overlays-container">
              {activeLayer === 'aqi' && <ModelMetrics />}
              {activeLayer === 'hcho' && <HCHOFireCorrelation />}
            </div>
            
            {/* Date Time Control */}
            <DateSlider />

            {/* Dynamic Legend */}
            <div className="legend">
              <span className="legend-title">
                {activeLayer === 'aqi' ? 'AQI Levels' : 'HCHO Density (molec/cm²)'}
              </span>
              <div className="legend-items">
                {activeLayer === 'aqi' ? (
                  <>
                    <div className="legend-item"><div className="legend-color" style={{background: 'var(--aqi-good)'}}></div>Good</div>
                    <div className="legend-item"><div className="legend-color" style={{background: 'var(--aqi-satisfactory)'}}></div>Satisfactory</div>
                    <div className="legend-item"><div className="legend-color" style={{background: 'var(--aqi-moderate)'}}></div>Moderate</div>
                    <div className="legend-item"><div className="legend-color" style={{background: 'var(--aqi-poor)'}}></div>Poor</div>
                    <div className="legend-item"><div className="legend-color" style={{background: 'var(--aqi-very-poor)'}}></div>Very Poor</div>
                    <div className="legend-item"><div className="legend-color" style={{background: 'var(--aqi-severe)'}}></div>Severe</div>
                  </>
                ) : (
                  <>
                    <div className="legend-item"><div className="legend-color" style={{background: 'rgba(236, 72, 153, 0.2)'}}></div>Low</div>
                    <div className="legend-item"><div className="legend-color" style={{background: 'rgba(236, 72, 153, 0.6)'}}></div>Moderate</div>
                    <div className="legend-item"><div className="legend-color" style={{background: 'rgba(236, 72, 153, 1)'}}></div>High Anomaly</div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
