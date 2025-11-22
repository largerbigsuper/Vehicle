const API_BASE_URL = 'http://localhost:8000/api/v1';

interface ApiResponse<T = any> {
  success: boolean;
  code: number;
  message: string;
  data: T;
  timestamp: string;
  request_id: string;
}

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private getAuthHeaders(requireAuth: boolean = false): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json'
    };
    
    if (requireAuth) {
      const token = localStorage.getItem('access_token');
      if (!token) {
        throw new Error('Authentication required but no token found');
      }
      headers['Authorization'] = `Bearer ${token}`;
    } else {
      const token = localStorage.getItem('access_token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }
    
    return headers;
  }

  private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    const data = await response.json();
    
    if (!response.ok || !data.success) {
      throw new Error(data.message || `HTTP error! status: ${response.status}`);
    }
    
    return data;
  }

  async get<T>(endpoint: string, requireAuth: boolean = false): Promise<ApiResponse<T>> {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'GET',
      headers: this.getAuthHeaders(requireAuth),
    });
    
    return this.handleResponse<T>(response);
  }

  async post<T>(endpoint: string, data: any, requireAuth: boolean = false): Promise<ApiResponse<T>> {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'POST',
      headers: this.getAuthHeaders(requireAuth),
      body: JSON.stringify(data),
    });
    
    return this.handleResponse<T>(response);
  }

  async put<T>(endpoint: string, data: any, requireAuth: boolean = true): Promise<ApiResponse<T>> {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(requireAuth),
      body: JSON.stringify(data),
    });
    
    return this.handleResponse<T>(response);
  }

  async delete<T>(endpoint: string, requireAuth: boolean = true): Promise<ApiResponse<T>> {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(requireAuth),
    });
    
    return this.handleResponse<T>(response);
  }


}

export const apiClient = new ApiClient(API_BASE_URL);

export const authApi = {
  // 公开接口
  login: (credentials: { username: string; password: string }) =>
    apiClient.post('/auth/login', credentials, false),
  
  register: (userData: { username: string; email: string; password: string }) =>
    apiClient.post('/auth/register', userData, false),
  
  refreshToken: (refreshToken: string) =>
    apiClient.post('/auth/refresh', { refresh_token: refreshToken }, false),
  
  // 需要登录的接口
  getCurrentUser: () =>
    apiClient.get('/auth/me', true),
  
  logout: () =>
    apiClient.post('/auth/logout', {}, true),
};

// Vehicle API
export const vehicleApi = {
  // 公开接口（无需登录）
  getPublishedVehicles: (params?: any) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(`/vehicles/published${query ? `?${query}` : ''}`, false);
  },
  
  getVehicleDetail: (id: string) =>
    apiClient.get(`/vehicles/${id}/public`, false),
  
  getRecommendedVehicles: (limit = 10) =>
    apiClient.get(`/vehicles/recommended?limit=${limit}`, false),
  
  getTopVehicles: (limit = 10) =>
    apiClient.get(`/vehicles/top?limit=${limit}`, false),
  
  getPopularVehicles: (limit = 10) =>
    apiClient.get(`/vehicles/popular?limit=${limit}`, false),
  
  getBrands: () =>
    apiClient.get('/vehicles/brands', false),
  
  getCategories: () =>
    apiClient.get('/vehicles/categories', false),
  
  getVehicleStats: (id: string) =>
    apiClient.get(`/vehicles/${id}/stats`, false),
  
  // 互动接口（需要登录）
  likeVehicle: (id: string) =>
    apiClient.post(`/vehicles/${id}/like`, {}, true),
  
  shareVehicle: (id: string) =>
    apiClient.post(`/vehicles/${id}/share`, {}, true),
  
  favoriteVehicle: (id: string) =>
    apiClient.post(`/vehicles/${id}/favorite`, {}, true),
  
  // 管理接口（需要权限）
  createVehicle: (data: any) =>
    apiClient.post('/vehicles/', data, true),
  
  updateVehicle: (id: string, data: any) =>
    apiClient.put(`/vehicles/${id}`, data, true),
  
  deleteVehicle: (id: string) =>
    apiClient.delete(`/vehicles/${id}`, true),
  
  publishVehicle: (id: string) =>
    apiClient.post(`/vehicles/${id}/publish`, {}, true),
  
  unpublishVehicle: (id: string) =>
    apiClient.post(`/vehicles/${id}/unpublish`, {}, true),
  
  approveVehicle: (id: string, reason?: string) =>
    apiClient.post(`/vehicles/${id}/approve`, { reason }, true),
  
  rejectVehicle: (id: string, reason: string) =>
    apiClient.post(`/vehicles/${id}/reject`, { reason }, true),
};

