

import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import styles from './styles.module.css';
import { SearchResult, FilterType, SortType } from './types';

const SearchResultPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  // URL参数获取
  const keyword = searchParams.get('q') || searchParams.get('keyword') || '';
  
  // 状态管理
  const [currentFilter, setCurrentFilter] = useState<FilterType>('all');
  const [currentSort, setCurrentSort] = useState<SortType>('relevance');
  const [currentPage, setCurrentPage] = useState(1);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [globalSearchValue, setGlobalSearchValue] = useState(keyword);
  
  const pageSize = 10;

  // 模拟搜索结果数据
  const mockResults: SearchResult[] = [
    {
      id: 'news1',
      type: 'news',
      title: '小牛电动NQi 2024款深度评测：续航与性能的完美平衡',
      summary: '全新小牛电动NQi 2024款在保持经典设计的同时，在续航里程和动力性能上都有显著提升...',
      source: '新车资讯',
      time: '2024-01-15 14:30',
      image: 'https://s.coze.cn/image/TiTw-6bJXxM/',
      url: '/detail?type=news&newsId=news1'
    },
    {
      id: 'secondhand1',
      type: 'secondhand',
      title: '二手小牛NQi 2023款 个人车源 车况良好',
      summary: '2023年购买的小牛NQi，仅行驶5000公里，电池状态良好，手续齐全...',
      source: '二手车',
      time: '2024-01-15 10:20',
      image: 'https://s.coze.cn/image/nKb7lGN8sLI/',
      url: '/detail?type=secondhand&secondhandId=secondhand1'
    },
    {
      id: 'model1',
      type: 'model',
      title: '小牛电动NQi 都市通勤首选',
      summary: '小牛电动NQi系列是都市通勤的理想选择，时尚的设计、可靠的性能和优秀的续航表现...',
      source: '车型数据库',
      time: '2024-01-14 16:45',
      image: 'https://s.coze.cn/image/YtZaz-_PJPI/',
      url: '/detail?type=model&modelId=model1'
    },
    {
      id: 'modification1',
      type: 'modification',
      title: '小牛NQi极限续航改装教程：轻松突破200公里',
      summary: '通过电池升级和控制器优化，让你的小牛电动车续航翻倍，详细的改装步骤和注意事项...',
      source: '改装知识',
      time: '2024-01-14 09:15',
      image: 'https://s.coze.cn/image/nnJvW4HZ0JE/',
      url: '/detail?type=modification&modId=modification1'
    },
    {
      id: 'maintenance1',
      type: 'maintenance',
      title: '小牛电动车电池维护完全指南',
      summary: '正确的电池使用和维护方法可以显著延长电池寿命，包括充电技巧、存放注意事项等...',
      source: '使用维护',
      time: '2024-01-13 11:30',
      image: 'https://s.coze.cn/image/4cuej26TI3Y/',
      url: '/detail?type=maintenance&guideId=maintenance1'
    },
    {
      id: 'news2',
      type: 'news',
      title: '2024年电动车新国标对小牛车型的影响分析',
      summary: '新国标实施后，小牛电动各系列车型的合规情况和用户需要注意的事项...',
      source: '新车资讯',
      time: '2024-01-12 15:20',
      image: 'https://s.coze.cn/image/GxIk7_uepL0/',
      url: '/detail?type=news&newsId=news2'
    }
  ];

  // 设置页面标题
  useEffect(() => {
    const originalTitle = document.title;
    document.title = '搜索结果 - 懂摩帝';
    return () => { document.title = originalTitle; };
  }, []);

  // 高亮搜索关键词
  const highlightKeyword = (text: string, keyword: string): string => {
    if (!keyword) return text;
    const regex = new RegExp(`(${keyword})`, 'gi');
    return text.replace(regex, '<span class="' + styles.searchHighlight + '">$1</span>');
  };

  // 筛选搜索结果
  const filterResults = (results: SearchResult[], filter: FilterType, keyword: string): SearchResult[] => {
    return results.filter(item => {
      if (filter !== 'all' && item.type !== filter) return false;
      if (keyword) {
        const lowerKeyword = keyword.toLowerCase();
        return item.title.toLowerCase().includes(lowerKeyword) || 
               item.summary.toLowerCase().includes(lowerKeyword);
      }
      return true;
    });
  };

  // 排序搜索结果
  const sortResults = (results: SearchResult[], sort: SortType): SearchResult[] => {
    const sorted = [...results];
    switch (sort) {
      case 'time-desc':
        return sorted.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
      case 'time-asc':
        return sorted.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());
      case 'popularity':
        return sorted.sort(() => Math.random() - 0.5); // 模拟热度排序
      default:
        return sorted;
    }
  };

  // 生成分页结果
  const paginateResults = (results: SearchResult[], page: number, pageSize: number) => {
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    return {
      current: results.slice(start, end),
      total: results.length
    };
  };

  // 获取处理后的结果
  const getProcessedResults = () => {
    let results = [...mockResults];
    
    // 筛选
    results = filterResults(results, currentFilter, keyword);
    
    // 排序
    results = sortResults(results, currentSort);
    
    // 分页
    return paginateResults(results, currentPage, pageSize);
  };

  const processedResults = getProcessedResults();
  const totalResults = processedResults.total;
  const currentResults = processedResults.current;
  const totalPages = Math.ceil(totalResults / pageSize);

  // 处理筛选变化
  const handleFilterChange = (filter: FilterType) => {
    setCurrentFilter(filter);
    setCurrentPage(1); // 重置到第一页
  };

  // 处理排序变化
  const handleSortChange = (sort: SortType) => {
    setCurrentSort(sort);
    setCurrentPage(1); // 重置到第一页
  };

  // 处理分页
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // 处理侧边栏切换
  const handleSidebarToggle = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  // 处理全局搜索
  const handleGlobalSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const newKeyword = (e.target as HTMLInputElement).value.trim();
      if (newKeyword && newKeyword !== keyword) {
        navigate(`/search-result?q=${encodeURIComponent(newKeyword)}`);
      }
    }
  };

  // 处理搜索结果卡片点击
  const handleResultClick = (url: string) => {
    navigate(url);
  };

  // 生成页码按钮
  const renderPageNumbers = () => {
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
          className={`px-3 py-2 text-sm rounded-lg ${
            i === currentPage 
              ? 'bg-primary text-white' 
              : 'border border-border-light hover:bg-gray-50'
          }`}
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
                onKeyPress={handleGlobalSearch}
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
                  src="https://s.coze.cn/image/CWytadi5xrM/" 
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
          <div className="bg-white rounded-xl shadow-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-text-primary mb-2">搜索结果</h1>
                <nav className="text-sm text-text-secondary">
                  <Link to="/home" className="hover:text-primary">首页</Link>
                  <span className="mx-2">/</span>
                  <span>搜索结果</span>
                </nav>
              </div>
            </div>
            
            {/* 搜索关键词显示 */}
            <div className="bg-bg-secondary rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <i className="fas fa-search text-text-secondary"></i>
                <span className="text-text-secondary">搜索关键词：</span>
                <span className={`${styles.searchHighlight} text-text-primary`}>{keyword}</span>
                <span className="text-text-secondary">，共找到 <span className="font-semibold text-primary">{totalResults}</span> 条结果</span>
              </div>
            </div>
          </div>
        </section>

        {/* 工具栏区域 */}
        <section className="mb-6 animate-slide-up">
          <div className="bg-white rounded-xl shadow-card p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              {/* 分类筛选 */}
              <div className="flex items-center space-x-2">
                <span className="text-sm text-text-secondary">内容类型：</span>
                <button 
                  className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                    currentFilter === 'all' ? styles.filterActive : styles.filterInactive + ' hover:bg-gray-200'
                  }`}
                  onClick={() => handleFilterChange('all')}
                >
                  全部
                </button>
                <button 
                  className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                    currentFilter === 'news' ? styles.filterActive : styles.filterInactive + ' hover:bg-gray-200'
                  }`}
                  onClick={() => handleFilterChange('news')}
                >
                  资讯
                </button>
                <button 
                  className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                    currentFilter === 'secondhand' ? styles.filterActive : styles.filterInactive + ' hover:bg-gray-200'
                  }`}
                  onClick={() => handleFilterChange('secondhand')}
                >
                  二手车
                </button>
                <button 
                  className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                    currentFilter === 'models' ? styles.filterActive : styles.filterInactive + ' hover:bg-gray-200'
                  }`}
                  onClick={() => handleFilterChange('models')}
                >
                  车型
                </button>
                <button 
                  className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                    currentFilter === 'modification' ? styles.filterActive : styles.filterInactive + ' hover:bg-gray-200'
                  }`}
                  onClick={() => handleFilterChange('modification')}
                >
                  改装
                </button>
                <button 
                  className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                    currentFilter === 'maintenance' ? styles.filterActive : styles.filterInactive + ' hover:bg-gray-200'
                  }`}
                  onClick={() => handleFilterChange('maintenance')}
                >
                  维护
                </button>
              </div>
              
              {/* 排序选项 */}
              <div className="flex items-center space-x-2">
                <span className="text-sm text-text-secondary">排序：</span>
                <select 
                  value={currentSort}
                  onChange={(e) => handleSortChange(e.target.value as SortType)}
                  className="px-3 py-2 text-sm border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="relevance">相关度</option>
                  <option value="time-desc">时间（最新）</option>
                  <option value="time-asc">时间（最早）</option>
                  <option value="popularity">热度</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* 搜索结果列表 */}
        <section className="mb-8 animate-slide-up">
          <div className="space-y-4">
            {currentResults.length > 0 ? (
              currentResults.map(item => (
                <article 
                  key={item.id}
                  className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 cursor-pointer`}
                  onClick={() => handleResultClick(item.url)}
                >
                  <div className="flex p-6">
                    <img 
                      src={item.image} 
                      alt={item.title} 
                      className="w-24 h-24 object-cover rounded-lg mr-4"
                    />
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="bg-primary text-white text-xs px-2 py-1 rounded">{item.source}</span>
                        <span className="text-text-secondary text-sm">{item.time}</span>
                      </div>
                      <h3 
                        className="text-lg font-semibold text-text-primary mb-2 hover:text-primary"
                        dangerouslySetInnerHTML={{ __html: highlightKeyword(item.title, keyword) }}
                      />
                      <p 
                        className="text-text-secondary text-sm mb-3"
                        dangerouslySetInnerHTML={{ __html: highlightKeyword(item.summary, keyword) }}
                      />
                      <div className="flex items-center justify-between text-sm text-text-secondary">
                        <span><i className="fas fa-eye mr-1"></i>{Math.floor(Math.random() * 1000) + 500} 次浏览</span>
                        <span><i className="fas fa-heart mr-1"></i>{Math.floor(Math.random() * 100) + 20} 次收藏</span>
                      </div>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <div className="text-center py-16">
                <i className="fas fa-search text-6xl text-text-secondary mb-4"></i>
                <h3 className="text-xl font-semibold text-text-primary mb-2">没有找到相关结果</h3>
                <p className="text-text-secondary mb-6">请尝试使用其他关键词或浏览我们的其他内容</p>
                <Link to="/home" className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-secondary transition-colors">
                  返回首页
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* 分页区域 */}
        {totalResults > 0 && (
          <section className="animate-slide-up">
            <div className="bg-white rounded-xl shadow-card p-4">
              <div className="flex items-center justify-between">
                <div className="text-sm text-text-secondary">
                  显示第 <span>{(currentPage - 1) * pageSize + 1}</span> - <span>{Math.min(currentPage * pageSize, totalResults)}</span> 条，共 <span>{totalResults}</span> 条结果
                </div>
                <div className="flex items-center space-x-2">
                  <button 
                    className="px-3 py-2 text-sm border border-border-light rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={currentPage === 1}
                    onClick={() => handlePageChange(currentPage - 1)}
                  >
                    <i className="fas fa-chevron-left"></i>
                  </button>
                  <div className="flex items-center space-x-1">
                    {renderPageNumbers()}
                  </div>
                  <button 
                    className="px-3 py-2 text-sm border border-border-light rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={currentPage === totalPages}
                    onClick={() => handlePageChange(currentPage + 1)}
                  >
                    <i className="fas fa-chevron-right"></i>
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default SearchResultPage;

