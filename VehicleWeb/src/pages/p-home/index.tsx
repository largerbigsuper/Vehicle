

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './styles.module.css';

const HomePage: React.FC = () => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [globalSearchValue, setGlobalSearchValue] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const originalTitle = document.title;
    document.title = '电动车之家 - 两轮电动车专业平台';
    return () => { document.title = originalTitle; };
  }, []);

  const handleSidebarToggle = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  const handleGlobalSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const keyword = globalSearchValue.trim();
      if (keyword) {
        navigate(`/search-result?q=${encodeURIComponent(keyword)}`);
      }
    }
  };

  const handleNewsCardClick = (newsId: string) => {
    navigate(`/detail?type=news&newsId=${newsId}`);
  };

  const handleModelCardClick = (modelId: string) => {
    navigate(`/detail?type=model&modelId=${modelId}`);
  };

  const handleSecondHandCardClick = (secondHandId: string) => {
    navigate(`/detail?type=secondhand&secondHandId=${secondHandId}`);
  };

  const handleModificationCardClick = (modId: string) => {
    navigate(`/detail?type=modification&modId=${modId}`);
  };

  const handleStartExploring = () => {
    navigate('/database');
  };

  const handleViewFeatures = () => {
    navigate('/compare');
  };

  const handlePublishSecondHand = (e: React.MouseEvent) => {
    e.preventDefault();
    console.log('打开发布二手车模态弹窗');
  };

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
            <Link to="/home" className="text-primary font-medium border-b-2 border-primary py-1">首页</Link>
            <Link to="/news" className="text-text-secondary hover:text-primary py-1 transition-colors">新车资讯</Link>
            <Link to="/second-hand" className="text-text-secondary hover:text-primary py-1 transition-colors">二手车</Link>
            <Link to="/modification" className="text-text-secondary hover:text-primary py-1 transition-colors">改装知识</Link>
            <Link to="/compare" className="text-text-secondary hover:text-primary py-1 transition-colors">产品对比</Link>
            <Link to="/maintenance" className="text-text-secondary hover:text-primary py-1 transition-colors">使用维护</Link>
            <Link to="/database" className="text-text-secondary hover:text-primary py-1 transition-colors">车型数据库</Link>
            <Link to="/brand" className="text-text-secondary hover:text-primary py-1 transition-colors">品牌管理</Link>
          </nav>
          
          {/* 右侧：搜索、通知、用户 */}
          <div className="flex items-center space-x-4">
            <div className="relative hidden md:block">
              <input 
                type="text" 
                placeholder="搜索车型、资讯..." 
                value={globalSearchValue}
                onChange={(e) => setGlobalSearchValue(e.target.value)}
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
              <Link to="/user-center" className="flex items-center space-x-2 p-1 rounded-lg hover:bg-gray-100">
                <img 
                  src="https://s.coze.cn/image/xo0RFWm68lM/" 
                  alt="用户头像" 
                  className="w-8 h-8 rounded-full" 
                />
                <span className="hidden md:block text-sm text-text-primary">张小明</span>
                <i className="fas fa-chevron-down text-xs text-text-secondary"></i>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* 左侧菜单 */}
      <aside className={`fixed left-0 top-16 bottom-0 bg-white border-r border-border-light z-40 transition-all duration-300 ${isSidebarCollapsed ? styles.sidebarCollapsed : styles.sidebarExpanded}`}>
        <div className="p-4">
          <nav className="space-y-2">
            <Link to="/home" className="flex items-center space-x-3 px-3 py-2 rounded-lg bg-primary text-white">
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
      <main className={`mt-16 p-6 transition-all duration-300 ${isSidebarCollapsed ? 'ml-14' : 'ml-60'}`}>
        {/* 页面头部 */}
        <section className="mb-8 animate-fade-in">
          <div className={`${styles.gradientBg} rounded-2xl p-8 text-white relative overflow-hidden`}>
            <div className="absolute inset-0 bg-black bg-opacity-20"></div>
            <div className="relative z-10">
              <h1 className="text-3xl font-bold mb-2">欢迎来到懂摩帝</h1>
              <p className="text-lg opacity-90 mb-4">您的专业两轮电动车资讯与交易平台</p>
              <div className="flex space-x-4">
                <button 
                  onClick={handleStartExploring}
                  className="bg-white text-primary px-6 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors"
                >
                  <i className="fas fa-rocket mr-2"></i>开始探索
                </button>
                <button 
                  onClick={handleViewFeatures}
                  className="border-2 border-white text-white px-6 py-3 rounded-lg font-medium hover:bg-white hover:text-primary transition-colors"
                >
                  <i className="fas fa-eye mr-2"></i>查看功能
                </button>
              </div>
            </div>
            <div className="absolute right-4 top-4 opacity-20">
              <i className="fas fa-motorcycle text-6xl"></i>
            </div>
          </div>
        </section>

        {/* 最新资讯区 */}
        <section className="mb-8 animate-slide-up">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-text-primary">最新资讯</h2>
            <Link to="/news" className="text-primary hover:text-secondary transition-colors">
              查看更多 <i className="fas fa-arrow-right ml-1"></i>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <article 
              onClick={() => handleNewsCardClick('news1')}
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 cursor-pointer`}
            >
              <img 
                src="https://s.coze.cn/image/FrGnyaaa0_w/" 
                alt="2024年最新电动车技术趋势" 
                className="w-full h-48 object-cover rounded-t-xl"
              />
              <div className="p-6">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="bg-primary text-white text-xs px-2 py-1 rounded">新车评测</span>
                  <span className="text-text-secondary text-sm">2小时前</span>
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2 hover:text-primary">2024年最新电动车技术趋势深度解析</h3>
                <p className="text-text-secondary text-sm mb-4">从电池技术到智能驾驶，全面解读今年电动车行业的最新发展趋势...</p>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary text-sm">
                    <i className="fas fa-user mr-1"></i>电动车专家
                  </span>
                  <div className="flex items-center space-x-4 text-text-secondary text-sm">
                    <span><i className="fas fa-eye mr-1"></i>1.2k</span>
                    <span><i className="fas fa-comment mr-1"></i>23</span>
                  </div>
                </div>
              </div>
            </article>

            <article 
              onClick={() => handleNewsCardClick('news2')}
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 cursor-pointer`}
            >
              <img 
                src="https://s.coze.cn/image/-fGdaq2dZgw/" 
                alt="雅迪新款电动车评测" 
                className="w-full h-48 object-cover rounded-t-xl"
              />
              <div className="p-6">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="bg-secondary text-white text-xs px-2 py-1 rounded">车型导购</span>
                  <span className="text-text-secondary text-sm">5小时前</span>
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2 hover:text-primary">雅迪冠能3 S9评测：续航与性能的完美平衡</h3>
                <p className="text-text-secondary text-sm mb-4">经过一周的深度测试，这款车型在续航里程和动力表现上都有出色表现...</p>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary text-sm">
                    <i className="fas fa-user mr-1"></i>骑行达人
                  </span>
                  <div className="flex items-center space-x-4 text-text-secondary text-sm">
                    <span><i className="fas fa-eye mr-1"></i>856</span>
                    <span><i className="fas fa-comment mr-1"></i>18</span>
                  </div>
                </div>
              </div>
            </article>

            <article 
              onClick={() => handleNewsCardClick('news3')}
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 cursor-pointer`}
            >
              <img 
                src="https://s.coze.cn/image/pyCO3sysppo/" 
                alt="电动车政策解读" 
                className="w-full h-48 object-cover rounded-t-xl"
              />
              <div className="p-6">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="bg-tertiary text-white text-xs px-2 py-1 rounded">行业新闻</span>
                  <span className="text-text-secondary text-sm">1天前</span>
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2 hover:text-primary">2024年电动车新国标政策全面解读</h3>
                <p className="text-text-secondary text-sm mb-4">新政策对电动车生产、销售和使用将产生哪些影响，一文读懂...</p>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary text-sm">
                    <i className="fas fa-user mr-1"></i>政策研究员
                  </span>
                  <div className="flex items-center space-x-4 text-text-secondary text-sm">
                    <span><i className="fas fa-eye mr-1"></i>2.1k</span>
                    <span><i className="fas fa-comment mr-1"></i>45</span>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* 热门车型推荐区 */}
        <section className="mb-8 animate-slide-up">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-text-primary">热门车型</h2>
            <Link to="/database" className="text-primary hover:text-secondary transition-colors">
              查看更多 <i className="fas fa-arrow-right ml-1"></i>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div 
              onClick={() => handleModelCardClick('model1')}
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 cursor-pointer`}
            >
              <img 
                src="https://s.coze.cn/image/RCieaQ-Un3c/" 
                alt="小牛电动NQi" 
                className="w-full h-40 object-cover rounded-t-xl"
              />
              <div className="p-4">
                <h3 className="font-semibold text-text-primary mb-1">小牛电动NQi</h3>
                <p className="text-text-secondary text-sm mb-2">都市通勤首选</p>
                <div className="flex items-center justify-between">
                  <span className="text-primary font-bold">¥3,299</span>
                  <div className="flex items-center space-x-1 text-warning text-sm">
                    <i className="fas fa-star"></i>
                    <span>4.8</span>
                  </div>
                </div>
                <div className="flex items-center space-x-4 mt-3 text-text-secondary text-sm">
                  <span><i className="fas fa-battery-three-quarters mr-1"></i>续航80km</span>
                  <span><i className="fas fa-motorcycle mr-1"></i>750W电机</span>
                </div>
              </div>
            </div>

            <div 
              onClick={() => handleModelCardClick('model2')}
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 cursor-pointer`}
            >
              <img 
                src="https://s.coze.cn/image/J_5FPVHOFk0/" 
                alt="雅迪冠能3 S9" 
                className="w-full h-40 object-cover rounded-t-xl"
              />
              <div className="p-4">
                <h3 className="font-semibold text-text-primary mb-1">雅迪冠能3 S9</h3>
                <p className="text-text-secondary text-sm mb-2">长续航旗舰</p>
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
              onClick={() => handleModelCardClick('model3')}
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 cursor-pointer`}
            >
              <img 
                src="https://s.coze.cn/image/L2-PsyegaBQ/" 
                alt="九号E系列" 
                className="w-full h-40 object-cover rounded-t-xl"
              />
              <div className="p-4">
                <h3 className="font-semibold text-text-primary mb-1">九号E系列</h3>
                <p className="text-text-secondary text-sm mb-2">智能科技先锋</p>
                <div className="flex items-center justify-between">
                  <span className="text-primary font-bold">¥5,199</span>
                  <div className="flex items-center space-x-1 text-warning text-sm">
                    <i className="fas fa-star"></i>
                    <span>4.7</span>
                  </div>
                </div>
                <div className="flex items-center space-x-4 mt-3 text-text-secondary text-sm">
                  <span><i className="fas fa-battery-three-quarters mr-1"></i>续航120km</span>
                  <span><i className="fas fa-motorcycle mr-1"></i>1500W电机</span>
                </div>
              </div>
            </div>

            <div 
              onClick={() => handleModelCardClick('model4')}
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 cursor-pointer`}
            >
              <img 
                src="https://s.coze.cn/image/Ec0tZK0ByuY/" 
                alt="爱玛指挥官2024" 
                className="w-full h-40 object-cover rounded-t-xl"
              />
              <div className="p-4">
                <h3 className="font-semibold text-text-primary mb-1">爱玛指挥官2024</h3>
                <p className="text-text-secondary text-sm mb-2">豪华舒适体验</p>
                <div className="flex items-center justify-between">
                  <span className="text-primary font-bold">¥3,899</span>
                  <div className="flex items-center space-x-1 text-warning text-sm">
                    <i className="fas fa-star"></i>
                    <span>4.6</span>
                  </div>
                </div>
                <div className="flex items-center space-x-4 mt-3 text-text-secondary text-sm">
                  <span><i className="fas fa-battery-three-quarters mr-1"></i>续航100km</span>
                  <span><i className="fas fa-motorcycle mr-1"></i>1000W电机</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 二手车精选区 */}
        <section className="mb-8 animate-slide-up">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-text-primary">二手车精选</h2>
            <Link to="/second-hand" className="text-primary hover:text-secondary transition-colors">
              查看更多 <i className="fas fa-arrow-right ml-1"></i>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div 
              onClick={() => handleSecondHandCardClick('second1')}
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 cursor-pointer`}
            >
              <div className="relative">
                <img 
                  src="https://s.coze.cn/image/G8oDLq8OQPo/" 
                  alt="二手小牛NQi" 
                  className="w-full h-48 object-cover rounded-t-xl"
                />
                <span className="absolute top-3 left-3 bg-success text-white text-xs px-2 py-1 rounded">个人车源</span>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-text-primary mb-2">小牛电动NQi 2023款</h3>
                <div className="flex items-center space-x-4 mb-3 text-text-secondary text-sm">
                  <span><i className="fas fa-calendar mr-1"></i>2023年</span>
                  <span><i className="fas fa-tachometer-alt mr-1"></i>5000km</span>
                  <span><i className="fas fa-map-marker-alt mr-1"></i>北京</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-primary font-bold text-xl">¥2,199</span>
                  <span className="text-text-secondary text-sm line-through">新车¥3,299</span>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center space-x-1 text-warning text-sm">
                    <i className="fas fa-star"></i>
                    <span>车况良好</span>
                  </div>
                  <button className="bg-primary text-white px-4 py-2 rounded-lg text-sm hover:bg-secondary transition-colors">
                    查看详情
                  </button>
                </div>
              </div>
            </div>

            <div 
              onClick={() => handleSecondHandCardClick('second2')}
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 cursor-pointer`}
            >
              <div className="relative">
                <img 
                  src="https://s.coze.cn/image/J056AvZP9tg/" 
                  alt="二手雅迪冠能" 
                  className="w-full h-48 object-cover rounded-t-xl"
                />
                <span className="absolute top-3 left-3 bg-warning text-white text-xs px-2 py-1 rounded">商家车源</span>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-text-primary mb-2">雅迪冠能2 S7 2022款</h3>
                <div className="flex items-center space-x-4 mb-3 text-text-secondary text-sm">
                  <span><i className="fas fa-calendar mr-1"></i>2022年</span>
                  <span><i className="fas fa-tachometer-alt mr-1"></i>8000km</span>
                  <span><i className="fas fa-map-marker-alt mr-1"></i>上海</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-primary font-bold text-xl">¥2,899</span>
                  <span className="text-text-secondary text-sm line-through">新车¥4,199</span>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center space-x-1 text-warning text-sm">
                    <i className="fas fa-star"></i>
                    <span>九成新</span>
                  </div>
                  <button className="bg-primary text-white px-4 py-2 rounded-lg text-sm hover:bg-secondary transition-colors">
                    查看详情
                  </button>
                </div>
              </div>
            </div>

            <div 
              onClick={() => handleSecondHandCardClick('second3')}
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 cursor-pointer`}
            >
              <div className="relative">
                <img 
                  src="https://s.coze.cn/image/1EaC13op1CU/" 
                  alt="二手九号电动车" 
                  className="w-full h-48 object-cover rounded-t-xl"
                />
                <span className="absolute top-3 left-3 bg-success text-white text-xs px-2 py-1 rounded">个人车源</span>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-text-primary mb-2">九号E100 2023款</h3>
                <div className="flex items-center space-x-4 mb-3 text-text-secondary text-sm">
                  <span><i className="fas fa-calendar mr-1"></i>2023年</span>
                  <span><i className="fas fa-tachometer-alt mr-1"></i>3000km</span>
                  <span><i className="fas fa-map-marker-alt mr-1"></i>深圳</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-primary font-bold text-xl">¥3,699</span>
                  <span className="text-text-secondary text-sm line-through">新车¥5,199</span>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center space-x-1 text-warning text-sm">
                    <i className="fas fa-star"></i>
                    <span>准新车</span>
                  </div>
                  <button className="bg-primary text-white px-4 py-2 rounded-lg text-sm hover:bg-secondary transition-colors">
                    查看详情
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 改装案例展示区 */}
        <section className="mb-8 animate-slide-up">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-text-primary">改装案例</h2>
            <Link to="/modification" className="text-primary hover:text-secondary transition-colors">
              查看更多 <i className="fas fa-arrow-right ml-1"></i>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div 
              onClick={() => handleModificationCardClick('mod1')}
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 cursor-pointer`}
            >
              <img 
                src="https://s.coze.cn/image/7OD2vS2IBOM/" 
                alt="小牛NQi性能改装" 
                className="w-full h-56 object-cover rounded-t-xl"
              />
              <div className="p-6">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="bg-danger text-white text-xs px-2 py-1 rounded">性能提升</span>
                  <span className="text-text-secondary text-sm">3天前</span>
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2 hover:text-primary">小牛NQi极限续航改装：轻松突破200公里</h3>
                <p className="text-text-secondary text-sm mb-4">通过电池升级和控制器优化，让你的小牛电动车续航翻倍...</p>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary text-sm">
                    <i className="fas fa-user mr-1"></i>改装达人
                  </span>
                  <div className="flex items-center space-x-4 text-text-secondary text-sm">
                    <span><i className="fas fa-eye mr-1"></i>654</span>
                    <span><i className="fas fa-heart mr-1"></i>89</span>
                  </div>
                </div>
              </div>
            </div>

            <div 
              onClick={() => handleModificationCardClick('mod2')}
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 cursor-pointer`}
            >
              <img 
                src="https://s.coze.cn/image/1l9-BEdxI6s/" 
                alt="雅迪外观改装" 
                className="w-full h-56 object-cover rounded-t-xl"
              />
              <div className="p-6">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="bg-secondary text-white text-xs px-2 py-1 rounded">外观改装</span>
                  <span className="text-text-secondary text-sm">1周前</span>
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2 hover:text-primary">雅迪冠能3 S9个性化外观改装方案</h3>
                <p className="text-text-secondary text-sm mb-4">从贴纸到灯光，打造独一无二的个性化电动车...</p>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary text-sm">
                    <i className="fas fa-user mr-1"></i>设计师小王
                  </span>
                  <div className="flex items-center space-x-4 text-text-secondary text-sm">
                    <span><i className="fas fa-eye mr-1"></i>432</span>
                    <span><i className="fas fa-heart mr-1"></i>67</span>
                  </div>
                </div>
              </div>
            </div>

            <div 
              onClick={() => handleModificationCardClick('mod3')}
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 cursor-pointer`}
            >
              <img 
                src="https://s.coze.cn/image/uCWGbOq5O6U/" 
                alt="九号智能改装" 
                className="w-full h-56 object-cover rounded-t-xl"
              />
              <div className="p-6">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="bg-tertiary text-white text-xs px-2 py-1 rounded">智能升级</span>
                  <span className="text-text-secondary text-sm">2周前</span>
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2 hover:text-primary">九号电动车智能功能扩展全攻略</h3>
                <p className="text-text-secondary text-sm mb-4">增加GPS定位、远程控制等智能功能，提升使用体验...</p>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary text-sm">
                    <i className="fas fa-user mr-1"></i>科技极客
                  </span>
                  <div className="flex items-center space-x-4 text-text-secondary text-sm">
                    <span><i className="fas fa-eye mr-1"></i>789</span>
                    <span><i className="fas fa-heart mr-1"></i>123</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 功能入口区 */}
        <section className="mb-8 animate-slide-up">
          <h2 className="text-2xl font-bold text-text-primary mb-6">快速入口</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <a 
              href="#" 
              onClick={handlePublishSecondHand}
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 p-6 text-center`}
            >
              <div className="w-12 h-12 bg-primary bg-opacity-10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <i className="fas fa-plus text-primary text-xl"></i>
              </div>
              <span className="text-text-primary font-medium">发布二手车</span>
            </a>

            <Link 
              to="/compare" 
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 p-6 text-center`}
            >
              <div className="w-12 h-12 bg-secondary bg-opacity-10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <i className="fas fa-balance-scale text-secondary text-xl"></i>
              </div>
              <span className="text-text-primary font-medium">开始对比</span>
            </Link>

            <Link 
              to="/maintenance" 
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 p-6 text-center`}
            >
              <div className="w-12 h-12 bg-tertiary bg-opacity-10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <i className="fas fa-wrench text-tertiary text-xl"></i>
              </div>
              <span className="text-text-primary font-medium">维护指南</span>
            </Link>

            <Link 
              to="/database" 
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 p-6 text-center`}
            >
              <div className="w-12 h-12 bg-success bg-opacity-10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <i className="fas fa-database text-success text-xl"></i>
              </div>
              <span className="text-text-primary font-medium">车型库</span>
            </Link>

            <Link 
              to="/modification" 
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 p-6 text-center`}
            >
              <div className="w-12 h-12 bg-warning bg-opacity-10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <i className="fas fa-tools text-warning text-xl"></i>
              </div>
              <span className="text-text-primary font-medium">改装知识</span>
            </Link>

            <Link 
              to="/search-result" 
              className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 p-6 text-center`}
            >
              <div className="w-12 h-12 bg-info bg-opacity-10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <i className="fas fa-search text-info text-xl"></i>
              </div>
              <span className="text-text-primary font-medium">高级搜索</span>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
};

export default HomePage;

