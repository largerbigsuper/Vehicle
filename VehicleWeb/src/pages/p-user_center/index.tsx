

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './styles.module.css';

interface UserProfile {
  username: string;
  email: string;
  phone: string;
  location: string;
  registrationDate: string;
  avatar: string;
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
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [globalSearchValue, setGlobalSearchValue] = useState('');

  const [userProfile, setUserProfile] = useState<UserProfile>({
    username: '张小明',
    email: 'zhangxiaoming@email.com',
    phone: '138****5678',
    location: '北京市朝阳区',
    registrationDate: '2024年1月15日',
    avatar: 'https://s.coze.cn/image/Xs8C8x0ZjC4/'
  });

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

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      const sidebar = document.querySelector('#sidebar');
      const mainContent = document.querySelector('#main-content');
      
      if (width < 1024 && sidebar && mainContent) {
        sidebar.style.transform = 'translateX(-100%)';
        mainContent.style.marginLeft = '0';
      } else if (sidebar && mainContent) {
        sidebar.style.transform = 'translateX(0)';
        if (isSidebarCollapsed) {
          mainContent.style.marginLeft = '56px';
        } else {
          mainContent.style.marginLeft = '240px';
        }
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, [isSidebarCollapsed]);

  const handleSidebarToggle = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  const handleGlobalSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const keyword = globalSearchValue.trim();
      if (keyword) {
        navigate(`/search-result?q=${encodeURIComponent(keyword)}`);
      }
    }
  };

  const handleEditProfile = () => {
    setIsEditModalVisible(true);
  };

  const handleCloseEditModal = () => {
    setIsEditModalVisible(false);
  };

  const handleEditProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('保存个人资料');
    setIsEditModalVisible(false);
  };

  const handleEditPost = (postId: string) => {
    console.log('编辑二手车信息:', postId);
  };

  const handleViewPost = (postId: string) => {
    navigate(`/detail?type=secondhand&secondHandId=${postId}`);
  };

  const handleDeletePost = (postId: string) => {
    if (confirm('确定要下架/删除这条信息吗？')) {
      console.log('下架/删除二手车信息:', postId);
      setPosts(posts.filter(post => post.id !== postId));
    }
  };

  const handleUnfavorite = (favoriteId: string) => {
    if (confirm('确定要取消收藏吗？')) {
      console.log('取消收藏:', favoriteId);
      setFavorites(favorites.filter(fav => fav.id !== favoriteId));
    }
  };

  const handleFavoriteTitleClick = (favoriteId: string) => {
    navigate(`/detail?type=favorite&favoriteId=${favoriteId}`);
  };

  const handleClearFavorites = () => {
    if (confirm('确定要清空所有收藏吗？')) {
      console.log('清空收藏');
      setFavorites([]);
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
    <div className={styles.pageWrapper}>
      {/* 顶部导航栏 */}
      <header id="top-nav" className="fixed top-0 left-0 right-0 bg-white border-b border-border-light z-50 h-16">
        <div className="flex items-center justify-between h-full px-4">
          {/* 左侧：Logo和菜单切换 */}
          <div id="nav-left" className="flex items-center space-x-4">
            <button 
              id="sidebar-toggle" 
              className="p-2 rounded-lg hover:bg-gray-100 lg:hidden"
              onClick={handleSidebarToggle}
            >
              <i className="fas fa-bars text-gray-600"></i>
            </button>
            <div id="logo" className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
                <i className="fas fa-motorcycle text-white text-sm"></i>
              </div>
              <span className="text-xl font-bold text-text-primary">懂摩帝</span>
            </div>
          </div>
          
          {/* 中间：主导航菜单 */}
          <nav id="main-nav" className="hidden lg:flex items-center space-x-8">
            <Link to="/home" id="nav-main-home" className="text-text-secondary hover:text-primary py-1 transition-colors">首页</Link>
            <Link to="/news" id="nav-main-news" className="text-text-secondary hover:text-primary py-1 transition-colors">新车资讯</Link>
            <Link to="/second-hand" id="nav-main-second-hand" className="text-text-secondary hover:text-primary py-1 transition-colors">二手车</Link>
            <Link to="/modification" id="nav-main-modification" className="text-text-secondary hover:text-primary py-1 transition-colors">改装知识</Link>
            <Link to="/compare" id="nav-main-compare" className="text-text-secondary hover:text-primary py-1 transition-colors">产品对比</Link>
            <Link to="/maintenance" id="nav-main-maintenance" className="text-text-secondary hover:text-primary py-1 transition-colors">使用维护</Link>
            <Link to="/database" id="nav-main-database" className="text-text-secondary hover:text-primary py-1 transition-colors">车型数据库</Link>
            <Link to="/brand" id="nav-main-brand" className="text-text-secondary hover:text-primary py-1 transition-colors">品牌管理</Link>
          </nav>
          
          {/* 右侧：搜索、通知、用户 */}
          <div id="nav-right" className="flex items-center space-x-4">
            <div id="search-box" className="relative hidden md:block">
              <input 
                type="text" 
                id="global-search" 
                placeholder="搜索车型、资讯..." 
                value={globalSearchValue}
                onChange={(e) => setGlobalSearchValue(e.target.value)}
                onKeyPress={handleGlobalSearch}
                className="w-64 pl-10 pr-4 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary"></i>
            </div>
            <button id="notification-btn" className="relative p-2 rounded-lg hover:bg-gray-100">
              <i className="fas fa-bell text-gray-600"></i>
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-danger rounded-full"></span>
            </button>
            <div id="user-menu" className="relative">
              <button id="user-avatar" className="flex items-center space-x-2 p-1 rounded-lg hover:bg-gray-100">
                <img 
                  src={userProfile.avatar}
                  alt="用户头像" 
                  className="w-8 h-8 rounded-full" 
                  data-category="人物"
                />
                <span className="hidden md:block text-sm text-text-primary">{userProfile.username}</span>
                <i className="fas fa-chevron-down text-xs text-text-secondary"></i>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 左侧菜单 */}
      <aside 
        id="sidebar" 
        className={`fixed left-0 top-16 bottom-0 bg-white border-r border-border-light z-40 transition-all duration-300 ${
          isSidebarCollapsed ? styles.sidebarCollapsed : styles.sidebarExpanded
        }`}
      >
        <div id="sidebar-content" className="p-4">
          <nav id="sidebar-nav" className="space-y-2">
            <Link to="/home" id="nav-home" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-home w-5"></i>
              <span className="sidebar-text" style={{ display: isSidebarCollapsed ? 'none' : 'block' }}>首页</span>
            </Link>
            <Link to="/news" id="nav-news" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-newspaper w-5"></i>
              <span className="sidebar-text" style={{ display: isSidebarCollapsed ? 'none' : 'block' }}>新车资讯</span>
            </Link>
            <Link to="/second-hand" id="nav-second-hand" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-handshake w-5"></i>
              <span className="sidebar-text" style={{ display: isSidebarCollapsed ? 'none' : 'block' }}>二手车</span>
            </Link>
            <Link to="/modification" id="nav-modification" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-tools w-5"></i>
              <span className="sidebar-text" style={{ display: isSidebarCollapsed ? 'none' : 'block' }}>改装知识</span>
            </Link>
            <Link to="/compare" id="nav-compare" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-balance-scale w-5"></i>
              <span className="sidebar-text" style={{ display: isSidebarCollapsed ? 'none' : 'block' }}>产品对比</span>
            </Link>
            <Link to="/maintenance" id="nav-maintenance" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-wrench w-5"></i>
              <span className="sidebar-text" style={{ display: isSidebarCollapsed ? 'none' : 'block' }}>使用维护</span>
            </Link>
            <Link to="/database" id="nav-database" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-database w-5"></i>
              <span className="sidebar-text" style={{ display: isSidebarCollapsed ? 'none' : 'block' }}>车型数据库</span>
            </Link>
            <Link to="/brand" id="nav-brand" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-building w-5"></i>
              <span className="sidebar-text" style={{ display: isSidebarCollapsed ? 'none' : 'block' }}>品牌管理</span>
            </Link>
            <Link to="/user-center" id="nav-user-center" className="flex items-center space-x-3 px-3 py-2 rounded-lg bg-primary text-white">
              <i className="fas fa-user w-5"></i>
              <span className="sidebar-text" style={{ display: isSidebarCollapsed ? 'none' : 'block' }}>个人中心</span>
            </Link>
          </nav>
        </div>
      </aside>

      {/* 主内容区 */}
      <main id="main-content" className="ml-60 mt-16 p-6 transition-all duration-300">
        {/* 页面头部 */}
        <section id="page-header" className="mb-8 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h1 id="page-title" className="text-3xl font-bold text-text-primary">个人中心</h1>
              <nav id="breadcrumb" className="flex items-center space-x-2 mt-2 text-text-secondary">
                <Link to="/home" className="hover:text-primary transition-colors">首页</Link>
                <i className="fas fa-chevron-right text-xs"></i>
                <span>个人中心</span>
              </nav>
            </div>
            <button 
              id="edit-profile-btn" 
              className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-secondary transition-colors"
              onClick={handleEditProfile}
            >
              <i className="fas fa-edit mr-2"></i>编辑资料
            </button>
          </div>
        </section>

        {/* 个人资料区 */}
        <section id="profile-section" className="mb-8 animate-slide-up">
          <div className="bg-white rounded-xl shadow-card p-8">
            <div className="flex items-center space-x-6">
              <div id="avatar-container" className="relative">
                <img 
                  src="https://s.coze.cn/image/wVLGyCvUepg/"
                  alt="用户头像" 
                  className="w-24 h-24 rounded-full object-cover border-4 border-border-light" 
                  data-category="人物"
                />
                <button id="change-avatar-btn" className="absolute -bottom-1 -right-1 w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center hover:bg-secondary transition-colors">
                  <i className="fas fa-camera text-sm"></i>
                </button>
              </div>
              <div id="profile-info" className="flex-1">
                <h2 className="text-2xl font-bold text-text-primary mb-2">{userProfile.username}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <i className="fas fa-envelope text-text-secondary"></i>
                    <span className="text-text-secondary">{userProfile.email}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <i className="fas fa-phone text-text-secondary"></i>
                    <span className="text-text-secondary">{userProfile.phone}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <i className="fas fa-calendar text-text-secondary"></i>
                    <span className="text-text-secondary">注册时间：{userProfile.registrationDate}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <i className="fas fa-map-marker-alt text-text-secondary"></i>
                    <span className="text-text-secondary">{userProfile.location}</span>
                  </div>
                </div>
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

        {/* 我的发布区 */}
        <section id="my-posts-section" className="mb-8 animate-slide-up">
          <div className="flex items-center justify-between mb-6">
            <h2 id="posts-title" className="text-2xl font-bold text-text-primary">我的发布</h2>
            <Link to="/second-hand-publish" id="publish-new-btn" className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-secondary transition-colors">
              <i className="fas fa-plus mr-2"></i>发布二手车
            </Link>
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
                className={`bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all duration-300 ${styles.cardHoverEffect}`}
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
      </main>

      {/* 编辑资料模态框 */}
      {isEditModalVisible && (
        <div id="edit-profile-modal" className="fixed inset-0 z-50">
          <div className={`${styles.modalOverlay} absolute inset-0`} onClick={handleCloseEditModal}></div>
          <div className="relative flex items-center justify-center min-h-screen p-4">
            <div className={`${styles.modalContent} bg-white rounded-xl shadow-card max-w-2xl w-full`}>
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
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label htmlFor="edit-username" className="block text-sm font-medium text-text-primary">用户名</label>
                      <input 
                        type="text" 
                        id="edit-username" 
                        name="username" 
                        defaultValue={userProfile.username}
                        className="w-full px-4 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="edit-phone" className="block text-sm font-medium text-text-primary">手机号码</label>
                      <input 
                        type="tel" 
                        id="edit-phone" 
                        name="phone" 
                        defaultValue={userProfile.phone}
                        className="w-full px-4 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="edit-email" className="block text-sm font-medium text-text-primary">邮箱</label>
                      <input 
                        type="email" 
                        id="edit-email" 
                        name="email" 
                        defaultValue={userProfile.email}
                        className="w-full px-4 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="edit-location" className="block text-sm font-medium text-text-primary">所在地区</label>
                      <input 
                        type="text" 
                        id="edit-location" 
                        name="location" 
                        defaultValue={userProfile.location}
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
                      className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-secondary transition-colors"
                    >
                      保存更改
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserCenter;

