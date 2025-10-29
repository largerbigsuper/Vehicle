

import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './styles.module.css';

interface ModelData {
  id: string;
  brand: string;
  name: string;
  type: string;
  priceRange: string;
  range: number;
  motorPower: number;
  batteryCapacity: number;
  weight: number;
  image: string;
  rating: number;
}

type SortType = 'default' | 'price-asc' | 'price-desc' | 'range-asc' | 'range-desc';

const DatabasePage: React.FC = () => {
  const navigate = useNavigate();
  
  // 状态管理
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [modelSearchKeyword, setModelSearchKeyword] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedPriceRange, setSelectedPriceRange] = useState('');
  const [selectedRangeRange, setSelectedRangeRange] = useState('');
  const [currentSortType, setCurrentSortType] = useState<SortType>('default');
  const [currentPageNumber, setCurrentPageNumber] = useState(1);
  const [filteredModelsList, setFilteredModelsList] = useState<ModelData[]>([]);
  
  const pageSize = 12;
  const debounceTimeoutRef = useRef<number | null>(null);

  // 模拟车型数据
  const mockModelsData: ModelData[] = [
    {
      id: 'model-001',
      brand: '小牛',
      name: '小牛电动NQi',
      type: '电动自行车',
      priceRange: '3,299-3,899',
      range: 80,
      motorPower: 750,
      batteryCapacity: 60,
      weight: 55,
      image: 'https://s.coze.cn/image/wLfY1ZWKzYo/',
      rating: 4.8
    },
    {
      id: 'model-002',
      brand: '雅迪',
      name: '雅迪冠能3 S9',
      type: '电动摩托车',
      priceRange: '4,599-5,299',
      range: 150,
      motorPower: 1200,
      batteryCapacity: 72,
      weight: 70,
      image: 'https://s.coze.cn/image/inOXBPPWIO8/',
      rating: 4.9
    },
    {
      id: 'model-003',
      brand: '九号',
      name: '九号E100',
      type: '电动摩托车',
      priceRange: '5,199-5,899',
      range: 120,
      motorPower: 1500,
      batteryCapacity: 60,
      weight: 65,
      image: 'https://s.coze.cn/image/AgF2QQ0fYPs/',
      rating: 4.7
    },
    {
      id: 'model-004',
      brand: '爱玛',
      name: '爱玛指挥官2024',
      type: '电动摩托车',
      priceRange: '3,899-4,599',
      range: 100,
      motorPower: 1000,
      batteryCapacity: 60,
      weight: 62,
      image: 'https://s.coze.cn/image/lLPI_brmDGQ/',
      rating: 4.6
    },
    {
      id: 'model-005',
      brand: '台铃',
      name: '台铃标兵A8',
      type: '电动自行车',
      priceRange: '2,899-3,499',
      range: 90,
      motorPower: 800,
      batteryCapacity: 58,
      weight: 58,
      image: 'https://s.coze.cn/image/xnd3I-QRXKQ/',
      rating: 4.5
    },
    {
      id: 'model-006',
      brand: '新日',
      name: '新日MIKU Super',
      type: '电动轻便摩托车',
      priceRange: '3,599-4,199',
      range: 110,
      motorPower: 600,
      batteryCapacity: 60,
      weight: 56,
      image: 'https://s.coze.cn/image/VYfZaocHpqw/',
      rating: 4.4
    },
    {
      id: 'model-007',
      brand: '小牛',
      name: '小牛电动MQi2',
      type: '电动自行车',
      priceRange: '2,699-3,299',
      range: 70,
      motorPower: 400,
      batteryCapacity: 48,
      weight: 48,
      image: 'https://s.coze.cn/image/GpVW6y7wStQ/',
      rating: 4.3
    },
    {
      id: 'model-008',
      brand: '雅迪',
      name: '雅迪DE2',
      type: '电动自行车',
      priceRange: '2,299-2,899',
      range: 60,
      motorPower: 350,
      batteryCapacity: 48,
      weight: 45,
      image: 'https://s.coze.cn/image/bkMl6NqVHoE/',
      rating: 4.2
    },
    {
      id: 'model-009',
      brand: '九号',
      name: '九号C系列',
      type: '电动自行车',
      priceRange: '1,999-2,599',
      range: 50,
      motorPower: 350,
      batteryCapacity: 48,
      weight: 42,
      image: 'https://s.coze.cn/image/lpDATuO50Fs/',
      rating: 4.1
    },
    {
      id: 'model-010',
      brand: '爱玛',
      name: '爱玛小蜜豆',
      type: '电动自行车',
      priceRange: '1,699-2,199',
      range: 45,
      motorPower: 350,
      batteryCapacity: 48,
      weight: 40,
      image: 'https://s.coze.cn/image/QxXcXq0GCp8/',
      rating: 4.0
    },
    {
      id: 'model-011',
      brand: '台铃',
      name: '台铃狮子王',
      type: '电动摩托车',
      priceRange: '4,299-4,999',
      range: 130,
      motorPower: 1000,
      batteryCapacity: 60,
      weight: 68,
      image: 'https://s.coze.cn/image/B-LcI3iy1Ac/',
      rating: 4.6
    },
    {
      id: 'model-012',
      brand: '新日',
      name: '新日幻影F9',
      type: '电动摩托车',
      priceRange: '4,899-5,599',
      range: 140,
      motorPower: 1200,
      batteryCapacity: 72,
      weight: 72,
      image: 'https://s.coze.cn/image/HeQacQ6LURk/',
      rating: 4.7
    }
  ];

  // 设置页面标题
  useEffect(() => {
    const originalTitle = document.title;
    document.title = '车型数据库 - 懂摩帝';
    return () => {
      document.title = originalTitle;
    };
  }, []);

  // 初始化数据
  useEffect(() => {
    setFilteredModelsList([...mockModelsData]);
  }, []);

  // 防抖函数
  const debounceFunction = (func: () => void, wait: number) => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }
    debounceTimeoutRef.current = window.setTimeout(func, wait);
  };

  // 处理搜索
  const handleModelSearchInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setModelSearchKeyword(e.target.value);
    debounceFunction(applyAllFilters, 300);
  };

  // 处理筛选条件变化
  const handleFilterChange = () => {
    debounceFunction(applyAllFilters, 300);
  };

  // 应用所有筛选条件
  const applyAllFilters = () => {
    let filteredResults = [...mockModelsData];

    // 搜索筛选
    if (modelSearchKeyword.trim()) {
      const keyword = modelSearchKeyword.toLowerCase().trim();
      filteredResults = filteredResults.filter(model => 
        model.name.toLowerCase().includes(keyword) || 
        model.brand.toLowerCase().includes(keyword)
      );
    }

    // 品牌筛选
    if (selectedBrand) {
      filteredResults = filteredResults.filter(model => model.brand === selectedBrand);
    }

    // 类型筛选
    if (selectedType) {
      filteredResults = filteredResults.filter(model => model.type === selectedType);
    }

    // 价格筛选
    if (selectedPriceRange) {
      const [minPrice, maxPrice] = getPriceRangeValues(selectedPriceRange);
      filteredResults = filteredResults.filter(model => {
        const modelPrice = parseInt(model.priceRange.split('-')[0].replace(/[^\d]/g, ''));
        return modelPrice >= minPrice && (!maxPrice || modelPrice <= maxPrice);
      });
    }

    // 续航筛选
    if (selectedRangeRange) {
      const [minRange, maxRange] = getRangeRangeValues(selectedRangeRange);
      filteredResults = filteredResults.filter(model => 
        model.range >= minRange && (!maxRange || model.range <= maxRange)
      );
    }

    setFilteredModelsList(filteredResults);
    setCurrentPageNumber(1);
  };

  // 获取价格范围值
  const getPriceRangeValues = (rangeStr: string): [number, number | null] => {
    switch (rangeStr) {
      case '0-2000': return [0, 2000];
      case '2000-3000': return [2000, 3000];
      case '3000-4000': return [3000, 4000];
      case '4000-5000': return [4000, 5000];
      case '5000+': return [5000, null];
      default: return [0, null];
    }
  };

  // 获取续航范围值
  const getRangeRangeValues = (rangeStr: string): [number, number | null] => {
    switch (rangeStr) {
      case '0-50': return [0, 50];
      case '50-100': return [50, 100];
      case '100-150': return [100, 150];
      case '150-200': return [150, 200];
      case '200+': return [200, null];
      default: return [0, null];
    }
  };

  // 处理排序
  const handleSortChange = (sortType: SortType) => {
    setCurrentSortType(sortType);
    
    const sortedModels = [...filteredModelsList];
    
    switch (sortType) {
      case 'default':
        sortedModels.sort((a, b) => a.id.localeCompare(b.id));
        break;
      case 'price-asc':
        sortedModels.sort((a, b) => {
          const priceA = parseInt(a.priceRange.split('-')[0].replace(/[^\d]/g, ''));
          const priceB = parseInt(b.priceRange.split('-')[0].replace(/[^\d]/g, ''));
          return priceA - priceB;
        });
        break;
      case 'price-desc':
        sortedModels.sort((a, b) => {
          const priceA = parseInt(a.priceRange.split('-')[0].replace(/[^\d]/g, ''));
          const priceB = parseInt(b.priceRange.split('-')[0].replace(/[^\d]/g, ''));
          return priceB - priceA;
        });
        break;
      case 'range-asc':
        sortedModels.sort((a, b) => a.range - b.range);
        break;
      case 'range-desc':
        sortedModels.sort((a, b) => b.range - a.range);
        break;
    }
    
    setFilteredModelsList(sortedModels);
  };

  // 处理重置
  const handleResetFilters = () => {
    setModelSearchKeyword('');
    setSelectedBrand('');
    setSelectedType('');
    setSelectedPriceRange('');
    setSelectedRangeRange('');
    setFilteredModelsList([...mockModelsData]);
    setCurrentPageNumber(1);
  };

  // 处理筛选按钮点击
  const handleFilterButtonClick = () => {
    applyAllFilters();
  };

  // 处理侧边栏切换
  const handleSidebarToggle = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  // 处理全局搜索
  const handleGlobalSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const keyword = (e.target as HTMLInputElement).value.trim();
      if (keyword) {
        navigate(`/search-result?q=${encodeURIComponent(keyword)}`);
      }
    }
  };

  // 处理车型卡片点击
  const handleModelCardClick = (modelId: string) => {
    navigate(`/detail?modelId=${modelId}`);
  };

  // 处理分页
  const handlePreviousPage = () => {
    if (currentPageNumber > 1) {
      setCurrentPageNumber(currentPageNumber - 1);
    }
  };

  const handleNextPage = () => {
    const totalPages = Math.ceil(filteredModelsList.length / pageSize);
    if (currentPageNumber < totalPages) {
      setCurrentPageNumber(currentPageNumber + 1);
    }
  };

  // 计算当前页数据
  const getCurrentPageModels = () => {
    const startIndex = (currentPageNumber - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredModelsList.slice(startIndex, endIndex);
  };

  // 计算分页信息
  const totalItemsCount = filteredModelsList.length;
  const totalPagesCount = Math.ceil(totalItemsCount / pageSize);
  const startItemNumber = (currentPageNumber - 1) * pageSize + 1;
  const endItemNumber = Math.min(currentPageNumber * pageSize, totalItemsCount);

  return (
    <div className={styles.pageWrapper}>
      {/* 顶部导航栏 */}
      <header className="fixed top-0 left-0 right-0 bg-white border-b border-border-light z-50 h-16">
        <div className="flex items-center justify-between h-full px-4">
          {/* 左侧：Logo和菜单切换 */}
          <div className="flex items-center space-x-4">
            <button 
              onClick={handleSidebarToggle}
              className="p-2 rounded-lg hover:bg-gray-100 lg:hidden"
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
            <Link to="/database" className="text-primary font-medium border-b-2 border-primary py-1">车型数据库</Link>
            <Link to="/brand" className="text-text-secondary hover:text-primary py-1 transition-colors">品牌管理</Link>
          </nav>
          
          {/* 右侧：搜索、通知、用户 */}
          <div className="flex items-center space-x-4">
            <div className="relative hidden md:block">
              <input 
                type="text" 
                placeholder="搜索车型、资讯..." 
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
                  src="https://s.coze.cn/image/jtUO-4pimmY/" 
                  alt="用户头像" 
                  className="w-8 h-8 rounded-full"
                />
                <span className="hidden md:block text-sm text-text-primary">张小明</span>
                <i className="fas fa-chevron-down text-xs text-text-secondary"></i>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 左侧菜单 */}
      <aside className={`fixed left-0 top-16 bottom-0 bg-white border-r border-border-light z-40 transition-all duration-300 ${
        isSidebarCollapsed ? styles.sidebarCollapsed : styles.sidebarExpanded
      }`}>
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
            <Link to="/database" className="flex items-center space-x-3 px-3 py-2 rounded-lg bg-primary text-white">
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
      <main className={`mt-16 p-6 transition-all duration-300 ${
        isSidebarCollapsed ? 'ml-14' : 'ml-60'
      }`}>
        {/* 页面头部 */}
        <section className="mb-6 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-text-primary mb-2">车型数据库</h1>
              <nav className="text-sm text-text-secondary">
                <Link to="/home" className="hover:text-primary">首页</Link>
                <span className="mx-2">/</span>
                <span className="text-text-primary">车型数据库</span>
              </nav>
            </div>
            <div className="text-right">
              <p className="text-text-secondary text-sm">共 <span className="text-primary font-semibold">{totalItemsCount}</span> 款车型</p>
            </div>
          </div>
        </section>

        {/* 工具栏区域 */}
        <section className="mb-6 animate-slide-up">
          <div className="bg-white rounded-xl shadow-card p-6">
            {/* 搜索框 */}
            <div className="mb-4">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="搜索车型名称、品牌..." 
                  value={modelSearchKeyword}
                  onChange={handleModelSearchInput}
                  className="w-full pl-10 pr-4 py-3 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
                <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary"></i>
              </div>
            </div>

            {/* 筛选条件 */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {/* 品牌筛选 */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-primary">品牌</label>
                <select 
                  value={selectedBrand}
                  onChange={(e) => {
                    setSelectedBrand(e.target.value);
                    handleFilterChange();
                  }}
                  className="w-full px-3 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">全部品牌</option>
                  <option value="小牛">小牛电动</option>
                  <option value="雅迪">雅迪</option>
                  <option value="九号">九号</option>
                  <option value="爱玛">爱玛</option>
                  <option value="台铃">台铃</option>
                  <option value="新日">新日</option>
                </select>
              </div>

              {/* 类型筛选 */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-primary">类型</label>
                <select 
                  value={selectedType}
                  onChange={(e) => {
                    setSelectedType(e.target.value);
                    handleFilterChange();
                  }}
                  className="w-full px-3 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">全部类型</option>
                  <option value="电动自行车">电动自行车</option>
                  <option value="电动摩托车">电动摩托车</option>
                  <option value="电动轻便摩托车">电动轻便摩托车</option>
                </select>
              </div>

              {/* 价格筛选 */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-primary">价格区间</label>
                <select 
                  value={selectedPriceRange}
                  onChange={(e) => {
                    setSelectedPriceRange(e.target.value);
                    handleFilterChange();
                  }}
                  className="w-full px-3 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">全部价格</option>
                  <option value="0-2000">2000元以下</option>
                  <option value="2000-3000">2000-3000元</option>
                  <option value="3000-4000">3000-4000元</option>
                  <option value="4000-5000">4000-5000元</option>
                  <option value="5000+">5000元以上</option>
                </select>
              </div>

              {/* 续航筛选 */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-text-primary">续航里程</label>
                <select 
                  value={selectedRangeRange}
                  onChange={(e) => {
                    setSelectedRangeRange(e.target.value);
                    handleFilterChange();
                  }}
                  className="w-full px-3 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">全部续航</option>
                  <option value="0-50">50km以下</option>
                  <option value="50-100">50-100km</option>
                  <option value="100-150">100-150km</option>
                  <option value="150-200">150-200km</option>
                  <option value="200+">200km以上</option>
                </select>
              </div>

              {/* 筛选按钮 */}
              <div className="flex items-end space-x-2">
                <button 
                  onClick={handleFilterButtonClick}
                  className="flex-1 bg-primary text-white px-4 py-2 rounded-lg hover:bg-secondary transition-colors"
                >
                  <i className="fas fa-filter mr-2"></i>筛选
                </button>
                <button 
                  onClick={handleResetFilters}
                  className="px-4 py-2 border border-border-light rounded-lg text-text-secondary hover:bg-gray-50 transition-colors"
                >
                  重置
                </button>
              </div>
            </div>

            {/* 排序选项 */}
            <div className="mt-4 pt-4 border-t border-border-light">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-text-primary">排序方式：</span>
                <div className="flex space-x-2">
                  <button 
                    onClick={() => handleSortChange('default')}
                    className={`px-3 py-1 text-sm rounded-lg ${
                      currentSortType === 'default' ? styles.sortActive : styles.sortInactive
                    } hover:bg-gray-100`}
                  >
                    默认
                  </button>
                  <button 
                    onClick={() => handleSortChange('price-asc')}
                    className={`px-3 py-1 text-sm rounded-lg ${
                      currentSortType === 'price-asc' ? styles.sortActive : styles.sortInactive
                    } hover:bg-gray-100`}
                  >
                    价格↑
                  </button>
                  <button 
                    onClick={() => handleSortChange('price-desc')}
                    className={`px-3 py-1 text-sm rounded-lg ${
                      currentSortType === 'price-desc' ? styles.sortActive : styles.sortInactive
                    } hover:bg-gray-100`}
                  >
                    价格↓
                  </button>
                  <button 
                    onClick={() => handleSortChange('range-asc')}
                    className={`px-3 py-1 text-sm rounded-lg ${
                      currentSortType === 'range-asc' ? styles.sortActive : styles.sortInactive
                    } hover:bg-gray-100`}
                  >
                    续航↑
                  </button>
                  <button 
                    onClick={() => handleSortChange('range-desc')}
                    className={`px-3 py-1 text-sm rounded-lg ${
                      currentSortType === 'range-desc' ? styles.sortActive : styles.sortInactive
                    } hover:bg-gray-100`}
                  >
                    续航↓
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 内容展示区域 */}
        <section className="mb-6 animate-slide-up">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {getCurrentPageModels().map(model => (
              <div 
                key={model.id}
                onClick={() => handleModelCardClick(model.id)}
                className={`bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all duration-300 cursor-pointer ${styles.cardHoverEffect}`}
              >
                <img 
                  src={model.image} 
                  alt={`${model.brand} ${model.name}`} 
                  className="w-full h-40 object-cover rounded-t-xl"
                />
                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="bg-primary bg-opacity-10 text-primary text-xs px-2 py-1 rounded">{model.type}</span>
                    <div className="flex items-center space-x-1 text-warning text-sm">
                      <i className="fas fa-star"></i>
                      <span>{model.rating}</span>
                    </div>
                  </div>
                  <h3 className="font-semibold text-text-primary mb-1">{model.brand} {model.name}</h3>
                  <p className="text-primary font-bold mb-3">¥{model.priceRange}</p>
                  <div className="grid grid-cols-2 gap-3 text-text-secondary text-sm">
                    <div className="flex items-center space-x-1">
                      <i className="fas fa-battery-three-quarters"></i>
                      <span>{model.range}km</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <i className="fas fa-motorcycle"></i>
                      <span>{model.motorPower}W</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <i className="fas fa-weight-hanging"></i>
                      <span>{model.weight}kg</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <i className="fas fa-battery-full"></i>
                      <span>{model.batteryCapacity}V</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 分页区域 */}
        <section className="animate-slide-up">
          <div className="flex items-center justify-between bg-white rounded-xl shadow-card p-4">
            <div className="text-sm text-text-secondary">
              显示第 <span>{startItemNumber}</span> - <span>{endItemNumber}</span> 条，共 <span>{totalItemsCount}</span> 条记录
            </div>
            <div className="flex items-center space-x-2">
              <button 
                onClick={handlePreviousPage}
                disabled={currentPageNumber === 1}
                className="px-3 py-1 border border-border-light rounded-lg text-text-secondary hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                <i className="fas fa-chevron-left"></i>
              </button>
              <div className="flex space-x-1">
                <button className="px-3 py-1 bg-primary text-white rounded-lg">1</button>
                <button className="px-3 py-1 border border-border-light rounded-lg text-text-secondary hover:bg-gray-50 transition-colors">2</button>
                <button className="px-3 py-1 border border-border-light rounded-lg text-text-secondary hover:bg-gray-50 transition-colors">3</button>
                <span className="px-3 py-1 text-text-secondary">...</span>
                <button className="px-3 py-1 border border-border-light rounded-lg text-text-secondary hover:bg-gray-50 transition-colors">{totalPagesCount}</button>
              </div>
              <button 
                onClick={handleNextPage}
                disabled={currentPageNumber === totalPagesCount}
                className="px-3 py-1 border border-border-light rounded-lg text-text-secondary hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                <i className="fas fa-chevron-right"></i>
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default DatabasePage;

