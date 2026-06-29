import React, { useState } from 'react';
import { Calendar, Play, Pause } from 'lucide-react';

const DateSlider = () => {
  const dates = [
    'Oct 1, 2023', 'Oct 8, 2023', 'Oct 15, 2023', 'Oct 22, 2023', 'Oct 29, 2023',
    'Nov 5, 2023', 'Nov 12, 2023', 'Nov 19, 2023', 'Nov 26, 2023'
  ];
  const [currentIndex, setCurrentIndex] = useState(4); // Default to Oct 29
  const [isPlaying, setIsPlaying] = useState(false);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
    // In a real app, this would trigger a timer to advance the slider and update map data
  };

  return (
    <div className="glass-panel" style={{ 
      position: 'absolute', 
      bottom: '2rem', 
      left: '50%', 
      transform: 'translateX(-50%)', 
      zIndex: 1000,
      width: '60%',
      minWidth: '400px',
      padding: '1rem 1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.75rem',
      borderRadius: '2rem'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)', fontSize: '0.875rem', fontWeight: 600 }}>
          <Calendar size={16} color="var(--accent)" />
          {dates[currentIndex]}
          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginLeft: '0.5rem', fontWeight: 400 }}>(Post-Harvest Season)</span>
        </div>
        
        <button 
          onClick={togglePlay}
          style={{ 
            background: 'var(--accent)', 
            border: 'none', 
            color: 'white', 
            borderRadius: '50%', 
            width: '28px', 
            height: '28px', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            cursor: 'pointer'
          }}
        >
          {isPlaying ? <Pause size={14} /> : <Play size={14} style={{ marginLeft: '2px' }} />}
        </button>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Oct</span>
        <input 
          type="range" 
          min="0" 
          max={dates.length - 1} 
          value={currentIndex}
          onChange={(e) => setCurrentIndex(parseInt(e.target.value))}
          style={{ 
            flex: 1, 
            accentColor: 'var(--accent)',
            cursor: 'pointer'
          }} 
        />
        <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Nov</span>
      </div>
    </div>
  );
};

export default DateSlider;
