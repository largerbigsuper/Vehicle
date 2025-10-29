

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './styles.module.css';
import { Brand } from './types';

const BrandManagementPage: React.FC = () => {
  const navigate = useNavigate();
  
  // 模拟品牌数据
  const brandsData: Brand[] = [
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

  // 状态管理
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [filteredBrands, setFilteredBrands] = useState<Brand[]>([...brandsData]);
  const [brandSearchTerm, setBrandSearchTerm] = useState('');
  const [regionFilterValue, setRegionFilterValue] = useState('');
  const [typeFilterValue, setTypeFilterValue] = useState('');
  const [sortFilterValue, setSortFilterValue] = useState('models-desc');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [globalSearchTerm, setGlobalSearchTerm] = useState('');

  // 设置页面标题
  useEffect(() => {
    const originalTitle = document.title;
    document.title = '品牌管理 - 懂摩帝';
    return () => { document.title = originalTitle; };
  }, []);

  // 响应式处理
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 1024) {
        // 在小屏幕上隐藏侧边栏
        setIsSidebarCollapsed(true);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 应用筛选和排序
  useEffect(() => {
    applyFiltersAndSorting();
  }, [brandSearchTerm, regionFilterValue, typeFilterValue, sortFilterValue]);

  // 应用筛选和排序
  const applyFiltersAndSorting = () => {
    let filtered = brandsData.filter(brand => {
      // 搜索筛选
      const matchesSearch = brand.name.toLowerCase().includes(brandSearchTerm.toLowerCase());
      
      // 地区筛选
      const matchesRegion = !regionFilterValue || brand.region === regionFilterValue;
      
      // 类型筛选
      const matchesType = !typeFilterValue || brand.type === typeFilterValue || brand.type === 'both';
      
      return matchesSearch && matchesRegion && matchesType;
    });

    // 排序
    applySorting(filtered);

    setFilteredBrands(filtered);
    setCurrentPage(1); // 重置到第一页
  };

  // 应用排序
  const applySorting = (brands: Brand[]) => {
    switch (sortFilterValue) {
      case 'models-desc':
        brands.sort((a, b) => b.modelsCount - a.modelsCount);
        break;
      case 'models-asc':
        brands.sort((a, b) => a.modelsCount - b.modelsCount);
        break;
      case 'year-desc':
        brands.sort((a, b) => b.establishYear - a.establishYear);
        break;
      case 'year-asc':
        brands.sort((a, b) => a.establishYear - b.establishYear);
        break;
      case 'name-asc':
        brands.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-desc':
        brands.sort((a, b) => b.name.localeCompare(a.name));
        break;
    }
  };

  // 处理侧边栏切换
  const handleSidebarToggle = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  // 处理全局搜索
  const handleGlobalSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const keyword = globalSearchTerm.trim();
      if (keyword) {
        navigate(`/search-result?q=${encodeURIComponent(keyword)}`);
      }
    }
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
  };

  // 处理添加品牌
  const handleAddBrand = () => {
    console.log('需要调用第三方接口实现添加品牌功能');
    // 注释：此功能需要后端API支持，在原型阶段仅做UI展示
  };

  // 处理品牌卡片点击
  const handleBrandCardClick = (brandId: string) => {
    navigate(`/brand-detail?brandId=${brandId}`);
  };

  // 处理编辑品牌
  const handleEditBrand = (e: React.MouseEvent, brandId: string) => {
    e.stopPropagation();
    console.log('编辑品牌:', brandId);
    // 注释：此功能需要后端API支持，在原型阶段仅做UI展示
  };

  // 处理查看品牌
  const handleViewBrand = (e: React.MouseEvent, brandId: string) => {
    e.stopPropagation();
    navigate(`/brand-detail?brandId=${brandId}`);
  };

  // 获取地区中文名称
  const getRegionName = (regionCode: string): string => {
    const regionMap: Record<string, string> = {
      'beijing': '北京',
      'shanghai': '上海',
      'guangdong': '广东',
      'jiangsu': '江苏',
      'zhejiang': '浙江',
      'tianjin': '天津'
    };
    return regionMap[regionCode] || regionCode;
  };

  // 计算分页信息
  const totalPages = Math.ceil(filteredBrands.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(currentPage * pageSize, filteredBrands.length);
  const currentBrands = filteredBrands.slice((currentPage - 1) * pageSize, currentPage * pageSize);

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
    <div className={styles.pageWrapper}>
      {/* 顶部导航栏 */}
      <header className="fixed top-0 left-0 right-0 bg-white border-b border-border-light z-50 h-16">
        <div className="flex items-center justify-between h-full px-4">
          {/* 左侧：Logo和菜单切换 */}
          <div className="flex items-center space-x-4">
            <button 
              className="p-2 rounded-lg hover:bg-gray-100 lg:hidden"
              onClick={handleSidebarToggle}
            >
              <i className="fas fa-bars text-gray-600"></i>
            </button>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
                <i className="fas fa-motorcycle text-white text-sm"></i>
              </div>
              <span className="text-xl font-bold text-text-primary">懂摩帝</span>
            </div>
          </div>
          
          {/* 中间：主导航菜单 */}
          <nav className="hidden lg:flex items-center space-x-8">
            <Link to="/home" className="text-text-secondary hover:text-primary py-1 transition-colors">首页</Link>
            <Link to="/news" className="text-text-secondary hover:text-primary py-1 transition-colors">新车资讯</Link>
            <Link to="/second-hand" className="text-text-secondary hover:text-primary py-1 transition-colors">二手车</Link>
            <Link to="/modification" className="text-text-secondary hover:text-primary py-1 transition-colors">改装知识</Link>
            <Link to="/compare" className="text-text-secondary hover:text-primary py-1 transition-colors">产品对比</Link>
            <Link to="/maintenance" className="text-text-secondary hover:text-primary py-1 transition-colors">使用维护</Link>
            <Link to="/database" className="text-text-secondary hover:text-primary py-1 transition-colors">车型数据库</Link>
            <Link to="/brand" className="text-primary font-medium border-b-2 border-primary py-1">品牌管理</Link>
          </nav>
          
          {/* 右侧：搜索、通知、用户 */}
          <div className="flex items-center space-x-4">
            <div className="relative hidden md:block">
              <input 
                type="text" 
                placeholder="搜索车型、资讯..." 
                value={globalSearchTerm}
                onChange={(e) => setGlobalSearchTerm(e.target.value)}
                onKeyPress={handleGlobalSearchKeyPress}
                className="w-64 pl-10 pr-4 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary"></i>
            </div>
            <button className="relative p-2 rounded-lg hover:bg-gray-100">
              <i className="fas fa-bell text-gray-600"></i>
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-danger rounded-full"></span>
            </button>
            <div className="relative">
              <button className="flex items-center space-x-2 p-1 rounded-lg hover:bg-gray-100">
                <img 
                  src="https://s.coze.cn/image/LV816zmkpMk/" 
                  alt="用户头像" 
                  className="w-8 h-8 rounded-full" 
                  data-category="人物"
                />
                <span className="hidden md:block text-sm text-text-primary">张小明</span>
                <i className="fas fa-chevron-down text-xs text-text-secondary"></i>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 左侧菜单 */}
      <aside className={`fixed left-0 top-16 bottom-0 bg-white border-r border-border-light z-40 transition-all duration-300 ${isSidebarCollapsed ? styles.sidebarCollapsed : styles.sidebarExpanded}`}>
        <div className="p-4">
          <nav className="space-y-2">
            <Link to="/home" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-home w-5"></i>
              {!isSidebarCollapsed && <span>首页</span>}
            </Link>
            <Link to="/news" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-newspaper w-5"></i>
              {!isSidebarCollapsed && <span>新车资讯</span>}
            </Link>
            <Link to="/second-hand" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-handshake w-5"></i>
              {!isSidebarCollapsed && <span>二手车</span>}
            </Link>
            <Link to="/modification" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-tools w-5"></i>
              {!isSidebarCollapsed && <span>改装知识</span>}
            </Link>
            <Link to="/compare" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-balance-scale w-5"></i>
              {!isSidebarCollapsed && <span>产品对比</span>}
            </Link>
            <Link to="/maintenance" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-wrench w-5"></i>
              {!isSidebarCollapsed && <span>使用维护</span>}
            </Link>
            <Link to="/database" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-database w-5"></i>
              {!isSidebarCollapsed && <span>车型数据库</span>}
            </Link>
            <Link to="/brand" className="flex items-center space-x-3 px-3 py-2 rounded-lg bg-primary text-white">
              <i className="fas fa-building w-5"></i>
              {!isSidebarCollapsed && <span>品牌管理</span>}
            </Link>
            <Link to="/user-center" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-user w-5"></i>
              {!isSidebarCollapsed && <span>个人中心</span>}
            </Link>
          </nav>
        </div>
      </aside>

      {/* 主内容区 */}
      <main className={`mt-16 p-6 transition-all duration-300 ${!isSidebarCollapsed ? 'ml-60' : 'ml-0'}`}>
        {/* 页面头部 */}
        <section className="mb-8 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-text-primary mb-2">品牌管理</h1>
              <nav className="text-sm text-text-secondary">
                <Link to="/home" className="hover:text-primary">首页</Link>
                <span className="mx-2">/</span>
                <span className="text-text-primary">品牌管理</span>
              </nav>
            </div>
            <button 
              className="bg-primary text-white px-6 py-3 rounded-lg font-medium hover:bg-secondary transition-colors"
              onClick={handleAddBrand}
            >
              <i className="fas fa-plus mr-2"></i>添加品牌
            </button>
          </div>
        </section>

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
                  <option value="beijing">北京</option>
                  <option value="shanghai">上海</option>
                  <option value="guangdong">广东</option>
                  <option value="jiangsu">江苏</option>
                  <option value="zhejiang">浙江</option>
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
                  
                  <p className="text-text-secondary text-sm mb-4 line-clamp-2">{brand.description}</p>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 text-sm">
                      <span className="text-text-secondary">旗下车型：</span>
                      <span className="text-primary font-semibold">{brand.modelsCount}款</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button 
                        className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                        onClick={(e) => handleEditBrand(e, brand.id)}
                      >
                        <i className="fas fa-edit mr-1"></i>编辑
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
      </main>
    </div>
  );
};

export default BrandManagementPage;