// User Management API
export const userApi = {
  // 用户个人接口（需要登录）
  updateProfile: (data: any) =>
    apiClient.put('/users/me', data, true),
  
  // 管理接口（需要权限）
  getUsers: (params?: any) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(`/users/${query ? `?${query}` : ''}`, true);
  },
  
  getUser: (id: string) =>
    apiClient.get(`/users/${id}`, true),
  
  getUserById: (id: string) =>
    apiClient.get(`/users/${id}`, true),
  
  createUser: (data: any) =>
    apiClient.post('/users', data, true),
  
  updateUser: (id: string, data: any) =>
    apiClient.put(`/users/${id}`, data, true),
  
  deleteUser: (id: string) =>
    apiClient.delete(`/users/${id}`, true),
  
  updateUserStatus: (id: string, status: string) =>
    apiClient.put(`/users/${id}/status`, { status }, true),
  
  resetUserPassword: (id: string) =>
    apiClient.post(`/users/${id}/reset-password`, {}, true),
  
  assignUserRole: (userId: string, roleName: string) =>
    apiClient.post(`/users/${userId}/roles/${roleName}`, {}, true),
  
  removeUserRole: (userId: string, roleName: string) =>
    apiClient.delete(`/users/${userId}/roles/${roleName}`, true),
  
  getUserRoles: (userId: string) =>
    apiClient.get(`/users/${userId}/roles`, true),
};

// Role Management API
export const roleApi = {
  // 管理接口（需要权限）
  getRoles: () =>
    apiClient.get('/roles/', true),
  
  getRoleById: (id: string) =>
    apiClient.get(`/roles/${id}`, true),
  
  createRole: (data: any) =>
    apiClient.post('/roles', data, true),
  
  updateRole: (id: string, data: any) =>
    apiClient.put(`/roles/${id}`, data, true),
  
  deleteRole: (id: string) =>
    apiClient.delete(`/roles/${id}`, true),
  
  getPermissions: () =>
    apiClient.get('/permissions/', true),
  
  assignRoleToUser: (userId: string, roleId: string) =>
    apiClient.post(`/users/${userId}/roles`, { role_id: roleId }, true),
  
  removeRoleFromUser: (userId: string, roleId: string) =>
    apiClient.delete(`/users/${userId}/roles/${roleId}`, true),
  
  createPermission: (data: any) =>
    apiClient.post('/permissions/', data, true),
  
  updatePermission: (id: string, data: any) =>
    apiClient.put(`/permissions/${id}`, data, true),
  
  deletePermission: (id: string) =>
    apiClient.delete(`/permissions/${id}`, true),
  
  getPermissionById: (id: string) =>
    apiClient.get(`/permissions/${id}`, true),
  
  createPermissionsBatch: (permissions: any[]) =>
    apiClient.post('/permissions/batch', { permissions }, true),
};

// Brand Management API
export const brandApi = {
  // 公开接口（无需登录）
  getBrands: (params?: any) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(`/brands${query ? `?${query}` : ''}`, false);
  },
  
  getBrand: (id: string) =>
    apiClient.get(`/brands/${id}`, false),
  
  getBrandById: (id: string) =>
    apiClient.get(`/brands/${id}`, false),
  
  // 管理接口（需要权限）
  createBrand: (data: any) =>
    apiClient.post('/brands', data, true),
  
  updateBrand: (id: string, data: any) =>
    apiClient.put(`/brands/${id}`, data, true),
  
  deleteBrand: (id: string) =>
    apiClient.delete(`/brands/${id}`, true),
};

// Article Management API
export const articleApi = {
  // 公开接口（无需登录）
  getCategories: (articleType?: string) => {
    const query = articleType ? `?article_type=${articleType}` : '';
    return apiClient.get(`/articles/categories${query}`, false);
  },
  
  getArticles: (articleType: string, params?: any) => {
    const query = new URLSearchParams({ ...params, article_type: articleType }).toString();
    return apiClient.get(`/articles/${articleType}?${query}`, false);
  },
  
  getArticleById: (id: string) =>
    apiClient.get(`/articles/${id}`, false),
  
  getLatestNews: (limit = 10) =>
    apiClient.get(`/news/latest/?limit=${limit}`, false),
  
  getPublishedArticles: (params?: any) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(`/articles/published${query ? `?${query}` : ''}`, false);
  },
  
  getArticleDetail: (id: string) =>
    apiClient.get(`/articles/${id}/public`, false),
  
  getFeaturedModifications: (limit = 10) =>
    apiClient.get(`/modification/featured/?limit=${limit}`, false),
  
  // 管理接口（需要权限）
  getAllArticles: (params?: any) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(`/articles/${query ? `?${query}` : ''}`, true);
  },
  
  createArticle: (data: any) =>
    apiClient.post('/articles/', data, true),
  
  updateArticle: (id: string, data: any) =>
    apiClient.put(`/articles/${id}`, data, true),
  
  deleteArticle: (id: string) =>
    apiClient.delete(`/articles/${id}`, true),
  
  updateArticleStatus: (id: string, status: string) =>
    apiClient.put(`/articles/${id}/status`, { publish_status: status }, true),
  
  toggleArticleTop: (id: string, isTop: boolean) =>
    apiClient.put(`/articles/${id}`, { is_top: isTop }, true),
  
  toggleArticleRecommend: (id: string, isRecommended: boolean) =>
    apiClient.put(`/articles/${id}`, { is_recommended: isRecommended }, true),
};

