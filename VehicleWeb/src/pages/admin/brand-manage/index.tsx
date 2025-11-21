import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AdminLayout from '../../../components/AdminLayout';
import { Brand } from '../../p-brand/types';
import ConfirmDialog from '../../../components/ConfirmDialog';
import { useConfirm } from '../../../hooks/useConfirm';
import Toast from '../../../components/Toast';
import { useToast } from '../../../hooks/useToast';

const BrandManagePage: React.FC = () => {
  const navigate = useNavigate();
  const { confirmState, confirm } = useConfirm();
  const { toast, showToast, hideToast } = useToast();
  
  const [brandsData, setBrandsData] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [filteredBrands, setFilteredBrands] = useState<Brand[]>([]);
  const [brandSearchTerm, setBrandSearchTerm] = useState('');
  const [regionFilterValue, setRegionFilterValue] = useState('');
  const mountedRef = useRef(false);
  
  const API_BASE_URL = 'http://localhost:8000/api/v1';
  
  const apiRequest = async (url: string, options: RequestInit = {}) => {
    const token = localStorage.getItem('access_token');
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
  
  const fetchBrands = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('page', currentPage.toString());
      params.append('page_size', pageSize.toString());
      
      if (brandSearchTerm) {
        params.append('keyword', brandSearchTerm);
      }
      if (regionFilterValue) {
        params.append('country', regionFilterValue);
      }
      
      const response = await apiRequest(`/brands?${params.toString()}`);
      
      const brands = response.data.items.map((item: any) => ({
        id: item.id.toString(),
        name: item.display_name || item.name,
        logo: item.logo_url || 'https://via.placeholder.com/64',
        establishYear: 2000,
        region: item.country || 'unknown',
        type: 'both',
        modelsCount: 0,
        description: item.description || '暂无描述',
        category: '交通工具'
      }));
      
      setBrandsData(brands);
      setFilteredBrands(brands);
    } catch (error: any) {
      showToast(error.message || '获取品牌列表失败', 'error');
    } finally {
      setLoading(false);
    }
  };
  
  const handleDelete = async (brandId: string) => {
    const brand = brandsData.find(b => b.id === brandId);
    if (!brand) return;
    
    const confirmed = await confirm({
      title: '删除品牌',
      message: `确定要删除品牌 "${brand.name}" 吗？此操作不可恢复。`,
      confirmText: '删除',
      type: 'danger'
    });
    
    if (!confirmed) return;
    
    try {
      await apiRequest(`/brands/${brandId}`, { method: 'DELETE' });
      showToast('🎉 品牌删除成功', 'success');
      fetchBrands();
    } catch (error: any) {
      showToast(error.message || '删除品牌失败', 'error');
    }
  };
  
  const getRegionName = (regionCode: string): string => {
    const regionMap: Record<string, string> = {
      'china': '中国',
      'taiwan': '台湾',
      'italy': '意大利',
      'usa': '美国',
      'beijing': '北京',
      'shanghai': '上海',
      'guangdong': '广东',
      'jiangsu': '江苏',
      'zhejiang': '浙江',
      'tianjin': '天津'
    };
    return regionMap[regionCode] || regionCode;
  };
  
  useEffect(() => {
    if (mountedRef.current) return;
    mountedRef.current = true;
    document.title = '品牌管理 - 懂摩帝';
    fetchBrands();
    return () => { mountedRef.current = false; };
  }, [currentPage, pageSize]);
  
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchBrands();
      setCurrentPage(1);
    }, 300);
    
    return () => clearTimeout(timeoutId);
  }, [brandSearchTerm, regionFilterValue]);

  return (
    <AdminLayout>
      <div className="p-6">
        {/* 页面头部 */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 mb-6 text-white shadow-lg">
        <nav className="text-sm text-blue-100 mb-4">
          <Link to="/admin/dashboard" className="hover:text-white transition-colors">管理后台</Link>
          <span className="mx-2">/</span>
          <span className="text-white">品牌管理</span>
        </nav>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">品牌管理</h1>
            <p className="text-blue-100">管理电动车品牌信息，构建完整品牌生态</p>
          </div>
          <div className="flex items-center space-x-4">
            <Link
              to="/admin/brand-edit"
              className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-all flex items-center space-x-2 shadow-md hover:shadow-lg"
            >
              <i className="fas fa-plus"></i>
              <span>添加品牌</span>
            </Link>
            <i className="fas fa-tags text-4xl opacity-20"></i>
          </div>
        </div>
      </div>

        {/* 工具栏区域 */}
        <section className="bg-white rounded-xl shadow-card p-6 mb-6 animate-slide-up">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            <div className="flex-1 max-w-md">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="搜索品牌名称..." 
                  value={brandSearchTerm}
                  onChange={(e) => setBrandSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <select 
                value={regionFilterValue}
                onChange={(e) => setRegionFilterValue(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">全部地区</option>
                <option value="china">中国</option>
                <option value="taiwan">台湾</option>
                <option value="italy">意大利</option>
                <option value="usa">美国</option>
              </select>
            </div>
          </div>
        </section>

        {/* 品牌列表 */}
        <section className="mb-8 animate-slide-up">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <span className="ml-3 text-gray-600">加载中...</span>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">品牌信息</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">地区</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">描述</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredBrands.map((brand) => (
                      <tr key={brand.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-4">
                            <img 
                              src={brand.logo} 
                              alt={`${brand.name} logo`}
                              className="w-12 h-12 rounded-lg object-cover"
                            />
                            <div>
                              <div className="text-sm font-medium text-gray-900">{brand.name}</div>
                              <div className="text-sm text-gray-500">{brand.establishYear}年成立</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {getRegionName(brand.region)}
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900 max-w-xs truncate">
                            {brand.description}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm font-medium space-x-2">
                          <Link
                            to={`/admin/brand-edit?id=${brand.id}`}
                            className="text-blue-600 hover:text-blue-900 transition-colors"
                          >
                            <i className="fas fa-edit mr-1"></i>编辑
                          </Link>
                          <button
                            onClick={() => handleDelete(brand.id)}
                            className="text-red-600 hover:text-red-900 transition-colors ml-3"
                          >
                            <i className="fas fa-trash mr-1"></i>删除
                          </button>
                          <Link
                            to={`/brand-detail?brandId=${brand.id}`}
                            className="text-green-600 hover:text-green-900 transition-colors ml-3"
                          >
                            <i className="fas fa-eye mr-1"></i>查看
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>

        {/* 分页区域 */}
        <section className="flex items-center justify-between bg-white rounded-xl shadow-card p-6 animate-slide-up">
          <div className="text-sm text-gray-600">
            显示第 <span className="font-medium text-gray-900">{(currentPage - 1) * pageSize + 1}-{Math.min(currentPage * pageSize, filteredBrands.length)}</span> 条，共 <span className="font-medium text-gray-900">{filteredBrands.length}</span> 条记录
          </div>
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage <= 1}
              className="px-3 py-2 text-sm border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <i className="fas fa-chevron-left mr-1"></i>上一页
            </button>
            <span className="px-3 py-2 text-sm text-gray-600">
              第 {currentPage} 页
            </span>
            <button 
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={filteredBrands.length < pageSize}
              className="px-3 py-2 text-sm border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              下一页<i className="fas fa-chevron-right ml-1"></i>
            </button>
          </div>
        </section>
        
        <ConfirmDialog {...confirmState} />
        <Toast {...toast} onClose={hideToast} />
      </div>
    </AdminLayout>
  );
};

export default BrandManagePage;