

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useUser } from '../../contexts/UserContext';
import Toast from '../../components/Toast';
import ConfirmDialog from '../../components/ConfirmDialog';
import Breadcrumb from '../../components/Breadcrumb';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';


interface UserProfile {
  id: number;
  username: string;
  nickname: string;
  avatar: string;
  email: string;
  phone: string;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
  last_login_date: string;
  roles: string[];
}

interface Post {
  id: string;
  title: string;
  description: string;
  price: string;
  publishTime: string;
  status: '在售' | '已售';
  image: string;
}

interface Favorite {
  id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  timeAgo: string;
  views: string;
}

interface Notification {
  id: string;
  type: 'system' | 'comment' | 'favorite';
  title: string;
  content: string;
  timeAgo: string;
  icon: string;
  borderColor: string;
}

const UserCenter: React.FC = () => {
  const navigate = useNavigate();
  const { user: userProfile, loading, fetchUser, updateUser } = useUser();
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [editForm, setEditForm] = useState({
    nickname: '',
    avatar: '',
    email: '',
    phone: ''
  });
  const [uploading, setUploading] = useState(false);
  const { toast, showToast, hideToast } = useToast();
  const { confirmState, confirm } = useConfirm();

  // 初始化编辑表单
  useEffect(() => {
    if (userProfile) {
      setEditForm({
        nickname: userProfile.nickname || '',
        avatar: userProfile.avatar || '',
        email: userProfile.email || '',
        phone: userProfile.phone || ''
      });
    }
  }, [userProfile]);

  const updateUserProfile = async (profileData: any) => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await fetch('http://localhost:8000/api/v1/users/me', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(profileData)
      });

      if (response.ok) {
        const result = await response.json();
        updateUser(result.data);
        return true;
      } else if (response.status === 401) {
        localStorage.removeItem('access_token');
        navigate('/login');
      } else {
        const error = await response.json();
        alert(error.detail || '更新失败');
      }
    } catch (error) {
      console.error('更新用户信息错误:', error);
      alert('更新失败，请重试');
    }
    return false;
  };

  const [posts, setPosts] = useState<Post[]>([
    {
      id: 'post1',
      title: '小牛电动NQi 2023款',
      description: '续航80km · 750W电机',
      price: '¥2,199',
      publishTime: '2024-03-15 14:30',
      status: '在售',
      image: 'https://s.coze.cn/image/RkIYoO0zDig/'
    },
    {
      id: 'post2',
      title: '雅迪冠能2 S7 2022款',
      description: '续航120km · 1000W电机',
      price: '¥2,899',
      publishTime: '2024-03-10 09:15',
      status: '已售',
      image: 'https://s.coze.cn/image/3uc-fufASxY/'
    },
    {
      id: 'post3',
      title: '九号E100 2023款',
      description: '续航150km · 1500W电机',
      price: '¥3,699',
      publishTime: '2024-03-05 16:45',
      status: '在售',
      image: 'https://s.coze.cn/image/puzBnGt-oR4/'
    }
  ]);

  const [favorites, setFavorites] = useState<Favorite[]>([
    {
      id: 'fav1',
      title: '2024年最新电动车技术趋势深度解析',
      category: '新车评测',
      description: '从电池技术到智能驾驶，全面解读今年电动车行业的最新发展趋势...',
      image: 'https://s.coze.cn/image/X6NpeKCS_f8/',
      timeAgo: '2小时前',
      views: '1.2k'
    },
    {
      id: 'fav2',
      title: '小牛电动NQi详细参数配置解析',
      category: '车型导购',
      description: '全面了解这款热门车型的各项参数和性能表现...',
      image: 'https://s.coze.cn/image/qhgrwfkkph8/',
      timeAgo: '1天前',
      views: '856'
    },
    {
      id: 'fav3',
      title: '小牛NQi极限续航改装：轻松突破200公里',
      category: '改装案例',
      description: '通过电池升级和控制器优化，让你的小牛电动车续航翻倍...',
      image: 'https://s.coze.cn/image/z1BcEOxlpj0/',
      timeAgo: '3天前',
      views: '654'
    }
  ]);

  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: 'notification1',
      type: 'system',
      title: '系统通知',
      content: '您发布的二手车信息"小牛电动NQi 2023款"已通过审核并上线展示。',
      timeAgo: '2小时前',
      icon: 'fas fa-bell',
      borderColor: 'border-primary'
    },
    {
      id: 'notification2',
      type: 'comment',
      title: '用户留言',
      content: '用户"李**"对您的二手车"雅迪冠能2 S7"留言咨询："车辆电池状况如何？"',
      timeAgo: '1天前',
      icon: 'fas fa-comments',
      borderColor: 'border-secondary'
    },
    {
      id: 'notification3',
      type: 'favorite',
      title: '收藏提醒',
      content: '您收藏的文章"2024年电动车新国标政策解读"有更新内容。',
      timeAgo: '3天前',
      icon: 'fas fa-star',
      borderColor: 'border-tertiary'
    }
  ]);

  useEffect(() => {
    const originalTitle = document.title;
    document.title = '个人中心 - 懂摩帝';
    return () => { document.title = originalTitle; };
  }, []);



  const handleEditProfile = () => {
    setIsEditModalVisible(true);
  };

  const handleCloseEditModal = () => {
    setIsEditModalVisible(false);
  };

  const handleEditProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    
    const success = await updateUserProfile(editForm);
    if (success) {
      setIsEditModalVisible(false);
      showToast('个人资料已更新 ✨', 'success');
    }
    
    setUpdating(false);
  };

  const handleEditFormChange = (field: string, value: string) => {
    setEditForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // 检查文件类型
    if (!file.type.startsWith('image/')) {
      showToast('请选择图片文件 🖼️', 'error');
      return;
    }

    // 检查文件大小（5MB）
    if (file.size > 5 * 1024 * 1024) {
      showToast('图片大小不能超过5MB 📁', 'error');
      return;
    }

    setUploading(true);
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        navigate('/login');
        return;
      }

      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('http://localhost:8000/api/v1/oss/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (response.ok) {
        const result = await response.json();
        const avatarUrl = `http://localhost:8000${result.data.url}`;
        setEditForm(prev => ({
          ...prev,
          avatar: avatarUrl
        }));
      } else {
        const error = await response.json();
        showToast(error.detail || '上传失败 😔', 'error');
      }
    } catch (error) {
      console.error('上传错误:', error);
      showToast('上传失败，请重试 😔', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleEditPost = (postId: string) => {
    console.log('编辑二手车信息:', postId);
  };

  const handleViewPost = (postId: string) => {
    navigate(`/detail?type=secondhand&secondHandId=${postId}`);
  };

  const handleDeletePost = async (postId: string) => {
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    
    const confirmed = await confirm({
      title: '删除确认',
      message: `确定要${post.status === '在售' ? '下架' : '删除'}"${post.title}"吗？此操作不可恢复。`,
      confirmText: post.status === '在售' ? '下架' : '删除',
      type: 'danger'
    });
    
    if (confirmed) {
      console.log('下架/删除二手车信息:', postId);
      setPosts(posts.filter(post => post.id !== postId));
      showToast('🎉 操作成功', 'success');
    }
  };

  const handleUnfavorite = async (favoriteId: string) => {
    const confirmed = await confirm({
      title: '取消收藏',
      message: '确定要取消收藏吗？',
      confirmText: '取消收藏',
      type: 'warning'
    });
    
    if (confirmed) {
      console.log('取消收藏:', favoriteId);
      setFavorites(favorites.filter(fav => fav.id !== favoriteId));
      showToast('🎉 已取消收藏', 'success');
    }
  };

  const handleFavoriteTitleClick = (favoriteId: string) => {
    navigate(`/detail?type=favorite&favoriteId=${favoriteId}`);
  };

  const handleClearFavorites = async () => {
    const confirmed = await confirm({
      title: '清空收藏',
      message: '确定要清空所有收藏吗？此操作不可恢复。',
      confirmText: '清空',
      type: 'danger'
    });
    
    if (confirmed) {
      console.log('清空收藏');
      setFavorites([]);
      showToast('🎉 收藏已清空', 'success');
    }
  };

  const handleMarkAllRead = () => {
    console.log('全部已读');
    // 这里可以实现标记所有消息为已读的逻辑
  };

  const handleDeleteNotification = (notificationId: string) => {
    setNotifications(notifications.filter(notification => notification.id !== notificationId));
  };

  const getStatusBadgeClass = (status: string) => {
    return status === '在售' ? 'bg-success bg-opacity-10 text-success' : 'bg-warning bg-opacity-10 text-warning';
  };

  const getCategoryBadgeClass = (category: string) => {
    switch (category) {
      case '新车评测':
        return 'bg-primary';
      case '车型导购':
        return 'bg-secondary';
      case '改装案例':
        return 'bg-danger';
      default:
        return 'bg-primary';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 主内容区 */}
      <div className="p-6">
        {/* 页面头部 */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-8 mb-8 text-white">
          <Breadcrumb 
            items={[
              { label: '首页', path: '/home' },
              { label: '个人中心' }
            ]}
            className="text-purple-100 mb-4"
          />
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-3">个人中心</h1>
              <p className="text-purple-100 text-lg">管理个人信息和内容</p>
            </div>
            <button 
              className="bg-white text-purple-600 px-8 py-4 rounded-xl font-semibold hover:bg-purple-50 transition-all duration-300 flex items-center space-x-3 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
              onClick={handleEditProfile}
            >
              <i className="fas fa-edit text-lg"></i>
              <span>编辑资料</span>
            </button>
          </div>
        </div>

        {/* 个人资料区 */}
        <section id="profile-section" className="mb-8 animate-slide-up">
          <div className="bg-white rounded-xl shadow-card p-8">
            <div className="flex items-center space-x-6">
              <div id="avatar-container" className="relative">
                <img 
                  src={userProfile?.avatar || "https://s.coze.cn/image/wVLGyCvUepg/"}
                  alt="用户头像" 
                  className="w-24 h-24 rounded-full object-cover border-4 border-border-light" 
                  data-category="人物"
                />
                <button id="change-avatar-btn" className="absolute -bottom-1 -right-1 w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center hover:bg-secondary transition-colors">
                  <i className="fas fa-camera text-sm"></i>
                </button>
              </div>
              <div id="profile-info" className="flex-1">
                {loading ? (
                  <div className="animate-pulse">
                    <div className="h-8 bg-gray-200 rounded mb-4 w-48"></div>
                    <div className="space-y-3">
                      <div className="h-4 bg-gray-200 rounded w-64"></div>
                      <div className="h-4 bg-gray-200 rounded w-56"></div>
                      <div className="h-4 bg-gray-200 rounded w-72"></div>
                    </div>
                  </div>
                ) : userProfile ? (
                  <>
                    <h2 className="text-2xl font-bold text-text-primary mb-2">{userProfile.nickname || userProfile.username}</h2>
                    {userProfile.nickname && (
                      <p className="text-text-secondary mb-2">@{userProfile.username}</p>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center space-x-2">
                        <i className="fas fa-envelope text-text-secondary"></i>
                        <span className="text-text-secondary">{userProfile.email || '未设置'}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <i className="fas fa-phone text-text-secondary"></i>
                        <span className="text-text-secondary">{userProfile.phone || '未设置'}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <i className="fas fa-calendar text-text-secondary"></i>
                        <span className="text-text-secondary">注册时间：{new Date(userProfile.created_at).toLocaleDateString('zh-CN')}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <i className="fas fa-shield-alt text-text-secondary"></i>
                        <span className={`text-sm px-2 py-1 rounded ${userProfile.is_verified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                          {userProfile.is_verified ? '已验证' : '未验证'}
                        </span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center text-gray-500">加载失败</div>
                )}
              </div>
              <div id="profile-stats" className="text-center">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-2xl font-bold text-primary">3</div>
                    <div className="text-sm text-text-secondary">已发布</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-secondary">12</div>
                    <div className="text-sm text-text-secondary">收藏</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-tertiary">5</div>
                    <div className="text-sm text-text-secondary">消息</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 管理功能区 */}
        <section className="mb-8 animate-slide-up">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Link to="/article-manage" className="bg-white rounded-xl shadow-card p-6 hover:shadow-card-hover transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-edit text-purple-600 text-xl"></i>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">文章管理</h3>
                  <p className="text-gray-600 text-sm">管理新车资讯、维护指南和改装知识</p>
                </div>
              </div>
            </Link>
            <Link to="/second-hand-publish" className="bg-white rounded-xl shadow-card p-6 hover:shadow-card-hover transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-car text-green-600 text-xl"></i>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">发布二手车</h3>
                  <p className="text-gray-600 text-sm">发布二手车信息</p>
                </div>
              </div>
            </Link>
            <Link to="/vehicle-manage" className="bg-white rounded-xl shadow-card p-6 hover:shadow-card-hover transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-motorcycle text-orange-600 text-xl"></i>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">车型管理</h3>
                  <p className="text-gray-600 text-sm">管理车型信息和参数</p>
                </div>
              </div>
            </Link>
            <Link to="/brand-manage" className="bg-white rounded-xl shadow-card p-6 hover:shadow-card-hover transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-building text-blue-600 text-xl"></i>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">品牌管理</h3>
                  <p className="text-gray-600 text-sm">管理车辆品牌信息</p>
                </div>
              </div>
            </Link>
            <Link to="/user-manage" className="bg-white rounded-xl shadow-card p-6 hover:shadow-card-hover transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-users text-red-600 text-xl"></i>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">用户管理</h3>
                  <p className="text-gray-600 text-sm">管理用户账号和权限</p>
                </div>
              </div>
            </Link>
            <Link to="/role-manage" className="bg-white rounded-xl shadow-card p-6 hover:shadow-card-hover transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-user-shield text-indigo-600 text-xl"></i>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">角色管理</h3>
                  <p className="text-gray-600 text-sm">管理系统角色和权限</p>
                </div>
              </div>
            </Link>
            <Link to="/permission-manage" className="bg-white rounded-xl shadow-card p-6 hover:shadow-card-hover transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-shield-alt text-yellow-600 text-xl"></i>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">权限管理</h3>
                  <p className="text-gray-600 text-sm">管理系统权限和访问控制</p>
                </div>
              </div>
            </Link>
          </div>
        </section>

        {/* 我的发布区 */}
        <section id="my-posts-section" className="mb-8 animate-slide-up">
          <div className="flex items-center justify-between mb-6">
            <h2 id="posts-title" className="text-2xl font-bold text-text-primary">我的发布</h2>
          </div>
          <div id="posts-table-container" className="bg-white rounded-xl shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table id="posts-table" className="w-full">
                <thead className="bg-bg-secondary">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">车辆信息</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">价格</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">发布时间</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">状态</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">操作</th>
                  </tr>
                </thead>
                <tbody id="posts-tbody" className="bg-white divide-y divide-border-light">
                  {posts.map((post) => (
                    <tr key={post.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-4">
                          <img 
                            src={post.image}
                            alt={post.title} 
                            className="w-16 h-12 object-cover rounded" 
                            data-category="交通工具"
                          />
                          <div>
                            <div className="text-sm font-medium text-text-primary">{post.title}</div>
                            <div className="text-sm text-text-secondary">{post.description}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-primary">{post.price}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary">
                        {post.publishTime}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusBadgeClass(post.status)}`}>
                          {post.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        {post.status === '在售' && (
                          <button 
                            className="text-primary hover:text-secondary transition-colors"
                            onClick={() => handleEditPost(post.id)}
                          >
                            <i className="fas fa-edit mr-1"></i>编辑
                          </button>
                        )}
                        <button 
                          className="text-text-secondary hover:text-primary transition-colors"
                          onClick={() => handleViewPost(post.id)}
                        >
                          <i className="fas fa-eye mr-1"></i>查看
                        </button>
                        <button 
                          className="text-danger hover:text-red-700 transition-colors"
                          onClick={() => handleDeletePost(post.id)}
                        >
                          <i className="fas fa-trash mr-1"></i>
                          {post.status === '在售' ? '下架' : '删除'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 我的收藏区 */}
        <section id="my-favorites-section" className="mb-8 animate-slide-up">
          <div className="flex items-center justify-between mb-6">
            <h2 id="favorites-title" className="text-2xl font-bold text-text-primary">我的收藏</h2>
            <button 
              id="clear-favorites-btn" 
              className="text-text-secondary hover:text-danger transition-colors"
              onClick={handleClearFavorites}
            >
              <i className="fas fa-trash mr-2"></i>清空收藏
            </button>
          </div>
          <div id="favorites-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favorites.map((favorite) => (
              <div 
                key={favorite.id}
                className="bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all duration-300 transform hover:-translate-y-1"
              >
                <img 
                  src={favorite.image}
                  alt={favorite.title} 
                  className="w-full h-48 object-cover rounded-t-xl" 
                  data-category="交通工具"
                />
                <div className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-white text-xs px-2 py-1 rounded ${getCategoryBadgeClass(favorite.category)}`}>
                      {favorite.category}
                    </span>
                    <button 
                      className="text-text-secondary hover:text-danger transition-colors"
                      onClick={() => handleUnfavorite(favorite.id)}
                    >
                      <i className="fas fa-heart-broken"></i>
                    </button>
                  </div>
                  <h3 
                    className="text-lg font-semibold text-text-primary mb-2 hover:text-primary cursor-pointer"
                    onClick={() => handleFavoriteTitleClick(favorite.id)}
                  >
                    {favorite.title}
                  </h3>
                  <p className="text-text-secondary text-sm mb-4">{favorite.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-text-secondary text-sm">
                      <i className="fas fa-calendar mr-1"></i>{favorite.timeAgo}
                    </span>
                    <span className="text-text-secondary text-sm">
                      <i className="fas fa-eye mr-1"></i>{favorite.views}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 消息通知区 */}
        <section id="notifications-section" className="mb-8 animate-slide-up">
          <div className="flex items-center justify-between mb-6">
            <h2 id="notifications-title" className="text-2xl font-bold text-text-primary">消息通知</h2>
            <button 
              id="mark-all-read-btn" 
              className="text-text-secondary hover:text-primary transition-colors"
              onClick={handleMarkAllRead}
            >
              <i className="fas fa-check mr-2"></i>全部已读
            </button>
          </div>
          <div id="notifications-list" className="space-y-4">
            {notifications.map((notification) => (
              <div 
                key={notification.id}
                className={`bg-white rounded-xl shadow-card p-6 border-l-4 ${notification.borderColor}`}
              >
                <div className="flex items-start space-x-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    notification.borderColor.replace('border-', 'bg-')} bg-opacity-10`}>
                    <i className={`${notification.icon} ${notification.borderColor.replace('border-', 'text-')}`}></i>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold text-text-primary">{notification.title}</h3>
                      <span className="text-sm text-text-secondary">{notification.timeAgo}</span>
                    </div>
                    <p className="text-text-secondary mb-3">{notification.content}</p>
                    <button className="text-primary hover:text-secondary transition-colors">
                      <i className={`fas ${
                        notification.type === 'comment' ? 'fa-reply' : 'fa-external-link-alt'
                      } mr-1`}></i>
                      {notification.type === 'comment' ? '回复留言' : '查看详情'}
                    </button>
                  </div>
                  <button 
                    className="text-text-secondary hover:text-danger transition-colors"
                    onClick={() => handleDeleteNotification(notification.id)}
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 编辑资料模态框 */}
      {isEditModalVisible && (
        <div id="edit-profile-modal" className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={handleCloseEditModal}></div>
          <div className="relative flex items-center justify-center min-h-screen p-4">
            <div className="bg-white rounded-xl shadow-card max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-text-primary">编辑个人资料</h2>
                  <button 
                    id="close-edit-modal" 
                    className="text-text-secondary hover:text-danger transition-colors"
                    onClick={handleCloseEditModal}
                  >
                    <i className="fas fa-times text-xl"></i>
                  </button>
                </div>
                <form id="edit-profile-form" className="space-y-6" onSubmit={handleEditProfileSubmit}>
                  {/* 头像上传区域 - 顶部中间 */}
                  <div className="flex justify-center mb-6">
                    <div className="relative">
                      <img 
                        src={editForm.avatar || "https://s.coze.cn/image/wVLGyCvUepg/"} 
                        alt="头像预览" 
                        className="w-24 h-24 rounded-full object-cover border-4 border-gray-200 shadow-lg"
                      />
                      <input 
                        type="file" 
                        id="avatar-upload" 
                        accept="image/*"
                        onChange={handleAvatarUpload}
                        className="hidden"
                      />
                      <label 
                        htmlFor="avatar-upload" 
                        className="absolute -bottom-1 -right-1 w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center cursor-pointer hover:bg-secondary transition-colors shadow-lg"
                        title="点击上传头像"
                      >
                        {uploading ? (
                          <i className="fas fa-spinner fa-spin text-sm"></i>
                        ) : (
                          <i className="fas fa-camera text-sm"></i>
                        )}
                      </label>
                    </div>
                  </div>
                  
                  {/* 表单字段 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label htmlFor="edit-nickname" className="block text-sm font-medium text-text-primary">昵称</label>
                      <input 
                        type="text" 
                        id="edit-nickname" 
                        name="nickname" 
                        value={editForm.nickname}
                        onChange={(e) => handleEditFormChange('nickname', e.target.value)}
                        placeholder="设置一个好听的昵称"
                        className="w-full px-4 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="edit-phone" className="block text-sm font-medium text-text-primary">手机号码</label>
                      <input 
                        type="tel" 
                        id="edit-phone" 
                        name="phone" 
                        value={editForm.phone}
                        onChange={(e) => handleEditFormChange('phone', e.target.value)}
                        className="w-full px-4 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <label htmlFor="edit-email" className="block text-sm font-medium text-text-primary">邮箱</label>
                      <input 
                        type="email" 
                        id="edit-email" 
                        name="email" 
                        value={editForm.email}
                        onChange={(e) => handleEditFormChange('email', e.target.value)}
                        className="w-full px-4 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end space-x-4 pt-4">
                    <button 
                      type="button" 
                      id="cancel-edit" 
                      className="px-6 py-2 border border-border-light text-text-secondary rounded-lg hover:bg-gray-50 transition-colors"
                      onClick={handleCloseEditModal}
                    >
                      取消
                    </button>
                    <button 
                      type="submit" 
                      disabled={updating}
                      className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-secondary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {updating ? (
                        <>
                          <i className="fas fa-spinner fa-spin mr-2"></i>
                          保存中...
                        </>
                      ) : (
                        '保存更改'
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* 必需的全局组件 */}
      <ConfirmDialog {...confirmState} />
      <Toast {...toast} onClose={hideToast} />
    </div>
  );
};

export default UserCenter;