// Second Hand API
export const secondHandApi = {
  // 公开接口（无需登录）
  getSecondHandList: (params?: any) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(`/second-hand${query ? `?${query}` : ''}`, false);
  },
  
  getSecondHandDetail: (id: string) =>
    apiClient.get(`/second-hand/${id}`, false),
  
  getFeaturedSecondHand: (limit = 10) =>
    apiClient.get(`/second-hand/featured?limit=${limit}`, false),
  
  // 需要登录的接口
  publishSecondHand: (data: any) =>
    apiClient.post('/second-hand', data, true),
  
  updateSecondHand: (id: string, data: any) =>
    apiClient.put(`/second-hand/${id}`, data, true),
  
  deleteSecondHand: (id: string) =>
    apiClient.delete(`/second-hand/${id}`, true),
  
  getMySecondHand: () =>
    apiClient.get('/second-hand/my', true),
};

// Maintenance API
export const maintenanceApi = {
  // 公开接口
  getMaintenanceGuides: (params?: any) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(`/maintenance${query ? `?${query}` : ''}`, false);
  },
  
  getMaintenanceDetail: (id: string) =>
    apiClient.get(`/maintenance/${id}`, false),
  
  getFeaturedMaintenance: (limit = 10) =>
    apiClient.get(`/maintenance/featured?limit=${limit}`, false),
};

// Modification API
export const modificationApi = {
  // 公开接口
  getModifications: (params?: any) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(`/modification${query ? `?${query}` : ''}`, false);
  },
  
  getModificationDetail: (id: string) =>
    apiClient.get(`/modification/${id}`, false),
  
  getFeaturedModifications: (limit = 10) =>
    apiClient.get(`/modification/featured?limit=${limit}`, false),
};

// Compare API
export const compareApi = {
  // 公开接口
  compareVehicles: (vehicleIds: string[]) =>
    apiClient.post('/vehicles/compare', { vehicle_ids: vehicleIds }, false),
  
  getCompareHistory: () =>
    apiClient.get('/vehicles/compare/history', true),
};

// Search API
export const searchApi = {
  // 公开接口
  globalSearch: (query: string, params?: any) => {
    const searchParams = new URLSearchParams({ q: query, ...params }).toString();
    return apiClient.get(`/search?${searchParams}`, false);
  },
  
  searchVehicles: (query: string, params?: any) => {
    const searchParams = new URLSearchParams({ q: query, ...params }).toString();
    return apiClient.get(`/search/vehicles?${searchParams}`, false);
  },
  
  searchArticles: (query: string, params?: any) => {
    const searchParams = new URLSearchParams({ q: query, ...params }).toString();
    return apiClient.get(`/search/articles?${searchParams}`, false);
  },
  
  getSearchSuggestions: (query: string) =>
    apiClient.get(`/search/suggestions?q=${query}`, false),
};

// User Center API
export const userCenterApi = {
  // 需要登录的接口
  getUserProfile: () =>
    apiClient.get('/user/profile', true),
  
  updateUserProfile: (data: any) =>
    apiClient.put('/user/profile', data, true),
  
  getUserFavorites: (type?: string) => {
    const query = type ? `?type=${type}` : '';
    return apiClient.get(`/user/favorites${query}`, true);
  },
  
  getUserHistory: (type?: string) => {
    const query = type ? `?type=${type}` : '';
    return apiClient.get(`/user/history${query}`, true);
  },
  
  changePassword: (data: { old_password: string; new_password: string }) =>
    apiClient.put('/user/password', data, true),
};

// Statistics API
export const statsApi = {
  // 管理接口
  getUsersCount: () =>
    apiClient.get('/stats/users/count', true),
  
  getVehiclesCount: () =>
    apiClient.get('/stats/vehicles/count', true),
  
  getArticlesCount: () =>
    apiClient.get('/stats/articles/count', true),
  
  getBrandsCount: () =>
    apiClient.get('/stats/brands/count', true),
};

// File Upload API
export const uploadApi = {
  uploadFile: (file: File, fileTypes: string = 'image') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('file_types', fileTypes);
    
    return fetch(`${API_BASE_URL}/oss/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`
      },
      body: formData
    }).then(response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    });
  },
  
  uploadAvatar: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('file_types', 'image');
    
    return fetch(`${API_BASE_URL}/oss/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`
      },
      body: formData
    }).then(response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    });
  },
  
  uploadImage: (file: File, fileTypes: string = 'image') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('file_types', fileTypes);
    
    
    return fetch(`${API_BASE_URL}/oss/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`
      },
      body: formData
    }).then(response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    });
  }
};

export default apiClient;