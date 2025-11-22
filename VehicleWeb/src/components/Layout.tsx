import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import BaseLayout from './BaseLayout';
import Sidebar from './Sidebar';
import TopNavigation from './TopNavigation';
import { useUser } from '../contexts/UserContext';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  const [globalSearchValue, setGlobalSearchValue] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const { user, loading, logout } = useUser();

  const userMenuItems = [
    { title: '首页', path: '/home', icon: 'fas fa-home' },
    { title: '新车资讯', path: '/news', icon: 'fas fa-newspaper' },
    { title: '使用维护', path: '/maintenance', icon: 'fas fa-wrench' },
    { title: '改装知识', path: '/modification', icon: 'fas fa-tools' },
    { title: '品牌数据库', path: '/brand', icon: 'fas fa-building' },
    { title: '车型数据库', path: '/vehicle', icon: 'fas fa-database' },
    { title: '产品对比', path: '/compare', icon: 'fas fa-balance-scale' },
    { title: '二手车', path: '/second-hand', icon: 'fas fa-handshake' },
    { title: '个人中心', path: '/user-center', icon: 'fas fa-user' }
  ];

  const isActivePath = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const handleSidebarToggle = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  const handleSearchChange = (value: string) => {
    setGlobalSearchValue(value);
  };

  const handleSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && globalSearchValue.trim()) {
      navigate(`/search-result?q=${encodeURIComponent(globalSearchValue.trim())}`);
    }
  };

  const leftContent = (
    <button 
      onClick={handleSidebarToggle}
      className="hidden lg:flex p-1.5 rounded-md hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700 ml-4"
      aria-label="切换侧边栏"
      title={isSidebarCollapsed ? '展开侧边栏' : '收起侧边栏'}
    >
      <i className={`fas ${isSidebarCollapsed ? 'fa-chevron-right' : 'fa-chevron-left'} text-sm`}></i>
    </button>
  );

  const centerContent = (
    <nav className="hidden lg:flex items-center space-x-8">
      <Link to="/home" className="text-text-secondary hover:text-primary py-1 transition-colors">首页</Link>
      <Link to="/news" className="text-text-secondary hover:text-primary py-1 transition-colors">新车资讯</Link>
      <Link to="/maintenance" className="text-text-secondary hover:text-primary py-1 transition-colors">使用维护</Link>
      <Link to="/modification" className="text-text-secondary hover:text-primary py-1 transition-colors">改装知识</Link>
      <Link to="/brand" className="text-text-secondary hover:text-primary py-1 transition-colors">品牌数据库</Link>
      <Link to="/vehicle" className="text-text-secondary hover:text-primary py-1 transition-colors">车型数据库</Link>
      <Link to="/compare" className="text-text-secondary hover:text-primary py-1 transition-colors">产品对比</Link>
      <Link to="/second-hand" className="text-text-secondary hover:text-primary py-1 transition-colors">二手车</Link>
    </nav>
  );

  const rightContent = (
    <>
      <div className="relative hidden md:block">
        <input 
          type="text" 
          placeholder="搜索车型、资讯..." 
          value={globalSearchValue}
          onChange={(e) => handleSearchChange(e.target.value)}
          onKeyPress={handleSearchKeyPress}
          className="w-48 lg:w-64 pl-10 pr-4 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
        />
        <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary"></i>
      </div>
      
      <div className="relative" ref={userMenuRef}>
        {loading ? (
          <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
        ) : user ? (
          <>
            <button 
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-1 md:space-x-2 p-1 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <img 
                src={user.avatar || "https://s.coze.cn/image/xo0RFWm68lM/"} 
                alt="用户头像" 
                className="w-7 h-7 md:w-8 md:h-8 rounded-full" 
              />
              <span className="hidden md:block text-sm text-text-primary truncate max-w-20">{user.nickname || user.username}</span>
              <i className="fas fa-chevron-down text-xs text-text-secondary hidden md:block"></i>
            </button>
            
            {showUserMenu && (
              <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                <div className="py-2">
                  <Link 
                    to="/user-center" 
                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <i className="fas fa-user mr-3"></i>
                    个人中心
                  </Link>
                  <Link 
                    to="/admin" 
                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <i className="fas fa-shield-alt mr-3"></i>
                    管理后台
                  </Link>
                  <div className="border-t border-gray-200 my-1"></div>
                  <button 
                    onClick={async () => { await logout(); setShowUserMenu(false); window.location.href = '/'; }}
                    className="w-full flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <i className="fas fa-sign-out-alt mr-3"></i>
                    退出登录
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <button 
            onClick={() => navigate('/login')}
            className="flex items-center space-x-1 md:space-x-2 px-3 md:px-4 py-2 bg-primary text-white rounded-lg hover:bg-secondary transition-colors text-sm"
          >
            <i className="fas fa-sign-in-alt text-sm"></i>
            <span className="hidden md:block">登录</span>
          </button>
        )}
      </div>
    </>
  );

  const topNavigation = (
    <TopNavigation
      title="懂摩帝"
      icon="fas fa-motorcycle"
      onSidebarToggle={handleSidebarToggle}
      sidebarCollapsed={isSidebarCollapsed}
      leftContent={leftContent}
      centerContent={centerContent}
      rightContent={rightContent}
    />
  );

  const sidebar = (
    <Sidebar
      items={userMenuItems}
      collapsed={isSidebarCollapsed}
      isActivePath={isActivePath}
      hideWhenCollapsed={true}
    />
  );

  return (
    <BaseLayout
      topNavigation={topNavigation}
      sidebar={sidebar}
      showMobileMask={!isSidebarCollapsed}
      sidebarCollapsed={isSidebarCollapsed}
    >
      <div className="p-6">
        {children}
      </div>
    </BaseLayout>
  );
};

export default Layout;