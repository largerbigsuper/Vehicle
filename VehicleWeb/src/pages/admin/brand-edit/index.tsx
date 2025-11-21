import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import AdminLayout from '../../../components/AdminLayout';
import Toast from '../../../components/Toast';
import RichTextEditor from '../../../components/RichTextEditor';
import { useToast } from '../../../hooks/useToast';

interface BrandFormData {
  name: string;
  display_name: string;
  description: string;
  country: string;
  website: string;
  logo_url: string;
}

const BrandEditPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const { toast, showToast, hideToast } = useToast();
  const [formData, setFormData] = useState<BrandFormData>({
    name: '',
    display_name: '',
    description: '',
    country: 'china',
    website: '',
    logo_url: ''
  });

  const brandId = searchParams.get('id');
  const isEdit = !!brandId;

  // API基础URL
  const API_BASE_URL = 'http://localhost:8000/api/v1';
  
  // 获取认证token
  const getAuthToken = () => {
    return localStorage.getItem('access_token');
  };
  
  // API请求封装
  const apiRequest = async (url: string, options: RequestInit = {}) => {
    const token = getAuthToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers,
    };
    
    const response = await fetch(`${API_BASE_URL}${url}`, {
      ...options,
      headers,
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: '请求失败' }));
      throw new Error(error.detail || '请求失败');
    }
    
    return response.json();
  };

  // 获取品牌详情
  const fetchBrandDetail = async (id: string) => {
    try {
      setLoading(true);
      const response = await apiRequest(`/brands/${id}`);
      const brand = response.data;
      setFormData({
        name: brand.name,
        display_name: brand.display_name,
        description: brand.description || '',
        country: brand.country || 'china',
        website: brand.website || '',
        logo_url: brand.logo_url || ''
      });
    } catch (error: any) {
      console.error('获取品牌详情失败:', error);
      showToast(error.message || '获取品牌详情失败 😔', 'error');
    } finally {
      setLoading(false);
    }
  };

  // 上传图片
  const handleImageUpload = async (file: File) => {
    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('file', file);
      
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/oss/image`, {
        method: 'POST',
        headers: {
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        body: formData
      });
      
      if (!response.ok) {
        throw new Error('上传失败');
      }
      
      const result = await response.json();
      const imageUrl = `${API_BASE_URL.replace('/api/v1', '')}${result.data.url}`;
      setFormData({...formData, logo_url: imageUrl});
      showToast('图片上传成功 ✨', 'success');
    } catch (error: any) {
      console.error('上传图片失败:', error);
      showToast(error.message || '上传图片失败 😔', 'error');
    } finally {
      setUploading(false);
    }
  };
  
  // 处理文件选择
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // 检查文件类型
      if (!file.type.startsWith('image/')) {
        showToast('请选择图片文件 🖼️', 'error');
        return;
      }
      
      // 检查文件大小 (5MB)
      if (file.size > 5 * 1024 * 1024) {
        showToast('图片大小不能超过5MB 📁', 'error');
        return;
      }
      
      handleImageUpload(file);
    }
  };

  // 保存品牌
  const handleSave = async () => {
    if (!formData.name || !formData.display_name) {
      showToast('请填写品牌标识和显示名称 ✍️', 'error');
      return;
    }

    try {
      setSaving(true);
      
      if (isEdit) {
        await apiRequest(`/brands/${brandId}`, {
          method: 'PUT',
          body: JSON.stringify(formData)
        });
        showToast('品牌更新成功 ✨', 'success');
      } else {
        await apiRequest('/brands', {
          method: 'POST',
          body: JSON.stringify(formData)
        });
        showToast('品牌创建成功 ✨', 'success');
      }
      
      navigate('/admin/brand-manage');
    } catch (error: any) {
      console.error('保存品牌失败:', error);
      showToast(error.message || '保存品牌失败 😔', 'error');
    } finally {
      setSaving(false);
    }
  };

  // 初始化数据
  useEffect(() => {
    if (isEdit && brandId) {
      fetchBrandDetail(brandId);
    }
  }, [isEdit, brandId]);

  // 设置页面标题
  useEffect(() => {
    const originalTitle = document.title;
    document.title = `${isEdit ? '编辑' : '添加'}品牌 - 懂摩帝`;
    return () => { document.title = originalTitle; };
  }, [isEdit]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <span className="ml-3 text-text-secondary">加载中...</span>
      </div>
    );
  }

  return (
    <AdminLayout>
      <div className="p-6">
        {/* 页面头部 */}
      <div className="bg-gradient-to-r from-cyan-600 to-blue-600 rounded-xl p-6 mb-6 text-white shadow-lg">
        <nav className="text-sm text-cyan-100 mb-4">
          <Link to="/admin/dashboard" className="hover:text-white transition-colors">管理后台</Link>
          <span className="mx-2">/</span>
          <Link to="/admin/brand-manage" className="hover:text-white transition-colors">品牌管理</Link>
          <span className="mx-2">/</span>
          <span className="text-white">{isEdit ? '编辑品牌' : '添加品牌'}</span>
        </nav>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">{isEdit ? '编辑品牌' : '添加品牌'}</h1>
            <p className="text-cyan-100">管理品牌基本信息</p>
          </div>
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => navigate('/admin/brand-manage')}
              className="bg-white text-cyan-600 px-4 py-2 rounded-lg font-semibold hover:bg-cyan-50 transition-all"
            >
              返回列表
            </button>
            <i className="fas fa-tag text-4xl opacity-20"></i>
          </div>
        </div>
      </div>

        {/* 表单区域 */}
        <div className="bg-white rounded-xl shadow-card p-8">
          <div className="max-w-2xl mx-auto">
            <div className="space-y-6">
              {/* 品牌标识 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  品牌标识 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="英文标识，如: xiaomi"
                />
                <p className="text-sm text-gray-500 mt-1">用于系统内部识别的唯一标识</p>
              </div>

              {/* 显示名称 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  显示名称 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.display_name}
                  onChange={(e) => setFormData({...formData, display_name: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="中文名称，如: 小米"
                />
              </div>

              {/* 品牌描述 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">品牌描述</label>
                <RichTextEditor
                  value={formData.description}
                  onChange={(value) => setFormData({...formData, description: value})}
                  placeholder="品牌简介和特色..."
                />
              </div>

              {/* 所在国家 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">所在国家</label>
                <select
                  value={formData.country}
                  onChange={(e) => setFormData({...formData, country: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="china">中国</option>
                  <option value="taiwan">台湾</option>
                  <option value="italy">意大利</option>
                  <option value="usa">美国</option>
                  <option value="japan">日本</option>
                  <option value="germany">德国</option>
                </select>
              </div>

              {/* 官方网站 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">官方网站</label>
                <input
                  type="url"
                  value={formData.website}
                  onChange={(e) => setFormData({...formData, website: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="https://www.example.com"
                />
              </div>

              {/* 品牌Logo */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">品牌Logo</label>
                <div className="space-y-4">
                  {/* 图片上传 */}
                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                      id="logo-upload"
                      disabled={uploading}
                    />
                    <label
                      htmlFor="logo-upload"
                      className={`inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 ${
                        uploading ? 'opacity-50 cursor-not-allowed' : ''
                      }`}
                    >
                      <i className="fas fa-upload mr-2"></i>
                      {uploading ? '上传中...' : '上传图片'}
                    </label>
                    <p className="text-sm text-gray-500 mt-1">支持 JPG、PNG、GIF 格式，最大 5MB</p>
                  </div>
                  
                  {/* URL输入 */}
                  <div>
                    <input
                      type="url"
                      value={formData.logo_url}
                      onChange={(e) => setFormData({...formData, logo_url: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="或者输入图片URL"
                    />
                  </div>
                  
                  {/* 图片预览 */}
                  {formData.logo_url && (
                    <div className="flex items-center space-x-4">
                      <img 
                        src={formData.logo_url} 
                        alt="Logo预览" 
                        className="w-20 h-20 object-cover rounded-lg border"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setFormData({...formData, logo_url: ''})}
                        className="text-red-500 hover:text-red-700 text-sm"
                      >
                        <i className="fas fa-trash mr-1"></i>删除
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 操作按钮 */}
            <div className="flex justify-end space-x-4 mt-8 pt-6 border-t">
              <button
                onClick={() => navigate('/admin/brand-manage')}
                className="px-6 py-3 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                disabled={saving}
              >
                取消
              </button>
              <button
                onClick={handleSave}
                className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-secondary disabled:opacity-50"
                disabled={saving}
              >
                {saving ? '保存中...' : (isEdit ? '更新品牌' : '创建品牌')}
              </button>
            </div>
          </div>
        </div>
        
        {/* Toast 提示 */}
        <Toast 
          message={toast.message}
          type={toast.type}
          show={toast.show}
          onClose={hideToast}
        />
      </div>
    </AdminLayout>
  );
};

export default BrandEditPage;