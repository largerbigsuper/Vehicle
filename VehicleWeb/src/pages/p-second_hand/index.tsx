
import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './styles.module.css';

interface FilterState {
  brand: string[];
  price: string;
  year: string;
  mileage: string;
  region: string[];
}

interface SortOption {
  id: string;
  label: string;
  active: boolean;
}

const SecondHandPage: React.FC = () => {
  const navigate = useNavigate();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isGridView, setIsGridView] = useState(true);
  const [localSearchValue, setLocalSearchValue] = useState('');
  const [globalSearchValue, setGlobalSearchValue] = useState('');
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [sortOptions, setSortOptions] = useState<SortOption[]>([
    { id: 'default', label: '默认', active: true },
    { id: 'price-asc', label: '价格↑', active: false },
    { id: 'price-desc', label: '价格↓', active: false },
    { id: 'mileage-asc', label: '里程↑', active: false },
    { id: 'mileage-desc', label: '里程↓', active: false },
    { id: 'time-desc', label: '最新发布', active: false }
  ]);
  const [filterState, setFilterState] = useState<FilterState>({
    brand: [],
    price: '',
    year: '',
    mileage: '',
    region: []
  });
  const mainContentRef = useRef<HTMLDivElement>(null);

  // 处理侧边栏折叠/展开
  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  // 处理搜索输入变化
  const handleLocalSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalSearchValue(e.target.value);
  };

  // 处理品牌筛选变化
  const handleBrandCheckboxChange = (brand: string, checked: boolean) => {
    if (checked) {
      setFilterState(prev => ({
        ...prev,
        brand: [...prev.brand, brand]
      }));
    } else {
      setFilterState(prev => ({
        ...prev,
        brand: prev.brand.filter(b => b !== brand)
      }));
    }
  };

  // 处理价格筛选变化
  const handlePriceRadioChange = (value: string) => {
    setFilterState(prev => ({
      ...prev,
      price: value
    }));
  };

  // 处理车龄筛选变化
  const handleYearRadioChange = (value: string) => {
    setFilterState(prev => ({
      ...prev,
      year: value
    }));
  };

  // 处理里程筛选变化
  const handleMileageRadioChange = (value: string) => {
    setFilterState(prev => ({
      ...prev,
      mileage: value
    }));
  };

  // 处理地区筛选变化
  const handleRegionCheckboxChange = (region: string, checked: boolean) => {
    if (checked) {
      setFilterState(prev => ({
        ...prev,
        region: [...prev.region, region]
      }));
    } else {
      setFilterState(prev => ({
        ...prev,
        region: prev.region.filter(r => r !== region)
      }));
    }
  };

  // 重置所有筛选条件
  const handleResetFilters = () => {
    setFilterState({
      brand: [],
      price: '',
      year: '',
      mileage: '',
      region: []
    });
    setLocalSearchValue('');
  };

  // 处理排序选项点击
  const handleSortOptionClick = (id: string) => {
    setSortOptions(prev => 
      prev.map(option => ({
        ...option,
        active: option.id === id
      }))
    );
  };

  // 处理视图切换（网格/列表）
  const handleViewToggle = (isGrid: boolean) => {
    setIsGridView(isGrid);
  };

  // 处理二手车卡片点击
  const handleSecondHandCardClick = (id: string) => {
    navigate(`/second-hand/detail/${id}`);
  };

  // 处理发布二手车点击
  const handlePublishSecondHandClick = () => {
    navigate('/second-hand/publish');
  };

  // 处理分页
  const handlePrevPageClick = () => {
    // 实现上一页逻辑
  };

  const handleNextPageClick = () => {
    // 实现下一页逻辑
  };

  const handlePageSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    // 实现每页显示数量变化逻辑
  };

  // 监听侧边栏状态变化，调整主内容区边距
  useEffect(() => {
    if (mainContentRef.current) {
      mainContentRef.current.style.marginLeft = isSidebarCollapsed ? '80px' : '240px';
    }
  }, [isSidebarCollapsed]);

  return (
    <div className="min-h-screen bg-gray-50 text-text-primary">
      {/* 顶部导航栏 */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-border-light z-50 flex items-center justify-between px-6">
        <div className="flex items-center">
          <button 
            onClick={toggleSidebar}
            className="mr-6 text-text-secondary hover:text-primary transition-colors"
          >
            <i className="fas fa-bars text-xl"></i>
          </button>
          <div className="flex items-center">
            <img 
              src="https://s.coze.cn/image/8GnwvP9giFE/" 
              alt="Logo" 
              className="h-8 mr-3" 
            />
            <h1 className="text-xl font-bold">电动车交易平台</h1>
          </div>
        </div>
        <div className="flex items-center space-x-6">
          <div className="relative">
            <input 
              type="text" 
              placeholder="全局搜索..." 
              value={globalSearchValue}
              onChange={(e) => setGlobalSearchValue(e.target.value)}
              className="pl-10 pr-4 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary"></i>
          </div>
          <div className="flex items-center space-x-4">
            <button className="text-text-secondary hover:text-primary transition-colors">
              <i className="fas fa-bell text-xl"></i>
            </button>
            <div className="flex items-center space-x-2">
              <img 
                src="https://s.coze.cn/image/dZke3XMboHU/" 
                alt="User Avatar" 
                className="w-8 h-8 rounded-full object-cover" 
              />
              <span className="font-medium">用户名称</span>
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
            <Link to="/second-hand" className="flex items-center space-x-3 px-3 py-2 rounded-lg bg-primary text-white">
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
            <Link to="/brand" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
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
      <main ref={mainContentRef} className="ml-60 mt-16 p-6 transition-all duration-300">
        {/* 页面头部 */}
        <section className="mb-6 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-text-primary mb-2">二手车交易</h1>
              <nav className="text-sm text-text-secondary">
                <Link to="/home" className="hover:text-primary">首页</Link>
                <span className="mx-2">/</span>
                <span className="text-text-primary">二手车交易</span>
              </nav>
            </div>
            <button 
              onClick={handlePublishSecondHandClick}
              className="bg-primary text-white px-6 py-3 rounded-lg font-medium hover:bg-secondary transition-colors flex items-center space-x-2"
            >
              <i className="fas fa-plus"></i>
              <span>发布二手车</span>
            </button>
          </div>
        </section>

        {/* 搜索和筛选工具栏 */}
        <section className="bg-white rounded-xl shadow-card p-6 mb-6 animate-slide-up">
          {/* 搜索框 */}
          <div className="mb-6">
            <div className="relative max-w-md">
              <input 
                type="text" 
                placeholder="搜索车型、品牌..." 
                value={localSearchValue}
                onChange={handleLocalSearchChange}
                className="w-full pl-10 pr-4 py-3 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary"></i>
            </div>
          </div>

          {/* 筛选条件 - 平铺显示 */}
          <div className="space-y-4" data-filter-container>
            {/* 品牌筛选 */}
            <div className="flex flex-wrap items-center">
              <span className="text-sm font-medium text-text-primary w-16">品牌：</span>
              <div className="flex flex-wrap gap-2 flex-1">
                {['不限', '小牛', '雅迪', '九号', '爱玛', '台铃'].map((brand) => (
                  <label key={brand} className={`px-3 py-1.5 rounded-full text-sm cursor-pointer transition-colors ${
                    brand === '不限' 
                      ? (filterState.brand.length === 0 ? 'bg-primary text-white' : 'bg-gray-100 text-text-secondary hover:bg-gray-200')
                      : (filterState.brand.includes(brand) ? 'bg-primary text-white' : 'bg-gray-100 text-text-secondary hover:bg-gray-200')
                  }`}>
                    <input 
                      type="checkbox" 
                      className="hidden"
                      checked={brand === '不限' ? filterState.brand.length === 0 : filterState.brand.includes(brand)}
                      onChange={(e) => {
                        if (brand === '不限') {
                          if (e.target.checked) {
                            setFilterState(prev => ({ ...prev, brand: [] }));
                          }
                        } else {
                          handleBrandCheckboxChange(brand, e.target.checked);
                        }
                      }}
                    />
                    {brand}
                  </label>
                ))}
              </div>
            </div>

            {/* 价格筛选 */}
            <div className="flex flex-wrap items-center">
              <span className="text-sm font-medium text-text-primary w-16">价格：</span>
              <div className="flex flex-wrap gap-2 flex-1">
                {[
                  { value: '', label: '不限' },
                  { value: '0-2000', label: '2000元以下' },
                  { value: '2000-3000', label: '2000-3000元' },
                  { value: '3000-5000', label: '3000-5000元' },
                  { value: '5000+', label: '5000元以上' },
                ].map((option) => (
                  <label key={option.value} className={`px-3 py-1.5 rounded-full text-sm cursor-pointer transition-colors ${
                    filterState.price === option.value ? 'bg-primary text-white' : 'bg-gray-100 text-text-secondary hover:bg-gray-200'
                  }`}>
                    <input 
                      type="radio" 
                      name="price" 
                      className="hidden"
                      value={option.value}
                      checked={filterState.price === option.value}
                      onChange={() => handlePriceRadioChange(option.value)}
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </div>

            {/* 车龄筛选 */}
            <div className="flex flex-wrap items-center">
              <span className="text-sm font-medium text-text-primary w-16">车龄：</span>
              <div className="flex flex-wrap gap-2 flex-1">
                {[
                  { value: '', label: '不限' },
                  { value: '0-1', label: '1年以内' },
                  { value: '1-3', label: '1-3年' },
                  { value: '3-5', label: '3-5年' },
                  { value: '5+', label: '5年以上' },
                ].map((option) => (
                  <label key={option.value} className={`px-3 py-1.5 rounded-full text-sm cursor-pointer transition-colors ${
                    filterState.year === option.value ? 'bg-primary text-white' : 'bg-gray-100 text-text-secondary hover:bg-gray-200'
                  }`}>
                    <input 
                      type="radio" 
                      name="year" 
                      className="hidden"
                      value={option.value}
                      checked={filterState.year === option.value}
                      onChange={() => handleYearRadioChange(option.value)}
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </div>

            {/* 里程筛选 */}
            <div className="flex flex-wrap items-center">
              <span className="text-sm font-medium text-text-primary w-16">里程：</span>
              <div className="flex flex-wrap gap-2 flex-1">
                {[
                  { value: '', label: '不限' },
                  { value: '0-3000', label: '3000km以下' },
                  { value: '3000-8000', label: '3000-8000km' },
                  { value: '8000-15000', label: '8000-15000km' },
                  { value: '15000+', label: '15000km以上' },
                ].map((option) => (
                  <label key={option.value} className={`px-3 py-1.5 rounded-full text-sm cursor-pointer transition-colors ${
                    filterState.mileage === option.value ? 'bg-primary text-white' : 'bg-gray-100 text-text-secondary hover:bg-gray-200'
                  }`}>
                    <input 
                      type="radio" 
                      name="mileage" 
                      className="hidden"
                      value={option.value}
                      checked={filterState.mileage === option.value}
                      onChange={() => handleMileageRadioChange(option.value)}
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </div>

            {/* 地区筛选 */}
            <div className="flex flex-wrap items-center">
              <span className="text-sm font-medium text-text-primary w-16">地区：</span>
              <div className="flex flex-wrap gap-2 flex-1">
                {['不限', '北京', '上海', '广州', '深圳', '杭州'].map((region) => (
                  <label key={region} className={`px-3 py-1.5 rounded-full text-sm cursor-pointer transition-colors ${
                    region === '不限' 
                      ? (filterState.region.length === 0 ? 'bg-primary text-white' : 'bg-gray-100 text-text-secondary hover:bg-gray-200')
                      : (filterState.region.includes(region) ? 'bg-primary text-white' : 'bg-gray-100 text-text-secondary hover:bg-gray-200')
                  }`}>
                    <input 
                      type="checkbox" 
                      className="hidden"
                      checked={region === '不限' ? filterState.region.length === 0 : filterState.region.includes(region)}
                      onChange={(e) => {
                        if (region === '不限') {
                          if (e.target.checked) {
                            setFilterState(prev => ({ ...prev, region: [] }));
                          }
                        } else {
                          handleRegionCheckboxChange(region, e.target.checked);
                        }
                      }}
                    />
                    {region}
                  </label>
                ))}
              </div>
            </div>

            {/* 重置按钮 */}
            <div className="flex justify-end">
              <button 
                onClick={handleResetFilters}
                className="px-4 py-2 border border-border-light rounded-lg hover:bg-gray-50 transition-colors"
              >
                <i className="fas fa-undo mr-2"></i>重置
              </button>
            </div>
          </div>

          {/* 排序选项 */}
          <div className="mt-6 flex items-center space-x-2">
            <span className="text-sm text-text-secondary mr-3">排序：</span>
            {sortOptions.map((option) => (
              <button 
                key={option.id}
                onClick={() => handleSortOptionClick(option.id)}
                className={`px-3 py-1 text-sm rounded ${option.active ? styles.sortActive : styles.sortInactive}`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </section>

        {/* 二手车列表 */}
        <section className="mb-8 animate-slide-up">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-text-primary">找到 <span className="text-primary">156</span> 辆二手车</h2>
            <div className="flex items-center space-x-2">
              <button 
                onClick={() => handleViewToggle(true)}
                className={`p-2 rounded-lg ${isGridView ? 'bg-primary text-white' : 'hover:bg-gray-100'}`}
              >
                <i className="fas fa-th"></i>
              </button>
              <button 
                onClick={() => handleViewToggle(false)}
                className={`p-2 rounded-lg ${!isGridView ? 'bg-primary text-white' : 'hover:bg-gray-100'}`}
              >
                <i className="fas fa-list"></i>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* 二手车卡片1 */}
            <div 
              onClick={() => handleSecondHandCardClick('sh001')}
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 cursor-pointer`}
            >
              <div className="relative">
                <img 
                  src="https://s.coze.cn/image/DtaPAzujdoQ/" 
                  alt="二手小牛NQi 2023款" 
                  className="w-full h-48 object-cover rounded-t-xl" 
                />
                <span className="absolute top-3 left-3 bg-success text-white text-xs px-2 py-1 rounded">个人车源</span>
                <span className="absolute top-3 right-3 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                  <i className="fas fa-heart mr-1"></i>收藏
                </span>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-text-primary mb-2">小牛电动NQi 2023款</h3>
                <div className="flex items-center space-x-4 mb-3 text-text-secondary text-sm">
                  <span><i className="fas fa-calendar mr-1"></i>2023年</span>
                  <span><i className="fas fa-tachometer-alt mr-1"></i>5000km</span>
                  <span><i className="fas fa-map-marker-alt mr-1"></i>北京</span>
                </div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-primary font-bold text-xl">¥2,199</span>
                  <span className="text-text-secondary text-sm line-through">新车¥3,299</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1 text-warning text-sm">
                    <i className="fas fa-star"></i>
                    <span>车况良好</span>
                  </div>
                  <span className="text-text-secondary text-sm">2天前发布</span>
                </div>
              </div>
            </div>

            {/* 二手车卡片2 */}
            <div 
              onClick={() => handleSecondHandCardClick('sh002')}
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 cursor-pointer`}
            >
              <div className="relative">
                <img 
                  src="https://s.coze.cn/image/L3LhrDLQybA/" 
                  alt="二手雅迪冠能2 S7 2022款" 
                  className="w-full h-48 object-cover rounded-t-xl" 
                />
                <span className="absolute top-3 left-3 bg-warning text-white text-xs px-2 py-1 rounded">商家车源</span>
                <span className="absolute top-3 right-3 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                  <i className="fas fa-heart mr-1"></i>收藏
                </span>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-text-primary mb-2">雅迪冠能2 S7 2022款</h3>
                <div className="flex items-center space-x-4 mb-3 text-text-secondary text-sm">
                  <span><i className="fas fa-calendar mr-1"></i>2022年</span>
                  <span><i className="fas fa-tachometer-alt mr-1"></i>8000km</span>
                  <span><i className="fas fa-map-marker-alt mr-1"></i>上海</span>
                </div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-primary font-bold text-xl">¥2,899</span>
                  <span className="text-text-secondary text-sm line-through">新车¥4,199</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1 text-warning text-sm">
                    <i className="fas fa-star"></i>
                    <span>九成新</span>
                  </div>
                  <span className="text-text-secondary text-sm">1天前发布</span>
                </div>
              </div>
            </div>

            {/* 二手车卡片3 */}
            <div 
              onClick={() => handleSecondHandCardClick('sh003')}
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 cursor-pointer`}
            >
              <div className="relative">
                <img 
                  src="https://s.coze.cn/image/CoQiRzNVbgk/" 
                  alt="二手九号E100 2023款" 
                  className="w-full h-48 object-cover rounded-t-xl" 
                />
                <span className="absolute top-3 left-3 bg-success text-white text-xs px-2 py-1 rounded">个人车源</span>
                <span className="absolute top-3 right-3 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                  <i className="fas fa-heart mr-1"></i>收藏
                </span>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-text-primary mb-2">九号E100 2023款</h3>
                <div className="flex items-center space-x-4 mb-3 text-text-secondary text-sm">
                  <span><i className="fas fa-calendar mr-1"></i>2023年</span>
                  <span><i className="fas fa-tachometer-alt mr-1"></i>3000km</span>
                  <span><i className="fas fa-map-marker-alt mr-1"></i>深圳</span>
                </div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-primary font-bold text-xl">¥3,699</span>
                  <span className="text-text-secondary text-sm line-through">新车¥5,199</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1 text-warning text-sm">
                    <i className="fas fa-star"></i>
                    <span>准新车</span>
                  </div>
                  <span className="text-text-secondary text-sm">3天前发布</span>
                </div>
              </div>
            </div>

            {/* 二手车卡片4 */}
            <div 
              onClick={() => handleSecondHandCardClick('sh004')}
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 cursor-pointer`}
            >
              <div className="relative">
                <img 
                  src="https://s.coze.cn/image/dZke3XMboHU/" 
                  alt="二手爱玛指挥官2022款" 
                  className="w-full h-48 object-cover rounded-t-xl" 
                />
                <span className="absolute top-3 left-3 bg-success text-white text-xs px-2 py-1 rounded">个人车源</span>
                <span className="absolute top-3 right-3 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                  <i className="fas fa-heart mr-1"></i>收藏
                </span>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-text-primary mb-2">爱玛指挥官 2022款</h3>
                <div className="flex items-center space-x-4 mb-3 text-text-secondary text-sm">
                  <span><i className="fas fa-calendar mr-1"></i>2022年</span>
                  <span><i className="fas fa-tachometer-alt mr-1"></i>6500km</span>
                  <span><i className="fas fa-map-marker-alt mr-1"></i>广州</span>
                </div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-primary font-bold text-xl">¥2,499</span>
                  <span className="text-text-secondary text-sm line-through">新车¥3,899</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1 text-warning text-sm">
                    <i className="fas fa-star"></i>
                    <span>良好</span>
                  </div>
                  <span className="text-text-secondary text-sm">5天前发布</span>
                </div>
              </div>
            </div>

            {/* 二手车卡片5 */}
            <div 
              onClick={() => handleSecondHandCardClick('sh005')}
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 cursor-pointer`}
            >
              <div className="relative">
                <img 
                  src="https://s.coze.cn/image/nxVw7eOQx64/" 
                  alt="二手台铃标兵A8 2023款" 
                  className="w-full h-48 object-cover rounded-t-xl" 
                />
                <span className="absolute top-3 left-3 bg-warning text-white text-xs px-2 py-1 rounded">商家车源</span>
                <span className="absolute top-3 right-3 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                  <i className="fas fa-heart mr-1"></i>收藏
                </span>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-text-primary mb-2">台铃标兵A8 2023款</h3>
                <div className="flex items-center space-x-4 mb-3 text-text-secondary text-sm">
                  <span><i className="fas fa-calendar mr-1"></i>2023年</span>
                  <span><i className="fas fa-tachometer-alt mr-1"></i>4200km</span>
                  <span><i className="fas fa-map-marker-alt mr-1"></i>杭州</span>
                </div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-primary font-bold text-xl">¥2,799</span>
                  <span className="text-text-secondary text-sm line-through">新车¥3,999</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1 text-warning text-sm">
                    <i className="fas fa-star"></i>
                    <span>九成新</span>
                  </div>
                  <span className="text-text-secondary text-sm">1天前发布</span>
                </div>
              </div>
            </div>

            {/* 二手车卡片6 */}
            <div 
              onClick={() => handleSecondHandCardClick('sh006')}
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 cursor-pointer`}
            >
              <div className="relative">
                <img 
                  src="https://s.coze.cn/image/hVFPwUHjFRI/" 
                  alt="二手小牛MQi2 2021款" 
                  className="w-full h-48 object-cover rounded-t-xl" 
                />
                <span className="absolute top-3 left-3 bg-success text-white text-xs px-2 py-1 rounded">个人车源</span>
                <span className="absolute top-3 right-3 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                  <i className="fas fa-heart mr-1"></i>收藏
                </span>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-text-primary mb-2">小牛MQi2 2021款</h3>
                <div className="flex items-center space-x-4 mb-3 text-text-secondary text-sm">
                  <span><i className="fas fa-calendar mr-1"></i>2021年</span>
                  <span><i className="fas fa-tachometer-alt mr-1"></i>12000km</span>
                  <span><i className="fas fa-map-marker-alt mr-1"></i>北京</span>
                </div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-primary font-bold text-xl">¥1,699</span>
                  <span className="text-text-secondary text-sm line-through">新车¥2,899</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1 text-warning text-sm">
                    <i className="fas fa-star"></i>
                    <span>一般</span>
                  </div>
                  <span className="text-text-secondary text-sm">1周前发布</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 分页区域 */}
        <section className="bg-white rounded-xl shadow-card p-6 animate-slide-up">
          <div className="flex items-center justify-between">
            <div className="text-sm text-text-secondary">
              显示第 <span className="font-medium">1-12</span> 条，共 <span className="font-medium">156</span> 条记录
            </div>
            <div className="flex items-center space-x-2">
              <button 
                onClick={handlePrevPageClick}
                disabled
                className="px-3 py-2 border border-border-light rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                <i className="fas fa-chevron-left"></i>
              </button>
              <button className="px-3 py-2 bg-primary text-white rounded-lg">1</button>
              <button className="px-3 py-2 border border-border-light rounded-lg hover:bg-gray-50 transition-colors">2</button>
              <button className="px-3 py-2 border border-border-light rounded-lg hover:bg-gray-50 transition-colors">3</button>
              <span className="px-2 text-text-secondary">...</span>
              <button className="px-3 py-2 border border-border-light rounded-lg hover:bg-gray-50 transition-colors">13</button>
              <button 
                onClick={handleNextPageClick}
                className="px-3 py-2 border border-border-light rounded-lg hover:bg-gray-50 transition-colors"
              >
                <i className="fas fa-chevron-right"></i>
              </button>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-text-secondary">每页显示：</span>
              <select 
                onChange={handlePageSizeChange}
                className="border border-border-light rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="12">12</option>
                <option value="24">24</option>
                <option value="48">48</option>
              </select>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default SecondHandPage;
