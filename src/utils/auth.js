// Authentication utilities using REST API
import apiClient from './apiClient';

/**
 * Login with username and password
 * Calls POST /login
 */
export const loginAdmin = async (username, password) => {
  // Ensure we're in the browser environment
  if (typeof window === 'undefined') {
    console.error('loginAdmin: Cannot run in server environment');
    return { success: false, message: 'Login can only be performed in browser' };
  }

  try {
    // Call your login API endpoint
    const response = await apiClient.post('/login', {
      username,
      password
    });
    
    // Log the full response for debugging
    console.log('Login API Response:', response.data);
    
    // Handle different possible response structures
    // Try: response.data.token, response.data.access_token, response.data.accessToken, or response.data directly
    const token = response.data?.token || 
                  response.data?.access_token || 
                  response.data?.accessToken ||
                  (typeof response.data === 'string' ? response.data : null);
    
    const user = response.data?.user || response.data?.user_data || { username };
    
    // Store token and user info in localStorage and cookie
    if (token) {
      try {
        localStorage.setItem('adminToken', token);
        localStorage.setItem('adminUser', JSON.stringify(user || { username }));
        
        // Set token expiry (default 24 hours)
        const expiryTime = Date.now() + (24 * 60 * 60 * 1000);
        localStorage.setItem('adminTokenExpiry', expiryTime.toString());
        
        // Also set cookie for middleware to access (server-side)
        const expiryDate = new Date(expiryTime);
        document.cookie = `adminToken=${token}; path=/; expires=${expiryDate.toUTCString()}; SameSite=Lax`;
        
        console.log('Token stored successfully in localStorage and cookie');
        console.log('Token value:', token.substring(0, 20) + '...'); // Log first 20 chars for debugging
        
        // Verify storage
        const storedToken = localStorage.getItem('adminToken');
        if (!storedToken) {
          console.error('ERROR: Token was not stored in localStorage!');
          return { 
            success: false, 
            message: 'Failed to store authentication token. Please check browser settings.' 
          };
        }
      } catch (storageError) {
        console.error('Error storing token:', storageError);
        return { 
          success: false, 
          message: 'Failed to store authentication token. Please check if localStorage is enabled.' 
        };
      }
    } else {
      console.error('No token found in API response:', response.data);
      return { 
        success: false, 
        message: 'Login successful but no token received from server. Please contact administrator.' 
      };
    }
    
    return { 
      success: true, 
      message: 'Login successful',
      user: user || { username }
    };
  } catch (error) {
    console.error('Login error:', error);
    let message = 'Login failed. Please try again.';
    
    if (error.response) {
      // Server responded with error status
      const status = error.response.status;
      const data = error.response.data;
      
      console.error('Login API Error Response:', { status, data });
      
      if (status === 401) {
        message = data.message || 'Invalid username or password';
      } else if (status === 404) {
        message = 'Login endpoint not found. Please check your API configuration.';
      } else if (status >= 500) {
        message = 'Server error. Please try again later.';
      } else {
        message = data.message || message;
      }
    } else if (error.request) {
      // Request made but no response received
      console.error('Login API Request Error:', error.request);
      message = 'Unable to connect to server. Please check your connection.';
    } else {
      console.error('Login Error:', error.message);
      message = error.message || message;
    }
    
    return { success: false, message };
  }
};

/**
 * Logout current user
 */
export const logoutAdmin = async () => {
  try {
    // Optionally call logout endpoint
    try {
      await apiClient.post('/logout');
    } catch (err) {
      // Ignore logout endpoint errors
      console.warn('Logout endpoint not available:', err);
    }
    
    clearAdminToken();
    return { success: true };
  } catch (error) {
    console.error('Logout error:', error);
    clearAdminToken(); // Clear token even if logout fails
    return { success: false, message: error.message };
  }
};

/**
 * Get current user from localStorage
 */
