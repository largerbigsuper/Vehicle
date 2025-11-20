
import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Breadcrumb from '../../components/Breadcrumb';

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
  const [isGridView, setIsGridView] = useState(true);
  const [localSearchValue, setLocalSearchValue] = useState('');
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



  return (
    <div className="min-h-screen bg-gray-50 text-text-primary">
      {/* 主内容区 */}
      <div className="p-3 md:p-4 lg:p-6" ref={mainContentRef}>
        {/* 页面头部 */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-4 md:p-6 lg:p-8 mb-4 md:mb-6 lg:mb-8 text-white">
          <Breadcrumb 
            items={[
              { label: '首页', path: '/home' },
              { label: '二手车' }
            ]}
            className="text-blue-100 mb-4"
          />
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-3 md:space-y-0">
            <div>
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-2 md:mb-3">二手车交易市场</h1>
              <p className="text-blue-100 text-sm md:text-base lg:text-lg">发现优质二手电动车，让出行更经济实惠</p>
            </div>
            <button 
              onClick={handlePublishSecondHandClick}
              className="bg-white text-blue-600 px-4 md:px-6 lg:px-8 py-2 md:py-3 lg:py-4 rounded-xl font-semibold hover:bg-blue-50 transition-all duration-300 flex items-center justify-center space-x-2 md:space-x-3 shadow-lg hover:shadow-xl transform hover:-translate-y-1 text-sm md:text-base"
            >
              <i className="fas fa-plus text-sm md:text-lg"></i>
              <span>发布二手车</span>
            </button>
          </div>
        </div>

        {/* 搜索和筛选工具栏 */}
        <div className="bg-white rounded-xl shadow-lg p-3 md:p-4 mb-4 md:mb-6">
          {/* 搜索框 */}
          <div className="mb-3 md:mb-4">
            <div className="relative w-full">
              <input 
                type="text" 
                placeholder="搜索车型、品牌、地区..." 
                value={localSearchValue}
                onChange={handleLocalSearchChange}
                className="w-full pl-8 md:pl-10 pr-4 py-2 md:py-2.5 text-sm md:text-base border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300"
              />
              <i className="fas fa-search absolute left-2.5 md:left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm"></i>
            </div>
          </div>

          {/* 筛选条件 */}
          <div className="space-y-3 md:space-y-4">
            {/* 品牌筛选 */}
            <div className="bg-gray-50 rounded-lg p-3 md:p-4">
              <h3 className="text-sm md:text-base font-semibold text-gray-800 mb-2 md:mb-3 flex items-center">
                <i className="fas fa-tags text-blue-500 mr-1 md:mr-2 text-sm"></i>品牌筛选
              </h3>
              <div className="flex flex-wrap gap-1.5 md:gap-2">
                {['不限', '小牛', '雅迪', '九号', '爱玛', '台铃'].map((brand) => (
                  <label key={brand} className={`px-4 py-2 rounded-xl text-sm font-medium cursor-pointer transition-all duration-300 ${
                    brand === '不限' 
                      ? (filterState.brand.length === 0 ? 'bg-blue-500 text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-blue-50 hover:text-blue-600 shadow-sm')
                      : (filterState.brand.includes(brand) ? 'bg-blue-500 text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-blue-50 hover:text-blue-600 shadow-sm')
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
            <div className="bg-gray-50 rounded-lg p-3 md:p-4">
              <h3 className="text-sm md:text-base font-semibold text-gray-800 mb-2 md:mb-3 flex items-center">
                <i className="fas fa-dollar-sign text-green-500 mr-1 md:mr-2 text-sm"></i>价格区间
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-1.5 md:gap-2">
                {[
                  { value: '', label: '不限' },
                  { value: '0-2000', label: '2000元以下' },
                  { value: '2000-3000', label: '2000-3000元' },
                  { value: '3000-5000', label: '3000-5000元' },
                  { value: '5000+', label: '5000元以上' },
                ].map((option) => (
                  <label key={option.value} className={`px-4 py-3 rounded-xl text-sm font-medium cursor-pointer transition-all duration-300 text-center ${
                    filterState.price === option.value ? 'bg-green-500 text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-green-50 hover:text-green-600 shadow-sm'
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

            {/* 车龄和里程筛选 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
              <div className="bg-gray-50 rounded-lg p-3 md:p-4">
                <h3 className="text-sm md:text-base font-semibold text-gray-800 mb-2 md:mb-3 flex items-center">
                  <i className="fas fa-calendar-alt text-orange-500 mr-1 md:mr-2 text-sm"></i>车龄
                </h3>
                <div className="space-y-2">
                  {[
                    { value: '', label: '不限' },
                    { value: '0-1', label: '1年以内' },
                    { value: '1-3', label: '1-3年' },
                    { value: '3-5', label: '3-5年' },
                    { value: '5+', label: '5年以上' },
                  ].map((option) => (
                    <label key={option.value} className={`flex items-center px-4 py-2 rounded-lg cursor-pointer transition-all duration-300 ${
                      filterState.year === option.value ? 'bg-orange-500 text-white shadow-md' : 'bg-white text-gray-600 hover:bg-orange-50 hover:text-orange-600'
                    }`}>
                      <input 
                        type="radio" 
                        name="year" 
                        className="hidden"
                        value={option.value}
                        checked={filterState.year === option.value}
                        onChange={() => handleYearRadioChange(option.value)}
                      />
                      <span className="font-medium">{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-3 md:p-4">
                <h3 className="text-sm md:text-base font-semibold text-gray-800 mb-2 md:mb-3 flex items-center">
                  <i className="fas fa-tachometer-alt text-purple-500 mr-1 md:mr-2 text-sm"></i>里程
                </h3>
                <div className="space-y-2">
                  {[
                    { value: '', label: '不限' },
                    { value: '0-3000', label: '3000km以下' },
                    { value: '3000-8000', label: '3000-8000km' },
                    { value: '8000-15000', label: '8000-15000km' },
                    { value: '15000+', label: '15000km以上' },
                  ].map((option) => (
                    <label key={option.value} className={`flex items-center px-4 py-2 rounded-lg cursor-pointer transition-all duration-300 ${
                      filterState.mileage === option.value ? 'bg-purple-500 text-white shadow-md' : 'bg-white text-gray-600 hover:bg-purple-50 hover:text-purple-600'
                    }`}>
                      <input 
                        type="radio" 
                        name="mileage" 
                        className="hidden"
                        value={option.value}
                        checked={filterState.mileage === option.value}
                        onChange={() => handleMileageRadioChange(option.value)}
                      />
                      <span className="font-medium">{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* 地区筛选 */}
            <div className="bg-gray-50 rounded-lg p-3 md:p-4">
              <h3 className="text-sm md:text-base font-semibold text-gray-800 mb-2 md:mb-3 flex items-center">
                <i className="fas fa-map-marker-alt text-red-500 mr-1 md:mr-2 text-sm"></i>地区筛选
              </h3>
              <div className="flex flex-wrap gap-1.5 md:gap-2">
                {['不限', '北京', '上海', '广州', '深圳', '杭州'].map((region) => (
                  <label key={region} className={`px-4 py-2 rounded-xl text-sm font-medium cursor-pointer transition-all duration-300 ${
                    region === '不限' 
                      ? (filterState.region.length === 0 ? 'bg-red-500 text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-red-50 hover:text-red-600 shadow-sm')
                      : (filterState.region.includes(region) ? 'bg-red-500 text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-red-50 hover:text-red-600 shadow-sm')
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
            <div className="flex justify-center">
              <button 
                onClick={handleResetFilters}
                className="px-4 md:px-6 py-2 bg-gray-100 text-gray-600 rounded-lg font-medium hover:bg-gray-200 transition-all duration-300 flex items-center space-x-1 md:space-x-2 text-sm md:text-base"
              >
                <i className="fas fa-undo text-sm"></i>
                <span>重置筛选</span>
              </button>
            </div>
          </div>

          {/* 排序选项 */}
          <div className="mt-4 pt-3 border-t border-gray-200">
            <div className="flex flex-col md:flex-row md:items-center md:justify-center space-y-2 md:space-y-0 md:space-x-3">
              <span className="text-sm md:text-base font-semibold text-gray-700">排序方式：</span>
              <div className="flex flex-wrap gap-1.5 md:gap-2 justify-center">
                {sortOptions.map((option) => (
                  <button 
                    key={option.id}
                    onClick={() => handleSortOptionClick(option.id)}
                    className={`px-2 md:px-3 py-1 text-xs md:text-sm font-medium rounded-lg transition-all duration-300 ${
                      option.active 
                        ? 'bg-blue-500 text-white' 
                        : 'bg-white text-gray-600 hover:bg-blue-50 hover:text-blue-600 border border-gray-200'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 二手车列表 */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-4">
              <h2 className="text-2xl font-bold text-gray-800">精选二手车</h2>
              <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-full font-semibold">
                共 <span className="text-blue-600 font-bold">156</span> 辆
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-gray-600 font-medium">显示方式：</span>
              <div className="bg-white rounded-xl p-1 shadow-sm border">
                <button 
                  onClick={() => handleViewToggle(true)}
                  className={`p-3 rounded-lg transition-all duration-300 ${
                    isGridView ? 'bg-blue-500 text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  <i className="fas fa-th"></i>
                </button>
                <button 
                  onClick={() => handleViewToggle(false)}
                  className={`p-3 rounded-lg transition-all duration-300 ${
                    !isGridView ? 'bg-blue-500 text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  <i className="fas fa-list"></i>
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {/* 二手车卡片1 */}
            <div 
              onClick={() => handleSecondHandCardClick('sh001')}
              className="bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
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
              <div className="p-4 md:p-6">
                <h3 className="text-base md:text-lg font-semibold text-text-primary mb-2 line-clamp-1">小牛电动NQi 2023款</h3>
                <div className="flex flex-col md:flex-row md:items-center md:space-x-4 space-y-1 md:space-y-0 mb-3 text-text-secondary text-xs md:text-sm">
                  <span><i className="fas fa-calendar mr-1"></i>2023年</span>
                  <span><i className="fas fa-tachometer-alt mr-1"></i>5000km</span>
                  <span><i className="fas fa-map-marker-alt mr-1"></i>北京</span>
                </div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-primary font-bold text-lg md:text-xl">¥2,199</span>
                  <span className="text-text-secondary text-xs md:text-sm line-through">新车¥3,299</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1 text-warning text-xs md:text-sm">
                    <i className="fas fa-star"></i>
                    <span>车况良好</span>
                  </div>
                  <span className="text-text-secondary text-xs md:text-sm">2天前发布</span>
                </div>
              </div>
            </div>

            {/* 二手车卡片2 */}
            <div 
              onClick={() => handleSecondHandCardClick('sh002')}
              className="bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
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
              className="bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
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
              className="bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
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
              className="bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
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
              className="bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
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
        </div>

        {/* 分页区域 */}
        <div className="bg-white rounded-xl shadow-lg p-6">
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
        </div>
      </div>
    </div>
  );
};

export default SecondHandPage;
