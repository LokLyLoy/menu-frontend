// API Client for REST API at http://127.0.0.1:5000
import axios from 'axios';

// Base API URL
const API_BASE_URL = 'https://menu-backend-xi.vercel.app';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds timeout
});

// Request interceptor (for adding auth tokens)
apiClient.interceptors.request.use(
  (config) => {
    // Add auth token to requests if available
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('adminToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle common errors
    if (error.response) {
      // Server responded with error status
      console.error('API Error:', error.response.status, error.response.data);
    } else if (error.request) {
      // Request made but no response received
      console.error('API Error: No response received', error.request);
    } else {
      // Error in request setup
      console.error('API Error:', error.message);
    }
    return Promise.reject(error);
  }
);

// ==================== CATEGORY OPERATIONS ====================

/**
 * Get all categories
 * GET /category/list
 */
export const getCategories = async () => {
  try {
    const response = await apiClient.get('/category/list');
    return response.data;
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw error;
  }
};

/**
 * Get a single category by ID
 * GET /category/<int:id>
 */
export const getCategory = async (id) => {
  try {
    const response = await apiClient.get(`/category/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching category ${id}:`, error);
    throw error;
  }
};

/**
 * Create a new category
 * POST /category/create
 */
export const createCategory = async (categoryData) => {
  try {
    const response = await apiClient.post('/category/create', categoryData);
    return response.data;
  } catch (error) {
    console.error('Error creating category:', error);
    throw error;
  }
};

/**
 * Update a category
 * PUT /category/update/<int:id>
 */
export const updateCategory = async (id, categoryData) => {
  try {
    const response = await apiClient.put(`/category/update/${id}`, categoryData);
    return response.data;
  } catch (error) {
    console.error(`Error updating category ${id}:`, error);
    throw error;
  }
};

/**
 * Delete a category
 * DELETE /category/delete/<int:id>
 */
export const deleteCategory = async (id) => {
  try {
    const response = await apiClient.delete(`/category/delete/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting category ${id}:`, error);
    throw error;
  }
};

// ==================== SERVICE OPERATIONS ====================

/**
 * Get all services
 * GET /service/list
 */
export const getServices = async () => {
  try {
    const response = await apiClient.get('/service/list');
    return response.data;
  } catch (error) {
    console.error('Error fetching services:', error);
    throw error;
  }
};

/**
 * Get a single service by ID
 * GET /service/<int:id>
 */
export const getService = async (id) => {
  try {
    const response = await apiClient.get(`/service/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching service ${id}:`, error);
    throw error;
  }
};

/**
 * Create a new service
 * POST /service/create
 */
export const createService = async (serviceData) => {
  try {
    const response = await apiClient.post('/service/create', serviceData);
    return response.data;
  } catch (error) {
    console.error('Error creating service:', error);
    throw error;
  }
};

/**
 * Update a service
 * PUT /service/update/<int:id>
 */
export const updateService = async (id, serviceData) => {
  try {
    const response = await apiClient.put(`/service/update/${id}`, serviceData);
    return response.data;
  } catch (error) {
    console.error(`Error updating service ${id}:`, error);
    throw error;
  }
};

/**
 * Delete a service
 * DELETE /service/delete/<int:id>
 */
export const deleteService = async (id) => {
  try {
    const response = await apiClient.delete(`/service/delete/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting service ${id}:`, error);
    throw error;
  }
};

// ==================== USER OPERATIONS ====================

/**
 * Get all users
 * GET /user/list
 */
export const getUsers = async () => {
  try {
    const response = await apiClient.get('/user/list');
    return response.data;
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
};

/**
 * Get a single user by ID
 * GET /user/<int:user_id>
 */
export const getUser = async (userId) => {
  try {
    const response = await apiClient.get(`/user/${userId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching user ${userId}:`, error);
    throw error;
  }
};

/**
 * Create a new user
 * POST /user/create
 */
export const createUser = async (userData) => {
  try {
    const response = await apiClient.post('/user/create', userData);
    return response.data;
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
};

/**
 * Update a user
 * PUT /user/update/<int:user_id>
 */
export const updateUser = async (userId, userData) => {
  try {
    const response = await apiClient.put(`/user/update/${userId}`, userData);
    return response.data;
  } catch (error) {
    console.error(`Error updating user ${userId}:`, error);
    throw error;
  }
};

/**
 * Delete a user
 * DELETE /user/delete/<int:user_id>
 */
export const deleteUser = async (userId) => {
  try {
    const response = await apiClient.delete(`/user/delete/${userId}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting user ${userId}:`, error);
    throw error;
  }
};

// ==================== STATIC FILES ====================

/**
 * Get static file
 * GET /static/<path:filename>
 */
export const getStaticFile = async (filename) => {
  try {
    const response = await apiClient.get(`/static/${filename}`, {
      responseType: 'blob', // For binary files like images
    });
    return response.data;
  } catch (error) {
    console.error(`Error fetching static file ${filename}:`, error);
    throw error;
  }
};

/**
 * Get static file URL (helper function)
 * Returns the full URL to a static file
 */
export const getStaticFileURL = (filename) => {
  return `${API_BASE_URL}/static/${filename}`;
};

// ==================== EXPORT DEFAULT ====================

// Export the axios instance for custom requests if needed
export default apiClient;

// Export API base URL for reference
export { API_BASE_URL };

