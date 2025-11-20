

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './styles.module.css';
import Layout from '../../components/Layout';
import Toast from '../../components/Toast';
import Breadcrumb from '../../components/Breadcrumb';
import { useToast } from '../../hooks/useToast';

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
  const { toast, showToast, hideToast } = useToast();
  const [contentSearchKeyword, setContentSearchKeyword] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [sortBy, setSortBy] = useState('latest');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [articles, setArticles] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  
  // API基础URL
  const API_BASE_URL = 'http://localhost:8000/api/v1';
  
  // 获取分类列表
  const fetchCategories = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/articles/categories?article_type=modification`);
      if (!response.ok) throw new Error('获取分类失败');
      const data = await response.json();
      setCategories(data.data || []);
    } catch (error: any) {
      console.error('获取分类失败:', error.message);
      setCategories([]);
    }
  };
  
  // 获取改装知识
  const fetchModificationArticles = async (category?: string, sort?: string) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('page', '1');
      params.append('page_size', '20');
      if (category && category !== 'all') {
        params.append('category', category);
      }
      if (sort) {
        params.append('sort_by', sort);
      }
      
      const response = await fetch(`${API_BASE_URL}/articles/modification?${params.toString()}`);
      if (!response.ok) throw new Error('获取数据失败');
      const data = await response.json();
      setArticles(data.data.items || []);
    } catch (error: any) {
      showToast(error.message || '获取改装知识失败', 'error');
      setArticles([]);
    } finally {
      setLoading(false);
    }
  };

  // 设置页面标题
  useEffect(() => {
    const originalTitle = document.title;
    document.title = '改装知识 - 懂摩帝';
    fetchCategories();
    fetchModificationArticles();
    return () => { document.title = originalTitle; };
  }, []);
  
  // 监听筛选和排序变化
  useEffect(() => {
    const category = activeFilter === 'all' ? undefined : activeFilter;
    fetchModificationArticles(category, sortBy);
  }, [activeFilter, sortBy]);

  // 格式化时间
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
  const handleCardClick = (articleId: string) => {
    navigate(`/detail?type=modification&articleId=${articleId}`);
  };

  // 处理分页
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 主内容区 */}
      <div className="p-3 md:p-4 lg:p-6">
        {/* 页面头部 */}
        <div className="bg-gradient-to-r from-orange-600 to-red-600 rounded-xl p-4 md:p-6 lg:p-8 mb-4 md:mb-6 lg:mb-8 text-white">
          <Breadcrumb 
            items={[
              { label: '首页', path: '/home' },
              { label: '改装知识' }
            ]}
            className="text-orange-100 mb-4"
          />
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-2 md:mb-3">改装知识</h1>
              <p className="text-orange-100 text-sm md:text-base lg:text-lg">专业改装教程和案例，让你的电动车更出色</p>
            </div>
            <div className="text-3xl md:text-4xl lg:text-6xl opacity-20">
              <i className="fas fa-tools"></i>
            </div>
          </div>
        </div>

        {/* 工具栏区域 */}
        <section className="bg-white rounded-xl shadow-card p-3 md:p-4 mb-4 md:mb-6 animate-slide-up">
          <div className="flex flex-col space-y-3">
            {/* 搜索框 */}
            <div className="w-full">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="搜索改装教程、案例..." 
                  value={contentSearchKeyword}
                  onChange={handleContentSearchChange}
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
                  onClick={() => handleSortChange({target: {value: 'latest'}} as any)}
                  className={`px-3 md:px-4 py-1.5 md:py-2 rounded-lg text-xs md:text-sm font-medium transition-colors ${sortBy === 'latest' ? 'bg-secondary text-white' : 'bg-gray-100 text-text-secondary hover:bg-gray-200'}`}
                >
                  最新发布
                </button>
                <button 
                  onClick={() => handleSortChange({target: {value: 'popular'}} as any)}
                  className={`px-3 md:px-4 py-1.5 md:py-2 rounded-lg text-xs md:text-sm font-medium transition-colors ${sortBy === 'popular' ? 'bg-secondary text-white' : 'bg-gray-100 text-text-secondary hover:bg-gray-200'}`}
                >
                  最受欢迎
                </button>
                <button 
                  onClick={() => handleSortChange({target: {value: 'views'}} as any)}
                  className={`px-3 md:px-4 py-1.5 md:py-2 rounded-lg text-xs md:text-sm font-medium transition-colors ${sortBy === 'views' ? 'bg-secondary text-white' : 'bg-gray-100 text-text-secondary hover:bg-gray-200'}`}
                >
                  最多浏览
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {articles.map((article) => (
                <article 
                  key={article.id}
                  onClick={() => handleCardClick(article.id)}
                  className={`bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all duration-300 cursor-pointer ${styles.cardHoverEffect}`}
                >
                  <img 
                    src="https://s.coze.cn/image/m4nM5USG2h0/" 
                    alt={article.title} 
                    className="w-full h-40 md:h-48 lg:h-56 object-cover rounded-t-xl"
                  />
                  <div className="p-4 md:p-6">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="bg-primary text-white text-xs px-2 py-1 rounded">
                        {article.category}
                      </span>
                      <span className="text-text-secondary text-xs md:text-sm">{formatTimeAgo(article.created_at)}</span>
                    </div>
                    <h3 className="text-base md:text-lg font-semibold text-text-primary mb-2 hover:text-primary line-clamp-2">
                      {article.title}
                    </h3>
                    <p className="text-text-secondary text-xs md:text-sm mb-3 md:mb-4 line-clamp-2">
                      {article.content ? article.content.substring(0, 100) + '...' : '暂无内容'}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-text-secondary text-xs md:text-sm truncate">
                        <i className="fas fa-user mr-1"></i>{article.author}
                      </span>
                      <div className="flex items-center space-x-2 md:space-x-4 text-text-secondary text-xs md:text-sm">
                        <span><i className="fas fa-eye mr-1"></i>{article.view_count}</span>
                        <span className="hidden md:inline"><i className="fas fa-heart mr-1"></i>{article.like_count}</span>
                        <span className="hidden md:inline"><i className="fas fa-comment mr-1"></i>{article.comment_count}</span>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

      {/* 分页区域 */}
      <section className="flex items-center justify-between bg-white rounded-xl shadow-card p-4 animate-slide-up">
        <div className="text-sm text-text-secondary">
          显示第 <span>1</span> - <span>{articles.length}</span> 条，共 <span>{articles.length}</span> 条记录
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
      
      </div>
      
      {/* Toast 通知 */}
      <Toast {...toast} onClose={hideToast} />
    </div>
  );
};

export default ModificationPage;

