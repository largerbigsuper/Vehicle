

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './styles.module.css';
import { Brand } from './types';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useConfirm } from '../../hooks/useConfirm';
import Toast from '../../components/Toast';
import Breadcrumb from '../../components/Breadcrumb';
import { useToast } from '../../hooks/useToast';

const BrandManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const { confirmState, confirm } = useConfirm();
  const { toast, showToast, hideToast } = useToast();
  
  // 品牌数据状态
  const [brandsData, setBrandsData] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(false);
  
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
  
  // 获取品牌列表
  const fetchBrands = async (searchParams?: {
    keyword?: string;
    country?: string;
    page?: number;
    pageSize?: number;
  }) => {
    try {
      setLoading(true);
      
      // 构建查询参数
      const params = new URLSearchParams();
      params.append('page', (searchParams?.page || currentPage).toString());
      params.append('page_size', (searchParams?.pageSize || pageSize).toString());
      
      if (searchParams?.keyword) {
        params.append('keyword', searchParams.keyword);
      }
      if (searchParams?.country && searchParams.country !== '') {
        params.append('country', searchParams.country);
      }
      
      const response = await apiRequest(`/brands?${params.toString()}`);
      
      // 转换API数据格式到前端格式
      const brands = response.data.items.map((item: any) => ({
        id: item.id.toString(),
        name: item.display_name || item.name,
        logo: item.logo_url || 'https://via.placeholder.com/64',
        establishYear: 2000, // API暂无此字段，使用默认值
        region: item.country || 'unknown',
        type: 'both', // API暂无此字段，使用默认值
        modelsCount: 0, // API暂无此字段，使用默认值
        description: item.description || '暂无描述',
        category: '交通工具'
      }));
      
      setBrandsData(brands);
      setFilteredBrands(brands); // 直接设置过滤后的数据
    } catch (error: any) {
      console.error('获取品牌列表失败:', error);
      showToast(error.message || '获取品牌列表失败', 'error');
      // API失败时设置空数据
      setBrandsData([]);
      setFilteredBrands([]);
    } finally {
      setLoading(false);
    }
  };
  


  // 初始化数据
  useEffect(() => {
    fetchBrands({
      page: 1,
      pageSize: pageSize
    });
  }, []);

  // 状态管理
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [filteredBrands, setFilteredBrands] = useState<Brand[]>([]);
  const [brandSearchTerm, setBrandSearchTerm] = useState('');
  const [regionFilterValue, setRegionFilterValue] = useState('');
  const [typeFilterValue, setTypeFilterValue] = useState('');
  const [sortFilterValue, setSortFilterValue] = useState('models-desc');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newBrandData, setNewBrandData] = useState({
    name: '',
    display_name: '',
    description: '',
    country: 'china',
    website: ''
  });


  // 设置页面标题
  useEffect(() => {
    const originalTitle = document.title;
    document.title = '品牌管理 - 懂摩帝';
    return () => { document.title = originalTitle; };
  }, []);



  // 应用筛选和排序
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchBrands({
        keyword: brandSearchTerm,
        country: regionFilterValue,
        page: 1,
        pageSize: pageSize
      });
      setCurrentPage(1);
    }, 300); // 防抖延迟300ms
    
    return () => clearTimeout(timeoutId);
  }, [brandSearchTerm, regionFilterValue, pageSize]);

  // 应用本地排序（API暂不支持排序）
  useEffect(() => {
    const sorted = applySorting([...brandsData]);
    setFilteredBrands(sorted);
  }, [brandsData, sortFilterValue, typeFilterValue]);

  // 应用排序和类型筛选
  const applySorting = (brands: Brand[]) => {
    // 先应用类型筛选
    let filtered = brands;
    if (typeFilterValue) {
      filtered = brands.filter(brand => 
        brand.type === typeFilterValue || brand.type === 'both'
      );
    }
    
    // 再应用排序
    switch (sortFilterValue) {
      case 'models-desc':
        filtered.sort((a, b) => b.modelsCount - a.modelsCount);
        break;
      case 'models-asc':
        filtered.sort((a, b) => a.modelsCount - b.modelsCount);
        break;
      case 'year-desc':
        filtered.sort((a, b) => b.establishYear - a.establishYear);
        break;
      case 'year-asc':
        filtered.sort((a, b) => a.establishYear - b.establishYear);
        break;
      case 'name-asc':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-desc':
        filtered.sort((a, b) => b.name.localeCompare(a.name));
        break;
    }
    
    return filtered;
  };



  // 处理品牌搜索
  const handleBrandSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBrandSearchTerm(e.target.value);
  };

  // 处理地区筛选
  const handleRegionFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setRegionFilterValue(e.target.value);
  };

  // 处理类型筛选
  const handleTypeFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setTypeFilterValue(e.target.value);
  };

  // 处理排序筛选
  const handleSortFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSortFilterValue(e.target.value);
  };

  // 处理页面大小改变
  const handlePageSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setPageSize(parseInt(e.target.value));
    setCurrentPage(1);
  };

  // 处理分页
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    fetchBrands({
      keyword: brandSearchTerm,
      country: regionFilterValue,
      page: page,
      pageSize: pageSize
    });
  };

  // 处理添加品牌
  const handleAddBrand = () => {
    setShowAddDialog(true);
  };
  
  // 提交新品牌
  const handleSubmitNewBrand = async () => {
    if (!newBrandData.name || !newBrandData.display_name) {
      showToast('请填写品牌名称和显示名称', 'error');
      return;
    }
    
    try {
      await apiRequest('/brands', {
        method: 'POST',
        body: JSON.stringify({
          ...newBrandData,
          sort_order: 0
        })
      });
      
      showToast('🎉 品牌添加成功', 'success');
      setShowAddDialog(false);
      setNewBrandData({
        name: '',
        display_name: '',
        description: '',
        country: 'china',
        website: ''
      });
      fetchBrands({ page: currentPage, pageSize: pageSize }); // 重新获取品牌列表
    } catch (error: any) {
      console.error('添加品牌失败:', error);
      showToast(error.message || '添加品牌失败', 'error');
    }
  };

  // 处理品牌卡片点击
  const handleBrandCardClick = (brandId: string) => {
    navigate(`/brand-detail?brandId=${brandId}`);
  };

  // 处理编辑品牌
  const handleEditBrand = async (e: React.MouseEvent, brandId: string) => {
    e.stopPropagation();
    
    const brand = brandsData.find(b => b.id === brandId);
    if (!brand) return;
    
    const newName = prompt('请输入新的品牌名称:', brand.name);
    if (!newName || newName === brand.name) return;
    
    try {
      await apiRequest(`/brands/${brandId}`, {
        method: 'PUT',
        body: JSON.stringify({
          display_name: newName,
          description: brand.description
        })
      });
      
      showToast('🎉 品牌更新成功', 'success');
      fetchBrands({ page: currentPage, pageSize: pageSize }); // 重新获取品牌列表
    } catch (error: any) {
      console.error('更新品牌失败:', error);
      showToast(error.message || '更新品牌失败', 'error');
    }
  };

  // 处理查看品牌
  const handleViewBrand = (e: React.MouseEvent, brandId: string) => {
    e.stopPropagation();
    navigate(`/brand-detail?brandId=${brandId}`);
  };

  // 获取地区中文名称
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

  // 删除品牌
  const handleDeleteBrand = async (e: React.MouseEvent, brandId: string) => {
    e.stopPropagation();
    
    const brand = brandsData.find(b => b.id === brandId);
    if (!brand) return;
    
    const confirmed = await confirm({
      title: '删除品牌',
      message: `确定要删除品牌 "${brand.name}" 吗？此操作不可恢复。`,
      confirmText: '删除',
      cancelText: '取消',
      type: 'danger'
    });
    
    if (!confirmed) return;
    
    try {
      await apiRequest(`/brands/${brandId}`, {
        method: 'DELETE'
      });
      
      showToast('🎉 品牌删除成功', 'success');
      fetchBrands({ page: currentPage, pageSize: pageSize }); // 重新获取品牌列表
    } catch (error: any) {
      console.error('删除品牌失败:', error);
      showToast(error.message || '删除品牌失败', 'error');
    }
  };

  // 计算分页信息（使用全部数据显示，因为API已经分页）
  const totalPages = Math.ceil(filteredBrands.length / pageSize); // 这里可能需要从API获取总数
  const startIndex = (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(currentPage * pageSize, filteredBrands.length);
  const currentBrands = filteredBrands; // API已经分页，直接使用所有数据

  // 生成页码按钮
  const generatePageNumbers = () => {
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    const pages = [];
    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          className={`px-3 py-2 text-sm rounded-lg ${i === currentPage ? 'bg-primary text-white' : 'border border-border-light hover:bg-gray-50'}`}
          onClick={() => handlePageChange(i)}
        >
          {i}
        </button>
      );
    }
    return pages;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 主内容区 */}
      <div className="p-3 md:p-4 lg:p-6">
        {/* 页面头部 */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl p-4 md:p-6 mb-4 md:mb-6 text-white">
          <Breadcrumb 
            items={[
              { label: '首页', path: '/home' },
              { label: '品牌数据库' }
            ]}
            className="text-purple-100 mb-4"
          />
          <div className="text-center md:text-left">
            <h1 className="text-2xl md:text-3xl font-bold mb-2">品牌数据库</h1>
            <p className="text-purple-100 text-sm md:text-base">浏览电动车品牌信息</p>
          </div>
        </div>

        {/* 搜索框 */}
        <section className="mb-4 animate-slide-up">
          <div className="bg-white rounded-lg shadow-sm p-3">
            <div className="relative">
              <input 
                type="text" 
                placeholder="搜索品牌名称..." 
                value={brandSearchTerm}
                onChange={handleBrandSearchChange}
                className="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500"
              />
              <i className="fas fa-search absolute left-2.5 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm"></i>
            </div>
          </div>
        </section>

        {/* 筛选条件 */}
        <section className="mb-4 animate-slide-up">
          <div className="bg-white rounded-lg shadow-sm p-3">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              <select 
                value={regionFilterValue}
                onChange={handleRegionFilterChange}
                className="px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-purple-500"
              >
                <option value="">全部地区</option>
                <option value="china">中国</option>
                <option value="taiwan">台湾</option>
                <option value="italy">意大利</option>
                <option value="usa">美国</option>
              </select>
              
              <select 
                value={typeFilterValue}
                onChange={handleTypeFilterChange}
                className="px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-purple-500"
              >
                <option value="">品牌类型</option>
                <option value="electric-bicycle">电动自行车</option>
                <option value="electric-motorcycle">电动摩托车</option>
                <option value="both">两者皆有</option>
              </select>
              
              <select 
                value={sortFilterValue}
                onChange={handleSortFilterChange}
                className="px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-purple-500 col-span-2 md:col-span-1"
              >
                <option value="models-desc">车型数量 ↓</option>
                <option value="models-asc">车型数量 ↑</option>
                <option value="year-desc">成立时间 ↓</option>
                <option value="year-asc">成立时间 ↑</option>
                <option value="name-asc">品牌名称 A-Z</option>
                <option value="name-desc">品牌名称 Z-A</option>
              </select>
            </div>
          </div>
        </section>

        {/* 内容展示区域 */}
        <section className="mb-8 animate-slide-up">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              <span className="ml-3 text-text-secondary">加载中...</span>
            </div>
          ) : (
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-4">
              {currentBrands.map(brand => (
              <div
                key={brand.id}
                className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 ${styles.brandCard} cursor-pointer`}
                onClick={() => handleBrandCardClick(brand.id)}
              >
                <div className="p-3 md:p-4">
                  {/* 品牌 Logo */}
                  <div className="flex justify-center mb-3">
                    <img 
                      src={brand.logo} 
                      alt={`${brand.name} logo`}
                      className="w-12 h-12 md:w-16 md:h-16 rounded-lg object-cover" 
                      data-category={brand.category}
                    />
                  </div>
                  
                  {/* 品牌名称 */}
                  <h3 className="text-sm md:text-base font-semibold text-center text-gray-900 mb-2 truncate">{brand.name}</h3>
                  
                  {/* 基本信息 */}
                  <div className="text-xs text-gray-600 text-center space-y-1">
                    <div className="truncate">{brand.establishYear}年 · {getRegionName(brand.region)}</div>
                    <div className="text-purple-600 font-medium">{brand.modelsCount}款车型</div>
                  </div>
                  
                  {/* 查看按钮 */}
                  <div className="mt-3 text-center">
                    <button 
                      className="w-full px-2 py-1.5 text-xs bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors"
                      onClick={(e) => handleViewBrand(e, brand.id)}
                    >
                      查看详情
                    </button>
                  </div>
                </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 分页区域 */}
        <section className="animate-slide-up">
          <div className="bg-white rounded-lg shadow-sm p-3">
            {/* 移动端显示 */}
            <div className="md:hidden">
              <div className="text-xs text-gray-600 text-center mb-2">
                第 {currentPage} 页 · 共 {filteredBrands.length} 个品牌
              </div>
              <div className="flex justify-center space-x-2">
                <button 
                  className="px-3 py-1.5 text-sm border border-gray-300 rounded disabled:opacity-50"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage <= 1}
                >
                  上一页
                </button>
                <button 
                  className="px-3 py-1.5 text-sm border border-gray-300 rounded disabled:opacity-50"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                >
                  下一页
                </button>
              </div>
            </div>
            
            {/* 桌面端显示 */}
            <div className="hidden md:flex items-center justify-between">
              <div className="text-sm text-gray-600">
                显示第 {filteredBrands.length > 0 ? startIndex : 0}-{endIndex} 条，共 {filteredBrands.length} 条
              </div>
              
              <div className="flex items-center space-x-2">
                <button 
                  className="px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage <= 1}
                >
                  <i className="fas fa-chevron-left"></i>
                </button>
                
                <div className="flex items-center space-x-1">
                  {generatePageNumbers()}
                </div>
                
                <button 
                  className="px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                >
                  <i className="fas fa-chevron-right"></i>
                </button>
              </div>
              
              <div className="flex items-center space-x-2 text-sm">
                <span className="text-gray-600">每页</span>
                <select 
                  value={pageSize}
                  onChange={handlePageSizeChange}
                  className="px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-purple-500"
                >
                  <option value="20">20</option>
                  <option value="40">40</option>
                  <option value="60">60</option>
                </select>
                <span className="text-gray-600">条</span>
              </div>
            </div>
          </div>
        </section>
      </div>
      
      {/* 添加品牌对话框 */}
      {showAddDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-xl font-semibold mb-4">添加新品牌</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">品牌标识 *</label>
                <input
                  type="text"
                  value={newBrandData.name}
                  onChange={(e) => setNewBrandData({...newBrandData, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="英文标识，如: xiaomi"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">显示名称 *</label>
                <input
                  type="text"
                  value={newBrandData.display_name}
                  onChange={(e) => setNewBrandData({...newBrandData, display_name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="中文名称，如: 小米"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">品牌描述</label>
                <textarea
                  value={newBrandData.description}
                  onChange={(e) => setNewBrandData({...newBrandData, description: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  rows={3}
                  placeholder="品牌简介..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">所在国家</label>
                <select
                  value={newBrandData.country}
                  onChange={(e) => setNewBrandData({...newBrandData, country: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="china">中国</option>
                  <option value="taiwan">台湾</option>
                  <option value="italy">意大利</option>
                  <option value="usa">美国</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">官方网站</label>
                <input
                  type="url"
                  value={newBrandData.website}
                  onChange={(e) => setNewBrandData({...newBrandData, website: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="https://..."
                />
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowAddDialog(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleSubmitNewBrand}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-secondary"
              >
                添加
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* 确认对话框 */}
      <ConfirmDialog {...confirmState} />
      
      {/* Toast 通知 */}
      <Toast {...toast} onClose={hideToast} />
    </div>
  );
};

export default BrandManagementPage;

