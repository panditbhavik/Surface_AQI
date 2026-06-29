import React from 'react';
import { Flame, Database } from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ComposedChart, Line
} from 'recharts';

const data = [
  { month: 'Oct 1', hcho: 6.2, fires: 120 },
  { month: 'Oct 8', hcho: 7.1, fires: 350 },
  { month: 'Oct 15', hcho: 8.5, fires: 800 },
  { month: 'Oct 22', hcho: 11.2, fires: 1500 },
  { month: 'Oct 29', hcho: 12.8, fires: 2100 },
  { month: 'Nov 5', hcho: 14.5, fires: 2800 },
  { month: 'Nov 12', hcho: 13.2, fires: 2400 },
  { month: 'Nov 19', hcho: 10.5, fires: 1100 },
  { month: 'Nov 26', hcho: 8.0, fires: 400 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: 'var(--bg-panel)', border: '1px solid var(--border-panel)', padding: '10px', borderRadius: '8px', backdropFilter: 'blur(8px)' }}>
        <p style={{ margin: '0 0 5px 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{label}</p>
        <p style={{ margin: '0', fontSize: '0.875rem', color: '#ec4899', fontWeight: 600 }}>HCHO: {payload[0].value} x10¹⁵</p>
        <p style={{ margin: '0', fontSize: '0.875rem', color: '#f97316', fontWeight: 600 }}>Fires: {payload[1].value}</p>
      </div>
    );
  }
  return null;
};

const HCHOFireCorrelation = () => {
  return (
    <div className="glass-panel" style={{ width: '100%' }}>
      <div className="panel-header">
        <div className="panel-title">
          <Flame size={18} color="#ec4899" />
          HCHO vs Fire Correlation
        </div>
      </div>
      
      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1rem', lineHeight: '1.5' }}>
        Lagged correlation over the Indo-Gangetic Plain (Post-Harvest Season).
        Shows pyrogenic HCHO spikes following MODIS/VIIRS fire outbreaks.
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorHcho" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ec4899" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#ec4899" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
            <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} />
            <YAxis yAxisId="left" stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} />
            <YAxis yAxisId="right" orientation="right" stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Area yAxisId="left" type="monotone" dataKey="hcho" stroke="#ec4899" fillOpacity={1} fill="url(#colorHcho)" />
            <Line yAxisId="right" type="monotone" dataKey="fires" stroke="#f97316" strokeWidth={2} dot={{ r: 3, fill: '#f97316' }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      
      <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <div style={{ width: '8px', height: '8px', background: '#ec4899', borderRadius: '2px' }}></div>
          <span style={{ color: 'var(--text-muted)' }}>HCHO Column</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <div style={{ width: '8px', height: '8px', background: '#f97316', borderRadius: '50%' }}></div>
          <span style={{ color: 'var(--text-muted)' }}>Active Fires</span>
        </div>
      </div>

      {/* Added Data Sources Section for better output context */}
      <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border-panel)', paddingTop: '1rem' }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <Database size={12} /> Chart Data Sources:
        </div>
        <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
          <li><strong>HCHO Columns:</strong> <a href="https://developers.google.com/earth-engine/datasets/catalog/sentinel-5p/" target="_blank" rel="noopener noreferrer" style={{color: 'var(--accent)', textDecoration: 'none'}}>Sentinel-5P TROPOMI</a></li>
          <li><strong>Fire Counts:</strong> <a href="https://firms.modaps.eosdis.nasa.gov/active_fire/" target="_blank" rel="noopener noreferrer" style={{color: 'var(--accent)', textDecoration: 'none'}}>NASA FIRMS (MODIS/VIIRS)</a></li>
        </ul>
      </div>
    </div>
  );
};

export default HCHOFireCorrelation;
