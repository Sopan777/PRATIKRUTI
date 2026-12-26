import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';
import { AdminAnalytics } from './AdminAnalytics';

interface StatusData {
  providers: {
    gemini: {
      configured: boolean;
      model: string;
      health: {
        ok: boolean;
        latency?: number;
        status?: number;
        error?: string;
      };
    };
    nvidia: {
      configured: boolean;
      model: string;
      health: {
        ok: boolean;
        latency?: number;
        status?: number;
        error?: string;
      };
    };
  };
  deployment: {
    environment: string;
    region: string;
    gitCommit: string;
    gitMessage: string;
    nodeVersion: string;
  };
  app: {
    questionCounts: {
      quick: number;
      full: number;
    };
    sectionCount: number;
    rateLimit: {
      perIpPerHour: number;
      globalPerHour: number;
      dbConnected: boolean;
    };
  };
}

interface TestResult {
  provider: 'gemini' | 'nvidia';
  model: string;
  duration: number;
  check: Record<string, boolean>;
  signature: string;
  error?: string;
}

export function Admin() {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [status, setStatus] = useState<StatusData | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [loading, setLoading] = useState(false);
  const [testResults, setTestResults] = useState<Record<string, TestResult>>({});
  const [testingProvider, setTestingProvider] = useState<string | null>(null);
  const [currentTab, setCurrentTab] = useState<'status' | 'analytics'>('status');

  useEffect(() => {
    const token = sessionStorage.getItem('adminToken');
    if (token) {
      setIsLoggedIn(true);
      loadStatus(token);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Login failed');
      }
      
      const data = await res.json();
      sessionStorage.setItem('adminToken', data.token);
      setIsLoggedIn(true);
      setPassword('');
      loadStatus(data.token);
    } catch (err: any) {
      setLoginError(err.message || 'Login failed');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('adminToken');
    setIsLoggedIn(false);
    setStatus(null);
    setLastRefresh(null);
    setTestResults({});
  };

  const loadStatus = async (token: string) => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/status', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (!res.ok) {
        if (res.status === 401) {
          handleLogout();
          return;
        }
        throw new Error('Failed to load status');
      }
      
      const data = await res.json();
      setStatus(data);
      setLastRefresh(new Date());
    } catch (err) {
      console.error('Status load error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    const token = sessionStorage.getItem('adminToken');
    if (token) loadStatus(token);
  };

  const runTestReport = async (provider: 'auto' | 'gemini' | 'nvidia') => {
    const token = sessionStorage.getItem('adminToken');
    if (!token) return;
    
    setTestingProvider(provider);
    setTestResults(prev => ({ ...prev, [provider]: undefined as any }));
    
    try {
      const res = await fetch('/api/admin/test-report', {
        method: 'POST',
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ provider })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        setTestResults(prev => ({ 
          ...prev, 
          [provider]: { 
            error: data.error,
            duration: data.duration || 0,
            provider: data.provider || provider,
            model: '',
            check: {},
            signature: ''
          } 
        }));
      } else {
        setTestResults(prev => ({ ...prev, [provider]: data }));
      }
    } catch (err: any) {
      setTestResults(prev => ({ 
        ...prev, 
        [provider]: { 
          error: err.message,
          duration: 0,
          provider: provider === 'auto' ? 'gemini' : provider,
          model: '',
          check: {},
          signature: ''
        } 
      }));
    } finally {
      setTestingProvider(null);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-sandal flex items-center justify-center p-4">
        <div className="bg-ivory rounded-2xl shadow-2xl p-8 w-full max-w-md border border-sage/20">
          <div className="flex flex-col items-center mb-6">
            <Logo size={64} variant="mark" />
            <h1 className="text-2xl font-serif text-maroon mt-4 mb-2">Admin Panel</h1>
            <p className="text-sm text-sage">Enter password to continue</p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-ink mb-2">
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-sage/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-saffron bg-ivory"
                required
              />
            </div>
            
            {loginError && (
              <div className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
                {loginError}
              </div>
            )}
            
            <button
              type="submit"
              className="w-full bg-maroon hover:bg-leaf text-white font-medium py-3 rounded-lg transition-colors"
            >
              Login
            </button>
          </form>
          
          <div className="mt-6 text-center">
            <button
              onClick={() => navigate('/')}
              className="text-sm text-sage hover:text-saffron transition-colors"
            >
              ← Back to home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sandal">
      <header className="bg-ivory shadow-sm sticky top-0 z-10 border-b border-sage/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Logo size={40} variant="mark" />
              <div>
                <h1 className="text-xl font-serif text-ink">Admin Panel</h1>
                <p className="text-xs text-ink/60">System status & diagnostics</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <a
                href="https://vercel.com/dashboard"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-sage hover:text-saffron transition-colors"
              >
                Vercel Dashboard →
              </a>
              <button
                onClick={handleLogout}
                className="text-sm text-ink/60 hover:text-ink transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="mb-6 flex gap-2 border-b border-sage/20">
          <button
            onClick={() => setCurrentTab('status')}
            className={`px-4 py-2 font-medium transition-colors ${
              currentTab === 'status'
                ? 'text-maroon border-b-2 border-maroon'
                : 'text-ink/60 hover:text-ink'
            }`}
          >
            Status
          </button>
          <button
            onClick={() => setCurrentTab('analytics')}
            className={`px-4 py-2 font-medium transition-colors ${
              currentTab === 'analytics'
                ? 'text-maroon border-b-2 border-maroon'
                : 'text-ink/60 hover:text-ink'
            }`}
          >
            Analytics
          </button>
        </div>

        {currentTab === 'analytics' ? (
          <AdminAnalytics token={sessionStorage.getItem('adminToken') || ''} />
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
          <div>
            {lastRefresh && (
              <p className="text-sm text-ink/60">
                Last refresh: {lastRefresh.toLocaleTimeString()}
              </p>
            )}
          </div>
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="bg-maroon hover:bg-leaf text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
          >
            {loading ? 'Refreshing...' : 'Refresh Status'}
          </button>
        </div>

        {status && (
          <div className="space-y-6">
            {/* Provider Status */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Gemini */}
              <div className="bg-white rounded-xl shadow-lg p-6 border border-sage/20">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-ink">Google Gemini</h2>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    status.providers.gemini.health.ok
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {status.providers.gemini.health.ok ? 'Healthy' : 'Error'}
                  </span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-ink/60">Configured:</span>
                    <span className="font-medium">{status.providers.gemini.configured ? 'Yes' : 'No'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink/60">Model:</span>
                    <span className="font-medium font-mono text-xs">{status.providers.gemini.model}</span>
                  </div>
                  {status.providers.gemini.health.latency !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-ink/60">Latency:</span>
                      <span className="font-medium">{status.providers.gemini.health.latency}ms</span>
                    </div>
                  )}
                  {status.providers.gemini.health.status && (
                    <div className="flex justify-between">
                      <span className="text-ink/60">Status:</span>
                      <span className="font-medium">{status.providers.gemini.health.status}</span>
                    </div>
                  )}
                  {status.providers.gemini.health.error && (
                    <div className="mt-2 p-2 bg-red-50 rounded text-xs text-red-800 break-words">
                      {status.providers.gemini.health.error}
                    </div>
                  )}
                </div>
              </div>

              {/* NVIDIA */}
              <div className="bg-white rounded-xl shadow-lg p-6 border border-sage/20">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-ink">NVIDIA NIM</h2>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    status.providers.nvidia.health.ok
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {status.providers.nvidia.health.ok ? 'Healthy' : 'Error'}
                  </span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-ink/60">Configured:</span>
                    <span className="font-medium">{status.providers.nvidia.configured ? 'Yes' : 'No'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink/60">Model:</span>
                    <span className="font-medium font-mono text-xs break-all">{status.providers.nvidia.model}</span>
                  </div>
                  {status.providers.nvidia.health.latency !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-ink/60">Latency:</span>
                      <span className="font-medium">{status.providers.nvidia.health.latency}ms</span>
                    </div>
                  )}
                  {status.providers.nvidia.health.status && (
                    <div className="flex justify-between">
                      <span className="text-ink/60">Status:</span>
                      <span className="font-medium">{status.providers.nvidia.health.status}</span>
                    </div>
                  )}
                  {status.providers.nvidia.health.error && (
                    <div className="mt-2 p-2 bg-red-50 rounded text-xs text-red-800 break-words">
                      {status.providers.nvidia.health.error}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Deployment Info */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-lg font-semibold text-ink mb-4">Deployment</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-ink/60 block mb-1">Environment</span>
                  <span className="font-medium">{status.deployment.environment}</span>
                </div>
                <div>
                  <span className="text-ink/60 block mb-1">Region</span>
                  <span className="font-medium">{status.deployment.region}</span>
                </div>
                <div>
                  <span className="text-ink/60 block mb-1">Node Version</span>
                  <span className="font-medium font-mono text-xs">{status.deployment.nodeVersion}</span>
                </div>
                <div>
                  <span className="text-ink/60 block mb-1">Git Commit</span>
                  <span className="font-medium font-mono text-xs">{status.deployment.gitCommit}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-ink/60 block mb-1">Commit Message</span>
                  <span className="font-medium text-xs">{status.deployment.gitMessage}</span>
                </div>
              </div>
            </div>

            {/* App Info */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-lg font-semibold text-ink mb-4">Application</h2>
              <div className="grid sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-ink/60 block mb-1">Quick Test Questions</span>
                  <span className="font-medium text-2xl">{status.app.questionCounts.quick}</span>
                </div>
                <div>
                  <span className="text-ink/60 block mb-1">Full Test Questions</span>
                  <span className="font-medium text-2xl">{status.app.questionCounts.full}</span>
                </div>
                <div>
                  <span className="text-ink/60 block mb-1">Section Count</span>
                  <span className="font-medium text-2xl">{status.app.sectionCount}</span>
                </div>
                  <div className="sm:col-span-3">
                    <span className="text-ink/60 block mb-1">Rate Limit</span>
                    <span className="font-medium">
                      Per IP: {status.app.rateLimit.perIpPerHour}/hour | Global: {status.app.rateLimit.globalPerHour}/hour
                      {' '}({status.app.rateLimit.dbConnected ? 'DB connected' : 'In-memory fallback'})
                    </span>
                  </div>
              </div>
            </div>

            {/* Test Reports */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-lg font-semibold text-ink mb-4">Test Report Generation</h2>
              <div className="flex flex-wrap gap-3 mb-6">
                {(['auto', 'gemini', 'nvidia'] as const).map((prov) => (
                  <button
                    key={prov}
                    onClick={() => runTestReport(prov)}
                    disabled={testingProvider !== null}
                    className="bg-maroon hover:bg-leaf text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50 capitalize"
                  >
                    {testingProvider === prov ? 'Testing...' : `Test ${prov}`}
                  </button>
                ))}
              </div>

              {Object.entries(testResults).map(([prov, result]) => (
                <div key={prov} className="mb-6 last:mb-0 border-t pt-4">
                  <h3 className="font-semibold text-ink mb-3 capitalize">{prov} Test</h3>
                  {result === undefined ? (
                    <div className="text-sm text-ink/60">Running test...</div>
                  ) : result.error ? (
                    <div className="p-3 bg-red-50 rounded text-sm text-red-800">
                      Error: {result.error}
                    </div>
                  ) : (
                    <div className="space-y-3 text-sm">
                      <div className="flex flex-wrap gap-4">
                        <div>
                          <span className="text-ink/60">Provider: </span>
                          <span className="font-medium">{result.provider}</span>
                        </div>
                        <div>
                          <span className="text-ink/60">Model: </span>
                          <span className="font-medium font-mono text-xs">{result.model}</span>
                        </div>
                        <div>
                          <span className="text-ink/60">Duration: </span>
                          <span className="font-medium">{result.duration}ms</span>
                        </div>
                      </div>
                      <div>
                        <span className="text-ink/60 block mb-2">Field Check:</span>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                          {Object.entries(result.check).map(([field, ok]) => (
                            <div key={field} className="flex items-center gap-2">
                              <span className={ok ? 'text-green-600' : 'text-red-600'}>
                                {ok ? '✓' : '✗'}
                              </span>
                              <span className="text-xs">{field}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <span className="text-ink/60 block mb-1">Signature:</span>
                        <div className="p-2 bg-sage/5 rounded text-xs font-medium break-words">
                          {result.signature}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
          </>
        )}
      </main>

      <footer className="mt-12 py-6 border-t border-sage/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-ink/60">
            <div className="flex items-center gap-3">
              <Logo size={24} variant="mark" />
              <span>Pratikruti Admin</span>
            </div>
            <div className="text-xs">
              For system administration only
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
