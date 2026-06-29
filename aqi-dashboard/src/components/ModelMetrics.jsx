import React from 'react';
import { Activity, Database } from 'lucide-react';

const ModelMetrics = () => {
  return (
    <div className="glass-panel">
      <div className="panel-header">
        <div className="panel-title">
          <Activity size={18} color="var(--accent)" />
          CNN-LSTM Performance Metrics
        </div>
      </div>
      
      <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.5rem', lineHeight: '1.5' }}>
        Evaluation on held-out CPCB validation stations against predicted surface PM2.5 concentrations (µg/m³).
      </div>

      <div className="metric-grid">
        <div className="metric-item">
          <span className="metric-label">Pearson R</span>
          <span className="metric-value">0.968</span>
        </div>
        <div className="metric-item">
          <span className="metric-label">RMSE</span>
          <span className="metric-value">4.65</span>
        </div>
        <div className="metric-item">
          <span className="metric-label">MAE</span>
          <span className="metric-value">3.12</span>
        </div>
      </div>
      
      {/* Added Data Sources Section for better output context */}
      <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-panel)', paddingTop: '1rem' }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <Database size={12} /> Model Input Sources:
        </div>
        <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
          <li><strong>Satellite AOD:</strong> <a href="https://www.mosdac.gov.in/insat-3d-data-products" target="_blank" rel="noopener noreferrer" style={{color: 'var(--accent)', textDecoration: 'none'}}>INSAT-3D (MOSDAC)</a></li>
          <li><strong>Meteorology:</strong> <a href="https://cds.climate.copernicus.eu/datasets/reanalysis-era5-single-levels" target="_blank" rel="noopener noreferrer" style={{color: 'var(--accent)', textDecoration: 'none'}}>ERA5 Reanalysis</a> / IMDAA / <a href="https://disc.gsfc.nasa.gov/datasets?project=MERRA-2" target="_blank" rel="noopener noreferrer" style={{color: 'var(--accent)', textDecoration: 'none'}}>MERRA-2</a></li>
          <li><strong>Ground Truth:</strong> <a href="https://airquality.cpcb.gov.in/ccr/#/caaqm-dashboard-all/caaqm-landing/caaqm-data-repository" target="_blank" rel="noopener noreferrer" style={{color: 'var(--accent)', textDecoration: 'none'}}>CPCB CAAQM Dashboard</a></li>
        </ul>
      </div>

      <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '0.5rem', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--aqi-good)', display: 'inline-block' }}></span>
          Model convergence stable at epoch 124.
        </div>
      </div>
    </div>
  );
};

export default ModelMetrics;
