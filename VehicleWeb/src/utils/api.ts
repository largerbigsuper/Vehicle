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

  private getAuthHeaders(): HeadersInit {
    const token = localStorage.getItem('access_token');
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
  }

  private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    const data = await response.json();
    
    if (!response.ok || !data.success) {
      throw new Error(data.message || `HTTP error! status: ${response.status}`);
    }
    
    return data;
  }

  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });
    
    return this.handleResponse<T>(response);
  }

  async post<T>(endpoint: string, data: any): Promise<ApiResponse<T>> {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    
    return this.handleResponse<T>(response);
  }

  async put<T>(endpoint: string, data: any): Promise<ApiResponse<T>> {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    
    return this.handleResponse<T>(response);
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
    });
    
    return this.handleResponse<T>(response);
  }


}

export const apiClient = new ApiClient(API_BASE_URL);

export const authApi = {
  login: (credentials: { username: string; password: string }) =>
    apiClient.post('/auth/login', credentials),
  
  register: (userData: { username: string; email: string; password: string }) =>
    apiClient.post('/auth/register', userData),
  
  getCurrentUser: () =>
    apiClient.get('/auth/me'),
  
  refreshToken: (refreshToken: string) =>
    apiClient.post('/auth/refresh', { refresh_token: refreshToken }),
  
  logout: () =>
    apiClient.post('/auth/logout', {}),
};

// Vehicle API
export const vehicleApi = {
  // 公开接口
  getPublishedVehicles: (params?: any) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(`/vehicles/published${query ? `?${query}` : ''}`);
  },
  
  getVehicleDetail: (id: string) =>
    apiClient.get(`/vehicles/${id}/public`),
  
  getRecommendedVehicles: (limit = 10) =>
    apiClient.get(`/vehicles/recommended?limit=${limit}`),
  
  getTopVehicles: (limit = 10) =>
    apiClient.get(`/vehicles/top?limit=${limit}`),
  
  getPopularVehicles: (limit = 10) =>
    apiClient.get(`/vehicles/popular?limit=${limit}`),
  
  getBrands: () =>
    apiClient.get('/vehicles/brands'),
  
  getCategories: () =>
    apiClient.get('/vehicles/categories'),
  
  // 互动接口
  likeVehicle: (id: string) =>
    apiClient.post(`/vehicles/${id}/like`, {}),
  
  shareVehicle: (id: string) =>
    apiClient.post(`/vehicles/${id}/share`, {}),
  
  favoriteVehicle: (id: string) =>
    apiClient.post(`/vehicles/${id}/favorite`, {}),
  
  getVehicleStats: (id: string) =>
    apiClient.get(`/vehicles/${id}/stats`),
  
  // 管理接口（需要权限）
  createVehicle: (data: any) =>
    apiClient.post('/vehicles/', data),
  
  updateVehicle: (id: string, data: any) =>
    apiClient.put(`/vehicles/${id}`, data),
  
  deleteVehicle: (id: string) =>
    apiClient.delete(`/vehicles/${id}`),
  
  publishVehicle: (id: string) =>
    apiClient.post(`/vehicles/${id}/publish`, {}),
  
  unpublishVehicle: (id: string) =>
    apiClient.post(`/vehicles/${id}/unpublish`, {}),
  
  approveVehicle: (id: string, reason?: string) =>
    apiClient.post(`/vehicles/${id}/approve`, { reason }),
  
  rejectVehicle: (id: string, reason: string) =>
    apiClient.post(`/vehicles/${id}/reject`, { reason }),
};

