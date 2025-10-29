

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './styles.module.css';

interface GuideCard {
  id: string;
  title: string;
  summary: string;
  category: 'maintenance' | 'troubleshoot' | 'battery' | 'safety' | 'cleaning';
  author: string;
  timeAgo: string;
  views: string;
  comments: string;
  imageUrl: string;
  guideId: string;
}

const PMaintenance: React.FC = () => {
  const navigate = useNavigate();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [globalSearchValue, setGlobalSearchValue] = useState('');
  const [guideSearchValue, setGuideSearchValue] = useState('');
  const [currentCategory, setCurrentCategory] = useState('all');
  const [currentSort, setCurrentSort] = useState('latest');

  // 设置页面标题
  useEffect(() => {
    const originalTitle = document.title;
    document.title = '使用维护指南 - 懂摩帝';
    return () => { document.title = originalTitle; };
  }, []);

  // 指南数据
  const guideCards: GuideCard[] = [
    {
      id: 'guide-card-1',
      title: '电动车日常保养完全指南：延长使用寿命的关键步骤',
      summary: '定期保养是保持电动车良好性能的关键，本文详细介绍轮胎、刹车、链条等各部件的保养方法...',
      category: 'maintenance',
      author: '机械专家',
      timeAgo: '2小时前',
      views: '2.1k',
      comments: '34',
      imageUrl: 'https://s.coze.cn/image/rdSCd5dJnmc/',
      guideId: 'guide-maintenance-001'
    },
    {
      id: 'guide-card-2',
      title: '电动车常见故障排查与解决方法：从症状到修复',
      summary: '当电动车出现问题时，如何快速诊断故障原因？本文提供了详细的故障排查流程图和解决方案...',
      category: 'troubleshoot',
      author: '维修技师',
      timeAgo: '5小时前',
      views: '1.8k',
      comments: '56',
      imageUrl: 'https://s.coze.cn/image/KBW2gR9_9xo/',
      guideId: 'guide-troubleshoot-001'
    },
    {
      id: 'guide-card-3',
      title: '锂电池正确使用与维护：延长续航和使用寿命的秘诀',
      summary: '电池是电动车的核心部件，正确的使用和维护方法能显著延长电池寿命，本文详细介绍充电、存放等要点...',
      category: 'battery',
      author: '电池专家',
      timeAgo: '1天前',
      views: '3.2k',
      comments: '89',
      imageUrl: 'https://s.coze.cn/image/S_VStVlYbuQ/',
      guideId: 'guide-battery-001'
    },
    {
      id: 'guide-card-4',
      title: '安全骑行完全指南：从基础姿势到应急处理',
      summary: '安全骑行不仅关乎个人安全，也影响他人。本文涵盖正确骑行姿势、交通规则、应急处理等全方位安全知识...',
      category: 'safety',
      author: '安全教官',
      timeAgo: '2天前',
      views: '1.5k',
      comments: '23',
      imageUrl: 'https://s.coze.cn/image/54Lmni9Dmb8/',
      guideId: 'guide-safety-001'
    },
    {
      id: 'guide-card-5',
      title: '电动车深度清洁教程：让你的爱车焕然一新',
      summary: '定期清洁不仅让电动车外观整洁，还能及时发现潜在问题。本文提供详细的清洁步骤和注意事项...',
      category: 'cleaning',
      author: '清洁专家',
      timeAgo: '3天前',
      views: '987',
      comments: '15',
      imageUrl: 'https://s.coze.cn/image/Fs3ELY-8x5w/',
      guideId: 'guide-cleaning-001'
    },
    {
      id: 'guide-card-6',
      title: '轮胎保养与更换指南：确保骑行安全的第一道防线',
      summary: '轮胎是电动车与地面接触的唯一部件，其状态直接影响骑行安全。本文介绍轮胎检查、保养和更换的完整流程...',
      category: 'maintenance',
      author: '轮胎专家',
      timeAgo: '1周前',
      views: '1.3k',
      comments: '45',
      imageUrl: 'https://s.coze.cn/image/v-TOdRjfywk/',
      guideId: 'guide-maintenance-002'
    },
    {
      id: 'guide-card-7',
      title: '电机故障诊断与维修：从异响到完全失效的解决方案',
      summary: '电机是电动车的动力核心，了解常见的电机故障类型和解决方法，让你在遇到问题时能够快速应对...',
      category: 'troubleshoot',
      author: '电机工程师',
      timeAgo: '1周前',
      views: '1.7k',
      comments: '67',
      imageUrl: 'https://s.coze.cn/image/hq7HFfIitIk/',
      guideId: 'guide-troubleshoot-002'
    },
    {
      id: 'guide-card-8',
      title: '电动车电池更换完全指南：选择、安装与注意事项',
      summary: '当电池性能下降时，如何选择合适的替换电池？本文详细介绍电池选购要点、安装步骤和安全注意事项...',
      category: 'battery',
      author: '电池专家',
      timeAgo: '2周前',
      views: '2.5k',
      comments: '92',
      imageUrl: 'https://s.coze.cn/image/RM5fSI5gx0U/',
      guideId: 'guide-battery-002'
    },
    {
      id: 'guide-card-9',
      title: '夜间骑行安全指南：灯光、装备与注意事项',
      summary: '夜间骑行存在更多安全隐患，正确的灯光配置和防护装备至关重要。本文提供全面的夜间骑行安全建议...',
      category: 'safety',
      author: '安全专家',
      timeAgo: '2周前',
      views: '1.1k',
      comments: '31',
      imageUrl: 'https://s.coze.cn/image/Ukbib4mC-5M/',
      guideId: 'guide-safety-002'
    }
  ];

  // 筛选指南
  const filteredGuides = guideCards.filter(card => {
    const keywordMatch = !guideSearchValue || 
      card.title.toLowerCase().includes(guideSearchValue.toLowerCase()) ||
      card.summary.toLowerCase().includes(guideSearchValue.toLowerCase());
    
    const categoryMatch = currentCategory === 'all' || card.category === currentCategory;
    
    return keywordMatch && categoryMatch;
  });

  // 处理侧边栏切换
  const handleSidebarToggle = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  // 处理全局搜索
  const handleGlobalSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const keyword = globalSearchValue.trim();
      if (keyword) {
        navigate(`/search-result?q=${encodeURIComponent(keyword)}`);
      }
    }
  };

  // 处理指南搜索
  const handleGuideSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setGuideSearchValue(e.target.value);
  };

  // 处理分类筛选
  const handleCategoryFilterClick = (category: string) => {
    setCurrentCategory(category);
  };

  // 处理排序
  const handleSortClick = (sort: string) => {
    setCurrentSort(sort);
  };

  // 处理指南标题点击
  const handleGuideTitleClick = (guideId: string) => {
    navigate(`/detail?guideId=${guideId}`);
  };

  // 获取分类标签样式
  const getCategoryBadgeStyle = (category: string) => {
    switch (category) {
      case 'maintenance':
        return 'bg-success';
      case 'troubleshoot':
        return 'bg-danger';
      case 'battery':
        return 'bg-warning';
      case 'safety':
        return 'bg-info';
      case 'cleaning':
        return 'bg-secondary';
      default:
        return 'bg-gray-500';
    }
  };

  // 获取分类显示名称
  const getCategoryDisplayName = (category: string) => {
    switch (category) {
      case 'maintenance':
        return '保养';
      case 'troubleshoot':
        return '故障';
      case 'battery':
        return '电池';
      case 'safety':
        return '安全';
      case 'cleaning':
        return '清洁';
      default:
        return category;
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
            <Link to="/maintenance" className="text-primary font-medium border-b-2 border-primary py-1">使用维护</Link>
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
                  src="https://s.coze.cn/image/GMUxOme-WUE/" 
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
            <Link to="/modification" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-tools w-5"></i>
              {!isSidebarCollapsed && <span>改装知识</span>}
            </Link>
            <Link to="/compare" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-balance-scale w-5"></i>
              {!isSidebarCollapsed && <span>产品对比</span>}
            </Link>
            <Link to="/maintenance" className="flex items-center space-x-3 px-3 py-2 rounded-lg bg-primary text-white">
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
              <h1 className="text-3xl font-bold text-text-primary mb-2">使用维护指南</h1>
              <nav className="text-sm text-text-secondary">
                <Link to="/home" className="hover:text-primary">首页</Link>
                <span className="mx-2">/</span>
                <span className="text-text-primary">使用维护指南</span>
              </nav>
            </div>
          </div>
        </section>

        {/* 工具栏区域 */}
        <section className="bg-white rounded-xl shadow-card p-6 mb-6 animate-slide-up">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            {/* 搜索框 */}
            <div className="flex-1 max-w-md">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="搜索维护指南..." 
                  value={guideSearchValue}
                  onChange={handleGuideSearchChange}
                  className="w-full pl-10 pr-4 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
                <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary"></i>
              </div>
            </div>

            {/* 筛选和排序 */}
            <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
              {/* 分类筛选 */}
              <div className="flex items-center space-x-2">
                <span className="text-sm text-text-secondary">分类：</span>
                <div className="flex space-x-2">
                  <button 
                    onClick={() => handleCategoryFilterClick('all')}
                    className={`px-3 py-1 text-sm rounded-lg transition-colors ${currentCategory === 'all' ? styles.filterActive : styles.filterInactive} hover:bg-gray-100`}
                  >
                    全部
                  </button>
                  <button 
                    onClick={() => handleCategoryFilterClick('maintenance')}
                    className={`px-3 py-1 text-sm rounded-lg transition-colors ${currentCategory === 'maintenance' ? styles.filterActive : styles.filterInactive} hover:bg-gray-100`}
                  >
                    保养
                  </button>
                  <button 
                    onClick={() => handleCategoryFilterClick('troubleshoot')}
                    className={`px-3 py-1 text-sm rounded-lg transition-colors ${currentCategory === 'troubleshoot' ? styles.filterActive : styles.filterInactive} hover:bg-gray-100`}
                  >
                    故障
                  </button>
                  <button 
                    onClick={() => handleCategoryFilterClick('battery')}
                    className={`px-3 py-1 text-sm rounded-lg transition-colors ${currentCategory === 'battery' ? styles.filterActive : styles.filterInactive} hover:bg-gray-100`}
                  >
                    电池
                  </button>
                  <button 
                    onClick={() => handleCategoryFilterClick('safety')}
                    className={`px-3 py-1 text-sm rounded-lg transition-colors ${currentCategory === 'safety' ? styles.filterActive : styles.filterInactive} hover:bg-gray-100`}
                  >
                    安全
                  </button>
                  <button 
                    onClick={() => handleCategoryFilterClick('cleaning')}
                    className={`px-3 py-1 text-sm rounded-lg transition-colors ${currentCategory === 'cleaning' ? styles.filterActive : styles.filterInactive} hover:bg-gray-100`}
                  >
                    清洁
                  </button>
                </div>
              </div>

              {/* 排序选项 */}
              <div className="flex items-center space-x-2">
                <span className="text-sm text-text-secondary">排序：</span>
                <div className="flex space-x-2">
                  <button 
                    onClick={() => handleSortClick('latest')}
                    className={`px-3 py-1 text-sm rounded-lg transition-colors ${currentSort === 'latest' ? styles.sortActive : styles.sortInactive} hover:bg-gray-100`}
                  >
                    最新
                  </button>
                  <button 
                    onClick={() => handleSortClick('popular')}
                    className={`px-3 py-1 text-sm rounded-lg transition-colors ${currentSort === 'popular' ? styles.sortActive : styles.sortInactive} hover:bg-gray-100`}
                  >
                    最热
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 内容展示区域 */}
        <section className="mb-8 animate-slide-up">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGuides.map((card) => (
              <article 
                key={card.id}
                className={`bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all duration-300 ${styles.cardHoverEffect}`}
              >
                <img 
                  src={card.imageUrl}
                  alt={card.title}
                  className="w-full h-48 object-cover rounded-t-xl"
                />
                <div className="p-6">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className={`${getCategoryBadgeStyle(card.category)} text-white text-xs px-2 py-1 rounded`}>
                      {getCategoryDisplayName(card.category)}
                    </span>
                    <span className="text-text-secondary text-sm">{card.timeAgo}</span>
                  </div>
                  <h3 
                    className="text-lg font-semibold text-text-primary mb-2 hover:text-primary cursor-pointer"
                    onClick={() => handleGuideTitleClick(card.guideId)}
                  >
                    {card.title}
                  </h3>
                  <p className="text-text-secondary text-sm mb-4">{card.summary}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-text-secondary text-sm">
                      <i className="fas fa-user mr-1"></i>{card.author}
                    </span>
                    <div className="flex items-center space-x-4 text-text-secondary text-sm">
                      <span><i className="fas fa-eye mr-1"></i>{card.views}</span>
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
            显示第 <span>1</span> - <span>{filteredGuides.length}</span> 条，共 <span>156</span> 条记录
          </div>
          <div className="flex items-center space-x-2">
            <button className="px-3 py-1 text-sm border border-border-light rounded-lg hover:bg-gray-50 disabled:opacity-50" disabled>
              <i className="fas fa-chevron-left mr-1"></i>上一页
            </button>
            <div className="flex space-x-1">
              <button className="px-3 py-1 text-sm bg-primary text-white rounded-lg">1</button>
              <button className="px-3 py-1 text-sm border border-border-light rounded-lg hover:bg-gray-50">2</button>
              <button className="px-3 py-1 text-sm border border-border-light rounded-lg hover:bg-gray-50">3</button>
              <span className="px-2 py-1 text-sm text-text-secondary">...</span>
              <button className="px-3 py-1 text-sm border border-border-light rounded-lg hover:bg-gray-50">18</button>
            </div>
            <button className="px-3 py-1 text-sm border border-border-light rounded-lg hover:bg-gray-50">
              下一页<i className="fas fa-chevron-right ml-1"></i>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};

export default PMaintenance;

