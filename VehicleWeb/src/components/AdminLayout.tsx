import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useUser } from '../contexts/UserContext';
import BaseLayout from './BaseLayout';
import Sidebar from './Sidebar';
import TopNavigation from './TopNavigation';

const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { user } = useUser();

  const adminMenuItems = [
    {
      title: '仪表盘',
      path: '/admin/dashboard',
      icon: 'fas fa-tachometer-alt'
    },
    {
      title: '用户管理',
      icon: 'fas fa-users',
      children: [
        { title: '用户列表', path: '/admin/user-manage', icon: 'fas fa-user' },
        { title: '角色管理', path: '/admin/role-manage', icon: 'fas fa-user-tag' },
        { title: '权限管理', path: '/admin/permission-manage', icon: 'fas fa-key' }
      ]
    },
    {
      title: '内容管理',
      icon: 'fas fa-car',
      children: [
        { title: '车辆管理', path: '/admin/vehicle-manage', icon: 'fas fa-car' },
        { title: '品牌管理', path: '/admin/brand-manage', icon: 'fas fa-tags' },
        { title: '文章管理', path: '/admin/article-manage', icon: 'fas fa-newspaper' }
      ]
    }
  ];

  const handleLogout = () => {
    logout();
    // 同步更新UserContext
    window.location.href = '/';
  };

  const isActivePath = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const hasActiveChild = (children: any[]) => {
    return children.some(child => isActivePath(child.path));
  };

  const handleSidebarToggle = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  const rightContent = (
    <>
      <Link
        to="/"
        className="flex items-center space-x-2 px-3 py-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-light transition-colors"
      >
        <i className="fas fa-home"></i>
        <span className="hidden md:inline">返回前台</span>
      </Link>
      
      <div className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-surface-light transition-colors">
        <img
          src={user?.avatar || '/default-avatar.png'}
          alt="用户头像"
          className="w-8 h-8 rounded-full ring-2 ring-primary/20"
        />
        <span className="hidden md:block text-sm font-medium text-text-primary">{user?.nickname || user?.username}</span>
        <button
          onClick={handleLogout}
          className="p-2 rounded-lg text-text-secondary hover:text-red-600 hover:bg-red-50 transition-colors"
          title="退出登录"
        >
          <i className="fas fa-sign-out-alt"></i>
        </button>
      </div>
    </>
  );

  const topNavigation = (
    <TopNavigation
      title="管理后台"
      subtitle="系统管理中心"
      icon="fas fa-shield-alt"
      onSidebarToggle={handleSidebarToggle}
      sidebarCollapsed={isSidebarCollapsed}
      rightContent={rightContent}
    />
  );

  const sidebar = (
    <Sidebar
      items={adminMenuItems}
      collapsed={isSidebarCollapsed}
      isActivePath={isActivePath}
      hasActiveChild={hasActiveChild}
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

export default AdminLayout;