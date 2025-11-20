import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Toast from '../../components/Toast';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';
import { vehicleApi } from '../../utils/api';
import { Vehicle, VehicleStats } from '../../types/vehicle';

const VehicleDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [stats, setStats] = useState<VehicleStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const { toast, showToast, hideToast } = useToast();
  const { confirmState, confirm } = useConfirm();

  // 设置页面标题
  useEffect(() => {
    const originalTitle = document.title;
    if (vehicle) {
      document.title = `${vehicle.brand} ${vehicle.model_name} - 懂摩帝`;
    }
    return () => { document.title = originalTitle; };
  }, [vehicle]);

  // 加载车型详情
  const loadVehicleDetail = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      const response = await vehicleApi.getVehicleDetail(id);
      setVehicle(response.data);
      
      // 加载统计信息
      const statsResponse = await vehicleApi.getVehicleStats(id);
      setStats(statsResponse.data);
    } catch (error: any) {
      showToast(error.message || '获取车型详情失败', 'error');
      navigate('/vehicle');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVehicleDetail();
  }, [id]);

  // 点赞功能
  const handleLike = async () => {
    if (!id) return;
    
    try {
      const response = await vehicleApi.likeVehicle(id);
      setStats(response.data);
      setIsLiked(true);
      showToast('🎉 点赞成功', 'success');
    } catch (error: any) {
      showToast(error.message || '点赞失败', 'error');
    }
  };

  // 分享功能
  const handleShare = async () => {
    if (!id) return;
    
    try {
      const response = await vehicleApi.shareVehicle(id);
      setStats(response.data);
      showToast('🎉 分享成功', 'success');
      
      // 复制链接到剪贴板
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        showToast('链接已复制到剪贴板', 'success');
      }
    } catch (error: any) {
      showToast(error.message || '分享失败', 'error');
    }
  };

  // 收藏功能
  const handleFavorite = async () => {
    if (!id) return;
    
    try {
      const response = await vehicleApi.favoriteVehicle(id);
      setStats(response.data);
      setIsFavorited(!isFavorited);
      showToast('🎉 收藏成功', 'success');
    } catch (error: any) {
      showToast(error.message || '收藏失败', 'error');
    }
  };

  // 格式化数字
  const formatNumber = (num: number) => {
    if (num >= 10000) {
      return (num / 10000).toFixed(1) + 'w';
    }
    return num.toString();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <span className="ml-3 text-text-secondary">加载中...</span>
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-text-primary mb-4">车型不存在</h2>
          <Link to="/vehicle" className="text-primary hover:underline">返回车型库</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-3 md:p-4 lg:p-6">
        {/* 页面头部 */}
        <section className="mb-4 md:mb-6 lg:mb-8 animate-fade-in">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 space-y-4 md:space-y-0">
            <div>
              <nav className="text-sm text-text-secondary mb-2">
                <Link to="/home" className="hover:text-primary">首页</Link>
                <span className="mx-2">/</span>
                <Link to="/vehicle" className="hover:text-primary">车型库</Link>
                <span className="mx-2">/</span>
                <span className="text-text-primary">{vehicle.brand}</span>
              </nav>
              <h1 className="text-xl md:text-2xl lg:text-3xl font-bold text-text-primary">
                {vehicle.brand} {vehicle.model_name}
              </h1>
              {vehicle.subtitle && (
                <p className="text-sm md:text-base text-text-secondary mt-2">{vehicle.subtitle}</p>
              )}
            </div>
            
            {/* 操作按钮 */}
            <div className="flex items-center space-x-2 md:space-x-4">
              <button 
                onClick={handleLike}
                disabled={isLiked}
                className={`flex items-center px-3 md:px-4 py-2 border border-border-light rounded-lg hover:bg-gray-50 transition-colors ${
                  isLiked ? 'text-danger bg-red-50' : ''
                }`}
              >
                <i className={isLiked ? 'fas fa-heart' : 'far fa-heart'}></i>
                <span className="hidden md:inline ml-2">{isLiked ? '已点赞' : '点赞'}</span>
              </button>
              
              <button 
                onClick={handleShare}
                className="flex items-center px-3 md:px-4 py-2 border border-border-light rounded-lg hover:bg-gray-50 transition-colors"
              >
                <i className="fas fa-share-alt"></i>
                <span className="hidden md:inline ml-2">分享</span>
              </button>
              
              <button 
                onClick={handleFavorite}
                className={`flex items-center px-3 md:px-4 py-2 border border-border-light rounded-lg hover:bg-gray-50 transition-colors ${
                  isFavorited ? 'text-warning bg-yellow-50' : ''
                }`}
              >
                <i className={isFavorited ? 'fas fa-star' : 'far fa-star'}></i>
                <span className="hidden md:inline ml-2">{isFavorited ? '已收藏' : '收藏'}</span>
              </button>
            </div>
          </div>
          
          {/* 统计信息 */}
          {stats && (
            <div className="bg-white rounded-xl shadow-card p-4 md:p-6">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center space-x-4 md:space-x-6">
                  <div className="flex items-center space-x-2">
                    <i className="fas fa-eye text-text-secondary"></i>
                    <span className="text-sm md:text-base text-text-secondary">{formatNumber(stats.view_count)} 浏览</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <i className="fas fa-heart text-text-secondary"></i>
                    <span className="text-sm md:text-base text-text-secondary">{formatNumber(stats.like_count)} 点赞</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <i className="fas fa-share text-text-secondary"></i>
                    <span className="text-sm md:text-base text-text-secondary">{formatNumber(stats.share_count)} 分享</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <i className="fas fa-star text-text-secondary"></i>
                    <span className="text-sm md:text-base text-text-secondary">{formatNumber(stats.favorite_count)} 收藏</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="bg-primary text-white text-xs px-2 py-1 rounded">{vehicle.category}</span>
                  {vehicle.tags && vehicle.tags.slice(0, 2).map((tag, index) => (
                    <span key={index} className="bg-secondary text-white text-xs px-2 py-1 rounded">{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 主图展示 */}
        {vehicle.main_image && (
          <section className="bg-white rounded-xl shadow-card p-4 md:p-6 mb-4 md:mb-6 lg:mb-8 animate-slide-up">
            <img 
              src={vehicle.main_image} 
              alt={`${vehicle.brand} ${vehicle.model_name}`}
              className="w-full h-64 md:h-96 object-cover rounded-xl"
            />
          </section>
        )}

        {/* 技术参数 */}
        <section className="bg-white rounded-xl shadow-card p-4 md:p-6 mb-4 md:mb-6 lg:mb-8 animate-slide-up">
          <h2 className="text-lg md:text-xl font-bold text-text-primary mb-4 md:mb-6">技术参数</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {vehicle.price_range && (
              <div className="flex justify-between py-3 border-b border-border-light">
                <span className="text-text-secondary">价格区间</span>
                <span className="font-medium text-primary">{vehicle.price_range}</span>
              </div>
            )}
            {vehicle.motor_power && (
              <div className="flex justify-between py-3 border-b border-border-light">
                <span className="text-text-secondary">电机功率</span>
                <span className="font-medium">{vehicle.motor_power}W</span>
              </div>
            )}
            {vehicle.battery_capacity && (
              <div className="flex justify-between py-3 border-b border-border-light">
                <span className="text-text-secondary">电池容量</span>
                <span className="font-medium">{vehicle.battery_capacity}Ah</span>
              </div>
            )}
            {vehicle.range && (
              <div className="flex justify-between py-3 border-b border-border-light">
                <span className="text-text-secondary">续航里程</span>
                <span className="font-medium">{vehicle.range}km</span>
              </div>
            )}
            {vehicle.weight && (
              <div className="flex justify-between py-3 border-b border-border-light">
                <span className="text-text-secondary">整车重量</span>
                <span className="font-medium">{vehicle.weight}kg</span>
              </div>
            )}
            {vehicle.dimensions && (
              <div className="flex justify-between py-3 border-b border-border-light">
                <span className="text-text-secondary">车身尺寸</span>
                <span className="font-medium">{vehicle.dimensions}</span>
              </div>
            )}
          </div>
        </section>

        {/* 详细描述 */}
        {vehicle.description && (
          <section className="bg-white rounded-xl shadow-card p-4 md:p-6 mb-4 md:mb-6 lg:mb-8 animate-slide-up">
            <h2 className="text-lg md:text-xl font-bold text-text-primary mb-4 md:mb-6">详细介绍</h2>
            <div className="prose prose-sm md:prose max-w-none text-text-primary">
              <div dangerouslySetInnerHTML={{ __html: vehicle.description }} />
            </div>
          </section>
        )}

        {/* 图片展示 */}
        {vehicle.image_urls && vehicle.image_urls.length > 0 && (
          <section className="bg-white rounded-xl shadow-card p-4 md:p-6 mb-4 md:mb-6 lg:mb-8 animate-slide-up">
            <h2 className="text-lg md:text-xl font-bold text-text-primary mb-4 md:mb-6">更多图片</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {vehicle.image_urls.map((url, index) => (
                <img 
                  key={index}
                  src={url} 
                  alt={`${vehicle.brand} ${vehicle.model_name} ${index + 1}`}
                  className="w-full h-48 object-cover rounded-lg hover:scale-105 transition-transform cursor-pointer"
                />
              ))}
            </div>
          </section>
        )}

        {/* 推荐车型 */}
        <section className="bg-white rounded-xl shadow-card p-4 md:p-6 mb-4 md:mb-6 lg:mb-8 animate-slide-up">
          <div className="flex items-center justify-between mb-4 md:mb-6">
            <h2 className="text-lg md:text-xl font-bold text-text-primary">相关推荐</h2>
            <Link to="/vehicle" className="text-primary hover:text-secondary transition-colors text-sm md:text-base">
              查看更多 <i className="fas fa-arrow-right ml-1"></i>
            </Link>
          </div>
          <div className="text-center py-8 text-gray-500">
            <i className="fas fa-motorcycle text-3xl mb-2"></i>
            <p>暂无相关推荐</p>
          </div>
        </section>
      </div>
      
      <Toast {...toast} onClose={hideToast} />
      <ConfirmDialog {...confirmState} />
    </div>
  );
};

export default VehicleDetailPage;