import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { apiRequest, GET_REDIRECT_URL } from '../utils/api';
import { QRCodeSVG } from 'qrcode.react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { 
  ArrowLeft, Calendar, MousePointer, Activity, Clock, Globe,
  Shield, Check, Copy, Download, RefreshCw, AlertCircle, Laptop, Compass
} from 'lucide-react';

const AnalyticsDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchAnalytics();
  }, [id]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await apiRequest(`/urls/${id}/analytics`);
      setData(response);
    } catch (err) {
      setError(err.message || 'Failed to load analytics for this URL');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = () => {
    if (!data) return;
    const fullUrl = GET_REDIRECT_URL(data.url.shortCode);
    navigator.clipboard.writeText(fullUrl)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
  };

  const handleDownloadQR = () => {
    const svg = document.getElementById('qr-code-svg');
    if (!svg) return;
    const svgString = new XMLSerializer().serializeToString(svg);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const URL = window.URL || window.webkitURL || window;
    const blobURL = URL.createObjectURL(svgBlob);
    
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const context = canvas.getContext('2d');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, 512, 512);
      context.drawImage(image, 24, 24, 464, 464);
      
      const png = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.href = png;
      downloadLink.download = `qr_${data.url.shortCode}.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    };
    image.src = blobURL;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col">
        <Navbar />
        <div className="flex-1 flex justify-center items-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
            <p className="text-sm text-slate-400">Compiling statistics...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col">
        <Navbar />
        <div className="flex-1 max-w-2xl w-full mx-auto px-4 py-16 flex flex-col items-center text-center justify-center">
          <div className="p-4 bg-red-950/30 border border-red-900/40 rounded-full text-red-400 mb-4">
            <AlertCircle className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold text-slate-100">Analytics Error</h2>
          <p className="text-slate-400 mt-2 mb-6">{error}</p>
          <button onClick={() => navigate('/dashboard')} className="btn-secondary">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const { url, analytics } = data;
  const fullShortUrl = GET_REDIRECT_URL(url.shortCode);
  const isExpired = url.expiresAt && new Date(url.expiresAt) < new Date();

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        
        {/* Navigation back and title */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <button 
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </button>

          <button 
            onClick={fetchAnalytics}
            className="flex items-center gap-2 text-xs text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 px-3 py-1.5 rounded-xl transition-all duration-200"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh Data
          </button>
        </div>

        {/* URL Header Summary */}
        <div className="glass-panel p-6 mb-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-full">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                /{url.shortCode}
              </h1>
              {url.alias && (
                <span className="px-2.5 py-0.5 text-xs font-semibold rounded bg-indigo-950/40 text-indigo-400 border border-indigo-900/30 font-mono">
                  alias: {url.alias}
                </span>
              )}
              {isExpired ? (
                <span className="px-2.5 py-0.5 text-xs font-semibold rounded bg-red-950/40 text-red-400 border border-red-900/30">
                  Expired
                </span>
              ) : (
                <span className="px-2.5 py-0.5 text-xs font-semibold rounded bg-emerald-950/40 text-emerald-400 border border-emerald-900/30">
                  Active
                </span>
              )}
            </div>
            
            <p className="text-slate-400 text-sm truncate max-w-3xl" title={url.originalUrl}>
              Destination: <a href={url.originalUrl} target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline">{url.originalUrl}</a>
            </p>
          </div>

          <div className="flex items-center gap-3 w-full lg:w-auto shrink-0">
            <input 
              type="text" 
              readOnly 
              value={fullShortUrl}
              className="bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2 text-sm text-indigo-300 font-mono w-full lg:w-64 focus:outline-none"
            />
            <button
              onClick={handleCopyLink}
              className="btn-primary py-2 px-4 whitespace-nowrap shrink-0 text-sm"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy
                </>
              )}
            </button>
          </div>
        </div>

        {/* Stats Grid Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          
          {/* Card 1: Total Clicks */}
          <div className="glass-panel p-6 flex items-center gap-4">
            <div className="p-3.5 bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 rounded-2xl">
              <MousePointer className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Clicks</p>
              <h3 className="text-2xl font-bold text-slate-100 mt-1">{analytics.totalClicks}</h3>
            </div>
          </div>

          {/* Card 2: 7-Day Trend */}
          <div className="glass-panel p-6 flex items-center gap-4">
            <div className="p-3.5 bg-purple-600/10 border border-purple-500/20 text-purple-400 rounded-2xl">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">7-Day Clicks</p>
              <h3 className="text-2xl font-bold text-slate-100 mt-1">
                {analytics.dailyTrend.reduce((acc, curr) => acc + curr.clicks, 0)}
              </h3>
            </div>
          </div>

          {/* Card 3: Last Visited */}
          <div className="glass-panel p-6 flex items-center gap-4">
            <div className="p-3.5 bg-emerald-600/10 border border-emerald-500/20 text-emerald-400 rounded-2xl">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Last Visited</p>
              <h3 className="text-sm font-semibold text-slate-200 mt-1.5 leading-tight">
                {analytics.lastVisited ? (
                  new Date(analytics.lastVisited).toLocaleString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit'
                  })
                ) : (
                  'Never Visited'
                )}
              </h3>
            </div>
          </div>

          {/* Card 4: Created Info */}
          <div className="glass-panel p-6 flex items-center gap-4">
            <div className="p-3.5 bg-yellow-600/10 border border-yellow-500/20 text-yellow-400 rounded-2xl">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Expires</p>
              <h3 className="text-sm font-semibold text-slate-200 mt-1.5 leading-tight">
                {url.expiresAt ? (
                  new Date(url.expiresAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })
                ) : (
                  'No Expiry Set'
                )}
              </h3>
            </div>
          </div>

        </div>

        {/* Trend Chart and QR Code row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
          
          {/* Trend Area Chart (Recharts) */}
          <div className="lg:col-span-8 glass-panel p-6 flex flex-col">
            <h2 className="text-lg font-bold text-slate-100 mb-6">
              Daily Click Trend (Past 7 Days)
            </h2>
            <div className="flex-1 w-full h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={analytics.dailyTrend}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis 
                    dataKey="date" 
                    stroke="#64748b" 
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis 
                    stroke="#64748b" 
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{ 
                      backgroundColor: '#0f172a', 
                      borderColor: '#334155',
                      borderRadius: '12px',
                      color: '#f8fafc'
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="clicks" 
                    stroke="#6366f1" 
                    strokeWidth={2.5}
                    fillOpacity={1} 
                    fill="url(#colorClicks)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* QR Code and Actions */}
          <div className="lg:col-span-4 glass-panel p-6 flex flex-col items-center justify-between text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl pointer-events-none"></div>
            
            <h2 className="text-sm font-bold text-slate-100 uppercase tracking-wider mb-4">
              Link QR Code
            </h2>

            <div className="p-3 bg-white rounded-xl shadow-lg border border-slate-200 inline-block mb-4">
              <QRCodeSVG
                id="qr-code-svg"
                value={fullShortUrl}
                size={140}
                level="H"
                includeMargin={false}
              />
            </div>

            <p className="text-xs text-slate-400 mb-6 max-w-[200px]">
              Scan to easily visit the short link. Download the high-res PNG for marketing flyers, presentation slides, or print.
            </p>

            <button
              onClick={handleDownloadQR}
              className="btn-secondary w-full py-2.5 flex items-center justify-center gap-2 text-sm"
            >
              <Download className="w-4 h-4 text-indigo-400" />
              Download PNG
            </button>
          </div>

        </div>

        {/* Recent Visitor Logs */}
        <div className="glass-panel p-6">
          <h2 className="text-lg font-bold text-slate-100 mb-6">
            Recent Visits (Last 20 Clicks)
          </h2>

          {analytics.recentHistory.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <p className="text-sm font-medium">No visit records found</p>
              <p className="text-xs mt-1">Visit logs will appear once clicks start registering on this link.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-450 text-xs font-semibold uppercase tracking-wider">
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">IP Address</th>
                    <th className="py-3 px-4">Device / OS</th>
                    <th className="py-3 px-4">Browser</th>
                    <th className="py-3 px-4">Location</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-sm text-slate-300">
                  {analytics.recentHistory.map((log) => (
                    <tr key={log._id} className="hover:bg-slate-900/20 transition-colors">
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-400">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-350">
                        {log.ip}
                      </td>
                      <td className="py-3.5 px-4 flex items-center gap-2">
                        <Laptop className="w-4 h-4 text-slate-500" />
                        <span>{log.os}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <Compass className="w-4 h-4 text-indigo-400" />
                          <span>{log.browser}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 text-slate-300 font-medium">
                          <Globe className="w-3.5 h-3.5 text-indigo-500" />
                          {log.country}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </main>
    </div>
  );
};

export default AnalyticsDetail;
