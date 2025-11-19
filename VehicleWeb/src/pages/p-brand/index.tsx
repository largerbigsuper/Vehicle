

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './styles.module.css';
import { Brand } from './types';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useConfirm } from '../../hooks/useConfirm';
import Toast from '../../components/Toast';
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
      // 如果API失败，使用模拟数据
      const mockData = getMockBrands();
      setBrandsData(mockData);
      setFilteredBrands(mockData);
    } finally {
      setLoading(false);
    }
  };
  
  // 模拟品牌数据（作为后备）
  const getMockBrands = (): Brand[] => [
    {
      id: 'brand1',
      name: '小牛电动',
      logo: 'https://s.coze.cn/image/JHn8E5jOYJE/',
      establishYear: 2014,
      region: 'beijing',
      type: 'both',
      modelsCount: 24,
      description: '专注于智能城市出行解决方案，以设计和技术创新著称',
      category: '交通工具'
    },
    {
      id: 'brand2',
      name: '雅迪',
      logo: 'https://s.coze.cn/image/cOYZE1QOybk/',
      establishYear: 1997,
      region: 'jiangsu',
      type: 'both',
      modelsCount: 38,
      description: '全球领先的两轮电动车品牌，产品覆盖电动自行车和电动摩托车',
      category: '交通工具'
    },
    {
      id: 'brand3',
      name: '九号',
      logo: 'https://s.coze.cn/image/tiOU9maAqrE/',
      establishYear: 2012,
      region: 'beijing',
      type: 'both',
      modelsCount: 18,
      description: '智能短交通和机器人领域的创新企业，以智能化产品为特色',
      category: '交通工具'
    },
    {
      id: 'brand4',
      name: '爱玛',
      logo: 'https://s.coze.cn/image/dieBoF9zUNo/',
      establishYear: 1999,
      region: 'tianjin',
      type: 'both',
      modelsCount: 32,
      description: '中国电动车行业的领军企业，注重产品质量和用户体验',
      category: '交通工具'
    },
    {
      id: 'brand5',
      name: '台铃',
      logo: 'https://s.coze.cn/image/CceQiMiba3o/',
      establishYear: 2004,
      region: 'guangdong',
      type: 'both',
      modelsCount: 28,
      description: '专注于长续航电动车研发制造，拥有多项核心技术专利',
      category: '交通工具'
    },
    {
      id: 'brand6',
      name: '绿源',
      logo: 'https://s.coze.cn/image/zMFNzxArWss/',
      establishYear: 1997,
      region: 'zhejiang',
      type: 'both',
      modelsCount: 26,
      description: '以安全为核心的电动车品牌，首创多项安全技术',
      category: '交通工具'
    },
    {
      id: 'brand7',
      name: '新日',
      logo: 'https://s.coze.cn/image/OiI9PFu-NXI/',
      establishYear: 1999,
      region: 'jiangsu',
      type: 'both',
      modelsCount: 22,
      description: '中国电动车行业的先行者，注重技术创新和品质提升',
      category: '交通工具'
    },
    {
      id: 'brand8',
      name: '立马',
      logo: 'https://s.coze.cn/image/IyUpJ7NyPes/',
      establishYear: 2003,
      region: 'zhejiang',
      type: 'both',
      modelsCount: 19,
      description: '专注于高性能电动车的研发生产，产品以动力强劲著称',
      category: '交通工具'
    },
    {
      id: 'brand9',
      name: '金箭',
      logo: 'https://s.coze.cn/image/QXt4KYAhBrc/',
      establishYear: 2006,
      region: 'jiangsu',
      type: 'both',
      modelsCount: 15,
      description: '以性价比为优势的电动车品牌，产品覆盖广泛消费群体',
      category: '交通工具'
    },
    {
      id: 'brand10',
      name: '小刀',
      logo: 'https://s.coze.cn/image/UuHk0VVnCpQ/',
      establishYear: 2004,
      region: 'tianjin',
      type: 'both',
      modelsCount: 21,
      description: '注重产品创新和技术升级，拥有多项核心技术',
      category: '交通工具'
    },
    {
      id: 'brand11',
      name: '速珂',
      logo: 'https://s.coze.cn/image/q2f-GRwty-w/',
      establishYear: 2015,
      region: 'shanghai',
      type: 'electric-motorcycle',
      modelsCount: 12,
      description: '专注于高端电动摩托车的设计制造，产品具有强烈的设计感',
      category: '交通工具'
    },
    {
      id: 'brand12',
      name: '森蓝',
      logo: 'https://s.coze.cn/image/j4me5nZ0Mlk/',
      establishYear: 2018,
      region: 'guangdong',
      type: 'electric-motorcycle',
      modelsCount: 8,
      description: '宗申产业集团旗下高端电动摩托车品牌，注重性能和品质',
      category: '交通工具'
    }
  ];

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
      <div className="p-6">
        {/* 页面头部 */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-8 mb-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-3">品牌管理</h1>
              <p className="text-purple-100 text-lg">管理电动车品牌信息，构建完整品牌生态</p>
            </div>
            <button 
              className="bg-white text-purple-600 px-8 py-4 rounded-xl font-semibold hover:bg-purple-50 transition-all duration-300 flex items-center space-x-3 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
              onClick={() => navigate('/brand-edit')}
            >
              <i className="fas fa-plus text-lg"></i>
              <span>添加品牌</span>
            </button>
          </div>
        </div>

        {/* 工具栏区域 */}
        <section className="mb-6 animate-slide-up">
          <div className="bg-white rounded-xl shadow-card p-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
              {/* 搜索框 */}
              <div className="flex-1 lg:max-w-md">
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="搜索品牌名称..." 
                    value={brandSearchTerm}
                    onChange={handleBrandSearchChange}
                    className="w-full pl-10 pr-4 py-3 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                  <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary"></i>
                </div>
              </div>
              
              {/* 筛选条件 */}
              <div className="flex flex-wrap items-center gap-4">
                <select 
                  value={regionFilterValue}
                  onChange={handleRegionFilterChange}
                  className="px-4 py-3 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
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
                  className="px-4 py-3 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">品牌类型</option>
                  <option value="electric-bicycle">电动自行车</option>
                  <option value="electric-motorcycle">电动摩托车</option>
                  <option value="both">两者皆有</option>
                </select>
                
                <select 
                  value={sortFilterValue}
                  onChange={handleSortFilterChange}
                  className="px-4 py-3 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {currentBrands.map(brand => (
              <div
                key={brand.id}
                className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 ${styles.brandCard} cursor-pointer`}
                onClick={() => handleBrandCardClick(brand.id)}
              >
                <div className="p-6">
                  <div className="flex items-center space-x-4 mb-4">
                    <img 
                      src={brand.logo} 
                      alt={`${brand.name} logo`}
                      className="w-16 h-16 rounded-lg object-cover" 
                      data-category={brand.category}
                    />
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-text-primary mb-1">{brand.name}</h3>
                      <div className="flex items-center space-x-4 text-sm text-text-secondary">
                        <span><i className="fas fa-calendar mr-1"></i>{brand.establishYear}年成立</span>
                        <span><i className="fas fa-map-marker-alt mr-1"></i>{getRegionName(brand.region)}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div 
                    className="text-text-secondary text-sm mb-4 line-clamp-2 prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{ __html: brand.description }}
                  />
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 text-sm">
                      <span className="text-text-secondary">旗下车型：</span>
                      <span className="text-primary font-semibold">{brand.modelsCount}款</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button 
                        className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/brand-edit?id=${brand.id}`);
                        }}
                      >
                        <i className="fas fa-edit mr-1"></i>编辑
                      </button>
                      <button 
                        className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                        onClick={(e) => handleDeleteBrand(e, brand.id)}
                      >
                        <i className="fas fa-trash mr-1"></i>删除
                      </button>
                      <button 
                        className="px-3 py-1 text-xs bg-primary text-white rounded-lg hover:bg-secondary transition-colors"
                        onClick={(e) => handleViewBrand(e, brand.id)}
                      >
                        <i className="fas fa-eye mr-1"></i>查看
                      </button>
                    </div>
                  </div>
                </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 分页区域 */}
        <section className="animate-slide-up">
          <div className="flex items-center justify-between bg-white rounded-xl shadow-card p-6">
            <div className="text-sm text-text-secondary">
              显示第 <span>{filteredBrands.length > 0 ? startIndex : 0}</span> - <span>{endIndex}</span> 条，共 <span>{filteredBrands.length}</span> 条记录
            </div>
            
            <div className="flex items-center space-x-2">
              <button 
                className="px-4 py-2 border border-border-light rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage <= 1}
              >
                <i className="fas fa-chevron-left"></i>
              </button>
              
              <div className="flex items-center space-x-1">
                {generatePageNumbers()}
              </div>
              
              <button 
                className="px-4 py-2 border border-border-light rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage >= totalPages}
              >
                <i className="fas fa-chevron-right"></i>
              </button>
            </div>
            
            <div className="flex items-center space-x-2 text-sm">
              <span className="text-text-secondary">每页显示</span>
              <select 
                value={pageSize}
                onChange={handlePageSizeChange}
                className="px-3 py-1 border border-border-light rounded focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="12">12</option>
                <option value="24">24</option>
                <option value="48">48</option>
              </select>
              <span className="text-text-secondary">条</span>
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

