import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AdminLayout from '../../../components/AdminLayout';
import Toast from '../../../components/Toast';
import ConfirmDialog from '../../../components/ConfirmDialog';
import Breadcrumb from '../../../components/Breadcrumb';
import { useToast } from '../../../hooks/useToast';
import { useConfirm } from '../../../hooks/useConfirm';
import { articleApi } from '../../../utils/api';

interface Article {
  id: string;
  title: string;
  subtitle?: string;
  cover_image?: string;
  author: string;
  article_type: string;
  category: string;
  status: string;
  audit_status: string;
  publish_status: string;
  view_count: number;
  like_count: number;
  comment_count: number;
  is_top: boolean;
  is_recommended: boolean;
  created_at: string;
  updated_at?: string;
  published_at?: string;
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
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const mountedRef = useRef(false);
  

  
  const fetchArticles = async (page = 1) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('page_size', '20');
      
      if (filterType !== 'all') {
        params.append('article_type', filterType);
      }
      if (searchKeyword) {
        params.append('keyword', searchKeyword);
      }
      
      const response = await articleApi.getArticles(Object.fromEntries(params));
      setArticles(response.data.items);
      setTotalPages(response.data.total_pages);
      setTotal(response.data.total);
    } catch (error: any) {
      showToast(error.message || '获取文章列表失败', 'error');
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    if (mountedRef.current) return;
    mountedRef.current = true;
    fetchArticles(1);
    setCurrentPage(1);
    return () => { mountedRef.current = false; };
  }, [filterType, searchKeyword]);
  
  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      fetchArticles(1);
    }
  };
  
  const handleDelete = async (id: string, title: string) => {
    const confirmed = await confirm({
      title: '删除确认',
      message: `确定要删除文章"${title}"吗？此操作不可恢复。`,
      confirmText: '删除',
      type: 'danger'
    });
    
    if (!confirmed) return;
    
    try {
      await articleApi.deleteArticle(id);
      showToast('🎉 删除成功', 'success');
      fetchArticles(currentPage);
    } catch (error: any) {
      showToast(error.message || '删除失败', 'error');
    }
  };
  
  const handleStatusUpdate = async (id: string, status: string) => {
    try {
      await articleApi.updateArticleStatus(id, status);
      showToast('🎉 状态更新成功', 'success');
      fetchArticles(currentPage);
    } catch (error: any) {
      showToast(error.message || '状态更新失败', 'error');
    }
  };
  
  const handleToggleTop = async (id: string, isTop: boolean) => {
    try {
      await articleApi.toggleArticleTop(id, !isTop);
      showToast(`🎉 ${!isTop ? '设置置顶' : '取消置顶'}成功`, 'success');
      fetchArticles(currentPage);
    } catch (error: any) {
      showToast(error.message || '操作失败', 'error');
    }
  };
  
  const handleToggleRecommend = async (id: string, isRecommended: boolean) => {
    try {
      await articleApi.toggleArticleRecommend(id, !isRecommended);
      showToast(`🎉 ${!isRecommended ? '设置推荐' : '取消推荐'}成功`, 'success');
      fetchArticles(currentPage);
    } catch (error: any) {
      showToast(error.message || '操作失败', 'error');
    }
  };
  
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    fetchArticles(page);
  };
  
  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'published': 'bg-green-100 text-green-800',
      'unpublished': 'bg-gray-100 text-gray-800',
      'archived': 'bg-yellow-100 text-yellow-800',
      'draft': 'bg-blue-100 text-blue-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };
  
  const getStatusText = (status: string) => {
    const texts: Record<string, string> = {
      'published': '已发布',
      'unpublished': '未发布',
      'archived': '已归档',
      'draft': '草稿'
    };
    return texts[status] || status;
  };
  
  const getTypeText = (type: string) => {
    const texts: Record<string, string> = {
      'news': '新车资讯',
      'maintenance': '使用维护',
      'modification': '改装知识'
    };
    return texts[type] || type;
  };
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN');
  };
  
  return (
    <AdminLayout>
      <div className="p-6">
        {/* 页面头部 */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl p-6 mb-6 text-white shadow-lg">
        <nav className="text-sm text-purple-100 mb-4">
          <Link to="/admin/dashboard" className="hover:text-white transition-colors">管理后台</Link>
          <span className="mx-2">/</span>
          <span className="text-white">文章管理</span>
        </nav>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">文章管理</h1>
            <p className="text-purple-100">管理所有文章内容</p>
          </div>
          <div className="flex items-center space-x-4">
            <Link
              to="/admin/article-edit"
              className="bg-white text-purple-600 px-6 py-3 rounded-lg font-semibold hover:bg-purple-50 transition-all flex items-center space-x-2 shadow-md hover:shadow-lg"
            >
              <i className="fas fa-plus"></i>
              <span>创建文章</span>
            </Link>
            <i className="fas fa-newspaper text-4xl opacity-20"></i>
          </div>
        </div>
      </div>
        
        {/* 筛选工具栏 */}
        <section className="bg-white rounded-xl shadow-card p-4 md:p-6 mb-4 md:mb-6 animate-slide-up">
          <div className="flex flex-col space-y-3 md:space-y-4">
            <div className="w-full">
              <div className="relative">
                <input
                  type="text"
                  placeholder="搜索文章标题、作者..."
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  onKeyPress={handleSearch}
                  className="w-full pl-8 md:pl-10 pr-4 py-2 md:py-3 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm md:text-base"
                />
                <i className="fas fa-search absolute left-2 md:left-3 top-1/2 transform -translate-y-1/2 text-text-secondary text-sm"></i>
              </div>
            </div>
            <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-4">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-3 md:px-4 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-sm md:text-base"
              >
                <option value="all">所有类型</option>
                <option value="news">新车资讯</option>
                <option value="maintenance">使用维护</option>
                <option value="modification">改装知识</option>
              </select>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 md:px-4 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-sm md:text-base"
              >
                <option value="all">所有状态</option>
                <option value="published">已发布</option>
                <option value="unpublished">未发布</option>
                <option value="draft">草稿</option>
              </select>
            </div>
          </div>
        </section>
        
        {/* 文章列表 */}
        <section className="bg-white rounded-xl shadow-card mb-6 md:mb-8 animate-slide-up">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              <span className="ml-3 text-text-secondary">加载中...</span>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">文章信息</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">类型</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">统计</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">时间</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {articles.map((article) => (
                      <tr key={article.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-start space-x-3">
                            {article.cover_image && (
                              <img
                                src={article.cover_image}
                                alt={article.title}
                                className="w-16 h-12 object-cover rounded"
                              />
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center space-x-2">
                                <p className="text-sm font-medium text-text-primary truncate">
                                  {article.title}
                                </p>
                                {article.is_top && (
                                  <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded">置顶</span>
                                )}
                                {article.is_recommended && (
                                  <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">推荐</span>
                                )}
                              </div>
                              {article.subtitle && (
                                <p className="text-xs text-gray-500 mt-1 truncate">{article.subtitle}</p>
                              )}
                              <p className="text-xs text-gray-500 mt-1">作者: {article.author}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-text-secondary">{getTypeText(article.article_type)}</span>
                          <div className="text-xs text-gray-500">{article.category}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(article.publish_status)}`}>
                            {getStatusText(article.publish_status)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary">
                          <div className="space-y-1">
                            <div><i className="fas fa-eye w-4"></i> {article.view_count}</div>
                            <div><i className="fas fa-heart w-4"></i> {article.like_count}</div>
                            <div><i className="fas fa-comment w-4"></i> {article.comment_count}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary">
                          <div>创建: {formatDate(article.created_at)}</div>
                          {article.published_at && (
                            <div>发布: {formatDate(article.published_at)}</div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex flex-wrap gap-1">
                            <Link
                              to={`/admin/article-edit?id=${article.id}`}
                              className="text-primary hover:text-primary-dark px-2 py-1 rounded hover:bg-blue-50"
                            >
                              编辑
                            </Link>
                            <Link
                              to={`/detail?articleId=${article.id}`}
                              className="text-green-600 hover:text-green-900 px-2 py-1 rounded hover:bg-green-50"
                              target="_blank"
                            >
                              预览
                            </Link>
                            <button
                              onClick={() => handleToggleTop(article.id, article.is_top)}
                              className={`px-2 py-1 rounded text-xs ${
                                article.is_top 
                                  ? 'text-red-600 hover:text-red-900 hover:bg-red-50' 
                                  : 'text-orange-600 hover:text-orange-900 hover:bg-orange-50'
                              }`}
                            >
                              {article.is_top ? '取消置顶' : '置顶'}
                            </button>
                            <button
                              onClick={() => handleToggleRecommend(article.id, article.is_recommended)}
                              className={`px-2 py-1 rounded text-xs ${
                                article.is_recommended 
                                  ? 'text-purple-600 hover:text-purple-900 hover:bg-purple-50' 
                                  : 'text-blue-600 hover:text-blue-900 hover:bg-blue-50'
                              }`}
                            >
                              {article.is_recommended ? '取消推荐' : '推荐'}
                            </button>
                            {article.publish_status === 'unpublished' ? (
                              <button
                                onClick={() => handleStatusUpdate(article.id, 'published')}
                                className="text-green-600 hover:text-green-900 px-2 py-1 rounded hover:bg-green-50 text-xs"
                              >
                                发布
                              </button>
                            ) : (
                              <button
                                onClick={() => handleStatusUpdate(article.id, 'unpublished')}
                                className="text-yellow-600 hover:text-yellow-900 px-2 py-1 rounded hover:bg-yellow-50 text-xs"
                              >
                                下线
                              </button>
                            )}
                            <button
                              onClick={() => handleDelete(article.id, article.title)}
                              className="text-red-600 hover:text-red-900 px-2 py-1 rounded hover:bg-red-50 text-xs"
                            >
                              删除
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* 分页 */}
              {totalPages > 1 && (
                <div className="px-6 py-4 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-500">
                      显示第 {(currentPage - 1) * 20 + 1}-{Math.min(currentPage * 20, total)} 条，共 {total} 条记录
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage <= 1}
                        className="px-3 py-2 text-sm border border-gray-300 rounded-lg disabled:opacity-50"
                      >
                        上一页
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
                                : 'border border-gray-300 hover:bg-gray-50'
                            }`}
                          >
                            {page}
                          </button>
                        );
                      })}
                      <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage >= totalPages}
                        className="px-3 py-2 text-sm border border-gray-300 rounded-lg disabled:opacity-50"
                      >
                        下一页
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
        
        <ConfirmDialog {...confirmState} />
        <Toast {...toast} onClose={hideToast} />
      </div>
    </AdminLayout>
  );
};

export default ArticleManagePage;