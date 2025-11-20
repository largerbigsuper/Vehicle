

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './styles.module.css';
import Layout from '../../components/Layout';
import Toast from '../../components/Toast';
import Breadcrumb from '../../components/Breadcrumb';
import { useToast } from '../../hooks/useToast';

interface NewsItem {
  id: string;
  title: string;
  content: string;
  author: string;
  article_type: string;
  category: string;
  tags?: string[];
  view_count: number;
  share_count: number;
  like_count: number;
  comment_count: number;
  is_top: boolean;
  is_recommended: boolean;
  created_at: string;
  updated_at?: string;
  published_at?: string;
}

const NewsPage: React.FC = () => {
  const navigate = useNavigate();
  const { toast, showToast, hideToast } = useToast();
  const [activeFilter, setActiveFilter] = useState('all');
  const [sortBy, setSortBy] = useState('time');
  const [newsSearchValue, setNewsSearchValue] = useState('');
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [categories, setCategories] = useState<string[]>([]);
  
  // API基础URL
  const API_BASE_URL = 'http://localhost:8000/api/v1';
  
  // API请求封装
  const apiRequest = async (url: string, options: RequestInit = {}) => {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      'Content-Type': 'application/json',
      ...options.headers,
      ...options
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: '请求失败' }));
      throw new Error(error.detail || '请求失败');
    }
    
    return response.json();
  };
  
  // 获取分类列表
  const fetchCategories = async () => {
    try {
      const response = await apiRequest('/articles/categories?article_type=news');
      setCategories(response.data || []);
    } catch (error: any) {
      console.error('获取分类失败:', error.message);
      setCategories([]);
    }
  };
  
  // 获取新闻列表
  const fetchNews = async (page = 1, category?: string, keyword?: string, sort?: string) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('page_size', '10');
      if (category && category !== 'all') {
        params.append('category', category);
      }
      if (keyword) {
        params.append('keyword', keyword);
      }
      if (sort) {
        params.append('sort_by', sort);
      }
      
      const response = await apiRequest(`/articles/news?${params.toString()}`);
      setNewsItems(response.data.items);
      setTotalPages(response.data.total_pages);
      setTotal(response.data.total);
    } catch (error: any) {
      showToast(error.message || '获取新闻失败', 'error');
      // 使用模拟数据作为后备
      setNewsItems(getMockNews());
    } finally {
      setLoading(false);
    }
  };
  
  // 模拟新闻数据
  const getMockNews = (): NewsItem[] => [
    {
      id: 1,
      title: '2024年最新电动车技术趋势深度解析',
      content: '从电池技术到智能驾驶，全面解读今年电动车行业的最新发展趋势。本文将深入分析固态电池、快充技术、智能化配置等关键领域的突破，为消费者提供专业的购车参考...',
      author: '电动车专家',
      article_type: 'news',
      category: '新车评测',
      tags: ['电动车', '技术趋势', '2024'],
      image_urls: ['https://s.coze.cn/image/WEy3mJNexqY/'],
      views: 1200,
      created_at: '2024-01-15T10:00:00Z'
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
  ];
  
  useEffect(() => {
    const originalTitle = document.title;
    document.title = '新车资讯 - 懂摩帝';
    fetchCategories();
    fetchNews(1);
    return () => { document.title = originalTitle; };
  }, []);
  
  useEffect(() => {
    const category = activeFilter === 'all' ? undefined : activeFilter;
    fetchNews(1, category, newsSearchValue || undefined, sortBy);
    setCurrentPage(1);
  }, [activeFilter, newsSearchValue, sortBy]);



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
  
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    const category = activeFilter === 'all' ? undefined : activeFilter;
    fetchNews(page, category, newsSearchValue || undefined, sortBy);
  };
  
  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return '刚刚';
    if (diffInHours < 24) return `${diffInHours}小时前`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}天前`;
    return date.toLocaleDateString();
  };
  
  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      '新车评测': 'bg-primary',
      '车型导购': 'bg-secondary', 
      '行业新闻': 'bg-tertiary',
      '市场分析': 'bg-green-500'
    };
    return colors[category] || 'bg-gray-500';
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
    <div className="min-h-screen bg-gray-50">
      {/* 主内容区 */}
      <div className="p-3 md:p-4 lg:p-6">
        {/* 页面头部 */}
        <div className="bg-gradient-to-r from-green-600 to-blue-600 rounded-xl p-4 md:p-6 lg:p-8 mb-4 md:mb-6 lg:mb-8 text-white">
          <Breadcrumb 
            items={[
              { label: '首页', path: '/home' },
              { label: '新车资讯' }
            ]}
            className="text-green-100 mb-4"
          />
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-2 md:mb-3">新车资讯</h1>
              <p className="text-green-100 text-sm md:text-base lg:text-lg">最新电动车资讯，专业评测和行业动态</p>
            </div>
            <div className="text-3xl md:text-4xl lg:text-6xl opacity-20">
              <i className="fas fa-newspaper"></i>
            </div>
          </div>
        </div>

        {/* 工具栏区域 */}
        <section className="bg-white rounded-xl shadow-card p-4 md:p-6 mb-4 md:mb-6 animate-slide-up">
          <div className="flex flex-col space-y-3 md:space-y-4">
            {/* 搜索框 */}
            <div className="w-full">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="搜索资讯内容..." 
                  value={newsSearchValue}
                  onChange={(e) => setNewsSearchValue(e.target.value)}
                  onKeyPress={handleNewsSearchKeyPress}
                  className="w-full pl-8 md:pl-10 pr-4 py-2 md:py-3 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm md:text-base"
                />
                <i className="fas fa-search absolute left-2 md:left-3 top-1/2 transform -translate-y-1/2 text-text-secondary text-sm"></i>
              </div>
            </div>

            {/* 筛选和排序 */}
            <div className="flex flex-col space-y-3">
              {/* 分类筛选 */}
              <div className="flex flex-wrap gap-2">
                <button 
                  onClick={() => handleFilterClick('all')}
                  className={`px-3 md:px-4 py-1.5 md:py-2 rounded-lg text-xs md:text-sm font-medium transition-colors ${activeFilter === 'all' ? 'bg-primary text-white' : 'bg-gray-100 text-text-secondary hover:bg-gray-200'}`}
                >
                  全部
                </button>
                {categories.map((category) => (
                  <button 
                    key={category}
                    onClick={() => handleFilterClick(category)}
                    className={`px-3 md:px-4 py-1.5 md:py-2 rounded-lg text-xs md:text-sm font-medium transition-colors ${activeFilter === category ? 'bg-primary text-white' : 'bg-gray-100 text-text-secondary hover:bg-gray-200'}`}
                  >
                    {category}
                  </button>
                ))}
              </div>

              {/* 排序选项 */}
              <div className="flex space-x-2">
                <button 
                  onClick={() => handleSortChange({target: {value: 'time'}} as any)}
                  className={`px-3 md:px-4 py-1.5 md:py-2 rounded-lg text-xs md:text-sm font-medium transition-colors ${sortBy === 'time' ? 'bg-secondary text-white' : 'bg-gray-100 text-text-secondary hover:bg-gray-200'}`}
                >
                  按时间排序
                </button>
                <button 
                  onClick={() => handleSortChange({target: {value: 'popularity'}} as any)}
                  className={`px-3 md:px-4 py-1.5 md:py-2 rounded-lg text-xs md:text-sm font-medium transition-colors ${sortBy === 'popularity' ? 'bg-secondary text-white' : 'bg-gray-100 text-text-secondary hover:bg-gray-200'}`}
                >
                  按热度排序
                </button>
                <button 
                  onClick={() => handleSortChange({target: {value: 'views'}} as any)}
                  className={`px-3 md:px-4 py-1.5 md:py-2 rounded-lg text-xs md:text-sm font-medium transition-colors ${sortBy === 'views' ? 'bg-secondary text-white' : 'bg-gray-100 text-text-secondary hover:bg-gray-200'}`}
                >
                  按浏览量排序
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 内容展示区域 */}
        <section className="mb-6 md:mb-8 animate-slide-up">
          {loading ? (
            <div className="flex justify-center items-center py-12 md:py-20">
              <div className="animate-spin rounded-full h-8 w-8 md:h-12 md:w-12 border-b-2 border-primary"></div>
              <span className="ml-2 md:ml-3 text-text-secondary text-sm md:text-base">加载中...</span>
            </div>
          ) : (
            <div className="space-y-4 md:space-y-6">
              {newsItems.map((item) => (
                <article 
                  key={item.id}
                  onClick={() => handleNewsItemClick(item.id)}
                  className={`bg-white rounded-xl shadow-card hover:shadow-card-hover ${styles.cardHoverEffect} transition-all duration-300 cursor-pointer`}
                >
                  <div className="flex flex-col md:flex-row">
                    <div className="md:w-1/3">
                      <img 
                        src={item.image_urls?.[0] || 'https://via.placeholder.com/400x200'}
                        alt={item.title}
                        className="w-full h-40 md:h-48 object-cover rounded-t-xl md:rounded-t-none md:rounded-l-xl"
                      />
                    </div>
                    <div className="md:w-2/3 p-4 md:p-6">
                      <div className="flex items-center space-x-2 mb-2 md:mb-3">
                        <span className={`${getCategoryColor(item.category)} text-white text-xs px-2 py-1 rounded`}>
                          {item.category}
                        </span>
                        <span className="text-text-secondary text-xs md:text-sm">{formatTimeAgo(item.created_at)}</span>
                      </div>
                      <h3 className="text-base md:text-lg lg:text-xl font-semibold text-text-primary mb-2 md:mb-3 hover:text-primary transition-colors line-clamp-2">
                        {item.title}
                      </h3>
                      <p className="text-text-secondary text-xs md:text-sm mb-3 md:mb-4 line-clamp-2 md:line-clamp-3">
                        {item.content ? item.content.substring(0, 150) + '...' : '暂无内容'}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2 md:space-x-4 text-text-secondary text-xs md:text-sm">
                          <span className="truncate"><i className="fas fa-user mr-1"></i>{item.author}</span>
                          <span><i className="fas fa-eye mr-1"></i>{item.view_count}</span>
                          {item.tags && (
                            <div className="hidden md:flex space-x-1">
                              {item.tags.slice(0, 2).map((tag, index) => (
                                <span key={index} className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

      {/* 分页区域 */}
      <section className="bg-white rounded-xl shadow-card p-4 md:p-6 animate-slide-up">
        {/* 移动端分页 */}
        <div className="md:hidden">
          <div className="text-xs text-text-secondary text-center mb-3">
            第 {currentPage} 页 · 共 {total} 条记录
          </div>
          <div className="flex justify-center space-x-2">
            <button 
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              className="px-3 py-2 text-xs border border-border-light rounded-lg text-text-secondary hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              上一页
            </button>
            <button 
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
              className="px-3 py-2 text-xs border border-border-light rounded-lg text-text-secondary hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              下一页
            </button>
          </div>
        </div>
        
        {/* 桌面端分页 */}
        <div className="hidden md:flex items-center justify-between">
          <div className="text-sm text-text-secondary">
            显示第 <span className="font-medium text-text-primary">{(currentPage - 1) * 10 + 1}-{Math.min(currentPage * 10, total)}</span> 条，共 <span className="font-medium text-text-primary">{total}</span> 条记录
          </div>
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              className="px-3 py-2 text-sm border border-border-light rounded-lg text-text-secondary hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <i className="fas fa-chevron-left mr-1"></i>上一页
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const page = i + 1;
              return (
                <button 
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`px-3 py-2 text-sm rounded-lg ${
                    page === currentPage 
                      ? 'bg-primary text-white' 
                      : 'border border-border-light text-text-secondary hover:bg-gray-50'
                  } transition-colors`}
                >
                  {page}
                </button>
              );
            })}
            <button 
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
              className="px-3 py-2 text-sm border border-border-light rounded-lg text-text-secondary hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              下一页<i className="fas fa-chevron-right ml-1"></i>
            </button>
          </div>
        </div>
      </section>
      
      </div>
      
      {/* Toast 通知 */}
      <Toast {...toast} onClose={hideToast} />
    </div>
  );
};

export default NewsPage;