export const getCurrentUser = () => {
  if (typeof window === 'undefined') return null;
  
  const userStr = localStorage.getItem('adminUser');
  if (userStr) {
    try {
      return JSON.parse(userStr);
    } catch (e) {
      return null;
    }
  }
  return null;
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = () => {
  return isTokenValid();
};

/**
 * Get admin token (for compatibility with existing code)
 */
export const getAdminToken = () => {
  return Promise.resolve(getAdminTokenSync());
};

/**
 * Get admin token synchronously
 */
export const getAdminTokenSync = () => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('adminToken');
};

/**
 * Set admin token
 */
export const setAdminToken = (token, expiresIn = 86400) => {
  if (typeof window === 'undefined') return;
  
  localStorage.setItem('adminToken', token);
  const expiryTime = Date.now() + (expiresIn * 1000);
  localStorage.setItem('adminTokenExpiry', expiryTime.toString());
  
  // Also set cookie for middleware to access (server-side)
  const expiryDate = new Date(expiryTime);
  document.cookie = `adminToken=${token}; path=/; expires=${expiryDate.toUTCString()}; SameSite=Lax`;
};

/**
 * Sync cookie from localStorage token (useful when token exists but cookie is missing)
 */
export const syncTokenToCookie = () => {
  if (typeof window === 'undefined') return;
  
  const token = localStorage.getItem('adminToken');
  if (!token) return;
  
  // Get expiry from localStorage or set default
  const expiryStr = localStorage.getItem('adminTokenExpiry');
  const expiryTime = expiryStr ? parseInt(expiryStr) : Date.now() + (24 * 60 * 60 * 1000);
  const expiryDate = new Date(expiryTime);
  
  // Set cookie
  document.cookie = `adminToken=${token}; path=/; expires=${expiryDate.toUTCString()}; SameSite=Lax`;
};

/**
 * Clear admin token
 */
export const clearAdminToken = () => {
  if (typeof window === 'undefined') return;
  
  localStorage.removeItem('adminToken');
  localStorage.removeItem('adminTokenExpiry');
  localStorage.removeItem('adminUser');
  // Clear cookie
  document.cookie = "adminToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
};

/**
 * Check if token is valid
 */
export const isTokenValid = () => {
  if (typeof window === 'undefined') return false;
  
  const token = localStorage.getItem('adminToken');
  if (!token) return false;
  
  // Check if token has expired
  const expiry = localStorage.getItem('adminTokenExpiry');
  if (expiry) {
    const expiryTime = parseInt(expiry);
    if (Date.now() > expiryTime) {
      clearAdminToken();
      return false;
    }
  }
  
  return true;
};

/**
 * Get remaining time in seconds
 */
export const getTokenRemainingTime = () => {
  if (typeof window === 'undefined') return 0;
  
  const expiry = localStorage.getItem('adminTokenExpiry');
  if (!expiry) return 0;
  
  const remaining = parseInt(expiry) - Date.now();
  return Math.max(0, Math.floor(remaining / 1000));
};

/**
 * Refresh admin token
 */
export const refreshAdminToken = async () => {
  try {
    const response = await apiClient.post('/refresh');
    const { token } = response.data;
    
    if (token) {
      setAdminToken(token);
      return { success: true, message: 'Token refreshed successfully' };
    }
    
    return { success: false, message: 'No token received' };
  } catch (error) {
    console.error('Token refresh error:', error);
    return { success: false, message: error.message || 'Failed to refresh token' };
  }
};

/**
 * Set up auth state listener (for compatibility)
 * Note: This checks auth state synchronously from localStorage
 */
export const onAuthStateChange = (callback) => {
  if (typeof window === 'undefined') return () => {};
  
  // Check auth state immediately
  const user = getCurrentUser();
  callback(user ? { ...user, getIdToken: () => Promise.resolve(getAdminTokenSync()) } : null);
  
  // Return a cleanup function
  return () => {};
};

// Legacy compatibility functions
export const initializeActivityManager = () => {
  console.log('Activity manager initialized');
};

export const getActivityManager = () => {
  return null;
};
