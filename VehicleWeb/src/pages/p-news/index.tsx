

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './styles.module.css';

interface NewsItem {
  id: string;
  category: string;
  categoryColor: string;
  timeAgo: string;
  title: string;
  summary: string;
  author: string;
  views: string;
  comments: string;
  likes: string;
  imageUrl: string;
  isLiked: boolean;
}

const NewsPage: React.FC = () => {
  const navigate = useNavigate();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [sortBy, setSortBy] = useState('time');
  const [globalSearchValue, setGlobalSearchValue] = useState('');
  const [newsSearchValue, setNewsSearchValue] = useState('');
  const [newsItems, setNewsItems] = useState<NewsItem[]>([
    {
      id: 'news-001',
      category: '新车评测',
      categoryColor: 'bg-primary',
      timeAgo: '2小时前',
      title: '2024年最新电动车技术趋势深度解析',
      summary: '从电池技术到智能驾驶，全面解读今年电动车行业的最新发展趋势。本文将深入分析固态电池、快充技术、智能化配置等关键领域的突破，为消费者提供专业的购车参考...',
      author: '电动车专家',
      views: '1.2k',
      comments: '23',
      likes: '89',
      imageUrl: 'https://s.coze.cn/image/WEy3mJNexqY/',
      isLiked: false
    },
    {
      id: 'news-002',
      category: '车型导购',
      categoryColor: 'bg-secondary',
      timeAgo: '5小时前',
      title: '雅迪冠能3 S9评测：续航与性能的完美平衡',
      summary: '经过一周的深度测试，这款车型在续航里程和动力表现上都有出色表现。搭载最新的TTFAR 8级增程系统，实测续航达到150公里，爬坡能力也有显著提升...',
      author: '骑行达人',
      views: '856',
      comments: '18',
      likes: '67',
      imageUrl: 'https://s.coze.cn/image/lOVOPsESQu0/',
      isLiked: false
    },
    {
      id: 'news-003',
      category: '行业新闻',
      categoryColor: 'bg-tertiary',
      timeAgo: '1天前',
      title: '2024年电动车新国标政策全面解读',
      summary: '新政策对电动车生产、销售和使用将产生哪些影响，一文读懂。本文详细解读新国标的技术要求、过渡期安排以及对消费者的实际影响...',
      author: '政策研究员',
      views: '2.1k',
      comments: '45',
      likes: '156',
      imageUrl: 'https://s.coze.cn/image/dCH2Bh7kgV8/',
      isLiked: false
    },
    {
      id: 'news-004',
      category: '新车评测',
      categoryColor: 'bg-primary',
      timeAgo: '2天前',
      title: '小牛电动MQi LITE 2024款深度体验',
      summary: '作为小牛电动的入门级车型，MQi LITE在保持性价比的同时，在智能化和续航方面都有不错表现。适合城市通勤的年轻用户...',
      author: '城市通勤者',
      views: '643',
      comments: '12',
      likes: '45',
      imageUrl: 'https://s.coze.cn/image/aLiic4GeeYw/',
      isLiked: false
    },
    {
      id: 'news-005',
      category: '车型导购',
      categoryColor: 'bg-secondary',
      timeAgo: '3天前',
      title: '九号E200P ONE：性能怪兽的终极体验',
      summary: '作为九号的旗舰车型，E200P ONE在动力、智能化和安全性方面都达到了新的高度。适合追求极致性能的用户...',
      author: '性能爱好者',
      views: '987',
      comments: '34',
      likes: '123',
      imageUrl: 'https://s.coze.cn/image/4juf0S1OElA/',
      isLiked: false
    },
    {
      id: 'news-006',
      category: '行业新闻',
      categoryColor: 'bg-tertiary',
      timeAgo: '4天前',
      title: '爱玛科技发布2024年战略规划，智能化成重点',
      summary: '爱玛科技在年度战略发布会上宣布，将加大在智能化、网联化方面的投入，计划推出更多具备智能功能的新车型...',
      author: '行业观察员',
      views: '1.5k',
      comments: '28',
      likes: '92',
      imageUrl: 'https://s.coze.cn/image/oFFfmv-onX0/',
      isLiked: false
    }
  ]);

  useEffect(() => {
    const originalTitle = document.title;
    document.title = '新车资讯 - 懂摩帝';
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

  const handleNewsSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const keyword = newsSearchValue.trim();
      if (keyword) {
        navigate(`/search-result?q=${encodeURIComponent(keyword)}&type=news`);
      }
    }
  };

  const handleFilterClick = (filter: string) => {
    setActiveFilter(filter);
    console.log('筛选分类:', filter);
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const sortValue = e.target.value;
    setSortBy(sortValue);
    console.log('排序方式:', sortValue);
  };

  const handleNewsItemClick = (newsId: string) => {
    navigate(`/detail?type=news&newsId=${newsId}`);
  };

  const handleLikeToggle = (newsId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNewsItems(prevItems =>
      prevItems.map(item =>
        item.id === newsId ? { ...item, isLiked: !item.isLiked } : item
      )
    );
  };

  const handleShareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    console.log('分享功能');
  };

  const handlePrevPage = () => {
    console.log('上一页');
  };

  const handleNextPage = () => {
    console.log('下一页');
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
              <div className={`w-8 h-8 ${styles.gradientBg} rounded-lg flex items-center justify-center`}>
                <i className="fas fa-motorcycle text-white text-sm"></i>
              </div>
              <span className="text-xl font-bold text-text-primary">懂摩帝</span>
            </div>
          </div>
          
          {/* 中间：主导航菜单 */}
          <nav className="hidden lg:flex items-center space-x-8">
            <Link to="/home" className="text-text-secondary hover:text-primary py-1 transition-colors">首页</Link>
            <Link to="/news" className="text-primary font-medium border-b-2 border-primary py-1">新车资讯</Link>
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
                  src="https://s.coze.cn/image/fcnO2014JHY/" 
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
            <Link to="/news" className="flex items-center space-x-3 px-3 py-2 rounded-lg bg-primary text-white">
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
      <main className={`mt-16 p-6 transition-all duration-300 ${!isSidebarCollapsed ? 'ml-60' : 'ml-14'}`}>
        {/* 页面头部 */}
        <section className="mb-6 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-text-primary">新车资讯</h1>
              <nav className="flex items-center space-x-2 text-sm text-text-secondary mt-1">
                <Link to="/home" className="hover:text-primary">首页</Link>
                <i className="fas fa-chevron-right text-xs"></i>
                <span>新车资讯</span>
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
                  placeholder="搜索资讯内容..." 
                  value={newsSearchValue}
                  onChange={(e) => setNewsSearchValue(e.target.value)}
                  onKeyPress={handleNewsSearchKeyPress}
                  className="w-full pl-10 pr-4 py-3 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
                <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary"></i>
              </div>
            </div>

            {/* 筛选和排序 */}
            <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
              {/* 分类筛选 */}
              <div className="flex space-x-2">
                <button 
                  onClick={() => handleFilterClick('all')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeFilter === 'all' ? styles.filterActive : `${styles.filterInactive} hover:bg-gray-50`}`}
                >
                  全部
                </button>
                <button 
                  onClick={() => handleFilterClick('review')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeFilter === 'review' ? styles.filterActive : `${styles.filterInactive} hover:bg-gray-50`}`}
                >
                  新车评测
                </button>
                <button 
                  onClick={() => handleFilterClick('guide')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeFilter === 'guide' ? styles.filterActive : `${styles.filterInactive} hover:bg-gray-50`}`}
                >
                  车型导购
                </button>
                <button 
                  onClick={() => handleFilterClick('news')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeFilter === 'news' ? styles.filterActive : `${styles.filterInactive} hover:bg-gray-50`}`}
                >
                  行业新闻
                </button>
              </div>

              {/* 排序选项 */}
              <div className="flex space-x-2">
                <select 
                  value={sortBy}
                  onChange={handleSortChange}
                  className="px-4 py-2 border border-border-light rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="time">按时间排序</option>
                  <option value="popularity">按热度排序</option>
                  <option value="views">按浏览量排序</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* 内容展示区域 */}
        <section className="mb-8 animate-slide-up">
          <div className="space-y-6">
            {newsItems.map((item) => (
              <article 
                key={item.id}
                onClick={() => handleNewsItemClick(item.id)}
                className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 cursor-pointer`}
              >
                <div className="flex flex-col lg:flex-row">
                  <div className="lg:w-1/3">
                    <img 
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-48 object-cover rounded-t-xl lg:rounded-t-none lg:rounded-l-xl"
                    />
                  </div>
                  <div className="lg:w-2/3 p-6">
                    <div className="flex items-center space-x-2 mb-3">
                      <span className={`${item.categoryColor} text-white text-xs px-2 py-1 rounded`}>
                        {item.category}
                      </span>
                      <span className="text-text-secondary text-sm">{item.timeAgo}</span>
                    </div>
                    <h3 className="text-xl font-semibold text-text-primary mb-3 hover:text-primary transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-text-secondary text-sm mb-4 line-clamp-3">
                      {item.summary}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-text-secondary text-sm">
                        <span><i className="fas fa-user mr-1"></i>{item.author}</span>
                        <span><i className="fas fa-eye mr-1"></i>{item.views}</span>
                        <span><i className="fas fa-comment mr-1"></i>{item.comments}</span>
                        <span><i className="fas fa-heart mr-1"></i>{item.likes}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button 
                          onClick={(e) => handleLikeToggle(item.id, e)}
                          className={`transition-colors ${item.isLiked ? 'text-danger' : 'text-text-secondary hover:text-danger'}`}
                        >
                          <i className={`${item.isLiked ? 'fas' : 'far'} fa-heart`}></i>
                        </button>
                        <button 
                          onClick={handleShareClick}
                          className="text-text-secondary hover:text-primary transition-colors"
                        >
                          <i className="fas fa-share"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 分页区域 */}
        <section className="flex items-center justify-between bg-white rounded-xl shadow-card p-6 animate-slide-up">
          <div className="text-sm text-text-secondary">
            显示第 <span className="font-medium text-text-primary">1-6</span> 条，共 <span className="font-medium text-text-primary">156</span> 条记录
          </div>
          <div className="flex items-center space-x-2">
            <button 
              onClick={handlePrevPage}
              disabled
              className="px-3 py-2 text-sm border border-border-light rounded-lg text-text-secondary hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <i className="fas fa-chevron-left mr-1"></i>上一页
            </button>
            <button className="px-3 py-2 text-sm bg-primary text-white rounded-lg">1</button>
            <button className="px-3 py-2 text-sm border border-border-light rounded-lg text-text-secondary hover:bg-gray-50 transition-colors">2</button>
            <button className="px-3 py-2 text-sm border border-border-light rounded-lg text-text-secondary hover:bg-gray-50 transition-colors">3</button>
            <span className="px-3 py-2 text-sm text-text-secondary">...</span>
            <button className="px-3 py-2 text-sm border border-border-light rounded-lg text-text-secondary hover:bg-gray-50 transition-colors">26</button>
            <button 
              onClick={handleNextPage}
              className="px-3 py-2 text-sm border border-border-light rounded-lg text-text-secondary hover:bg-gray-50 transition-colors"
            >
              下一页<i className="fas fa-chevron-right ml-1"></i>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};

export default NewsPage;

