import React from 'react';
import { TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

const HomeNavbar = () => {
  return (
    <nav style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '20px 50px',
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 100,
      backdropFilter: 'blur(10px)',
      backgroundColor: 'rgba(13, 17, 23, 0.8)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.05)'
    }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', color: 'white' }}>
        <img src="/logo.png" alt="TradeX Logo" style={{ width: '36px', height: '36px', borderRadius: '8px', objectFit: 'cover' }} />
        <span style={{ fontSize: '22px', fontWeight: 'bold', letterSpacing: '0.5px' }}>TradeX</span>
      </Link>

      <div style={{ display: 'flex', gap: '30px', alignItems: 'center' }}>
        <Link to="/" style={{ color: 'white', textDecoration: 'none', fontSize: '15px', fontWeight: '500', transition: 'color 0.2s' }} onMouseOver={(e) => e.target.style.color = 'var(--tv-blue)'} onMouseOut={(e) => e.target.style.color = 'white'}>Home</Link>
        <Link to="/app" style={{ color: 'white', textDecoration: 'none', fontSize: '15px', fontWeight: '500', transition: 'color 0.2s' }} onMouseOver={(e) => e.target.style.color = 'var(--tv-blue)'} onMouseOut={(e) => e.target.style.color = 'white'}>Markets</Link>
        <a href="#" style={{ color: 'white', textDecoration: 'none', fontSize: '15px', fontWeight: '500', transition: 'color 0.2s' }} onMouseOver={(e) => e.target.style.color = 'var(--tv-blue)'} onMouseOut={(e) => e.target.style.color = 'white'}>About</a>
        <Link to="/signup" style={{ 
          backgroundColor: 'var(--tv-blue)', 
          color: 'white', 
          textDecoration: 'none', 
          fontSize: '14px', 
          fontWeight: 'bold', 
          padding: '10px 20px', 
          borderRadius: '50px',
          transition: 'all 0.2s ease',
          boxShadow: '0 4px 15px rgba(30, 75, 216, 0.4)'
        }}
        onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(30, 75, 216, 0.6)'; }}
        onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 15px rgba(30, 75, 216, 0.4)'; }}
        >
          Sign Up
        </Link>
      </div>
    </nav>
  );
};

export default HomeNavbar;