// User Management API
export const userApi = {
  getUsers: (params?: any) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(`/users/${query ? `?${query}` : ''}`);
  },
  
  getUser: (id: string) =>
    apiClient.get(`/users/${id}`),
  
  getUserById: (id: string) =>
    apiClient.get(`/users/${id}`),
  
  createUser: (data: any) =>
    apiClient.post('/users', data),
  
  updateUser: (id: string, data: any) =>
    apiClient.put(`/users/${id}`, data),
  
  deleteUser: (id: string) =>
    apiClient.delete(`/users/${id}`),
  
  updateUserStatus: (id: string, status: string) =>
    apiClient.put(`/users/${id}/status`, { status }),
  
  resetUserPassword: (id: string) =>
    apiClient.post(`/users/${id}/reset-password`, {}),
  
  assignUserRole: (userId: string, roleName: string) =>
    apiClient.post(`/users/${userId}/roles/${roleName}`, {}),
  
  removeUserRole: (userId: string, roleName: string) =>
    apiClient.delete(`/users/${userId}/roles/${roleName}`),
  
  getUserRoles: (userId: string) =>
    apiClient.get(`/users/${userId}/roles`),
};

// Role Management API
export const roleApi = {
  getRoles: () =>
    apiClient.get('/roles/'),
  
  getRoleById: (id: string) =>
    apiClient.get(`/roles/${id}`),
  
  createRole: (data: any) =>
    apiClient.post('/roles', data),
  
  updateRole: (id: string, data: any) =>
    apiClient.put(`/roles/${id}`, data),
  
  deleteRole: (id: string) =>
    apiClient.delete(`/roles/${id}`),
  
  getPermissions: () =>
    apiClient.get('/permissions/'),
  
  assignRoleToUser: (userId: string, roleId: string) =>
    apiClient.post(`/users/${userId}/roles`, { role_id: roleId }),
  
  removeRoleFromUser: (userId: string, roleId: string) =>
    apiClient.delete(`/users/${userId}/roles/${roleId}`),
  
  createPermission: (data: any) =>
    apiClient.post('/permissions/', data),
  
  updatePermission: (id: string, data: any) =>
    apiClient.put(`/permissions/${id}`, data),
  
  deletePermission: (id: string) =>
    apiClient.delete(`/permissions/${id}`),
  
  getPermissionById: (id: string) =>
    apiClient.get(`/permissions/${id}`),
  
  createPermissionsBatch: (permissions: any[]) =>
    apiClient.post('/permissions/batch', { permissions }),
};

// Brand Management API
export const brandApi = {
  getBrands: (params?: any) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(`/brands${query ? `?${query}` : ''}`);
  },
  
  getBrand: (id: string) =>
    apiClient.get(`/brands/${id}`),
  
  createBrand: (data: any) =>
    apiClient.post('/brands', data),
  
  updateBrand: (id: string, data: any) =>
    apiClient.put(`/brands/${id}`, data),
  
  deleteBrand: (id: string) =>
    apiClient.delete(`/brands/${id}`),
};

// Article Management API
export const articleApi = {
  getArticles: (params?: any) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(`/articles/${query ? `?${query}` : ''}`);
  },
  
  getArticle: (id: string) =>
    apiClient.get(`/articles/${id}`),
  
  createArticle: (data: any) =>
    apiClient.post('/articles/', data),
  
  updateArticle: (id: string, data: any) =>
    apiClient.put(`/articles/${id}`, data),
  
  deleteArticle: (id: string) =>
    apiClient.delete(`/articles/${id}`),
  
  updateArticleStatus: (id: string, status: string) =>
    apiClient.put(`/articles/${id}/status`, { publish_status: status }),
  
  toggleArticleTop: (id: string, isTop: boolean) =>
    apiClient.put(`/articles/${id}`, { is_top: isTop }),
  
  toggleArticleRecommend: (id: string, isRecommended: boolean) =>
    apiClient.put(`/articles/${id}`, { is_recommended: isRecommended }),
  
  getCategories: () =>
    apiClient.get('/articles/categories'),
  
  getLatestNews: (limit = 10) =>
    apiClient.get(`/news/latest/?limit=${limit}`),
};

// File Upload API
export const uploadApi = {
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