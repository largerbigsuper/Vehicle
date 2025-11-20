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

export default apiClient;