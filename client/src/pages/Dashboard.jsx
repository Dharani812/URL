import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { apiRequest, GET_REDIRECT_URL } from '../utils/api';
import { 
  Plus, Link2, Copy, Check, BarChart2, Edit2, Trash2, Calendar, 
  Search, ArrowUpRight, AlertCircle, X, ExternalLink, CalendarDays 
} from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();

  // URL States
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Form States
  const [formData, setFormData] = useState({
    originalUrl: '',
    alias: '',
    expiresAt: ''
  });
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');

  // Editing States
  const [editingUrl, setEditingUrl] = useState(null); // url object
  const [newDestUrl, setNewDestUrl] = useState('');
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');

  // UI Utilities
  const [copiedId, setCopiedId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch URLs on mount
  useEffect(() => {
    fetchUrls();
  }, []);

  const fetchUrls = async () => {
    try {
      setLoading(true);
      const data = await apiRequest('/urls');
      setUrls(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch your URLs');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setSubmitError('');
    setSubmitSuccess('');
  };

  const handleShorten = async (e) => {
    e.preventDefault();
    if (!formData.originalUrl) return;

    setSubmitLoading(true);
    setSubmitError('');
    setSubmitSuccess('');

    try {
      const newUrl = await apiRequest('/urls', {
        method: 'POST',
        body: formData
      });
      
      setUrls([newUrl, ...urls]);
      setFormData({ originalUrl: '', alias: '', expiresAt: '' });
      setSubmitSuccess('URL shortened successfully!');
      
      // Auto clear success message
      setTimeout(() => setSubmitSuccess(''), 4000);
    } catch (err) {
      setSubmitError(err.message || 'Error shortening URL');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this short URL and all its analytics?')) {
      return;
    }

    try {
      await apiRequest(`/urls/${id}`, { method: 'DELETE' });
      setUrls(urls.filter(url => url._id !== id));
    } catch (err) {
      alert(err.message || 'Failed to delete URL');
    }
  };

  const openEditModal = (url) => {
    setEditingUrl(url);
    setNewDestUrl(url.originalUrl);
    setEditError('');
  };

  const closeEditModal = () => {
    setEditingUrl(null);
    setNewDestUrl('');
    setEditError('');
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!newDestUrl) return;

    setEditLoading(true);
    setEditError('');

    try {
      const updated = await apiRequest(`/urls/${editingUrl._id}`, {
        method: 'PUT',
        body: { originalUrl: newDestUrl }
      });

      // Update state
      setUrls(urls.map(u => u._id === updated._id ? updated : u));
      closeEditModal();
    } catch (err) {
      setEditError(err.message || 'Failed to update destination URL');
    } finally {
      setEditLoading(false);
    }
  };

  const handleCopy = (shortCode, id) => {
    const fullUrl = GET_REDIRECT_URL(shortCode);
    navigator.clipboard.writeText(fullUrl)
      .then(() => {
        setCopiedId(id);
        setTimeout(() => setCopiedId(''), 2000);
      })
      .catch(err => console.error('Failed to copy', err));
  };

  // Filter URLs based on search
  const filteredUrls = urls.filter(url => {
    const term = searchTerm.toLowerCase();
    return (
      url.originalUrl.toLowerCase().includes(term) ||
      url.shortCode.toLowerCase().includes(term) ||
      (url.alias && url.alias.toLowerCase().includes(term))
    );
  });

  const isLinkExpired = (expiresAt) => {
    if (!expiresAt) return false;
    return new Date(expiresAt) < new Date();
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        
        {/* Header Hero Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Shorten, Snip, <span className="gradient-text">Track</span>
          </h1>
          <p className="mt-2 text-slate-400 max-w-xl">
            Create high-performance short URLs, attach custom aliases, set link expiration dates, and monitor granular click analytics.
          </p>
        </div>

        {/* Shorten Form Box */}
        <div className="glass-panel p-6 sm:p-8 mb-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none"></div>
          
          <h2 className="text-xl font-bold text-slate-100 mb-6 flex items-center gap-2">
            <Plus className="w-5 h-5 text-indigo-400" />
            Shorten a new URL
          </h2>

          <form onSubmit={handleShorten} className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              
              {/* Destination URL */}
              <div className="lg:col-span-6">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Destination URL
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Link2 className="w-5 h-5 text-slate-500" />
                  </div>
                  <input
                    type="text"
                    name="originalUrl"
                    required
                    value={formData.originalUrl}
                    onChange={handleInputChange}
                    placeholder="https://example.com/very-long-original-url"
                    className="glass-input pl-11"
                  />
                </div>
              </div>

              {/* Custom Alias */}
              <div className="lg:col-span-3">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Custom Alias <span className="text-slate-600">(Optional)</span>
                </label>
                <input
                  type="text"
                  name="alias"
                  value={formData.alias}
                  onChange={handleInputChange}
                  placeholder="e.g. promo2026"
                  className="glass-input"
                />
              </div>

              {/* Expiry Date */}
              <div className="lg:col-span-3">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Link Expiry <span className="text-slate-600">(Optional)</span>
                </label>
                <div className="relative">
                  <input
                    type="datetime-local"
                    name="expiresAt"
                    value={formData.expiresAt}
                    onChange={handleInputChange}
                    className="glass-input text-slate-300 fill-slate-300"
                  />
                </div>
              </div>

            </div>

            {/* Submission Alerts */}
            {submitError && (
              <div className="bg-red-950/30 border border-red-900/40 text-red-300 rounded-xl p-4 flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <span className="text-sm">{submitError}</span>
              </div>
            )}

            {submitSuccess && (
              <div className="bg-emerald-950/30 border border-emerald-900/40 text-emerald-300 rounded-xl p-4 flex items-start gap-2.5">
                <Check className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <span className="text-sm">{submitSuccess}</span>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={submitLoading}
                className="btn-primary px-8"
              >
                {submitLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    Shorten Link
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* URLs Table and Listing Area */}
        <div className="glass-panel p-6 relative">
          
          {/* List Toolbar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <h2 className="text-xl font-bold text-slate-100">
              Shortened Links
            </h2>

            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="w-4 h-4 text-slate-500" />
              </div>
              <input
                type="text"
                placeholder="Search links..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all duration-200"
              />
            </div>
          </div>

          {error && (
            <div className="text-center py-6 text-red-400 flex flex-col items-center justify-center gap-2">
              <AlertCircle className="w-8 h-8" />
              <p>{error}</p>
            </div>
          )}

          {/* Loading state */}
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
            </div>
          ) : filteredUrls.length === 0 ? (
            <div className="text-center py-20 text-slate-500">
              <div className="p-4 bg-slate-900/50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4 border border-slate-800">
                <Link2 className="w-8 h-8 text-slate-600" />
              </div>
              <p className="text-lg font-medium text-slate-400">No links found</p>
              <p className="text-sm mt-1">
                {searchTerm ? 'Try adjusting your search criteria' : 'Create your first short URL above to get started!'}
              </p>
            </div>
          ) : (
            <>
              {/* Desktop View Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                      <th className="py-4 px-4">Original URL</th>
                      <th className="py-4 px-4">Short URL</th>
                      <th className="py-4 px-4">Created Date</th>
                      <th className="py-4 px-4 text-center">Clicks</th>
                      <th className="py-4 px-4 text-center">Status</th>
                      <th className="py-4 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-sm text-slate-300">
                    {filteredUrls.map((url) => {
                      const expired = isLinkExpired(url.expiresAt);
                      const shortFullUrl = GET_REDIRECT_URL(url.shortCode);
                      
                      return (
                        <tr key={url._id} className="hover:bg-slate-900/30 transition-colors">
                          
                          {/* Original URL */}
                          <td className="py-4 px-4 max-w-xs truncate">
                            <a 
                              href={url.originalUrl} 
                              target="_blank" 
                              rel="noreferrer"
                              className="hover:text-indigo-400 transition-colors flex items-center gap-1.5 inline-flex"
                              title={url.originalUrl}
                            >
                              {url.originalUrl}
                              <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                            </a>
                          </td>

                          {/* Short URL */}
                          <td className="py-4 px-4 font-medium text-slate-200">
                            <div className="flex items-center gap-2">
                              <a 
                                href={shortFullUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="font-mono text-indigo-300 hover:text-indigo-400 hover:underline flex items-center gap-1"
                              >
                                {shortFullUrl}
                                <ExternalLink className="w-3 h-3 opacity-60" />
                              </a>
                              <button
                                onClick={() => handleCopy(url.shortCode, url._id)}
                                className="p-1.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-lg active:scale-90 transition-all duration-200"
                                title="Copy to clipboard"
                              >
                                {copiedId === url._id ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </td>

                          {/* Created Date */}
                          <td className="py-4 px-4 text-slate-400">
                            {new Date(url.createdAt).toLocaleDateString(undefined, { 
                              year: 'numeric', 
                              month: 'short', 
                              day: 'numeric' 
                            })}
                          </td>

                          {/* Click Count */}
                          <td className="py-4 px-4 text-center font-bold text-slate-200">
                            <span className="inline-block px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-full text-xs font-semibold text-slate-300">
                              {url.clickCount}
                            </span>
                          </td>

                          {/* Expiry Status */}
                          <td className="py-4 px-4 text-center">
                            {expired ? (
                              <span className="px-2 py-0.5 text-xs font-semibold rounded bg-red-950/40 text-red-400 border border-red-900/30">
                                Expired
                              </span>
                            ) : url.expiresAt ? (
                              <span className="px-2 py-0.5 text-xs font-semibold rounded bg-emerald-950/40 text-emerald-400 border border-emerald-900/30" title={`Expires: ${new Date(url.expiresAt).toLocaleString()}`}>
                                Active
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 text-xs font-semibold rounded bg-slate-850 text-slate-400 border border-slate-800">
                                Infinite
                              </span>
                            )}
                          </td>

                          {/* Actions */}
                          <td className="py-4 px-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {/* Analytics link */}
                              <button
                                onClick={() => navigate(`/analytics/${url._id}`)}
                                className="p-2 text-slate-400 hover:text-indigo-400 bg-slate-950 border border-slate-900 hover:border-indigo-500/30 rounded-xl transition-all duration-200"
                                title="View Analytics"
                              >
                                <BarChart2 className="w-4 h-4" />
                              </button>
                              
                              {/* Edit link */}
                              <button
                                onClick={() => openEditModal(url)}
                                className="p-2 text-slate-400 hover:text-yellow-400 bg-slate-950 border border-slate-900 hover:border-yellow-500/30 rounded-xl transition-all duration-200"
                                title="Edit Destination URL"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>

                              {/* Delete link */}
                              <button
                                onClick={() => handleDelete(url._id)}
                                className="p-2 text-slate-400 hover:text-red-400 bg-slate-950 border border-slate-900 hover:border-red-500/30 rounded-xl transition-all duration-200"
                                title="Delete link"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>

                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile View Grid Cards */}
              <div className="grid grid-cols-1 gap-4 md:hidden">
                {filteredUrls.map((url) => {
                  const expired = isLinkExpired(url.expiresAt);
                  const shortFullUrl = GET_REDIRECT_URL(url.shortCode);

                  return (
                    <div key={url._id} className="bg-slate-900/40 border border-slate-800 rounded-xl p-4 flex flex-col gap-3.5">
                      
                      <div className="flex items-start justify-between gap-2">
                        <div className="truncate">
                          <p className="text-xs font-semibold uppercase text-slate-500">Original URL</p>
                          <a 
                            href={url.originalUrl} 
                            target="_blank" 
                            rel="noreferrer"
                            className="text-sm text-slate-300 hover:text-indigo-400 truncate block mt-0.5"
                          >
                            {url.originalUrl}
                          </a>
                        </div>
                        {expired ? (
                          <span className="shrink-0 px-2 py-0.5 text-xs font-semibold rounded bg-red-950/40 text-red-400 border border-red-900/30">
                            Expired
                          </span>
                        ) : url.expiresAt ? (
                          <span className="shrink-0 px-2 py-0.5 text-xs font-semibold rounded bg-emerald-950/40 text-emerald-400 border border-emerald-900/30">
                            Active
                          </span>
                        ) : (
                          <span className="shrink-0 px-2 py-0.5 text-xs font-semibold rounded bg-slate-800 text-slate-400">
                            Infinite
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-semibold uppercase text-slate-500">Shortened link</p>
                          <a 
                            href={shortFullUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="font-mono text-indigo-300 text-sm hover:text-indigo-400 hover:underline flex items-center gap-1"
                          >
                            {shortFullUrl}
                            <ExternalLink className="w-3 h-3 opacity-60" />
                          </a>
                        </div>
                        <button
                          onClick={() => handleCopy(url.shortCode, url._id)}
                          className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-900 border border-slate-800 text-xs font-medium text-slate-300 rounded-lg"
                        >
                          {copiedId === url._id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs text-slate-400">
                        <div>
                          Clicks: <strong className="text-slate-200">{url.clickCount}</strong>
                        </div>
                        <div>
                          {new Date(url.createdAt).toLocaleDateString()}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center justify-end gap-2 mt-2 pt-2 border-t border-slate-800">
                        <button
                          onClick={() => navigate(`/analytics/${url._id}`)}
                          className="btn-secondary py-2 px-3 text-xs flex-1 flex items-center justify-center gap-1.5"
                        >
                          <BarChart2 className="w-3.5 h-3.5 text-indigo-400" />
                          Analytics
                        </button>
                        <button
                          onClick={() => openEditModal(url)}
                          className="btn-secondary py-2 px-3 text-xs flex-1 flex items-center justify-center gap-1.5"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-yellow-500" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(url._id)}
                          className="btn-danger py-2 px-3 text-xs flex-1 flex items-center justify-center gap-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-red-500" />
                          Delete
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>
            </>
          )}

        </div>
      </main>

      {/* Edit URL Modal */}
      {editingUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-lg p-6 relative">
            <button 
              onClick={closeEditModal}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-100 mb-2">
              Edit Destination URL
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              Update the destination target for short URL <span className="font-mono text-indigo-300">/{editingUrl.shortCode}</span>. Existing shortcode and QR codes will redirect to the new destination.
            </p>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  New Destination URL
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Link2 className="w-5 h-5 text-slate-500" />
                  </div>
                  <input
                    type="text"
                    required
                    value={newDestUrl}
                    onChange={(e) => {
                      setNewDestUrl(e.target.value);
                      setEditError('');
                    }}
                    placeholder="https://example.com/new-url"
                    className="glass-input pl-11"
                  />
                </div>
              </div>

              {editError && (
                <div className="bg-red-950/30 border border-red-900/40 text-red-300 rounded-xl p-4 flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                  <span className="text-sm">{editError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="btn-secondary py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editLoading}
                  className="btn-primary py-2 px-6"
                >
                  {editLoading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    'Save changes'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer Info */}
      <footer className="py-6 border-t border-slate-900 bg-slate-950 text-center text-xs text-slate-500">
        <p>© 2026 SnipLnk. Created for Hackathon.</p>
        <p className="mt-1">This project is a part of a hackathon run by <a href="https://katomaran.com" target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline">https://katomaran.com</a></p>
      </footer>
    </div>
  );
};

export default Dashboard;
