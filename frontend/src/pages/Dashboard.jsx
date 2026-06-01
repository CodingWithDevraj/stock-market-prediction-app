import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import HomeNavbar from '../components/HomeNavbar';
import Sidebar from '../components/Sidebar';
import Chart from '../components/Chart';
import HistogramChart from '../components/HistogramChart';
import CandlestickChart from '../components/CandlestickChart';

const Dashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const selectedTicker = params.get("ticker") || "AAPL";

  const [watchlist, setWatchlist] = useState(['AAPL', 'TSLA', 'MSFT', 'GOOGL', 'AMZN', 'NOW']);
  const [prices, setPrices] = useState({});
  const [stockData, setStockData] = useState(null);
  const [priceData, setPriceData] = useState(null);
  const [mcData, setMcData] = useState(null);
  const [volData, setVolData] = useState(null);

  const [activeTab, setActiveTab] = useState('pricing');
  const [loading, setLoading] = useState(false);

  // Model Controls
  const [maturity, setMaturity] = useState(0.5);
  const [riskFree, setRiskFree] = useState(0.05);
  const [strike, setStrike] = useState(0);

  const fetchWatchlistPrices = useCallback(async () => {
    try {
      // Fetch all ticker prices in parallel instead of sequentially
      const results = await Promise.allSettled(
        watchlist.map(ticker =>
          axios.get(
  `https://stock-market-prediction-app-eqio.onrender.com/live_price?ticker=${ticker}`
)
            .then(res => ({ ticker, price: res.data.live_price }))
        )
      );
      const newPrices = {};
      results.forEach(result => {
        if (result.status === 'fulfilled') {
          newPrices[result.value.ticker] = result.value.price;
        } else {
          console.error('Failed to fetch price:', result.reason);
        }
      });
      setPrices(prev => ({ ...prev, ...newPrices }));
    } catch (e) {
      console.error("Watchlist fetch error:", e);
    }
  }, [watchlist]);

  useEffect(() => {
    // Fetch immediately on mount or watchlist change
    fetchWatchlistPrices();

    // Set up polling every 10 seconds for near-real-time price updates
    const intervalId = setInterval(fetchWatchlistPrices, 10000);

    return () => clearInterval(intervalId);
  }, [fetchWatchlistPrices]);

  const fetchSelectedData = async () => {
    setLoading(true);
    // Clear old data when switching to show loading state properly
    setStockData(null);
    setPriceData(null);
    setVolData(null);
    setMcData(null);
    try {
      const res = await axios.get(
  `https://stock-market-prediction-app-eqio.onrender.com/stock?ticker=${selectedTicker}`
);
      setStockData(res.data);
      // We still update prices for the selected ticker just in case
      setPrices(prev => ({ ...prev, [selectedTicker]: res.data.live_price }));
      setStrike(res.data.live_price); // Always update strike to current price when switching stock
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const fetchModelData = async () => {
    if (!stockData) return;
    try {
      const S = stockData.live_price;

      const volRes = await axios.get(
  `https://stock-market-prediction-app-eqio.onrender.com/volatility?ticker=${selectedTicker}`
);

      const actualSigma = volRes.data.sigma;

      const pRes = await axios.get(
  `https://stock-market-prediction-app-eqio.onrender.com/price`,
  {
    params: {
      S,
      K: strike || S,
      T: maturity,
      r: riskFree,
      sigma: actualSigma
    }
  }
);
      setPriceData(pRes.data);

      const mcRes = await axios.get(
  `https://stock-market-prediction-app-eqio.onrender.com/montecarlo`,
  {
    params: {
      S,
      K: strike || S,
      T: maturity,
      r: riskFree,
      sigma: actualSigma,
      simulations: 300
    }
  }
);
      setMcData(mcRes.data);

    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchSelectedData();
  }, [selectedTicker]);

  useEffect(() => {
    if (stockData) {
      fetchModelData();
    }
  }, [stockData, maturity, riskFree, strike]);

  const handleSearch = (newTicker) => {
    if (!watchlist.includes(newTicker)) {
      setWatchlist(prev => [newTicker, ...prev]);
    }
    navigate(`/app?ticker=${newTicker}`);
  };

  const handleSelectTicker = (ticker) => {
    navigate(`/app?ticker=${ticker}`);
  };

  const MetricCard = ({ title, value, subtext }) => (
    <div className="glass-panel" style={{
      padding: '24px',
      flex: 1,
      borderRadius: '20px',
      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      cursor: 'default'
    }}
      onMouseOver={(e) => {
        e.currentTarget.style.transform = 'translateY(-3px)';
        e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.3)';
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.2)';
      }}
    >
      <div style={{ color: 'var(--tv-text-muted)', fontSize: '13px', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.5px' }}>
        {title}
      </div>
      <div style={{ fontSize: '28px', fontWeight: 'bold', color: 'white' }}>{value}</div>
      {subtext && <div style={{ color: 'var(--tv-text-muted)', fontSize: '13px', marginTop: '8px' }}>{subtext}</div>}
    </div>
  );

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <HomeNavbar />

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', marginTop: '77px' /* offset for fixed navbar */ }}>
        <Sidebar
          selectedTicker={selectedTicker}
          onSelectTicker={handleSelectTicker}
          prices={prices}
          watchlist={watchlist}
          onSearch={handleSearch}
        />

        <div style={{ flex: 1, padding: '30px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '25px', backgroundColor: 'var(--tv-bg)' }}>

          {/* Header Row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h1 style={{ margin: 0, color: 'white', fontSize: '28px', display: 'flex', alignItems: 'center', gap: '15px' }}>
              <span style={{ backgroundColor: 'var(--tv-blue)', padding: '5px 15px', borderRadius: '8px', fontSize: '20px' }}>
                {selectedTicker}
              </span>
              Analytics
            </h1>
          </div>

          {/* Controls Row */}
          <div className="glass-panel" style={{ padding: '20px 30px', display: 'flex', gap: '30px', alignItems: 'center', borderRadius: '50px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <label style={{ color: 'var(--tv-text-muted)', fontSize: '14px', fontWeight: '500' }}>Strike Price</label>
              <input
                type="range"
                min={stockData ? Math.floor(stockData.live_price * 0.5) : 0}
                max={stockData ? Math.ceil(stockData.live_price * 1.5) : 1000}
                step={stockData && stockData.live_price < 50 ? 0.5 : 1}
                value={strike}
                onChange={e => setStrike(Number(e.target.value))}
                style={{ width: '120px', cursor: 'pointer', accentColor: 'var(--tv-blue)' }}
              />
              <input type="number" value={strike} onChange={e => setStrike(Number(e.target.value))} style={{ padding: '10px 15px', borderRadius: '20px', border: '1px solid var(--tv-border)', backgroundColor: 'rgba(0,0,0,0.2)', color: 'white', outline: 'none', width: '90px' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <label style={{ color: 'var(--tv-text-muted)', fontSize: '14px', fontWeight: '500' }}>Maturity (yrs)</label>
              <input type="number" step="0.1" value={maturity} onChange={e => setMaturity(Number(e.target.value))} style={{ padding: '10px 15px', borderRadius: '20px', border: '1px solid var(--tv-border)', backgroundColor: 'rgba(0,0,0,0.2)', color: 'white', outline: 'none', width: '90px' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <label style={{ color: 'var(--tv-text-muted)', fontSize: '14px', fontWeight: '500' }}>Risk Free Rate</label>
              <input type="number" step="0.01" value={riskFree} onChange={e => setRiskFree(Number(e.target.value))} style={{ padding: '10px 15px', borderRadius: '20px', border: '1px solid var(--tv-border)', backgroundColor: 'rgba(0,0,0,0.2)', color: 'white', outline: 'none', width: '90px' }} />
            </div>
            <div style={{ marginLeft: 'auto' }}>
              {loading && <span style={{ color: 'var(--tv-up)', fontWeight: 'bold' }}>Updating...</span>}
            </div>
          </div>

          {/* Top Metrics Row */}
          <div style={{ display: 'flex', gap: '20px' }}>
            <MetricCard
              title="Current Stock Price"
              value={stockData ? `$${stockData.live_price.toFixed(2)}` : '---'}
            />
            <MetricCard
              title="BS Call Price"
              value={priceData ? `$${priceData.call_price.toFixed(2)}` : '---'}
            />
            <MetricCard
              title="BS Put Price"
              value={priceData ? `$${priceData.put_price.toFixed(2)}` : '---'}
            />
            <MetricCard
              title="Annual Volatility"
              value={volData ? `${(volData.sigma * 100).toFixed(2)}%` : '---'}
            />
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '10px' }}>
            <div style={{ display: 'flex', backgroundColor: 'rgba(28, 31, 38, 0.6)', padding: '6px', borderRadius: '40px', border: '1px solid rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)' }}>
              {['pricing', 'montecarlo', 'volatility', 'greeks'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  style={{
                    padding: '12px 30px',
                    color: activeTab === tab ? 'white' : 'var(--tv-text-muted)',
                    backgroundColor: activeTab === tab ? 'var(--tv-blue)' : 'transparent',
                    borderRadius: '30px',
                    fontWeight: 'bold',
                    textTransform: 'capitalize',
                    transition: 'all 0.3s ease'
                  }}
                >
                  {tab === 'montecarlo' ? 'Monte Carlo' : tab}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="glasss-panel" style={{ padding: '30px', minHeight: '500px', borderRadius: '24px' }}>
            {activeTab === 'pricing' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                {/* Top: Candlestick Chart */}
                <div className="glass-panel" style={{ padding: '20px', borderRadius: '16px' }}>
                  <h3 style={{ marginTop: 0, color: 'white', fontSize: '16px' }}>Stock Price History</h3>
                  <CandlestickChart data={stockData?.chart_data} />
                </div>

                {/* Middle: Metric Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
                  <MetricCard
                    title="Stock Price"
                    value={stockData ? `$${stockData.live_price.toFixed(2)}` : '---'}
                  />
                  <MetricCard
                    title="Call Price"
                    value={priceData ? `$${priceData.call_price.toFixed(2)}` : '---'}
                  />
                  <MetricCard
                    title="Put Price"
                    value={priceData ? `$${priceData.put_price.toFixed(2)}` : '---'}
                  />
                </div>

                {/* Bottom: Predicted Volatility */}
                <div className="glass-panel" style={{ padding: '24px', borderRadius: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', margin: '20px' }}>
                  <div style={{ color: 'var(--tv-text-muted)', fontSize: '13px', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.5px' }}>
                    Predicted Annual Volatility
                  </div>
                  <div style={{ fontSize: '36px', fontWeight: 'bold', color: 'var(--tv-blue)' }}>
                    {volData ? `${(volData.sigma * 100).toFixed(2)}%` : '---'}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'montecarlo' && mcData && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                {/* Top Row: Core Metrics */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
                  <MetricCard title="MC Call Price" value={`$${mcData.call_price.toFixed(2)}`} subtext={`95% CI: [${mcData.ci_lower.toFixed(2)}, ${mcData.ci_upper.toFixed(2)}]`} />
                  <MetricCard title="MC Put Price" value={`$${mcData.put_price.toFixed(2)}`} />
                  <MetricCard title="Probability ITM" value={`${(mcData.prob_above_strike * 100).toFixed(1)}%`} />
                </div>

                {/* Middle Row: Simulation Paths & Distribution */}
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
                  <div className="glass-panel" style={{ padding: '20px', borderRadius: '16px' }}>
                    <h3 style={{ marginTop: 0, color: 'white', fontSize: '16px' }}>Simulation Paths</h3>
                    <Chart data={mcData.simulation_paths} xKey="step" isMultiLine={true} strikePrice={strike || stockData?.live_price} />
                  </div>
                  <div className="glass-panel" style={{ padding: '20px', borderRadius: '16px' }}>
                    <h3 style={{ marginTop: 0, color: 'white', fontSize: '16px' }}>Price Distribution</h3>
                    <HistogramChart data={mcData.distribution} strikePrice={strike || stockData?.live_price} />
                  </div>
                </div>

                {/* Bottom Row: Convergence & Insights */}
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', margin: '20px' }}>
                  <div className="glass-panel" style={{ padding: '20px', borderRadius: '16px' }}>
                    <h3 style={{ marginTop: 0, color: 'white', fontSize: '16px' }}>Monte Carlo Convergence</h3>
                    <Chart data={mcData.convergence} dataKey="price" xKey="simulations" color="var(--tv-blue)" strikePrice={priceData?.call_price} />
                  </div>

                  <div className="glass-panel" style={{ padding: '20px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <h3 style={{ marginTop: 0, color: 'white', fontSize: '16px', marginBottom: '10px' }}>Model Insights</h3>

                    <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <span style={{ color: 'var(--tv-text-muted)' }}>Avg Final Price</span>
                      <span style={{ fontWeight: 'bold', color: 'white' }}>${mcData.average_final_price.toFixed(2)}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <span style={{ color: 'var(--tv-text-muted)' }}>Call Diff (vs BS)</span>
                      <span style={{
                        fontWeight: 'bold',
                        color: Math.abs(mcData.call_diff) < 0.05 ? 'var(--tv-text-muted)' : mcData.call_diff > 0 ? 'var(--tv-up)' : 'var(--tv-down)'
                      }}>
                        {mcData.call_diff > 0 ? '+' : ''}{mcData.call_diff.toFixed(3)}
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <span style={{ color: 'var(--tv-text-muted)' }}>Put Diff (vs BS)</span>
                      <span style={{
                        fontWeight: 'bold',
                        color: Math.abs(mcData.put_diff) < 0.05 ? 'var(--tv-text-muted)' : mcData.put_diff > 0 ? 'var(--tv-up)' : 'var(--tv-down)'
                      }}>
                        {mcData.put_diff > 0 ? '+' : ''}{mcData.put_diff.toFixed(3)}
                      </span>
                    </div>

                  </div>
                </div>
              </div>
            )}

            {activeTab === 'volatility' && volData && (() => {
              const avgAnnualVol = (volData.historical_volatility.reduce((sum, v) => sum + v.volatility, 0) / volData.historical_volatility.length) * Math.sqrt(252);
              const maxAnnualVol = Math.max(...volData.historical_volatility.map(v => v.volatility)) * Math.sqrt(252);
              const minAnnualVol = Math.min(...volData.historical_volatility.map(v => v.volatility)) * Math.sqrt(252);
              const currentVol = volData.sigma * 100;
              const isElevated = currentVol > avgAnnualVol;
              const trendDiff = ((currentVol / avgAnnualVol) - 1) * 100;

              const chartData = volData.historical_volatility
                .filter(v => v.volatility != null && !isNaN(v.volatility))
                .map(v => ({
                  time: v.time,
                  annualized_vol: Number(v.volatility) * Math.sqrt(252)
                }));

              return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                  {/* Top Metrics Row */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                    <MetricCard title="Predicted Annual Vol" value={`${currentVol.toFixed(2)}%`} subtext="GARCH(1,1) Forecast" />
                    <MetricCard title="100-Day Avg (Annual)" value={`${avgAnnualVol.toFixed(2)}%`} />
                    <MetricCard title="100-Day Max (Annual)" value={`${maxAnnualVol.toFixed(2)}%`} />
                    <MetricCard title="100-Day Min (Annual)" value={`${minAnnualVol.toFixed(2)}%`} />
                  </div>

                  {/* Chart Row */}
                  <div className="glass-panel" style={{ padding: '20px', borderRadius: '16px' }}>
                    <h3 style={{ marginTop: 0, color: 'white', fontSize: '16px', marginBottom: '15px' }}>Historical Volatility Trajectory (Annualized)</h3>
                    <Chart data={chartData} dataKey="annualized_vol" xKey="time" color="var(--tv-blue)" />
                  </div>

                  {/* Insights Row */}
                  <div className="glass-panel" style={{ padding: '20px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <h3 style={{ marginTop: 0, color: 'white', fontSize: '16px', marginBottom: '10px' }}>Volatility Insights</h3>

                    <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <span style={{ color: 'var(--tv-text-muted)' }}>Market Regime</span>
                      <span style={{ fontWeight: 'bold', color: isElevated ? 'var(--tv-down)' : 'var(--tv-up)' }}>
                        {isElevated ? 'Elevated Volatility' : 'Normal/Low Volatility'}
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <span style={{ color: 'var(--tv-text-muted)' }}>Trend vs 100-Day Average</span>
                      <span style={{ fontWeight: 'bold', color: trendDiff > 0 ? 'var(--tv-down)' : 'var(--tv-up)' }}>
                        {trendDiff > 0 ? '+' : ''}{trendDiff.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>
              );
            })()}

            {activeTab === 'greeks' && priceData && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '25px' }}>
                <MetricCard title="Delta" value={priceData.greeks.delta.toFixed(4)} />
                <MetricCard title="Gamma" value={priceData.greeks.gamma.toFixed(4)} />
                <MetricCard title="Vega" value={priceData.greeks.vega.toFixed(4)} />
                <MetricCard title="Theta" value={priceData.greeks.theta.toFixed(4)} />
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default Dashboard;
