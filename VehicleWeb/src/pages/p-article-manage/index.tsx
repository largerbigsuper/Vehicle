import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Toast from '../../components/Toast';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';

interface Article {
  id: number;
  title: string;
  content: string;
  author: string;
  article_type: 'news' | 'maintenance' | 'modification';
  category: string;
  tags?: string[];
  image_urls?: string[];
  views: number;
  created_at: string;
  updated_at?: string;
}

const ArticleManagePage: React.FC = () => {
  const navigate = useNavigate();
  const { toast, showToast, hideToast } = useToast();
  const { confirmState, confirm } = useConfirm();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [searchValue, setSearchValue] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  
  const API_BASE_URL = 'http://localhost:8000/api/v1';
  
  const apiRequest = async (url: string, options: RequestInit = {}) => {
    const token = localStorage.getItem('access_token');
    const response = await fetch(`${API_BASE_URL}${url}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers,
      },
      ...options
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: '请求失败' }));
      throw new Error(error.detail || '请求失败');
    }
    
    return response.json();
  };
  
  const fetchArticles = async (page = 1, articleType?: string, keyword?: string) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('page_size', '10');
      if (articleType && articleType !== 'all') {
        params.append('article_type', articleType);
      }
      if (keyword) {
        params.append('keyword', keyword);
      }
      
      const response = await apiRequest(`/articles?${params.toString()}`);
      setArticles(response.data.items);
      setTotalPages(response.data.total_pages);
      setTotal(response.data.total);
    } catch (error: any) {
      showToast(error.message || '获取文章失败', 'error');
    } finally {
      setLoading(false);
    }
  };
  
  const handleDelete = async (id: number, title: string) => {
    const confirmed = await confirm({
      title: '删除确认',
      message: `确定要删除文章"${title}"吗？此操作不可恢复。`,
      confirmText: '删除',
      type: 'danger'
    });
    
    if (!confirmed) return;
    
    try {
      await apiRequest(`/articles/${id}`, { method: 'DELETE' });
      showToast('🎉 删除成功', 'success');
      fetchArticles(currentPage, typeFilter === 'all' ? undefined : typeFilter, searchValue || undefined);
    } catch (error: any) {
      showToast(error.message || '删除失败', 'error');
    }
  };
  
  const handleSearch = () => {
    setCurrentPage(1);
    fetchArticles(1, typeFilter === 'all' ? undefined : typeFilter, searchValue || undefined);
  };
  
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    fetchArticles(page, typeFilter === 'all' ? undefined : typeFilter, searchValue || undefined);
  };
  
  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      'news': '新车资讯',
      'maintenance': '维护指南',
      'modification': '改装知识'
    };
    return labels[type] || type;
  };
  
  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      'news': 'bg-blue-500',
      'maintenance': 'bg-green-500',
      'modification': 'bg-purple-500'
    };
    return colors[type] || 'bg-gray-500';
  };
  
  useEffect(() => {
    document.title = '文章管理 - 懂摩帝';
    fetchArticles();
  }, []);
  
  useEffect(() => {
    setCurrentPage(1);
    fetchArticles(1, typeFilter === 'all' ? undefined : typeFilter, searchValue || undefined);
  }, [typeFilter]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6">
        {/* 页面头部 */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-8 mb-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-3">文章管理</h1>
              <p className="text-purple-100 text-lg">管理新车资讯、维护指南和改装知识</p>
            </div>
            <div className="text-6xl opacity-20">
              <i className="fas fa-edit"></i>
            </div>
          </div>
        </div>

        {/* 工具栏区域 */}
        <section className="bg-white rounded-xl shadow-card p-6 mb-6 animate-slide-up">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            {/* 搜索框 */}
            <div className="flex-1 max-w-md">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="搜索文章标题或内容..." 
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
                <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
              </div>
            </div>

            {/* 筛选和操作 */}
            <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
              {/* 类型筛选 */}
              <select 
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="all">全部类型</option>
                <option value="news">新车资讯</option>
                <option value="maintenance">维护指南</option>
                <option value="modification">改装知识</option>
              </select>

              {/* 新增按钮 */}
              <Link
                to="/article-edit"
                className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2"
              >
                <i className="fas fa-plus"></i>
                <span>新增文章</span>
              </Link>
            </div>
          </div>
        </section>

        {/* 文章列表 */}
        <section className="mb-8 animate-slide-up">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
              <span className="ml-3 text-gray-600">加载中...</span>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">标题</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">类型</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">分类</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">作者</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">浏览量</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">创建时间</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {articles.map((article) => (
                      <tr key={article.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900 max-w-xs truncate">
                            {article.title}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium text-white ${getTypeColor(article.article_type)}`}>
                            {getTypeLabel(article.article_type)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">{article.category}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{article.author}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{article.views}</td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {new Date(article.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-sm font-medium space-x-2">
                          <Link
                            to={`/article-edit/${article.id}`}
                            className="text-purple-600 hover:text-purple-900 transition-colors"
                          >
                            <i className="fas fa-edit mr-1"></i>编辑
                          </Link>
                          <button
                            onClick={() => handleDelete(article.id, article.title)}
                            className="text-red-600 hover:text-red-900 transition-colors ml-3"
                          >
                            <i className="fas fa-trash mr-1"></i>删除
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>

        {/* 分页区域 */}
        <section className="flex items-center justify-between bg-white rounded-xl shadow-card p-6 animate-slide-up">
          <div className="text-sm text-gray-600">
            显示第 <span className="font-medium text-gray-900">{(currentPage - 1) * 10 + 1}-{Math.min(currentPage * 10, total)}</span> 条，共 <span className="font-medium text-gray-900">{total}</span> 条记录
          </div>
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              className="px-3 py-2 text-sm border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
                      ? 'bg-purple-600 text-white' 
                      : 'border border-gray-300 text-gray-600 hover:bg-gray-50'
                  } transition-colors`}
                >
                  {page}
                </button>
              );
            })}
            <button 
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
              className="px-3 py-2 text-sm border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              下一页<i className="fas fa-chevron-right ml-1"></i>
            </button>
          </div>
        </section>
      </div>
      
      <ConfirmDialog {...confirmState} />
      <Toast {...toast} onClose={hideToast} />
    </div>
  );
};

export default ArticleManagePage;