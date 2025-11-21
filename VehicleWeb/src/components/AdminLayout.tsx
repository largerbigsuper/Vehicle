import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航栏 */}
      <nav className="bg-white shadow-sm border-b">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="md:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
              >
                <i className="fas fa-bars"></i>
              </button>
              <Link to="/admin/dashboard" className="flex items-center">
                <i className="fas fa-shield-alt text-2xl text-indigo-600 mr-3"></i>
                <span className="text-xl font-bold text-gray-900">管理后台</span>
              </Link>
            </div>

            <div className="flex items-center space-x-4">
              <Link
                to="/"
                className="text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm font-medium"
              >
                <i className="fas fa-home mr-2"></i>
                返回前台
              </Link>
              
              <div className="relative">
                <div className="flex items-center space-x-3">
                  <img
                    src={user?.avatar || '/default-avatar.png'}
                    alt="用户头像"
                    className="w-8 h-8 rounded-full"
                  />
                  <span className="text-sm font-medium text-gray-700">{user?.username}</span>
                  <button
                    onClick={handleLogout}
                    className="text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    <i className="fas fa-sign-out-alt mr-2"></i>
                    退出
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex">
        {/* 侧边栏 */}
        <div className={`${sidebarOpen ? 'block' : 'hidden'} md:block w-64 bg-white shadow-sm min-h-screen`}>
          <nav className="mt-5 px-2">
            <div className="space-y-1">
              {adminMenuItems.map((item, index) => (
                <div key={index}>
                  {item.path ? (
                    <Link
                      to={item.path}
                      className={`${
                        isActivePath(item.path)
                          ? 'bg-indigo-100 text-indigo-700'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      } group flex items-center px-2 py-2 text-sm font-medium rounded-md`}
                    >
                      <i className={`${item.icon} mr-3 text-sm`}></i>
                      {item.title}
                    </Link>
                  ) : (
                    <div>
                      <div className={`${
                        hasActiveChild(item.children || [])
                          ? 'bg-gray-100 text-gray-900'
                          : 'text-gray-600'
                      } group flex items-center px-2 py-2 text-sm font-medium rounded-md`}>
                        <i className={`${item.icon} mr-3 text-sm`}></i>
                        {item.title}
                      </div>
                      <div className="ml-6 space-y-1">
                        {item.children?.map((child, childIndex) => (
                          <Link
                            key={childIndex}
                            to={child.path}
                            className={`${
                              isActivePath(child.path)
                                ? 'bg-indigo-100 text-indigo-700'
                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                            } group flex items-center px-2 py-2 text-sm font-medium rounded-md`}
                          >
                            <i className={`${child.icon} mr-3 text-sm`}></i>
                            {child.title}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </nav>
        </div>

        {/* 主内容区域 */}
        <main className="flex-1">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;