

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '../../components/Layout';
import Toast from '../../components/Toast';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';
import styles from './styles.module.css';

interface Article {
  id: string;
  title: string;
  subtitle?: string;
  cover_image?: string;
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

const DetailPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isFavorited, setIsFavorited] = useState(false);
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast, showToast, hideToast } = useToast();
  const { confirmState, confirm } = useConfirm();
  
  // API基础URL
  const API_BASE_URL = 'http://localhost:8000/api/v1';

  // 设置页面标题
  useEffect(() => {
    const originalTitle = document.title;
    document.title = '详情页 - 懂摩帝';
    return () => { document.title = originalTitle; };
  }, []);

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
  
  // 加载文章内容
  const loadArticleContent = async (articleId: string) => {
    try {
      setLoading(true);
      const response = await apiRequest(`/articles/${articleId}`);
      setArticle(response.data);
      
      // 更新页面标题
      document.title = `${response.data.title} - 懂摩帝`;
    } catch (error: any) {
      showToast(error.message || '获取文章详情失败', 'error');
      navigate('/home');
    } finally {
      setLoading(false);
    }
  };
  
  // 处理URL参数并加载内容
  useEffect(() => {
    const type = searchParams.get('type');
    const articleId = searchParams.get('articleId');
    const newsId = searchParams.get('newsId');
    
    if (articleId) {
      loadArticleContent(articleId);
    } else if (newsId) {
      loadArticleContent(newsId);
    } else {
      navigate('/home');
    }
  }, [searchParams]);



  const handleShareClick = () => {
    console.log('分享功能');
    // 实际应用中可以调用分享API
  };

  const handleFavoriteClick = () => {
    setIsFavorited(!isFavorited);
  };



  // 格式化时间
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };
  
  // 获取文章类型显示名称
  const getArticleTypeName = (type: string) => {
    const typeMap: Record<string, string> = {
      'news': '新车资讯',
      'maintenance': '使用维护',
      'modification': '改装知识'
    };
    return typeMap[type] || type;
  };
  
  // 获取返回链接
  const getBackLink = () => {
    if (!article) return '/home';
    const typeMap: Record<string, string> = {
      'news': '/news',
      'maintenance': '/maintenance',
      'modification': '/modification'
    };
    return typeMap[article.article_type] || '/home';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <span className="ml-3 text-text-secondary">加载中...</span>
      </div>
    );
  }
  
  if (!article) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-text-primary mb-4">文章不存在</h2>
          <Link to="/home" className="text-primary hover:underline">返回首页</Link>
        </div>
      </div>
    );
  }

  return (
    <Layout>
        {/* 页面头部 */}
        <section className="mb-8 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <div>
              <nav className="text-sm text-text-secondary mb-2">
                <Link to="/home" className="hover:text-primary">首页</Link>
                <span className="mx-2">/</span>
                <Link to={getBackLink()} className="hover:text-primary">{getArticleTypeName(article.article_type)}</Link>
                <span className="mx-2">/</span>
                <span className="text-text-primary">详情页</span>
              </nav>
              <h1 className="text-3xl font-bold text-text-primary">{article.title}</h1>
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
                  <span className="text-text-secondary">{article.author}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <i className="fas fa-calendar text-text-secondary"></i>
                  <span className="text-text-secondary">{formatDate(article.created_at)}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <i className="fas fa-eye text-text-secondary"></i>
                  <span className="text-text-secondary">{article.view_count} 次阅读</span>
                </div>
                <div className="flex items-center space-x-2">
                  <i className="fas fa-comment text-text-secondary"></i>
                  <span className="text-text-secondary">{article.comment_count} 条评论</span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className="bg-primary text-white text-xs px-2 py-1 rounded">{article.category}</span>
                {article.tags && article.tags.slice(0, 2).map((tag, index) => (
                  <span key={index} className="bg-secondary text-white text-xs px-2 py-1 rounded">{tag}</span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 内容展示区域 */}
        <section className="bg-white rounded-xl shadow-card p-8 mb-8 animate-slide-up">
          {/* 封面图 */}
          {article.cover_image && (
            <div className={styles.contentSection}>
              <img 
                src={article.cover_image} 
                alt={article.title} 
                className="w-full h-96 object-cover rounded-xl mb-6"
              />
            </div>
          )}
          
          {/* 小标题 */}
          {article.subtitle && (
            <div className={styles.contentSection}>
              <p className="text-xl text-text-secondary mb-6 leading-relaxed">{article.subtitle}</p>
            </div>
          )}
          
          {/* 内容正文 */}
          <div className={styles.contentSection}>
            <div className="prose prose-lg max-w-none text-text-primary">
              <div dangerouslySetInnerHTML={{ __html: article.content.replace(/\n/g, '<br>') }} />
            </div>
          </div>
        </section>
      
      <Toast {...toast} onClose={hideToast} />
      <ConfirmDialog {...confirmState} />
    </Layout>
  );
};

export default DetailPage;

