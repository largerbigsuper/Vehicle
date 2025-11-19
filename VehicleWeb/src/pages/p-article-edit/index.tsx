import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Toast from '../../components/Toast';
import RichTextEditor from '../../components/RichTextEditor';
import { useToast } from '../../hooks/useToast';

interface ArticleForm {
  title: string;
  content: string;
  author: string;
  article_type: 'news' | 'maintenance' | 'modification';
  category: string;
  tags: string[];
  image_urls: string[];
}

const ArticleEditPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { toast, showToast, hideToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [imageInput, setImageInput] = useState('');
  
  const [formData, setFormData] = useState<ArticleForm>({
    title: '',
    content: '',
    author: '',
    article_type: 'news',
    category: '',
    tags: [],
    image_urls: []
  });
  
  const API_BASE_URL = 'http://localhost:8000/api/v1';
  const isEdit = !!id;
  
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
  
  const fetchArticle = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      const response = await apiRequest(`/articles/${id}`);
      const article = response.data;
      setFormData({
        title: article.title,
        content: article.content,
        author: article.author,
        article_type: article.article_type,
        category: article.category,
        tags: article.tags || [],
        image_urls: article.image_urls || []
      });
    } catch (error: any) {
      showToast(error.message || '获取文章失败', 'error');
      navigate('/article-manage');
    } finally {
      setLoading(false);
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      showToast('请输入文章标题', 'error');
      return;
    }
    
    if (!formData.content.trim()) {
      showToast('请输入文章内容', 'error');
      return;
    }
    
    if (!formData.author.trim()) {
      showToast('请输入作者', 'error');
      return;
    }
    
    if (!formData.category.trim()) {
      showToast('请输入分类', 'error');
      return;
    }
    
    try {
      setSaving(true);
      
      if (isEdit) {
        await apiRequest(`/articles/${id}`, {
          method: 'PUT',
          body: JSON.stringify(formData)
        });
        showToast('🎉 文章更新成功', 'success');
      } else {
        await apiRequest('/articles', {
          method: 'POST',
          body: JSON.stringify(formData)
        });
        showToast('🎉 文章创建成功', 'success');
      }
      
      navigate('/article-manage');
    } catch (error: any) {
      showToast(error.message || '保存失败', 'error');
    } finally {
      setSaving(false);
    }
  };
  
  const handleInputChange = (field: keyof ArticleForm, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };
  
  const handleAddTag = () => {
    const tag = tagInput.trim();
    if (tag && !formData.tags.includes(tag)) {
      setFormData(prev => ({ ...prev, tags: [...prev.tags, tag] }));
      setTagInput('');
    }
  };
  
  const handleRemoveTag = (index: number) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter((_, i) => i !== index)
    }));
  };
  
  const handleAddImage = () => {
    const url = imageInput.trim();
    if (url && !formData.image_urls.includes(url)) {
      setFormData(prev => ({ ...prev, image_urls: [...prev.image_urls, url] }));
      setImageInput('');
    }
  };
  
  const handleRemoveImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      image_urls: prev.image_urls.filter((_, i) => i !== index)
    }));
  };
  
  const getCategoryOptions = () => {
    const options: Record<string, string[]> = {
      'news': ['新车评测', '车型导购', '行业新闻', '市场分析'],
      'maintenance': ['日常保养', '故障维修', '安全检查', '配件更换'],
      'modification': ['性能改装', '外观改装', '电池升级', '智能化改装']
    };
    return options[formData.article_type] || [];
  };
  
  useEffect(() => {
    document.title = `${isEdit ? '编辑' : '新增'}文章 - 懂摩帝`;
    if (isEdit) {
      fetchArticle();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        <span className="ml-3 text-gray-600">加载中...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6">
        {/* 页面头部 */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-8 mb-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-3">{isEdit ? '编辑文章' : '新增文章'}</h1>
              <p className="text-purple-100 text-lg">创建和编辑高质量的内容</p>
            </div>
            <div className="text-6xl opacity-20">
              <i className="fas fa-pen-fancy"></i>
            </div>
          </div>
        </div>

        {/* 编辑表单 */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 基本信息 */}
          <section className="bg-white rounded-xl shadow-card p-6 animate-slide-up">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">基本信息</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* 文章标题 */}
              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  文章标题 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="请输入文章标题"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              
              {/* 文章类型 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  文章类型 <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.article_type}
                  onChange={(e) => handleInputChange('article_type', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="news">新车资讯</option>
                  <option value="maintenance">维护指南</option>
                  <option value="modification">改装知识</option>
                </select>
              </div>
              
              {/* 分类 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  分类 <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => handleInputChange('category', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">请选择分类</option>
                  {getCategoryOptions().map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>
              
              {/* 作者 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  作者 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.author}
                  onChange={(e) => handleInputChange('author', e.target.value)}
                  placeholder="请输入作者姓名"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>
          </section>

          {/* 文章内容 */}
          <section className="bg-white rounded-xl shadow-card p-6 animate-slide-up">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">文章内容</h2>
            <RichTextEditor
              value={formData.content}
              onChange={(value) => handleInputChange('content', value)}
              placeholder="请输入文章内容..."
            />
          </section>

          {/* 标签管理 */}
          <section className="bg-white rounded-xl shadow-card p-6 animate-slide-up">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">标签管理</h2>
            
            <div className="flex space-x-2 mb-4">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                placeholder="输入标签后按回车添加"
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
              >
                添加
              </button>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {formData.tags.map((tag, index) => (
                <span
                  key={index}
                  className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm flex items-center space-x-2"
                >
                  <span>{tag}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(index)}
                    className="text-purple-600 hover:text-purple-800"
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </span>
              ))}
            </div>
          </section>

          {/* 图片管理 */}
          <section className="bg-white rounded-xl shadow-card p-6 animate-slide-up">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">图片管理</h2>
            
            <div className="flex space-x-2 mb-4">
              <input
                type="url"
                value={imageInput}
                onChange={(e) => setImageInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddImage())}
                placeholder="输入图片URL后按回车添加"
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <button
                type="button"
                onClick={handleAddImage}
                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
              >
                添加
              </button>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {formData.image_urls.map((url, index) => (
                <div key={index} className="relative group">
                  <img
                    src={url}
                    alt={`图片 ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(index)}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <i className="fas fa-times text-xs"></i>
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* 操作按钮 */}
          <section className="flex justify-end space-x-4 animate-slide-up">
            <button
              type="button"
              onClick={() => navigate('/article-manage')}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {saving && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>}
              <span>{saving ? '保存中...' : (isEdit ? '更新文章' : '创建文章')}</span>
            </button>
          </section>
        </form>
      </div>
      
      <Toast {...toast} onClose={hideToast} />
    </div>
  );
};

export default ArticleEditPage;