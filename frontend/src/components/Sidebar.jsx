import React, { useState } from 'react';
import { Search } from 'lucide-react';

const Sidebar = ({ selectedTicker, onSelectTicker, prices, watchlist, onSearch }) => {
  const [searchInput, setSearchInput] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchInput.trim()) {
      onSearch(searchInput.trim().toUpperCase());
      setSearchInput('');
    }
  };

  return (
    <div style={{
      width: '280px',
      backgroundColor: 'rgba(28, 31, 38, 0.4)',
      borderRight: '1px solid var(--tv-border)',
      backdropFilter: 'blur(20px)',
      height: '100%',
      padding: '25px',
      display: 'flex',
      flexDirection: 'column',
      gap: '20px'
    }}>
      <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px' }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          backgroundColor: 'rgba(0,0,0,0.2)', 
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '30px',
          padding: '2px 15px',
          flex: 1,
          transition: 'border-color 0.3s'
        }}
        onFocus={(e) => e.currentTarget.style.borderColor = 'var(--tv-blue)'}
        onBlur={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}
        >
          <Search size={16} color="var(--tv-text-muted)" />
          <input 
            type="text" 
            placeholder="Search ticker..." 
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            style={{ 
              backgroundColor: 'transparent', 
              border: 'none', 
              color: 'white', 
              padding: '10px', 
              width: '100%',
              outline: 'none',
              textTransform: 'uppercase',
              fontSize: '14px'
            }} 
          />
        </div>
      </form>

      <h3 style={{ margin: '15px 0 5px 0', fontSize: '14px', color: 'var(--tv-text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Watchlist</h3>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', overflowY: 'auto' }}>
        {watchlist.map(ticker => {
          const isActive = ticker === selectedTicker;
          return (
            <div
              key={ticker}
              onClick={() => onSelectTicker(ticker)}
              style={{
                padding: '15px 20px',
                borderRadius: '16px',
                border: `1px solid ${isActive ? 'var(--tv-blue)' : 'rgba(255,255,255,0.03)'}`,
                backgroundColor: isActive ? 'rgba(30, 75, 216, 0.15)' : 'rgba(28, 31, 38, 0.4)',
                boxShadow: isActive ? '0 0 20px rgba(30, 75, 216, 0.2)' : 'none',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                transition: 'all 0.3s ease'
              }}
              onMouseOver={(e) => {
                if (!isActive) e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseOut={(e) => {
                if (!isActive) e.currentTarget.style.backgroundColor = 'rgba(28, 31, 38, 0.4)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <span style={{ fontWeight: 'bold', color: isActive ? 'white' : 'var(--tv-text)' }}>{ticker}</span>
              <span style={{ color: 'var(--tv-up)', fontWeight: 'bold' }}>
                {prices && prices[ticker] ? `$${prices[ticker].toFixed(2)}` : '---'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Sidebar;
