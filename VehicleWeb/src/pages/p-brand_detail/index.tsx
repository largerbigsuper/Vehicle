

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import styles from './styles.module.css';

interface BrandContact {
  phone: string;
  website: string;
  email: string;
  address: string;
}

interface BrandData {
  name: string;
  logo: string;
  establishYear: string;
  region: string;
  modelsCount: number;
  rating: number;
  introduction: string;
  contact: BrandContact;
}

const BrandDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  const [globalSearchValue, setGlobalSearchValue] = useState('');

  // 设置页面标题
  useEffect(() => {
    const originalTitle = document.title;
    document.title = '雅迪电动车 - 懂摩帝';
    return () => { document.title = originalTitle; };
  }, []);

  // 模拟品牌数据
  const brandDataMap: Record<string, BrandData> = {
    'brand1': {
      name: '雅迪电动车',
      logo: 'https://s.coze.cn/image/JdWUYWOi8Cw/',
      establishYear: '1997年',
      region: '江苏省无锡市',
      modelsCount: 28,
      rating: 4.8,
      introduction: '雅迪集团成立于1997年，是中国领先的电动车制造商。作为行业龙头企业，雅迪专注于电动两轮车的研发、生产和销售，产品涵盖电动自行车、电动摩托车等多个品类。雅迪以"更高端的电动车"为品牌定位，致力于为全球用户提供高品质、高性能的绿色出行解决方案。公司拥有先进的生产基地和强大的研发团队，在全球范围内享有盛誉。',
      contact: {
        phone: '400-609-9999',
        website: 'https://www.yadea.com',
        email: 'info@yadea.com',
        address: '江苏省无锡市锡山区安镇街道大成工业园东盛路'
      }
    },
    'brand2': {
      name: '小牛电动',
      logo: 'https://s.coze.cn/image/0B0hUuEj5n0/',
      establishYear: '2014年',
      region: '北京市朝阳区',
      modelsCount: 15,
      rating: 4.7,
      introduction: '小牛电动成立于2014年，是一家专注于智能城市出行解决方案的创新型企业。小牛电动以"科技、设计、品质"为核心，致力于为用户提供智能化、高品质的电动两轮车产品。公司拥有强大的研发能力和独特的设计理念，产品在全球市场备受青睐。',
      contact: {
        phone: '400-638-8666',
        website: 'https://www.niu.com',
        email: 'service@niu.com',
        address: '北京市朝阳区望京SOHO塔1号楼B座25层'
      }
    }
  };

  // 获取当前品牌数据
  const brandId = searchParams.get('brandId') || 'brand1';
  const currentBrand = brandDataMap[brandId] || brandDataMap['brand1'];

  // 响应式处理
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      const sidebar = document.querySelector('#sidebar');
      const mainContent = document.querySelector('#main-content');
      
      if (width < 1024 && sidebar && mainContent) {
        sidebar.style.transform = 'translateX(-100%)';
        mainContent.style.marginLeft = '0';
      } else if (sidebar && mainContent) {
        sidebar.style.transform = 'translateX(0)';
        if (isSidebarCollapsed) {
          mainContent.style.marginLeft = '56px';
        } else {
          mainContent.style.marginLeft = '240px';
        }
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, [isSidebarCollapsed]);

  // 侧边栏切换
  const handleSidebarToggle = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  // 搜索处理
  const handleGlobalSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const keyword = globalSearchValue.trim();
      if (keyword) {
        navigate(`/search-result?q=${encodeURIComponent(keyword)}`);
      }
    }
  };

  // 收藏切换
  const handleFavoriteToggle = () => {
    setIsFavorited(!isFavorited);
  };

  // 分享处理
  const handleShareClick = () => {
    console.log('分享品牌页面');
  };

  // 车型卡片点击
  const handleModelCardClick = (modelId: string) => {
    navigate(`/detail?modelId=${modelId}`);
  };

  // 新闻卡片点击
  const handleNewsCardClick = (newsId: string) => {
    navigate(`/detail?newsId=${newsId}`);
  };

  return (
    <div className={styles.pageWrapper}>
      {/* 顶部导航栏 */}
      <header id="top-nav" className="fixed top-0 left-0 right-0 bg-white border-b border-border-light z-50 h-16">
        <div className="flex items-center justify-between h-full px-4">
          {/* 左侧：Logo和菜单切换 */}
          <div id="nav-left" className="flex items-center space-x-4">
            <button 
              id="sidebar-toggle" 
              className="p-2 rounded-lg hover:bg-gray-100 lg:hidden"
              onClick={handleSidebarToggle}
            >
              <i className="fas fa-bars text-gray-600"></i>
            </button>
            <div id="logo" className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
                <i className="fas fa-motorcycle text-white text-sm"></i>
              </div>
              <span className="text-xl font-bold text-text-primary">懂摩帝</span>
            </div>
          </div>
          
          {/* 中间：主导航菜单 */}
          <nav id="main-nav" className="hidden lg:flex items-center space-x-8">
            <Link to="/home" id="nav-main-home" className="text-text-secondary hover:text-primary py-1 transition-colors">首页</Link>
            <Link to="/news" id="nav-main-news" className="text-text-secondary hover:text-primary py-1 transition-colors">新车资讯</Link>
            <Link to="/second-hand" id="nav-main-second-hand" className="text-text-secondary hover:text-primary py-1 transition-colors">二手车</Link>
            <Link to="/modification" id="nav-main-modification" className="text-text-secondary hover:text-primary py-1 transition-colors">改装知识</Link>
            <Link to="/compare" id="nav-main-compare" className="text-text-secondary hover:text-primary py-1 transition-colors">产品对比</Link>
            <Link to="/maintenance" id="nav-main-maintenance" className="text-text-secondary hover:text-primary py-1 transition-colors">使用维护</Link>
            <Link to="/database" id="nav-main-database" className="text-text-secondary hover:text-primary py-1 transition-colors">车型数据库</Link>
            <Link to="/brand" id="nav-main-brand" className="text-primary font-medium border-b-2 border-primary py-1">品牌管理</Link>
          </nav>
          
          {/* 右侧：搜索、通知、用户 */}
          <div id="nav-right" className="flex items-center space-x-4">
            <div id="search-box" className="relative hidden md:block">
              <input 
                type="text" 
                id="global-search" 
                placeholder="搜索车型、资讯..." 
                value={globalSearchValue}
                onChange={(e) => setGlobalSearchValue(e.target.value)}
                onKeyPress={handleGlobalSearchKeyPress}
                className="w-64 pl-10 pr-4 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary"></i>
            </div>
            <button id="notification-btn" className="relative p-2 rounded-lg hover:bg-gray-100">
              <i className="fas fa-bell text-gray-600"></i>
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-danger rounded-full"></span>
            </button>
            <div id="user-menu" className="relative">
              <button id="user-avatar" className="flex items-center space-x-2 p-1 rounded-lg hover:bg-gray-100">
                <img src="https://s.coze.cn/image/pEnsMNtV3mU/" 
                     alt="用户头像" className="w-8 h-8 rounded-full" data-category="人物" />
                <span className="hidden md:block text-sm text-text-primary">张小明</span>
                <i className="fas fa-chevron-down text-xs text-text-secondary"></i>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 左侧菜单 */}
      <aside 
        id="sidebar" 
        className={`fixed left-0 top-16 bottom-0 bg-white border-r border-border-light z-40 transition-all duration-300 ${
          isSidebarCollapsed ? styles.sidebarCollapsed : styles.sidebarExpanded
        }`}
      >
        <div id="sidebar-content" className="p-4">
          <nav id="sidebar-nav" className="space-y-2">
            <Link to="/home" id="nav-home" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-home w-5"></i>
              <span className="sidebar-text" style={{ display: isSidebarCollapsed ? 'none' : 'block' }}>首页</span>
            </Link>
            <Link to="/news" id="nav-news" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-newspaper w-5"></i>
              <span className="sidebar-text" style={{ display: isSidebarCollapsed ? 'none' : 'block' }}>新车资讯</span>
            </Link>
            <Link to="/second-hand" id="nav-second-hand" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-handshake w-5"></i>
              <span className="sidebar-text" style={{ display: isSidebarCollapsed ? 'none' : 'block' }}>二手车</span>
            </Link>
            <Link to="/modification" id="nav-modification" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-tools w-5"></i>
              <span className="sidebar-text" style={{ display: isSidebarCollapsed ? 'none' : 'block' }}>改装知识</span>
            </Link>
            <Link to="/compare" id="nav-compare" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-balance-scale w-5"></i>
              <span className="sidebar-text" style={{ display: isSidebarCollapsed ? 'none' : 'block' }}>产品对比</span>
            </Link>
            <Link to="/maintenance" id="nav-maintenance" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-wrench w-5"></i>
              <span className="sidebar-text" style={{ display: isSidebarCollapsed ? 'none' : 'block' }}>使用维护</span>
            </Link>
            <Link to="/database" id="nav-database" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-database w-5"></i>
              <span className="sidebar-text" style={{ display: isSidebarCollapsed ? 'none' : 'block' }}>车型数据库</span>
            </Link>
            <Link to="/brand" id="nav-brand" className="flex items-center space-x-3 px-3 py-2 rounded-lg bg-primary text-white">
              <i className="fas fa-building w-5"></i>
              <span className="sidebar-text" style={{ display: isSidebarCollapsed ? 'none' : 'block' }}>品牌管理</span>
            </Link>
            <Link to="/user-center" id="nav-user-center" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-user w-5"></i>
              <span className="sidebar-text" style={{ display: isSidebarCollapsed ? 'none' : 'block' }}>个人中心</span>
            </Link>
          </nav>
        </div>
      </aside>

      {/* 主内容区 */}
      <main 
        id="main-content" 
        className="ml-60 mt-16 p-6 transition-all duration-300"
        style={{ marginLeft: isSidebarCollapsed ? '56px' : '240px' }}
      >
        {/* 页面头部 */}
        <section id="page-header" className="mb-8 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <nav id="breadcrumb" className="text-sm text-text-secondary mb-2">
                <Link to="/home" className="hover:text-primary">首页</Link>
                <span className="mx-2">/</span>
                <Link to="/brand" className="hover:text-primary">品牌管理</Link>
                <span className="mx-2">/</span>
                <span id="breadcrumb-brand-name" className="text-text-primary">{currentBrand.name}</span>
              </nav>
              <h1 id="brand-page-title" className="text-3xl font-bold text-text-primary">{currentBrand.name}</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button 
                id="share-btn" 
                className="flex items-center space-x-2 px-4 py-2 border border-border-light rounded-lg hover:bg-gray-50 transition-colors"
                onClick={handleShareClick}
              >
                <i className="fas fa-share-alt text-text-secondary"></i>
                <span className="text-text-secondary">分享</span>
              </button>
              <button 
                id="favorite-btn" 
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                  isFavorited ? 'bg-gray-500 text-white' : 'bg-primary text-white hover:bg-secondary'
                }`}
                onClick={handleFavoriteToggle}
              >
                <i className={isFavorited ? 'far fa-heart' : 'fas fa-heart'}></i>
                <span>{isFavorited ? '取消收藏' : '收藏'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* 品牌信息区 */}
        <section id="brand-info" className="mb-8 animate-slide-up">
          <div className="bg-white rounded-xl shadow-card p-8">
            <div className="flex items-start space-x-8">
              {/* 品牌Logo */}
              <div id="brand-logo-section" className="flex-shrink-0">
                <img 
                  id="brand-logo" 
                  src={currentBrand.logo}
                  alt={`${currentBrand.name}Logo`} 
                  className="w-32 h-32 object-cover rounded-xl" 
                  data-category="商业科技" 
                />
              </div>
              
              {/* 品牌基本信息 */}
              <div id="brand-basic-info" className="flex-1">
                <h2 className="text-2xl font-bold text-text-primary mb-4">{currentBrand.name}</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary mb-1" id="brand-establish-year">{currentBrand.establishYear}</div>
                    <div className="text-text-secondary text-sm">成立时间</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-secondary mb-1" id="brand-region">{currentBrand.region}</div>
                    <div className="text-text-secondary text-sm">品牌地区</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-tertiary mb-1" id="brand-models-count">{currentBrand.modelsCount}</div>
                    <div className="text-text-secondary text-sm">旗下车型</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-success mb-1" id="brand-rating">{currentBrand.rating}</div>
                    <div className="text-text-secondary text-sm">品牌评分</div>
                  </div>
                </div>
                
                {/* 品牌简介 */}
                <div id="brand-introduction" className="mb-6">
                  <h3 className="text-lg font-semibold text-text-primary mb-3">品牌简介</h3>
                  <p className="text-text-secondary leading-relaxed">
                    {currentBrand.introduction}
                  </p>
                </div>
                
                {/* 联系方式 */}
                <div id="brand-contact" className="bg-bg-secondary rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-text-primary mb-3">联系方式</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center space-x-3">
                      <i className="fas fa-phone text-primary"></i>
                      <span className="text-text-secondary" id="brand-phone">{currentBrand.contact.phone}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <i className="fas fa-globe text-primary"></i>
                      <a 
                        href={currentBrand.contact.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary hover:text-secondary" 
                        id="brand-website"
                      >
                        {currentBrand.contact.website.replace('https://', '')}
                      </a>
                    </div>
                    <div className="flex items-center space-x-3">
                      <i className="fas fa-envelope text-primary"></i>
                      <span className="text-text-secondary" id="brand-email">{currentBrand.contact.email}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <i className="fas fa-map-marker-alt text-primary"></i>
                      <span className="text-text-secondary" id="brand-address">{currentBrand.contact.address}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 旗下车型区 */}
        <section id="brand-models" className="mb-8 animate-slide-up">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-text-primary">旗下车型</h2>
            <Link to="/database" className="text-primary hover:text-secondary transition-colors">
              查看全部车型 <i className="fas fa-arrow-right ml-1"></i>
            </Link>
          </div>
          
          <div id="models-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div 
              id="model-card-1" 
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all duration-300 cursor-pointer ${styles.cardHoverEffect}`}
              onClick={() => handleModelCardClick('model1')}
            >
              <img 
                src="https://s.coze.cn/image/qGfbXVyrcDc/" 
                alt="雅迪冠能3 S9" 
                className="w-full h-40 object-cover rounded-t-xl" 
                data-category="交通工具" 
              />
              <div className="p-4">
                <h3 className="font-semibold text-text-primary mb-1">雅迪冠能3 S9</h3>
                <p className="text-text-secondary text-sm mb-2">长续航旗舰车型</p>
                <div className="flex items-center justify-between">
                  <span className="text-primary font-bold">¥4,599</span>
                  <div className="flex items-center space-x-1 text-warning text-sm">
                    <i className="fas fa-star"></i>
                    <span>4.9</span>
                  </div>
                </div>
                <div className="flex items-center space-x-4 mt-3 text-text-secondary text-sm">
                  <span><i className="fas fa-battery-three-quarters mr-1"></i>续航150km</span>
                  <span><i className="fas fa-motorcycle mr-1"></i>1200W电机</span>
                </div>
              </div>
            </div>

            <div 
              id="model-card-2" 
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all duration-300 cursor-pointer ${styles.cardHoverEffect}`}
              onClick={() => handleModelCardClick('model2')}
            >
              <img 
                src="https://s.coze.cn/image/MO7kcyN75Jo/" 
                alt="雅迪冠能2 S7" 
                className="w-full h-40 object-cover rounded-t-xl" 
                data-category="交通工具" 
              />
              <div className="p-4">
                <h3 className="font-semibold text-text-primary mb-1">雅迪冠能2 S7</h3>
                <p className="text-text-secondary text-sm mb-2">经典畅销车型</p>
                <div className="flex items-center justify-between">
                  <span className="text-primary font-bold">¥3,899</span>
                  <div className="flex items-center space-x-1 text-warning text-sm">
                    <i className="fas fa-star"></i>
                    <span>4.7</span>
                  </div>
                </div>
                <div className="flex items-center space-x-4 mt-3 text-text-secondary text-sm">
                  <span><i className="fas fa-battery-three-quarters mr-1"></i>续航120km</span>
                  <span><i className="fas fa-motorcycle mr-1"></i>1000W电机</span>
                </div>
              </div>
            </div>

            <div 
              id="model-card-3" 
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all duration-300 cursor-pointer ${styles.cardHoverEffect}`}
              onClick={() => handleModelCardClick('model3')}
            >
              <img 
                src="https://s.coze.cn/image/lvcTlnfE448/" 
                alt="雅迪DE2" 
                className="w-full h-40 object-cover rounded-t-xl" 
                data-category="交通工具" 
              />
              <div className="p-4">
                <h3 className="font-semibold text-text-primary mb-1">雅迪DE2</h3>
                <p className="text-text-secondary text-sm mb-2">都市通勤首选</p>
                <div className="flex items-center justify-between">
                  <span className="text-primary font-bold">¥2,999</span>
                  <div className="flex items-center space-x-1 text-warning text-sm">
                    <i className="fas fa-star"></i>
                    <span>4.6</span>
                  </div>
                </div>
                <div className="flex items-center space-x-4 mt-3 text-text-secondary text-sm">
                  <span><i className="fas fa-battery-three-quarters mr-1"></i>续航80km</span>
                  <span><i className="fas fa-motorcycle mr-1"></i>800W电机</span>
                </div>
              </div>
            </div>

            <div 
              id="model-card-4" 
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all duration-300 cursor-pointer ${styles.cardHoverEffect}`}
              onClick={() => handleModelCardClick('model4')}
            >
              <img 
                src="https://s.coze.cn/image/BLEMNyAfPo0/" 
                alt="雅迪VFLY G150" 
                className="w-full h-40 object-cover rounded-t-xl" 
                data-category="交通工具" 
              />
              <div className="p-4">
                <h3 className="font-semibold text-text-primary mb-1">雅迪VFLY G150</h3>
                <p className="text-text-secondary text-sm mb-2">高端智能系列</p>
                <div className="flex items-center justify-between">
                  <span className="text-primary font-bold">¥6,299</span>
                  <div className="flex items-center space-x-1 text-warning text-sm">
                    <i className="fas fa-star"></i>
                    <span>4.8</span>
                  </div>
                </div>
                <div className="flex items-center space-x-4 mt-3 text-text-secondary text-sm">
                  <span><i className="fas fa-battery-three-quarters mr-1"></i>续航180km</span>
                  <span><i className="fas fa-motorcycle mr-1"></i>1500W电机</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 品牌动态区 */}
        <section id="brand-news" className="mb-8 animate-slide-up">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-text-primary">品牌动态</h2>
            <Link to="/news" className="text-primary hover:text-secondary transition-colors">
              查看更多资讯 <i className="fas fa-arrow-right ml-1"></i>
            </Link>
          </div>
          
          <div id="news-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <article 
              id="news-card-1" 
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all duration-300 cursor-pointer ${styles.cardHoverEffect}`}
              onClick={() => handleNewsCardClick('news1')}
            >
              <img 
                src="https://s.coze.cn/image/79yE0kQrozY/" 
                alt="雅迪新品发布会" 
                className="w-full h-48 object-cover rounded-t-xl" 
                data-category="交通工具" 
              />
              <div className="p-6">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="bg-primary text-white text-xs px-2 py-1 rounded">品牌动态</span>
                  <span className="text-text-secondary text-sm">2天前</span>
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2 hover:text-primary">雅迪2024春季新品发布会：冠能4系列正式亮相</h3>
                <p className="text-text-secondary text-sm mb-4">雅迪在最新发布会上推出了全新的冠能4系列电动车，搭载了更先进的TTFAR 4.0增程系统...</p>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary text-sm">
                    <i className="fas fa-user mr-1"></i>雅迪官方
                  </span>
                  <div className="flex items-center space-x-4 text-text-secondary text-sm">
                    <span><i className="fas fa-eye mr-1"></i>2.3k</span>
                    <span><i className="fas fa-comment mr-1"></i>56</span>
                  </div>
                </div>
              </div>
            </article>

            <article 
              id="news-card-2" 
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all duration-300 cursor-pointer ${styles.cardHoverEffect}`}
              onClick={() => handleNewsCardClick('news2')}
            >
              <img 
                src="https://s.coze.cn/image/n9nnfUSgpog/" 
                alt="雅迪国际市场拓展" 
                className="w-full h-48 object-cover rounded-t-xl" 
                data-category="交通工具" 
              />
              <div className="p-6">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="bg-secondary text-white text-xs px-2 py-1 rounded">行业新闻</span>
                  <span className="text-text-secondary text-sm">1周前</span>
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2 hover:text-primary">雅迪电动车进军欧洲市场，首批产品在德国上市</h3>
                <p className="text-text-secondary text-sm mb-4">雅迪正式宣布进入欧洲市场，首批冠能系列电动车已在德国各大城市的专卖店上架...</p>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary text-sm">
                    <i className="fas fa-user mr-1"></i>市场部
                  </span>
                  <div className="flex items-center space-x-4 text-text-secondary text-sm">
                    <span><i className="fas fa-eye mr-1"></i>1.8k</span>
                    <span><i className="fas fa-comment mr-1"></i>34</span>
                  </div>
                </div>
              </div>
            </article>

            <article 
              id="news-card-3" 
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all duration-300 cursor-pointer ${styles.cardHoverEffect}`}
              onClick={() => handleNewsCardClick('news3')}
            >
              <img 
                src="https://s.coze.cn/image/oZXHB20rLeI/" 
                alt="雅迪技术创新" 
                className="w-full h-48 object-cover rounded-t-xl" 
                data-category="交通工具" 
              />
              <div className="p-6">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="bg-tertiary text-white text-xs px-2 py-1 rounded">技术创新</span>
                  <span className="text-text-secondary text-sm">2周前</span>
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2 hover:text-primary">雅迪荣获"2024年度最佳电动车技术创新奖"</h3>
                <p className="text-text-secondary text-sm mb-4">凭借在电池技术和智能控制系统方面的重大突破，雅迪电动车获得了行业权威奖项...</p>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary text-sm">
                    <i className="fas fa-user mr-1"></i>技术部
                  </span>
                  <div className="flex items-center space-x-4 text-text-secondary text-sm">
                    <span><i className="fas fa-eye mr-1"></i>1.5k</span>
                    <span><i className="fas fa-comment mr-1"></i>28</span>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </section>
      </main>
    </div>
  );
};

export default BrandDetailPage;

