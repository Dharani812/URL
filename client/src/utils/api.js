const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Perform a fetch request to the backend API.
 * @param {string} endpoint - The API endpoint (e.g. '/auth/login', '/urls')
 * @param {object} options - Fetch options (method, body, headers)
 */
export const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

  if (response.status === 204) {
    return null;
  }

  const data = await response.json();

  if (!response.ok) {
    const errorMsg = data.message || 'An error occurred during the request';
    const error = new Error(errorMsg);
    error.status = response.status;
    throw error;
  }

  return data;
};

// Expose public URL for redirect link copies
export const GET_REDIRECT_URL = (shortCode) => {
  return `http://localhost:5000/${shortCode}`;
};
