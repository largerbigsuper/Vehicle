import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import AdminLayout from '../../../components/AdminLayout';
import Toast from '../../../components/Toast';
import ConfirmDialog from '../../../components/ConfirmDialog';
import RichTextEditor from '../../../components/RichTextEditor';
import Breadcrumb from '../../../components/Breadcrumb';
import { useToast } from '../../../hooks/useToast';
import { useConfirm } from '../../../hooks/useConfirm';

interface ArticleForm {
  title: string;
  subtitle: string;
  cover_image: string;
  content: string;
  author: string;
  article_type: string;
  category: string;
  tags: string[];
  is_top: boolean;
  is_recommended: boolean;
}

const ArticleEditPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast, showToast, hideToast } = useToast();
  const { confirmState, confirm } = useConfirm();
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [articleId, setArticleId] = useState<string>('');
  
  const [form, setForm] = useState<ArticleForm>({
    title: '',
    subtitle: '',
    cover_image: '',
    content: '',
    author: '',
    article_type: 'news',
    category: '',
    tags: [],
    is_top: false,
    is_recommended: false
  });
  
  const [tagInput, setTagInput] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  
  const API_BASE_URL = 'http://localhost:8000/api/v1';
  
  const apiRequest = async (url: string, options: RequestInit = {}) => {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      headers: {
        'Content-Type': 'application/json',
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
  
  useEffect(() => {
    const id = searchParams.get('id');
    if (id) {
      setIsEdit(true);
      setArticleId(id);
      loadArticle(id);
    }
    loadCategories();
  }, [searchParams]);
  
  const loadArticle = async (id: string) => {
    try {
      setLoading(true);
      const response = await apiRequest(`/articles/${id}`);
      const article = response.data;
      setForm({
        title: article.title || '',
        subtitle: article.subtitle || '',
        cover_image: article.cover_image || '',
        content: article.content || '',
        author: article.author || '',
        article_type: article.article_type || 'news',
        category: article.category || '',
        tags: article.tags || [],
        is_top: article.is_top || false,
        is_recommended: article.is_recommended || false
      });
    } catch (error: any) {
      showToast(error.message || '加载文章失败', 'error');
      navigate('/admin/article-manage');
    } finally {
      setLoading(false);
    }
  };
  
  const loadCategories = async () => {
    try {
      const response = await apiRequest('/articles/categories');
      setCategories(response.data || []);
    } catch (error) {
      console.error('加载分类失败:', error);
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!form.title.trim() || !form.content.trim() || !form.author.trim() || !form.category.trim()) {
      showToast('请填写必填字段', 'error');
      return;
    }
    
    try {
      setSaving(true);
      
      if (isEdit) {
        await apiRequest(`/articles/${articleId}`, {
          method: 'PUT',
          body: JSON.stringify(form)
        });
        showToast('🎉 文章更新成功', 'success');
      } else {
        await apiRequest('/articles/', {
          method: 'POST',
          body: JSON.stringify(form)
        });
        showToast('🎉 文章创建成功', 'success');
      }
      
      navigate('/admin/article-manage');
    } catch (error: any) {
      showToast(error.message || '保存失败', 'error');
    } finally {
      setSaving(false);
    }
  };
  
  const handleCancel = async () => {
    const confirmed = await confirm({
      title: '确认取消',
      message: '确定要取消编辑吗？未保存的更改将丢失。',
      confirmText: '确定',
      type: 'warning'
    });
    
    if (confirmed) {
      navigate('/admin/article-manage');
    }
  };
  
  const addTag = () => {
    const tag = tagInput.trim();
    if (tag && !form.tags.includes(tag)) {
      setForm(prev => ({ ...prev, tags: [...prev.tags, tag] }));
      setTagInput('');
    }
  };
  
  const removeTag = (tagToRemove: string) => {
    setForm(prev => ({ ...prev, tags: prev.tags.filter(tag => tag !== tagToRemove) }));
  };
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <span className="ml-3 text-text-secondary">加载中...</span>
      </div>
    );
  }
  
  return (
    <AdminLayout>
      <div className="p-6">
        {/* 页面头部 */}
      <div className="bg-gradient-to-r from-pink-600 to-rose-600 rounded-xl p-6 mb-6 text-white shadow-lg">
        <nav className="text-sm text-pink-100 mb-4">
          <Link to="/admin/dashboard" className="hover:text-white transition-colors">管理后台</Link>
          <span className="mx-2">/</span>
          <Link to="/admin/article-manage" className="hover:text-white transition-colors">文章管理</Link>
          <span className="mx-2">/</span>
          <span className="text-white">{isEdit ? '编辑文章' : '创建文章'}</span>
        </nav>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              {isEdit ? '编辑文章' : '创建文章'}
            </h1>
            <p className="text-pink-100">
              {isEdit ? '修改文章内容和设置' : '创建新的文章内容'}
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={handleCancel}
              className="text-white hover:text-pink-200 text-xl p-2 rounded-lg hover:bg-pink-700 transition-colors"
            >
              <i className="fas fa-times"></i>
            </button>
            <i className="fas fa-edit text-4xl opacity-20"></i>
          </div>
        </div>
      </div>
        
        <div className="w-full">
          <div className="bg-white rounded-xl shadow-card p-4 md:p-6">
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 基本信息 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  标题 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full px-3 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="请输入文章标题"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">作者 <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={form.author}
                  onChange={(e) => setForm(prev => ({ ...prev, author: e.target.value }))}
                  className="w-full px-3 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="请输入作者姓名"
                  required
                />
              </div>
            </div>
            
            {/* 小标题 */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">小标题/摘要</label>
              <input
                type="text"
                value={form.subtitle}
                onChange={(e) => setForm(prev => ({ ...prev, subtitle: e.target.value }))}
                className="w-full px-3 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="请输入文章小标题或摘要"
              />
            </div>
            
            {/* 封面图 */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">封面图片</label>
              <input
                type="url"
                value={form.cover_image}
                onChange={(e) => setForm(prev => ({ ...prev, cover_image: e.target.value }))}
                className="w-full px-3 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="请输入封面图片URL"
              />
              {form.cover_image && (
                <div className="mt-2">
                  <img src={form.cover_image} alt="封面预览" className="w-32 h-20 object-cover rounded" />
                </div>
              )}
            </div>
            
            {/* 分类和类型 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  文章类型 <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.article_type}
                  onChange={(e) => setForm(prev => ({ ...prev, article_type: e.target.value }))}
                  className="w-full px-3 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                >
                  <option value="news">新车资讯</option>
                  <option value="maintenance">使用维护</option>
                  <option value="modification">改装知识</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  分类 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.category}
                  onChange={(e) => setForm(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-3 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="请输入分类"
                  list="categories"
                  required
                />
                <datalist id="categories">
                  {categories.map(cat => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
              </div>
            </div>
            
            {/* 标签 */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">标签</label>
              <div className="flex space-x-2 mb-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  className="flex-1 px-3 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="输入标签后按回车添加"
                />
                <button
                  type="button"
                  onClick={addTag}
                  className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark"
                >
                  添加
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {form.tags.map(tag => (
                  <span key={tag} className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm flex items-center">
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="ml-2 text-gray-500 hover:text-red-500"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
            
            {/* 内容编辑器 */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                内容 <span className="text-red-500">*</span>
              </label>
              <RichTextEditor
                value={form.content}
                onChange={(content) => setForm(prev => ({ ...prev, content }))}
                placeholder="请输入文章内容..."
              />
            </div>
            
            {/* 设置选项 */}
            <div className="flex space-x-6">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={form.is_top}
                  onChange={(e) => setForm(prev => ({ ...prev, is_top: e.target.checked }))}
                  className="mr-2"
                />
                置顶文章
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={form.is_recommended}
                  onChange={(e) => setForm(prev => ({ ...prev, is_recommended: e.target.checked }))}
                  className="mr-2"
                />
                推荐文章
              </label>
            </div>
            
            {/* 操作按钮 */}
            <div className="flex justify-end space-x-4 pt-6 border-t">
              <button
                type="button"
                onClick={handleCancel}
                className="px-6 py-2 border border-border-light rounded-lg text-text-secondary hover:bg-gray-50"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark disabled:opacity-50"
              >
                {saving ? '保存中...' : (isEdit ? '更新' : '创建')}
              </button>
            </div>
          </form>
          </div>
        </div>
        
        <ConfirmDialog {...confirmState} />
        <Toast {...toast} onClose={hideToast} />
      </div>
    </AdminLayout>
  );
};

export default ArticleEditPage;