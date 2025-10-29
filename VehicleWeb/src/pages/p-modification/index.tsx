

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './styles.module.css';

interface ModificationCard {
  id: string;
  modId: string;
  title: string;
  summary: string;
  author: string;
  category: string;
  categoryColor: string;
  publishTime: string;
  views: string;
  likes: string;
  comments: string;
  imageUrl: string;
}

const ModificationPage: React.FC = () => {
  const navigate = useNavigate();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [globalSearchKeyword, setGlobalSearchKeyword] = useState('');
  const [contentSearchKeyword, setContentSearchKeyword] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [sortBy, setSortBy] = useState('latest');
  const [currentPage, setCurrentPage] = useState(1);

  // 设置页面标题
  useEffect(() => {
    const originalTitle = document.title;
    document.title = '改装知识 - 懂摩帝';
    return () => { document.title = originalTitle; };
  }, []);

  // 改装知识卡片数据
  const modificationCards: ModificationCard[] = [
    {
      id: 'mod-card-1',
      modId: 'MOD001',
      title: '小牛NQi极限续航改装：轻松突破200公里',
      summary: '通过电池升级和控制器优化，让你的小牛电动车续航翻倍。详细的改装步骤和注意事项，适合有一定动手能力的用户。',
      author: '改装达人',
      category: '性能提升',
      categoryColor: 'bg-danger',
      publishTime: '3天前',
      views: '1.2k',
      likes: '156',
      comments: '23',
      imageUrl: 'https://s.coze.cn/image/m4nM5USG2h0/'
    },
    {
      id: 'mod-card-2',
      modId: 'MOD002',
      title: '雅迪冠能3 S9个性化外观改装方案',
      summary: '从贴纸到灯光，打造独一无二的个性化电动车。包含多种风格的改装案例，总有一款适合你。',
      author: '设计师小王',
      category: '外观改装',
      categoryColor: 'bg-secondary',
      publishTime: '1周前',
      views: '892',
      likes: '98',
      comments: '18',
      imageUrl: 'https://s.coze.cn/image/vtx5JZDtWSQ/'
    },
    {
      id: 'mod-card-3',
      modId: 'MOD003',
      title: '九号电动车智能功能扩展全攻略',
      summary: '增加GPS定位、远程控制等智能功能，提升使用体验。详细的硬件选购和软件配置指南。',
      author: '科技极客',
      category: '智能升级',
      categoryColor: 'bg-tertiary',
      publishTime: '2周前',
      views: '1.5k',
      likes: '203',
      comments: '35',
      imageUrl: 'https://s.coze.cn/image/vOo-MumAQkM/'
    },
    {
      id: 'mod-card-4',
      modId: 'MOD004',
      title: '2024年最值得购买的改装配件清单',
      summary: '精选优质改装配件品牌和产品，从电池到控制器，从灯具到轮胎，全方位提升你的电动车性能。',
      author: '配件专家',
      category: '配件推荐',
      categoryColor: 'bg-success',
      publishTime: '4天前',
      views: '765',
      likes: '124',
      comments: '41',
      imageUrl: 'https://s.coze.cn/image/Ci2EQb7Fv_w/'
    },
    {
      id: 'mod-card-5',
      modId: 'MOD005',
      title: '2024电动车改装法律法规完全解读',
      summary: '详细解读国家及地方关于电动车改装的法律法规，让你了解什么可以改，什么不能改，避免法律风险。',
      author: '法律顾问',
      category: '法规解读',
      categoryColor: 'bg-warning',
      publishTime: '1天前',
      views: '2.1k',
      likes: '89',
      comments: '67',
      imageUrl: 'https://s.coze.cn/image/o2oWXSwU0JM/'
    },
    {
      id: 'mod-card-6',
      modId: 'MOD006',
      title: '电动车电池升级完全教程：从选型到安装',
      summary: '零基础也能学会的电池升级教程，包含电池类型选择、容量计算、安装步骤和安全注意事项。',
      author: '电池专家',
      category: '教程',
      categoryColor: 'bg-info',
      publishTime: '5天前',
      views: '1.8k',
      likes: '267',
      comments: '89',
      imageUrl: 'https://s.coze.cn/image/zVXgzfdX-og/'
    },
    {
      id: 'mod-card-7',
      modId: 'MOD007',
      title: '电机功率升级指南：提升动力性能',
      summary: '详细介绍不同功率电机的特点，以及如何选择适合自己的电机，包含安装调试技巧。',
      author: '机械师老李',
      category: '性能提升',
      categoryColor: 'bg-danger',
      publishTime: '6天前',
      views: '1.3k',
      likes: '145',
      comments: '56',
      imageUrl: 'https://s.coze.cn/image/slqAbv4V4W0/'
    },
    {
      id: 'mod-card-8',
      modId: 'MOD008',
      title: '智能控制器改装：让你的电动车更聪明',
      summary: '介绍智能控制器的功能和优势，以及如何选择和安装，提升电动车的智能化水平。',
      author: '电子工程师',
      category: '智能升级',
      categoryColor: 'bg-tertiary',
      publishTime: '1周前',
      views: '987',
      likes: '112',
      comments: '34',
      imageUrl: 'https://s.coze.cn/image/6kB3mOQMFiY/'
    },
    {
      id: 'mod-card-9',
      modId: 'MOD009',
      title: 'LED灯光改装：提升夜间行车安全',
      summary: '从大灯到转向灯，全面升级你的电动车灯光系统，提高夜间行车安全性和美观度。',
      author: '灯光专家',
      category: '外观改装',
      categoryColor: 'bg-secondary',
      publishTime: '8天前',
      views: '654',
      likes: '78',
      comments: '29',
      imageUrl: 'https://s.coze.cn/image/ncIR97kYOxA/'
    }
  ];

  // 分类映射
  const categoryMap: Record<string, string> = {
    '性能提升': 'performance',
    '外观改装': 'appearance',
    '智能升级': 'smart_upgrade',
    '配件推荐': 'parts',
    '法规解读': 'regulations',
    '教程': 'tutorial',
    '案例': 'case'
  };

  // 筛选后的卡片
  const filteredCards = modificationCards.filter(card => {
    const matchesSearch = card.title.toLowerCase().includes(contentSearchKeyword.toLowerCase()) ||
                         card.summary.toLowerCase().includes(contentSearchKeyword.toLowerCase());
    
    const matchesCategory = activeFilter === 'all' || categoryMap[card.category] === activeFilter;
    
    return matchesSearch && matchesCategory;
  });

  // 处理侧边栏切换
  const handleSidebarToggle = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  // 处理全局搜索
  const handleGlobalSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const keyword = globalSearchKeyword.trim();
      if (keyword) {
        navigate(`/search-result?q=${encodeURIComponent(keyword)}`);
      }
    }
  };

  // 处理内容搜索
  const handleContentSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setContentSearchKeyword(e.target.value);
  };

  // 处理分类筛选
  const handleFilterClick = (filter: string) => {
    setActiveFilter(filter);
  };

  // 处理排序
  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSortBy(e.target.value);
  };

  // 处理卡片点击
  const handleCardClick = (modId: string) => {
    navigate(`/modification-detail?modId=${modId}`);
  };

  // 处理分页
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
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
            <Link to="/modification" className="text-primary font-medium border-b-2 border-primary py-1">改装知识</Link>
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
                placeholder="搜索改装案例、教程..." 
                value={globalSearchKeyword}
                onChange={(e) => setGlobalSearchKeyword(e.target.value)}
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
                  src="https://s.coze.cn/image/ReqPD8HboeA/" 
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
            <Link to="/modification" className="flex items-center space-x-3 px-3 py-2 rounded-lg bg-primary text-white">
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
      <main className={`mt-16 p-6 transition-all duration-300 ${!isSidebarCollapsed ? 'ml-60' : 'ml-14'}`}>
        {/* 页面头部 */}
        <section className="mb-6 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-text-primary mb-2">改装知识</h1>
              <nav className="text-sm text-text-secondary">
                <Link to="/home" className="hover:text-primary">首页</Link>
                <span className="mx-2">/</span>
                <span className="text-text-primary">改装知识</span>
              </nav>
            </div>
          </div>
        </section>

        {/* 工具栏区域 */}
        <section className="bg-white rounded-xl shadow-card p-4 mb-6 animate-slide-up">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            {/* 搜索框 */}
            <div className="flex-1 lg:max-w-md">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="搜索改装教程、案例..." 
                  value={contentSearchKeyword}
                  onChange={handleContentSearchChange}
                  className="w-full pl-10 pr-4 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
                <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary"></i>
              </div>
            </div>

            {/* 筛选和排序 */}
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
              {/* 分类筛选 */}
              <div className="flex items-center space-x-2">
                <span className="text-sm text-text-secondary">分类：</span>
                <div className="flex space-x-1">
                  <button 
                    onClick={() => handleFilterClick('all')}
                    className={`px-3 py-1 text-sm rounded-lg transition-colors ${activeFilter === 'all' ? styles.filterActive : styles.filterInactive}`}
                  >
                    全部
                  </button>
                  <button 
                    onClick={() => handleFilterClick('tutorial')}
                    className={`px-3 py-1 text-sm rounded-lg transition-colors ${activeFilter === 'tutorial' ? styles.filterActive : styles.filterInactive}`}
                  >
                    教程
                  </button>
                  <button 
                    onClick={() => handleFilterClick('smart_upgrade')}
                    className={`px-3 py-1 text-sm rounded-lg transition-colors ${activeFilter === 'smart_upgrade' ? styles.filterActive : styles.filterInactive}`}
                  >
                    智能升级
                  </button>
                  <button 
                    onClick={() => handleFilterClick('case')}
                    className={`px-3 py-1 text-sm rounded-lg transition-colors ${activeFilter === 'case' ? styles.filterActive : styles.filterInactive}`}
                  >
                    案例
                  </button>
                  <button 
                    onClick={() => handleFilterClick('parts')}
                    className={`px-3 py-1 text-sm rounded-lg transition-colors ${activeFilter === 'parts' ? styles.filterActive : styles.filterInactive}`}
                  >
                    配件
                  </button>
                  <button 
                    onClick={() => handleFilterClick('regulations')}
                    className={`px-3 py-1 text-sm rounded-lg transition-colors ${activeFilter === 'regulations' ? styles.filterActive : styles.filterInactive}`}
                  >
                    法规
                  </button>
                  <button 
                    onClick={() => handleFilterClick('performance')}
                    className={`px-3 py-1 text-sm rounded-lg transition-colors ${activeFilter === 'performance' ? styles.filterActive : styles.filterInactive}`}
                  >
                    性能
                  </button>
                  <button 
                    onClick={() => handleFilterClick('appearance')}
                    className={`px-3 py-1 text-sm rounded-lg transition-colors ${activeFilter === 'appearance' ? styles.filterActive : styles.filterInactive}`}
                  >
                    外观
                  </button>
                </div>
              </div>

              {/* 排序选项 */}
              <div className="flex items-center space-x-2">
                <span className="text-sm text-text-secondary">排序：</span>
                <select 
                  value={sortBy}
                  onChange={handleSortChange}
                  className="px-3 py-1 text-sm border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="latest">最新发布</option>
                  <option value="popular">最受欢迎</option>
                  <option value="views">最多浏览</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* 内容展示区域 */}
        <section className="mb-8 animate-slide-up">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCards.map((card) => (
              <article 
                key={card.id}
                onClick={() => handleCardClick(card.modId)}
                className={`bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all duration-300 cursor-pointer ${styles.cardHoverEffect}`}
              >
                <img 
                  src={card.imageUrl} 
                  alt={card.title} 
                  className="w-full h-56 object-cover rounded-t-xl"
                />
                <div className="p-6">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className={`${card.categoryColor} text-white text-xs px-2 py-1 rounded`}>
                      {card.category}
                    </span>
                    <span className="text-text-secondary text-sm">{card.publishTime}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-text-primary mb-2 hover:text-primary">
                    {card.title}
                  </h3>
                  <p className="text-text-secondary text-sm mb-4">{card.summary}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-text-secondary text-sm">
                      <i className="fas fa-user mr-1"></i>{card.author}
                    </span>
                    <div className="flex items-center space-x-4 text-text-secondary text-sm">
                      <span><i className="fas fa-eye mr-1"></i>{card.views}</span>
                      <span><i className="fas fa-heart mr-1"></i>{card.likes}</span>
                      <span><i className="fas fa-comment mr-1"></i>{card.comments}</span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 分页区域 */}
        <section className="flex items-center justify-between bg-white rounded-xl shadow-card p-4 animate-slide-up">
          <div className="text-sm text-text-secondary">
            显示第 <span>1</span> - <span>{filteredCards.length}</span> 条，共 <span>45</span> 条记录
          </div>
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-1 text-sm border border-border-light rounded-lg hover:bg-gray-50 disabled:opacity-50"
            >
              <i className="fas fa-chevron-left mr-1"></i>上一页
            </button>
            <div className="flex space-x-1">
              <button 
                onClick={() => handlePageChange(1)}
                className={`px-3 py-1 text-sm rounded-lg ${currentPage === 1 ? 'bg-primary text-white' : 'border border-border-light hover:bg-gray-50'}`}
              >
                1
              </button>
              <button 
                onClick={() => handlePageChange(2)}
                className={`px-3 py-1 text-sm rounded-lg ${currentPage === 2 ? 'bg-primary text-white' : 'border border-border-light hover:bg-gray-50'}`}
              >
                2
              </button>
              <button 
                onClick={() => handlePageChange(3)}
                className={`px-3 py-1 text-sm rounded-lg ${currentPage === 3 ? 'bg-primary text-white' : 'border border-border-light hover:bg-gray-50'}`}
              >
                3
              </button>
              <span className="px-3 py-1 text-sm text-text-secondary">...</span>
              <button 
                onClick={() => handlePageChange(5)}
                className={`px-3 py-1 text-sm rounded-lg ${currentPage === 5 ? 'bg-primary text-white' : 'border border-border-light hover:bg-gray-50'}`}
              >
                5
              </button>
            </div>
            <button 
              onClick={() => handlePageChange(currentPage + 1)}
              className="px-3 py-1 text-sm border border-border-light rounded-lg hover:bg-gray-50"
            >
              下一页<i className="fas fa-chevron-right ml-1"></i>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};

export default ModificationPage;

