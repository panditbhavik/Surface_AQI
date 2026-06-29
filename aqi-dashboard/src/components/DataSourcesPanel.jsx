import React from 'react';
import { Database, ExternalLink } from 'lucide-react';

const DataSourcesPanel = () => {
  const sources = [
    {
      title: 'Aerosol Optical Depth (AOD)',
      satellite: 'INSAT-3D',
      provider: 'MOSDAC / ISRO',
      url: 'https://www.mosdac.gov.in/insat-3d-data-products',
      description: 'Geostationary multi-hourly aerosol loading over India for diurnal monitoring.'
    },
    {
      title: 'Trace Gases (NO₂, SO₂, CO, O₃, HCHO)',
      satellite: 'Sentinel-5P TROPOMI',
      provider: 'Copernicus / Google Earth Engine / DLR',
      url: 'https://developers.google.com/earth-engine/datasets/catalog/sentinel-5p/',
      description: 'Daily global tropospheric column products. Used for identifying biomass burning and VOC emissions.'
    },
    {
      title: 'Surface Air Quality',
      satellite: 'Ground Stations',
      provider: 'Central Pollution Control Board (CPCB)',
      url: 'https://airquality.cpcb.gov.in/ccr/#/caaqm-dashboard-all/caaqm-landing/caaqm-data-repository',
      description: 'Continuous surface pollutant time series (PM2.5, NO2, etc.) used as "ground truth" for model training.'
    },
    {
      title: 'Active Fire Hotspots',
      satellite: 'MODIS / VIIRS',
      provider: 'NASA FIRMS',
      url: 'https://firms.modaps.eosdis.nasa.gov/active_fire/',
      description: 'Used to identify biomass burning events and extract Fire Radiative Power (FRP) proxies.'
    },
    {
      title: 'Meteorological Reanalysis',
      satellite: 'ERA5 / IMDAA / MERRA-2',
      provider: 'ECMWF / NCMRWF / NASA',
      url: 'https://cds.climate.copernicus.eu/datasets/reanalysis-era5-single-levels',
      description: 'Wind fields, PBL height, temperature, and humidity for modeling pollutant dispersion.'
    }
  ];

  return (
    <div style={{ padding: '2rem', height: '100%', overflowY: 'auto', background: 'var(--bg-dark)' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
          <Database size={32} color="var(--accent)" />
          <h1 style={{ margin: 0, fontSize: '1.875rem' }}>Data Sources & Metadata</h1>
        </div>
        
        <p style={{ color: 'var(--text-muted)', marginBottom: '3rem', lineHeight: '1.6' }}>
          This dashboard integrates and visualizes data from multiple satellite, ground-based, and reanalysis products.
          Below is the provenance for the datasets used to train the CNN-LSTM air quality model and generate the HCHO hotspot maps.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {sources.map((source, idx) => (
            <div key={idx} className="glass-panel" style={{ position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: 'var(--accent)' }}></div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.25rem', color: 'var(--text-main)' }}>{source.title}</h3>
                  <div style={{ display: 'flex', gap: '1rem', fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                    <span style={{ padding: '2px 8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }}>{source.satellite}</span>
                    <span>{source.provider}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.875rem', lineHeight: '1.5', color: 'var(--text-muted)' }}>
                    {source.description}
                  </p>
                </div>
                
                <a 
                  href={source.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent)', textDecoration: 'none', padding: '0.5rem', borderRadius: '0.5rem', transition: 'background 0.2s' }}
                  onMouseOver={(e) => e.currentTarget.style.background = 'rgba(59, 130, 246, 0.1)'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>Access Data</span>
                  <ExternalLink size={16} />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DataSourcesPanel;
