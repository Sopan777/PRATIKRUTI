import { useState, useEffect } from 'react';

interface KPIs {
  visits: number;
  visitsChange: number;
  testsStarted: number;
  testsStartedChange: number;
  testsCompleted: number;
  testsCompletedChange: number;
  completionRate: number;
  completionRateChange: number;
  pdfDownloads: number;
  pdfDownloadsChange: number;
  shares: number;
  sharesChange: number;
  reportsGenerated: number;
  reportsGeneratedChange: number;
  reportsFailed: number;
  reportsFailedChange: number;
  rateLimited: number;
  rateLimitedChange: number;
}

interface StatsData {
  range: string;
  kpis: KPIs;
  daily: Array<{ date: string; visits: number; starts: number; completions: number }>;
  weekly: Array<{ week: string; visits: number; starts: number; completions: number }>;
  monthly: Array<{ month: string; visits: number; starts: number; completions: number }>;
  funnel: { visits: number; starts: number; completions: number; pdfs: number };
  testTypeSplit: { quick: number; full: number };
  deviceSplit: { mobile: number; desktop: number; tablet: number };
  providerSplit: Array<{ provider: string; count: number; avg_duration: number }>;
  topGunas: Array<{ guna: string; count: number }>;
  topDoshas: Array<{ dosha: string; count: number }>;
  topNakshatras: Array<{ nakshatra: string; count: number }>;
  topRaashis: Array<{ raashi: string; count: number }>;
  topGotras: Array<{ gotra: string; count: number }>;
  hourlyReports: Array<{ hour: string; count: number }>;
  rateLimitedLast24h: number;
}

interface Settings {
  perIpPerHour: number;
  globalPerHour: number;
}

function KPICard({ title, value, change, format = 'number' }: { 
  title: string; 
  value: number; 
  change: number; 
  format?: 'number' | 'percent' 
}) {
  const formatted = format === 'percent' ? `${value.toFixed(1)}%` : value.toLocaleString();
  const changeFormatted = `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`;
  const changeColor = change >= 0 ? 'text-green-600' : 'text-red-600';
  
  return (
    <div className="bg-white rounded-lg shadow p-4 border border-sage/20">
      <div className="text-xs text-ink/60 mb-1">{title}</div>
      <div className="text-2xl font-semibold text-ink mb-1">{formatted}</div>
      <div className={`text-xs font-medium ${changeColor}`}>{changeFormatted}</div>
    </div>
  );
}

