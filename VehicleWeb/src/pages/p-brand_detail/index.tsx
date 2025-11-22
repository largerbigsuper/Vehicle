import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '../../components/Layout';
import Toast from '../../components/Toast';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';
import styles from './styles.module.css';

interface BrandData {
  id: number;
  name: string;
  display_name: string;
  logo_url?: string;
  description?: string;
  country?: string;
  website?: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

const BrandDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [brandData, setBrandData] = useState<BrandData | null>(null);
  const [loading, setLoading] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  const { toast, showToast, hideToast } = useToast();
  const { confirmState, confirm } = useConfirm();
  
  // API基础URL
  const API_BASE_URL = 'http://localhost:8000/api/v1';
  
  // 获取认证token
  const getAuthToken = () => {
    return localStorage.getItem('access_token');
  };
  
  // API请求封装
  const apiRequest = async (url: string, options: RequestInit = {}) => {
    const token = getAuthToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers,
    };
    
    const response = await fetch(`${API_BASE_URL}${url}`, {
      ...options,
      headers,
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: '请求失败' }));
      throw new Error(error.detail || '请求失败');
    }
    
    return response.json();
  };
  
  // 获取品牌详情
  const fetchBrandDetail = async (brandId: string) => {
    try {
      setLoading(true);
      const response = await apiRequest(`/brands/${brandId}`);
      setBrandData(response.data);
    } catch (error: any) {
      console.error('获取品牌详情失败:', error);
      showToast(error.message || '获取品牌详情失败', 'error');
    } finally {
      setLoading(false);
    }
  };

  // 获取品牌ID并加载数据
  const brandId = searchParams.get('brandId');
  
  useEffect(() => {
    if (brandId) {
      fetchBrandDetail(brandId);
    }
  }, [brandId]);
  
  // 设置页面标题
  useEffect(() => {
    const originalTitle = document.title;
    const title = brandData ? `${brandData.display_name} - 懂摩帝` : '品牌详情 - 懂摩帝';
    document.title = title;
    return () => { document.title = originalTitle; };
  }, [brandData]);

  // 获取地区中文名称
  const getRegionName = (regionCode: string): string => {
    const regionMap: Record<string, string> = {
      'china': '中国',
      'taiwan': '台湾',
      'italy': '意大利',
      'usa': '美国'
    };
    return regionMap[regionCode] || regionCode;
  };

  // 收藏切换
  const handleFavoriteToggle = () => {
    setIsFavorited(!isFavorited);
  };

  // 分享处理
  const handleShareClick = () => {
    console.log('分享品牌页面');
  };

  // 车型卡片点击
  const handleModelCardClick = (modelId: string) => {
    navigate(`/detail?modelId=${modelId}`);
  };

  // 新闻卡片点击
  const handleNewsCardClick = (newsId: string) => {
    navigate(`/detail?newsId=${newsId}`);
  };
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <span className="ml-3 text-text-secondary">加载中...</span>
      </div>
    );
  }
  
  if (!brandData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-600 mb-4">品牌不存在</h2>
          <button 
            onClick={() => navigate('/brand')}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-secondary"
          >
            返回品牌列表
          </button>
        </div>
      </div>
    );
  }

  return (
    <Layout>
        {/* 页面头部 */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-4 md:p-6 mb-4 md:mb-6 text-white">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-3 md:space-y-0">
            <div>
              <nav className="text-sm text-blue-100 mb-2">
                <Link to="/home" className="hover:text-white">首页</Link>
                <span className="mx-2">/</span>
                <Link to="/brand" className="hover:text-white">品牌管理</Link>
                <span className="mx-2">/</span>
                <span className="text-white">{brandData.display_name}</span>
              </nav>
              <h1 className="text-2xl md:text-3xl font-bold mb-2">{brandData.display_name}</h1>
              <p className="text-blue-100 text-sm md:text-base">品牌详细信息</p>
            </div>
            <div className="flex items-center space-x-2 md:space-x-4">
              <button 
                className="flex items-center space-x-1 md:space-x-2 px-3 md:px-4 py-2 border border-white/30 rounded-lg hover:bg-white/10 transition-colors text-sm"
                onClick={handleShareClick}
              >
                <i className="fas fa-share-alt"></i>
                <span className="hidden md:inline">分享</span>
              </button>
              <button 
                className={`flex items-center space-x-1 md:space-x-2 px-3 md:px-4 py-2 rounded-lg transition-colors text-sm ${
                  isFavorited ? 'bg-white/20 text-white' : 'bg-white text-blue-600 hover:bg-blue-50'
                }`}
                onClick={handleFavoriteToggle}
              >
                <i className={isFavorited ? 'fas fa-heart' : 'far fa-heart'}></i>
                <span className="hidden md:inline">{isFavorited ? '已收藏' : '收藏'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* 品牌信息区 */}
        <section className="mb-6 md:mb-8 animate-slide-up">
          <div className="bg-white rounded-xl shadow-card p-4 md:p-6 lg:p-8">
            {/* 移动端垂直布局，桌面端水平布局 */}
            <div className="flex flex-col md:flex-row md:items-start space-y-4 md:space-y-0 md:space-x-6 lg:space-x-8">
              {/* 品牌Logo */}
              <div className="flex-shrink-0 self-center md:self-start">
                <img 
                  src={brandData.logo_url || 'https://via.placeholder.com/128'}
                  alt={`${brandData.display_name}Logo`} 
                  className="w-20 h-20 md:w-24 md:h-24 lg:w-32 lg:h-32 object-cover rounded-xl" 
                />
              </div>
              
              {/* 品牌基本信息 */}
              <div className="flex-1">
                <h2 className="text-xl md:text-2xl font-bold text-text-primary mb-3 md:mb-4 text-center md:text-left">{brandData.display_name}</h2>
                
                <div className="grid grid-cols-2 gap-3 md:gap-4 lg:gap-6 mb-4 md:mb-6">
                  <div className="text-center bg-gray-50 rounded-lg p-3">
                    <div className="text-lg md:text-xl lg:text-2xl font-bold text-primary mb-1">{getRegionName(brandData.country || '')}</div>
                    <div className="text-text-secondary text-xs md:text-sm">品牌地区</div>
                  </div>
                  <div className="text-center bg-gray-50 rounded-lg p-3">
                    <div className="text-lg md:text-xl lg:text-2xl font-bold text-secondary mb-1">{new Date(brandData.created_at).getFullYear()}年</div>
                    <div className="text-text-secondary text-xs md:text-sm">成立时间</div>
                  </div>
                </div>
                
                {/* 品牌简介 */}
                <div className="mb-4 md:mb-6">
                  <h3 className="text-base md:text-lg font-semibold text-text-primary mb-2 md:mb-3">品牌简介</h3>
                  <div 
                    className="text-text-secondary leading-relaxed prose prose-sm max-w-none text-sm md:text-base"
                    dangerouslySetInnerHTML={{ 
                      __html: brandData.description || '暂无品牌描述' 
                    }}
                  />
                </div>
                
                {/* 联系方式 */}
                {brandData.website && (
                  <div className="bg-bg-secondary rounded-lg p-3 md:p-4">
                    <h3 className="text-base md:text-lg font-semibold text-text-primary mb-2 md:mb-3">官方网站</h3>
                    <div className="flex items-center space-x-2 md:space-x-3">
                      <i className="fas fa-globe text-primary text-sm md:text-base"></i>
                      <a 
                        href={brandData.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary hover:text-secondary text-sm md:text-base break-all"
                      >
                        {brandData.website.replace('https://', '')}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 旗下车型区 */}
        <section className="mb-6 md:mb-8 animate-slide-up">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 md:mb-6 space-y-2 md:space-y-0">
            <h2 className="text-xl md:text-2xl font-bold text-text-primary">旗下车型</h2>
            <Link to="/database" className="text-primary hover:text-secondary transition-colors text-sm md:text-base">
              查看全部车型 <i className="fas fa-arrow-right ml-1"></i>
            </Link>
          </div>
          
          <div className="bg-white rounded-xl shadow-card p-6 md:p-8 text-center">
            <i className="fas fa-motorcycle text-4xl md:text-5xl lg:text-6xl text-gray-300 mb-3 md:mb-4"></i>
            <h3 className="text-lg md:text-xl font-semibold text-gray-600 mb-2">暂无车型数据</h3>
            <p className="text-gray-500 text-sm md:text-base">该品牌的车型信息正在完善中</p>
          </div>
        </section>

        {/* 品牌动态区 */}
        <section className="mb-6 md:mb-8 animate-slide-up">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 md:mb-6 space-y-2 md:space-y-0">
            <h2 className="text-xl md:text-2xl font-bold text-text-primary">品牌动态</h2>
            <Link to="/news" className="text-primary hover:text-secondary transition-colors text-sm md:text-base">
              查看更多资讯 <i className="fas fa-arrow-right ml-1"></i>
            </Link>
          </div>
          
          <div className="bg-white rounded-xl shadow-card p-6 md:p-8 text-center">
            <i className="fas fa-newspaper text-4xl md:text-5xl lg:text-6xl text-gray-300 mb-3 md:mb-4"></i>
            <h3 className="text-lg md:text-xl font-semibold text-gray-600 mb-2">暂无动态信息</h3>
            <p className="text-gray-500 text-sm md:text-base">该品牌的最新动态正在更新中</p>
          </div>
        </section>
      
      <Toast {...toast} onClose={hideToast} />
      <ConfirmDialog {...confirmState} />
    </Layout>
  );
};

export default BrandDetailPage;