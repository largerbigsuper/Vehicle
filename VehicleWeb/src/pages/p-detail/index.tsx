

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import styles from './styles.module.css';

const DetailPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  const [globalSearchValue, setGlobalSearchValue] = useState('');

  // 设置页面标题
  useEffect(() => {
    const originalTitle = document.title;
    document.title = '详情页 - 懂摩帝';
    return () => { document.title = originalTitle; };
  }, []);

  // 处理URL参数并加载内容
  useEffect(() => {
    const newsId = searchParams.get('newsId');
    const modelId = searchParams.get('modelId');
    const secondHandId = searchParams.get('secondHandId');
    const modId = searchParams.get('modId');
    const guideId = searchParams.get('guideId');

    if (newsId) {
      loadNewsContent(newsId);
    } else if (modelId) {
      loadModelContent(modelId);
    } else if (secondHandId) {
      loadSecondHandContent(secondHandId);
    } else if (modId) {
      loadModificationContent(modId);
    } else if (guideId) {
      loadMaintenanceContent(guideId);
    } else {
      // 默认显示示例内容（雅迪冠能3 S9评测）
      console.log('显示默认示例内容');
    }
  }, [searchParams]);

  // 响应式处理
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 1024) {
        // 在小屏幕上隐藏侧边栏
        setIsSidebarCollapsed(true);
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize(); // 初始化

    return () => window.removeEventListener('resize', handleResize);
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

  const handleShareClick = () => {
    console.log('分享功能');
    // 实际应用中可以调用分享API
  };

  const handleFavoriteClick = () => {
    setIsFavorited(!isFavorited);
  };

  const handleImageGalleryClick = () => {
    console.log('图片放大功能');
    // 实际应用中可以实现图片预览功能
  };

  // 内容加载函数
  const loadNewsContent = (newsId: string) => {
    // 模拟加载资讯内容
    const mockNews: Record<string, any> = {
      "news1": {
        title: "2024年最新电动车技术趋势深度解析",
        author: "电动车专家",
        date: "2024年1月15日",
        category: "新车评测",
        views: "1,234",
        comments: "23"
      }
    };
    
    const news = mockNews[newsId];
    if (news) {
      // 这里可以更新页面内容
      console.log('加载资讯内容:', news);
    }
  };

  const loadModelContent = (modelId: string) => {
    // 模拟加载车型内容
    const mockModels: Record<string, any> = {
      "model1": {
        title: "雅迪冠能3 S9",
        category: "车型数据库"
      }
    };
    
    const model = mockModels[modelId];
    if (model) {
      console.log('加载车型内容:', model);
    }
  };

  const loadSecondHandContent = (secondHandId: string) => {
    // 模拟加载二手车内容
    const mockSecondHand: Record<string, any> = {
      "second1": {
        title: "二手小牛电动NQi 2023款",
        category: "二手车"
      }
    };
    
    const secondHand = mockSecondHand[secondHandId];
    if (secondHand) {
      console.log('加载二手车内容:', secondHand);
    }
  };

  const loadModificationContent = (modId: string) => {
    // 模拟加载改装内容
    const mockModifications: Record<string, any> = {
      "mod1": {
        title: "小牛NQi极限续航改装：轻松突破200公里",
        category: "改装知识"
      }
    };
    
    const modification = mockModifications[modId];
    if (modification) {
      console.log('加载改装内容:', modification);
    }
  };

  const loadMaintenanceContent = (guideId: string) => {
    // 模拟加载维护指南内容
    const mockMaintenance: Record<string, any> = {
      "guide1": {
        title: "电动车电池保养完全指南",
        category: "使用维护"
      }
    };
    
    const maintenance = mockMaintenance[guideId];
    if (maintenance) {
      console.log('加载维护内容:', maintenance);
    }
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
            <Link to="/home" className="text-text-secondary hover:text-primary py-1 transition-colors">首页</Link>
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
              <button className="flex items-center space-x-2 p-1 rounded-lg hover:bg-gray-100">
                <img 
                  src="https://s.coze.cn/image/q68Nu64rHxc/" 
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
      <main className={`mt-16 p-6 transition-all duration-300 ${
        isSidebarCollapsed ? 'ml-14' : 'ml-60'
      }`}>
        {/* 页面头部 */}
        <section className="mb-8 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <div>
              <nav className="text-sm text-text-secondary mb-2">
                <Link to="/home" className="hover:text-primary">首页</Link>
                <span className="mx-2">/</span>
                <Link to="/news" className="hover:text-primary">新车资讯</Link>
                <span className="mx-2">/</span>
                <span className="text-text-primary">详情页</span>
              </nav>
              <h1 className="text-3xl font-bold text-text-primary">雅迪冠能3 S9评测：续航与性能的完美平衡</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button 
                onClick={handleShareClick}
                className="flex items-center space-x-2 px-4 py-2 border border-border-light rounded-lg hover:bg-gray-50 transition-colors"
              >
                <i className="fas fa-share-alt"></i>
                <span>分享</span>
              </button>
              <button 
                onClick={handleFavoriteClick}
                className={`flex items-center space-x-2 px-4 py-2 border border-border-light rounded-lg hover:bg-gray-50 transition-colors ${
                  isFavorited ? 'text-danger' : ''
                }`}
              >
                <i className={isFavorited ? 'fas fa-heart' : 'far fa-heart'}></i>
                <span>{isFavorited ? '已收藏' : '收藏'}</span>
              </button>
            </div>
          </div>
          
          {/* 内容元信息 */}
          <div className="bg-white rounded-xl shadow-card p-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2">
                  <i className="fas fa-user text-text-secondary"></i>
                  <span className="text-text-secondary">骑行达人</span>
                </div>
                <div className="flex items-center space-x-2">
                  <i className="fas fa-calendar text-text-secondary"></i>
                  <span className="text-text-secondary">2024年1月15日</span>
                </div>
                <div className="flex items-center space-x-2">
                  <i className="fas fa-eye text-text-secondary"></i>
                  <span className="text-text-secondary">1,234 次阅读</span>
                </div>
                <div className="flex items-center space-x-2">
                  <i className="fas fa-comment text-text-secondary"></i>
                  <span className="text-text-secondary">23 条评论</span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className="bg-primary text-white text-xs px-2 py-1 rounded">新车评测</span>
                <span className="bg-secondary text-white text-xs px-2 py-1 rounded">雅迪</span>
                <span className="bg-tertiary text-white text-xs px-2 py-1 rounded">长续航</span>
              </div>
            </div>
          </div>
        </section>

        {/* 内容展示区域 */}
        <section className="bg-white rounded-xl shadow-card p-8 mb-8 animate-slide-up">
          {/* 主图 */}
          <div className={styles.contentSection}>
            <img 
              src="https://s.coze.cn/image/ymie3cCqvZs/" 
              alt="雅迪冠能3 S9电动车" 
              className="w-full h-96 object-cover rounded-xl"
            />
          </div>

          {/* 内容正文 */}
          <div className={styles.contentSection}>
            <div className="prose prose-lg max-w-none text-text-primary">
              <p className="text-lg leading-relaxed mb-6">
                雅迪冠能3 S9作为2024年的旗舰车型，在续航里程、动力性能和智能化配置方面都有显著提升。经过一周的深度测试，这款车型给我们留下了深刻印象。
              </p>

              <h2 className="text-2xl font-bold mb-4 mt-8">外观设计</h2>
              <p className="mb-4">
                雅迪冠能3 S9采用了全新的设计语言，整车线条流畅，充满科技感。前脸采用了LED矩阵大灯，夜间照明效果出色。车身颜色提供了多种选择，其中星空蓝和珍珠白最受欢迎。
              </p>

              <h2 className="text-2xl font-bold mb-4 mt-8">性能表现</h2>
              <p className="mb-4">
                搭载了最新的TTFAR 8.0增程系统，电机功率达到1200W，峰值扭矩28N·m。在实际测试中，0-50km/h加速仅需6.8秒，最高时速可达55km/h。
              </p>

              <h2 className="text-2xl font-bold mb-4 mt-8">续航测试</h2>
              <p className="mb-4">
                配备了72V38Ah的石墨烯电池，在标准工况下续航可达150公里。我们进行了严格的续航测试：
              </p>
              <ul className="list-disc list-inside mb-4 space-y-2">
                <li>城市道路：145公里</li>
                <li>郊区道路：155公里</li>
                <li>混合道路：148公里</li>
              </ul>

              <h2 className="text-2xl font-bold mb-4 mt-8">智能功能</h2>
              <p className="mb-4">
                内置了雅迪智能APP，可以实现远程控制、车辆定位、电池状态监控等功能。还支持NFC卡片解锁和蓝牙钥匙，使用起来非常便捷。
              </p>
            </div>
          </div>

          {/* 参数表格 */}
          <div className={styles.contentSection}>
            <h3 className="text-xl font-bold mb-4">详细参数</h3>
            <table className={styles.parameterTable}>
              <tbody>
                <tr>
                  <th>电机功率</th>
                  <td>1200W TTFAR电机</td>
                </tr>
                <tr>
                  <th>电池容量</th>
                  <td>72V38Ah 石墨烯电池</td>
                </tr>
                <tr>
                  <th>续航里程</th>
                  <td>150公里（标准工况）</td>
                </tr>
                <tr>
                  <th>最高时速</th>
                  <td>55km/h</td>
                </tr>
                <tr>
                  <th>充电时间</th>
                  <td>6-8小时</td>
                </tr>
                <tr>
                  <th>车辆重量</th>
                  <td>85kg</td>
                </tr>
                <tr>
                  <th>载重能力</th>
                  <td>150kg</td>
                </tr>
                <tr>
                  <th>刹车系统</th>
                  <td>前后碟刹</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* 图片画廊 */}
          <div className={styles.contentSection}>
            <h3 className="text-xl font-bold mb-4">车型图片</h3>
            <div className={styles.imageGallery}>
              <img 
                src="https://s.coze.cn/image/yAjX2kjORZw/" 
                alt="雅迪冠能3 S9侧面" 
                className="w-full h-48 object-cover"
                onClick={handleImageGalleryClick}
              />
              <img 
                src="https://s.coze.cn/image/bw1fDZQT3iA/" 
                alt="雅迪冠能3 S9仪表盘" 
                className="w-full h-48 object-cover"
                onClick={handleImageGalleryClick}
              />
              <img 
                src="https://s.coze.cn/image/MHOND3L2Djo/" 
                alt="雅迪冠能3 S9电池仓" 
                className="w-full h-48 object-cover"
                onClick={handleImageGalleryClick}
              />
              <img 
                src="https://s.coze.cn/image/ZpodEKPe0Yw/" 
                alt="雅迪冠能3 S9充电口" 
                className="w-full h-48 object-cover"
                onClick={handleImageGalleryClick}
              />
            </div>
          </div>

          {/* 视频展示 */}
          <div className={styles.contentSection}>
            <h3 className="text-xl font-bold mb-4">测试视频</h3>
            <div className={styles.videoContainer}>
              <iframe 
                src="https://www.youtube.com/embed/dQw4w9WgXcQ" 
                title="雅迪冠能3 S9深度评测" 
                frameBorder="0" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowFullScreen
              ></iframe>
            </div>
          </div>
        </section>

        {/* 相关推荐区 */}
        <section className="animate-slide-up">
          <h2 className="text-2xl font-bold text-text-primary mb-6">相关推荐</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Link to="/detail?newsId=news1" className={`block bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all duration-300 ${styles.cardHoverEffect}`}>
              <img 
                src="https://s.coze.cn/image/lP5P3eZ9dJs/" 
                alt="小牛电动NQi评测" 
                className="w-full h-48 object-cover rounded-t-xl"
              />
              <div className="p-6">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="bg-primary text-white text-xs px-2 py-1 rounded">新车评测</span>
                  <span className="text-text-secondary text-sm">1天前</span>
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2 hover:text-primary">小牛电动NQi 2024款全面评测</h3>
                <p className="text-text-secondary text-sm mb-4">经典车型的再次升级，看看小牛NQi在新的一年有哪些改进...</p>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary text-sm">
                    <i className="fas fa-user mr-1"></i>电动车专家
                  </span>
                  <div className="flex items-center space-x-4 text-text-secondary text-sm">
                    <span><i className="fas fa-eye mr-1"></i>856</span>
                    <span><i className="fas fa-comment mr-1"></i>18</span>
                  </div>
                </div>
              </div>
            </Link>

            <Link to="/detail?newsId=news2" className={`block bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all duration-300 ${styles.cardHoverEffect}`}>
              <img 
                src="https://s.coze.cn/image/ti0UjjxS7fI/" 
                alt="九号E100评测" 
                className="w-full h-48 object-cover rounded-t-xl"
              />
              <div className="p-6">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="bg-secondary text-white text-xs px-2 py-1 rounded">车型导购</span>
                  <span className="text-text-secondary text-sm">3天前</span>
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2 hover:text-primary">九号E100：智能电动车的标杆之作</h3>
                <p className="text-text-secondary text-sm mb-4">智能化配置让人眼前一亮，九号E100是否值得入手...</p>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary text-sm">
                    <i className="fas fa-user mr-1"></i>科技极客
                  </span>
                  <div className="flex items-center space-x-4 text-text-secondary text-sm">
                    <span><i className="fas fa-eye mr-1"></i>643</span>
                    <span><i className="fas fa-comment mr-1"></i>12</span>
                  </div>
                </div>
              </div>
            </Link>

            <Link to="/detail?newsId=news3" className={`block bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all duration-300 ${styles.cardHoverEffect}`}>
              <img 
                src="https://s.coze.cn/image/kNPyeLqP4AM/" 
                alt="爱玛指挥官评测" 
                className="w-full h-48 object-cover rounded-t-xl"
              />
              <div className="p-6">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="bg-tertiary text-white text-xs px-2 py-1 rounded">行业新闻</span>
                  <span className="text-text-secondary text-sm">5天前</span>
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2 hover:text-primary">爱玛指挥官2024：舒适骑行新体验</h3>
                <p className="text-text-secondary text-sm mb-4">主打舒适性的爱玛指挥官，在座椅设计和减震系统上有何亮点...</p>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary text-sm">
                    <i className="fas fa-user mr-1"></i>骑行达人
                  </span>
                  <div className="flex items-center space-x-4 text-text-secondary text-sm">
                    <span><i className="fas fa-eye mr-1"></i>432</span>
                    <span><i className="fas fa-comment mr-1"></i>9</span>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
};

export default DetailPage;