function BarChart({ data, maxValue }: { 
  data: Array<{ label: string; value: number }>; 
  maxValue: number 
}) {
  return (
    <div className="space-y-2">
      {data.map((item, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="text-xs text-ink/60 w-24 truncate">{item.label}</div>
          <div className="flex-1 bg-sage/10 rounded-full h-6 relative overflow-hidden">
            <div 
              className="bg-saffron h-full rounded-full transition-all duration-500"
              style={{ width: `${maxValue > 0 ? (item.value / maxValue) * 100 : 0}%` }}
            />
            <div className="absolute inset-0 flex items-center justify-end px-2">
              <span className="text-xs font-medium text-ink">{item.value}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function LineChart({ data }: { 
  data: Array<{ label: string; visits: number; starts: number; completions: number }> 
}) {
  if (data.length === 0) return <div className="text-sm text-ink/60">No data</div>;
  
  const maxVal = Math.max(...data.flatMap(d => [d.visits, d.starts, d.completions]), 1);
  const width = 600;
  const height = 200;
  const padding = 40;
  const graphWidth = width - padding * 2;
  const graphHeight = height - padding * 2;
  
  const xStep = graphWidth / (data.length - 1 || 1);
  
  const toY = (val: number) => padding + graphHeight - (val / maxVal) * graphHeight;
  
  const visitsPath = data.map((d, i) => 
    `${i === 0 ? 'M' : 'L'} ${padding + i * xStep} ${toY(d.visits)}`
  ).join(' ');
  
  const startsPath = data.map((d, i) => 
    `${i === 0 ? 'M' : 'L'} ${padding + i * xStep} ${toY(d.starts)}`
  ).join(' ');
  
  const completionsPath = data.map((d, i) => 
    `${i === 0 ? 'M' : 'L'} ${padding + i * xStep} ${toY(d.completions)}`
  ).join(' ');
  
  return (
    <div className="overflow-x-auto">
      <svg width={width} height={height} className="text-xs">
        <defs>
          <linearGradient id="visitsGradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#D4A373" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#D4A373" stopOpacity="0" />
          </linearGradient>
        </defs>
        
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((frac, i) => (
          <line
            key={i}
            x1={padding}
            y1={padding + graphHeight * (1 - frac)}
            x2={width - padding}
            y2={padding + graphHeight * (1 - frac)}
            stroke="#E5E5E5"
            strokeWidth="1"
          />
        ))}
        
        {/* Area under visits */}
        <path
          d={`${visitsPath} L ${padding + (data.length - 1) * xStep} ${padding + graphHeight} L ${padding} ${padding + graphHeight} Z`}
          fill="url(#visitsGradient)"
        />
        
        {/* Lines */}
        <path d={visitsPath} stroke="#D4A373" strokeWidth="2" fill="none" />
        <path d={startsPath} stroke="#8B6914" strokeWidth="2" fill="none" />
        <path d={completionsPath} stroke="#228B22" strokeWidth="2" fill="none" />
        
        {/* Legend */}
        <text x={padding} y={height - 10} fill="#666" fontSize="11">
          <tspan fill="#D4A373">● Visits</tspan>
          <tspan x={padding + 60} fill="#8B6914">● Starts</tspan>
          <tspan x={padding + 120} fill="#228B22">● Completions</tspan>
        </text>
      </svg>
    </div>
  );
}

export function AdminAnalytics({ token }: { token: string }) {
  const [loading, setLoading] = useState(false);
  const [range, setRange] = useState<'7d' | '30d' | '90d'>('7d');
  const [stats, setStats] = useState<StatsData | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [editingLimits, setEditingLimits] = useState(false);
  const [perIpInput, setPerIpInput] = useState('');
  const [globalInput, setGlobalInput] = useState('');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [dbConnected, setDbConnected] = useState(false);
  
  const loadStats = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/stats?range=${range}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.ok) {
        const data = await res.json();
        setStats(data);
        setDbConnected(true);
      } else {
        setDbConnected(false);
      }
    } catch (err) {
      console.error('Stats load error:', err);
      setDbConnected(false);
    }
    setLoading(false);
  };
  
  const loadSettings = async () => {
    try {
      const res = await fetch('/api/admin/settings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.ok) {
        const data = await res.json();
        setSettings(data);
        setPerIpInput(String(data.perIpPerHour));
        setGlobalInput(String(data.globalPerHour));
      }
    } catch (err) {
      console.error('Settings load error:', err);
    }
  };
  
  const saveSettings = async () => {
    if (!settings) return;
    
    const perIp = parseInt(perIpInput, 10);
    const global = parseInt(globalInput, 10);
    
    if (isNaN(perIp) || perIp < 1 || perIp > 10000) {
      alert('Per-IP limit must be between 1 and 10000');
      return;
    }
    
    if (isNaN(global) || global < 1 || global > 10000) {
      alert('Global limit must be between 1 and 10000');
      return;
    }
    
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ perIpPerHour: perIp, globalPerHour: global })
      });
      
      if (res.ok) {
        setSettings({ perIpPerHour: perIp, globalPerHour: global });
        setEditingLimits(false);
      } else {
        alert('Failed to save settings');
      }
    } catch (err) {
      console.error('Settings save error:', err);
      alert('Failed to save settings');
    }
  };
  
  useEffect(() => {
    loadStats();
    loadSettings();
    setLastUpdated(new Date());
    
    // Refresh global count every 30s
    const interval = setInterval(() => {
      // Simple refetch of global count would go here if we had that endpoint
      // For now, just refresh stats
    }, 30000);
    
    return () => clearInterval(interval);
  }, [range]);
  
  if (!dbConnected) {
    return (
      <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-6 text-center">
        <div className="text-2xl mb-2">⚠️</div>
        <h3 className="font-semibold text-ink mb-2">Database Not Connected</h3>
        <p className="text-sm text-ink/70">
          Configure DATABASE_URL in Vercel to enable analytics and persistent rate limiting.
        </p>
      </div>
    );
  }
  
  if (loading && !stats) {
    return <div className="text-center py-12">Loading analytics...</div>;
  }
  
  if (!stats) {
    return <div className="text-center py-12 text-ink/60">No data available</div>;
  }
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-serif text-ink">Analytics Dashboard</h2>
          {lastUpdated && (
            <p className="text-xs text-ink/60 mt-1">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-white rounded-lg shadow border border-sage/20 p-1">
            {(['7d', '30d', '90d'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                  range === r
                    ? 'bg-maroon text-white'
                    : 'text-ink/60 hover:text-ink'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <button
            onClick={() => { loadStats(); setLastUpdated(new Date()); }}
            disabled={loading}
            className="bg-maroon hover:bg-leaf text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50 text-sm"
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>
      
      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <KPICard title="Visits" value={stats.kpis.visits} change={stats.kpis.visitsChange} />
        <KPICard title="Tests Started" value={stats.kpis.testsStarted} change={stats.kpis.testsStartedChange} />
        <KPICard title="Completed" value={stats.kpis.testsCompleted} change={stats.kpis.testsCompletedChange} />
        <KPICard title="Completion Rate" value={stats.kpis.completionRate} change={stats.kpis.completionRateChange} format="percent" />
        <KPICard title="PDF Downloads" value={stats.kpis.pdfDownloads} change={stats.kpis.pdfDownloadsChange} />
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <KPICard title="Shares" value={stats.kpis.shares} change={stats.kpis.sharesChange} />
        <KPICard title="Reports Generated" value={stats.kpis.reportsGenerated} change={stats.kpis.reportsGeneratedChange} />
        <KPICard title="Report Failures" value={stats.kpis.reportsFailed} change={stats.kpis.reportsFailedChange} />
        <KPICard title="Rate Limited" value={stats.kpis.rateLimited} change={stats.kpis.rateLimitedChange} />
      </div>
      
      {/* Daily Chart */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-sage/20">
        <h3 className="text-lg font-semibold text-ink mb-4">Daily Trends</h3>
        <LineChart data={stats.daily.map(d => ({ label: d.date, visits: d.visits, starts: d.starts, completions: d.completions }))} />
      </div>
      
      {/* Funnel & Splits */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6 border border-sage/20">
          <h3 className="text-lg font-semibold text-ink mb-4">Funnel</h3>
          <BarChart 
            data={[
              { label: 'Visits', value: stats.funnel.visits },
              { label: 'Starts', value: stats.funnel.starts },
              { label: 'Completions', value: stats.funnel.completions },
              { label: 'PDFs', value: stats.funnel.pdfs },
            ]}
            maxValue={stats.funnel.visits}
          />
        </div>
        
        <div className="bg-white rounded-xl shadow-lg p-6 border border-sage/20">
          <h3 className="text-lg font-semibold text-ink mb-4">Test Type</h3>
          <BarChart 
            data={[
              { label: 'Quick', value: stats.testTypeSplit.quick },
              { label: 'Full', value: stats.testTypeSplit.full },
            ]}
            maxValue={Math.max(stats.testTypeSplit.quick, stats.testTypeSplit.full, 1)}
          />
        </div>
        
        <div className="bg-white rounded-xl shadow-lg p-6 border border-sage/20">
          <h3 className="text-lg font-semibold text-ink mb-4">Device</h3>
          <BarChart 
            data={[
              { label: 'Mobile', value: stats.deviceSplit.mobile },
              { label: 'Desktop', value: stats.deviceSplit.desktop },
              { label: 'Tablet', value: stats.deviceSplit.tablet },
            ]}
            maxValue={Math.max(stats.deviceSplit.mobile, stats.deviceSplit.desktop, stats.deviceSplit.tablet, 1)}
          />
        </div>
      </div>
      
      {/* Provider Performance */}
      {stats.providerSplit.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg p-6 border border-sage/20">
          <h3 className="text-lg font-semibold text-ink mb-4">Provider Performance</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {stats.providerSplit.map((p, i) => (
              <div key={i} className="border border-sage/20 rounded-lg p-4">
                <div className="font-medium text-ink capitalize mb-2">{p.provider}</div>
                <div className="text-sm text-ink/60">
                  <div>Reports: <span className="font-medium text-ink">{p.count}</span></div>
                  <div>Avg Duration: <span className="font-medium text-ink">{p.avg_duration}ms</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Top Distributions */}
      <div className="grid md:grid-cols-2 gap-6">
        {stats.topGunas.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-6 border border-sage/20">
            <h3 className="text-lg font-semibold text-ink mb-4">Top Gunas</h3>
            <BarChart 
              data={stats.topGunas.map(g => ({ label: g.guna, value: g.count }))}
              maxValue={Math.max(...stats.topGunas.map(g => g.count), 1)}
            />
          </div>
        )}
        
        {stats.topDoshas.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-6 border border-sage/20">
            <h3 className="text-lg font-semibold text-ink mb-4">Top Doshas</h3>
            <BarChart 
              data={stats.topDoshas.map(d => ({ label: d.dosha, value: d.count }))}
              maxValue={Math.max(...stats.topDoshas.map(d => d.count), 1)}
            />
          </div>
        )}
      </div>
      
      {/* Rate Limiting */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-sage/20">
        <h3 className="text-lg font-semibold text-ink mb-4">Hourly Rate Limits</h3>
        
        {settings && (
          <div className="space-y-4">
            {!editingLimits ? (
              <div className="flex items-center gap-4">
                <div className="text-sm">
                  <span className="text-ink/60">Per IP: </span>
                  <span className="font-medium text-ink">{settings.perIpPerHour}</span>
                </div>
                <div className="text-sm">
                  <span className="text-ink/60">Global: </span>
                  <span className="font-medium text-ink">{settings.globalPerHour}</span>
                </div>
                <button
                  onClick={() => setEditingLimits(true)}
                  className="text-sm text-saffron hover:text-maroon transition-colors"
                >
                  Edit
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={perIpInput}
                  onChange={(e) => setPerIpInput(e.target.value)}
                  placeholder="Per IP"
                  className="w-24 px-3 py-2 border border-sage/30 rounded-lg text-sm"
                />
                <input
                  type="number"
                  value={globalInput}
                  onChange={(e) => setGlobalInput(e.target.value)}
                  placeholder="Global"
                  className="w-24 px-3 py-2 border border-sage/30 rounded-lg text-sm"
                />
                <button
                  onClick={saveSettings}
                  className="bg-maroon hover:bg-leaf text-white px-3 py-2 rounded-lg text-sm transition-colors"
                >
                  Save
                </button>
                <button
                  onClick={() => {
                    setEditingLimits(false);
                    if (settings) {
                      setPerIpInput(String(settings.perIpPerHour));
                      setGlobalInput(String(settings.globalPerHour));
                    }
                  }}
                  className="text-sm text-ink/60 hover:text-ink transition-colors"
                >
                  Cancel
                </button>
              </div>
            )}
            
            <div className="text-sm text-ink/60">
              Rate limited requests (24h): <span className="font-medium text-ink">{stats.rateLimitedLast24h}</span>
            </div>
            
            {/* Hourly chart */}
            {stats.hourlyReports.length > 0 && (
              <div>
                <div className="text-sm text-ink/60 mb-2">Report requests (last 24h)</div>
                <div className="flex items-end gap-1 h-32">
                  {stats.hourlyReports.map((h, i) => {
                    const maxHourly = Math.max(...stats.hourlyReports.map(hr => hr.count), 1);
                    const height = (h.count / maxHourly) * 100;
                    return (
                      <div
                        key={i}
                        className="flex-1 bg-saffron rounded-t hover:bg-maroon transition-colors relative group"
                        style={{ height: `${height}%`, minHeight: h.count > 0 ? '4px' : '0' }}
                        title={`${h.hour}: ${h.count}`}
                      >
                        <div className="absolute bottom-full mb-1 left-1/2 transform -translate-x-1/2 bg-ink text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                          {h.hour.split(' ')[1]}: {h.count}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
