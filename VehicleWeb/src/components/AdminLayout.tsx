import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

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
    navigate('/');
  };

  const isActivePath = (path: string) => {
    return location.pathname === path;
  };

  const hasActiveChild = (children: any[]) => {
    return children.some(child => isActivePath(child.path));
  };

  const handleSidebarToggle = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* 顶部导航栏 */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-border-light shadow-sm">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={handleSidebarToggle}
                className="lg:hidden p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-light transition-colors"
              >
                <i className="fas fa-bars text-lg"></i>
              </button>
              <Link to="/admin/dashboard" className="flex items-center space-x-3 ml-2 lg:ml-0">
                <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center shadow-lg">
                  <i className="fas fa-shield-alt text-white text-lg"></i>
                </div>
                <div className="hidden sm:block">
                  <h1 className="text-xl font-bold text-text-primary">管理后台</h1>
                  <p className="text-xs text-text-secondary -mt-1">系统管理中心</p>
                </div>
              </Link>
            </div>

            <div className="flex items-center space-x-2 md:space-x-4">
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
                <span className="hidden md:block text-sm font-medium text-text-primary">{user?.username}</span>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-lg text-text-secondary hover:text-red-600 hover:bg-red-50 transition-colors"
                  title="退出登录"
                >
                  <i className="fas fa-sign-out-alt"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* 侧边栏 */}
      <aside className={`fixed top-16 left-0 z-40 h-[calc(100vh-4rem)] bg-white/95 backdrop-blur-sm border-r border-border-light shadow-lg transition-all duration-300 ${
        isSidebarCollapsed ? 'w-16' : 'w-64'
      } ${isSidebarCollapsed ? 'lg:translate-x-0' : 'lg:translate-x-0'} ${isSidebarCollapsed ? '-translate-x-full lg:translate-x-0' : 'translate-x-0'}`}>
        <div className="h-full overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
          <nav className="p-4 space-y-2">
            {adminMenuItems.map((item, index) => (
              <div key={index}>
                {item.path ? (
                  <Link
                    to={item.path}
                    className={`group flex items-center px-3 py-3 rounded-xl transition-all duration-200 ${
                      isActivePath(item.path)
                        ? 'bg-gradient-to-r from-primary to-secondary text-white shadow-lg transform scale-[1.02]'
                        : 'text-text-secondary hover:text-text-primary hover:bg-surface-light hover:shadow-md'
                    }`}
                  >
                    <i className={`${item.icon} ${isSidebarCollapsed ? 'text-lg' : 'text-base mr-3'} transition-all`}></i>
                    {!isSidebarCollapsed && (
                      <span className="font-medium">{item.title}</span>
                    )}
                  </Link>
                ) : (
                  <div>
                    <div className={`group flex items-center px-3 py-3 rounded-xl transition-all duration-200 ${
                      hasActiveChild(item.children || [])
                        ? 'bg-surface-light text-text-primary shadow-md'
                        : 'text-text-secondary hover:text-text-primary hover:bg-surface-light'
                    }`}>
                      <i className={`${item.icon} ${isSidebarCollapsed ? 'text-lg' : 'text-base mr-3'} transition-all`}></i>
                      {!isSidebarCollapsed && (
                        <span className="font-medium">{item.title}</span>
                      )}
                    </div>
                    {!isSidebarCollapsed && (
                      <div className="ml-6 mt-2 space-y-1">
                        {item.children?.map((child, childIndex) => (
                          <Link
                            key={childIndex}
                            to={child.path}
                            className={`group flex items-center px-3 py-2 rounded-lg transition-all duration-200 ${
                              isActivePath(child.path)
                                ? 'bg-gradient-to-r from-primary/10 to-secondary/10 text-primary border-l-2 border-primary'
                                : 'text-text-secondary hover:text-text-primary hover:bg-surface-light hover:border-l-2 hover:border-primary/30'
                            }`}
                          >
                            <i className={`${child.icon} text-sm mr-3`}></i>
                            <span className="text-sm font-medium">{child.title}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </nav>
        </div>
      </aside>

      {/* 主内容区域 */}
      <main className={`pt-16 transition-all duration-300 ${
        isSidebarCollapsed ? 'lg:pl-16' : 'lg:pl-64'
      } pl-0`}>
        {children}
      </main>

      {/* 移动端遮罩 */}
      {!isSidebarCollapsed && (
        <div 
          className="fixed inset-0 z-30 bg-black/20 backdrop-blur-sm lg:hidden"
          onClick={() => setIsSidebarCollapsed(true)}
        />
      )}
    </div>
  );
};

export default AdminLayout;