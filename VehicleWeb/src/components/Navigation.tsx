import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';

interface NavigationProps {
  currentPage?: string;
  isSidebarCollapsed: boolean;
  globalSearchValue: string;
  onSidebarToggle: () => void;
  onSearchChange: (value: string) => void;
  onSearchKeyPress: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}

const Navigation: React.FC<NavigationProps> = ({
  currentPage,
  isSidebarCollapsed,
  globalSearchValue,
  onSidebarToggle,
  onSearchChange,
  onSearchKeyPress
}) => {
  const { user, loading, logout } = useUser();
  const navigate = useNavigate();
  const location = useLocation();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  
  // 检测是否在管理页面 - 基于路径前缀
  const isAdminPage = location.pathname.startsWith('/admin') || 
                     location.pathname.includes('-manage') || 
                     location.pathname.includes('-edit') || 
                     location.pathname.includes('-create') ||
                     location.pathname.includes('permission');
  
  // 点击外部关闭下拉菜单
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  const handleLogin = () => {
    navigate('/login');
  };
  
  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
    navigate('/home');
  };

  const getNavLinkClass = (page: string) => {
    let isActive = currentPage === page;
    
    // 管理页面的匹配规则
    if (page === 'admin') {
      isActive = location.pathname === '/admin';
    } else if (page.endsWith('-manage')) {
      const module = page.replace('-manage', '');
      isActive = location.pathname.includes(module);
    }
    
    return isActive
      ? "text-primary font-medium border-b-2 border-primary py-1"
      : "text-text-secondary hover:text-primary py-1 transition-colors";
  };

  return (
    <>
      {/* 顶部导航栏 */}
      <header className="fixed top-0 left-0 right-0 bg-white border-b border-border-light z-50 h-16">
        <div className="flex items-center justify-between h-full px-4">
          {/* 左侧：Logo和菜单切换 */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              {/* 移动端汉堡菜单 */}
              <button 
                onClick={onSidebarToggle}
                className="p-2 rounded-lg hover:bg-gray-100 lg:hidden transition-colors"
                aria-label="切换菜单"
              >
                <i className={`fas ${isSidebarCollapsed ? 'fa-bars' : 'fa-times'} text-gray-600`}></i>
              </button>
              
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
                  <i className="fas fa-motorcycle text-white text-sm"></i>
                </div>
                <span className="text-xl font-bold text-text-primary">懂摩帝</span>
              </div>
            </div>
            
            {/* 桌面端侧边栏切换 */}
            <button 
              onClick={onSidebarToggle}
              className="hidden lg:flex p-1.5 rounded-md hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700"
              aria-label="切换侧边栏"
              title={isSidebarCollapsed ? '展开侧边栏' : '收起侧边栏'}
            >
              <i className={`fas ${isSidebarCollapsed ? 'fa-chevron-right' : 'fa-chevron-left'} text-sm`}></i>
            </button>
          </div>
          
          {/* 中间：主导航菜单 */}
          <nav className="hidden lg:flex items-center space-x-8">
            {isAdminPage ? (
              // 管理后台导航
              <>
                <Link to="/admin" className={getNavLinkClass('admin')}>管理首页</Link>
                <Link to="/user-manage" className={getNavLinkClass('user-manage')}>用户管理</Link>
                <Link to="/role-manage" className={getNavLinkClass('role-manage')}>角色管理</Link>
                <Link to="/vehicle-manage" className={getNavLinkClass('vehicle-manage')}>车辆管理</Link>
                <Link to="/brand-manage" className={getNavLinkClass('brand-manage')}>品牌管理</Link>
                <Link to="/article-manage" className={getNavLinkClass('article-manage')}>文章管理</Link>
              </>
            ) : (
              // 用户端导航
              <>
                <Link to="/home" className={getNavLinkClass('home')}>首页</Link>
                <Link to="/news" className={getNavLinkClass('news')}>新车资讯</Link>
                <Link to="/maintenance" className={getNavLinkClass('maintenance')}>使用维护</Link>
                <Link to="/modification" className={getNavLinkClass('modification')}>改装知识</Link>
                <Link to="/brand" className={getNavLinkClass('brand')}>品牌数据库</Link>
                <Link to="/vehicle" className={getNavLinkClass('vehicle')}>车型数据库</Link>
                <Link to="/compare" className={getNavLinkClass('compare')}>产品对比</Link>
                <Link to="/second-hand" className={getNavLinkClass('second-hand')}>二手车</Link>
              </>
            )}
          </nav>
          
          {/* 右侧：搜索、通知、用户 */}
          <div className="flex items-center space-x-2 md:space-x-4">
            {/* 移动端搜索按钮 */}
            <button className="p-2 rounded-lg hover:bg-gray-100 md:hidden transition-colors">
              <i className="fas fa-search text-gray-600"></i>
            </button>
            
            {/* 桌面端搜索框 */}
            <div className="relative hidden md:block">
              <input 
                type="text" 
                placeholder="搜索车型、资讯..." 
                value={globalSearchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                onKeyPress={onSearchKeyPress}
                className="w-48 lg:w-64 pl-10 pr-4 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
              />
              <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary"></i>
            </div>
            
            <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors hidden md:block">
              <i className="fas fa-bell text-gray-600"></i>
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-danger rounded-full"></span>
            </button>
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
                  
                  {/* 用户下拉菜单 */}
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
                          onClick={handleLogout}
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
                  onClick={handleLogin}
                  className="flex items-center space-x-1 md:space-x-2 px-3 md:px-4 py-2 bg-primary text-white rounded-lg hover:bg-secondary transition-colors text-sm"
                >
                  <i className="fas fa-sign-in-alt text-sm"></i>
                  <span className="hidden md:block">登录</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* 移动端遮罩层 */}
      {!isSidebarCollapsed && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={onSidebarToggle}
        ></div>
      )}
      
      {/* 左侧菜单 */}
      <aside className={`fixed left-0 top-16 bottom-0 bg-white border-r border-border-light z-40 transition-all duration-300 ${
        isSidebarCollapsed 
          ? '-translate-x-full lg:translate-x-0 lg:w-16' 
          : 'translate-x-0 w-64 lg:w-64'
      }`}>
        <div className="p-4">
          <nav className="space-y-2">
            {isAdminPage ? (
              // 管理后台侧边栏
              <>
                {[
                  { path: '/admin', icon: 'fas fa-shield-alt', label: '管理首页', key: 'admin' },
                  { path: '/user-manage', icon: 'fas fa-users', label: '用户管理', key: 'user' },
                  { path: '/role-manage', icon: 'fas fa-user-tag', label: '角色管理', key: 'role' },
                  { path: '/permission-manage', icon: 'fas fa-key', label: '权限管理', key: 'permission' },
                  { path: '/vehicle-manage', icon: 'fas fa-car', label: '车辆管理', key: 'vehicle' },
                  { path: '/brand-manage', icon: 'fas fa-tags', label: '品牌管理', key: 'brand' },
                  { path: '/article-manage', icon: 'fas fa-newspaper', label: '文章管理', key: 'article' }
                ].map(item => {
                  const isActive = item.path === '/admin' 
                    ? location.pathname === '/admin'
                    : location.pathname.includes(item.key);
                  
                  return (
                    <Link 
                      key={item.path}
                      to={item.path} 
                      className={`flex items-center px-3 py-2 rounded-lg transition-colors ${
                        isActive ? 'bg-primary text-white' : 'text-text-secondary hover:bg-gray-100 hover:text-primary'
                      } ${isSidebarCollapsed ? 'justify-center' : 'space-x-3'}`}
                    >
                      <i className={`${item.icon} w-5 text-center`}></i>
                      {!isSidebarCollapsed && <span>{item.label}</span>}
                    </Link>
                  );
                })}
                <div className="border-t border-gray-200 my-2"></div>
                <Link to="/home" className="flex items-center px-3 py-2 rounded-lg transition-colors text-text-secondary hover:bg-gray-100 hover:text-primary space-x-3">
                  <i className="fas fa-arrow-left w-5 text-center"></i>
                  {!isSidebarCollapsed && <span>返回用户端</span>}
                </Link>
              </>
            ) : (
              // 用户端侧边栏
              <>
                <Link to="/home" className={`flex items-center px-3 py-2 rounded-lg transition-colors ${
                  currentPage === 'home' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-gray-100 hover:text-primary'
                } ${isSidebarCollapsed ? 'justify-center' : 'space-x-3'}`}>
                  <i className="fas fa-home w-5 text-center"></i>
                  {!isSidebarCollapsed && <span>首页</span>}
                </Link>
                <Link to="/news" className={`flex items-center px-3 py-2 rounded-lg transition-colors ${
                  currentPage === 'news' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-gray-100 hover:text-primary'
                } ${isSidebarCollapsed ? 'justify-center' : 'space-x-3'}`}>
                  <i className="fas fa-newspaper w-5 text-center"></i>
                  {!isSidebarCollapsed && <span>新车资讯</span>}
                </Link>
                <Link to="/maintenance" className={`flex items-center px-3 py-2 rounded-lg transition-colors ${
                  currentPage === 'maintenance' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-gray-100 hover:text-primary'
                } ${isSidebarCollapsed ? 'justify-center' : 'space-x-3'}`}>
                  <i className="fas fa-wrench w-5 text-center"></i>
                  {!isSidebarCollapsed && <span>使用维护</span>}
                </Link>
                <Link to="/modification" className={`flex items-center px-3 py-2 rounded-lg transition-colors ${
                  currentPage === 'modification' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-gray-100 hover:text-primary'
                } ${isSidebarCollapsed ? 'justify-center' : 'space-x-3'}`}>
                  <i className="fas fa-tools w-5 text-center"></i>
                  {!isSidebarCollapsed && <span>改装知识</span>}
                </Link>
                <Link to="/brand" className={`flex items-center px-3 py-2 rounded-lg transition-colors ${
                  currentPage === 'brand' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-gray-100 hover:text-primary'
                } ${isSidebarCollapsed ? 'justify-center' : 'space-x-3'}`}>
                  <i className="fas fa-building w-5 text-center"></i>
                  {!isSidebarCollapsed && <span>品牌数据库</span>}
                </Link>
                <Link to="/vehicle" className={`flex items-center px-3 py-2 rounded-lg transition-colors ${
                  currentPage === 'vehicle' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-gray-100 hover:text-primary'
                } ${isSidebarCollapsed ? 'justify-center' : 'space-x-3'}`}>
                  <i className="fas fa-database w-5 text-center"></i>
                  {!isSidebarCollapsed && <span>车型数据库</span>}
                </Link>
                <Link to="/compare" className={`flex items-center px-3 py-2 rounded-lg transition-colors ${
                  currentPage === 'compare' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-gray-100 hover:text-primary'
                } ${isSidebarCollapsed ? 'justify-center' : 'space-x-3'}`}>
                  <i className="fas fa-balance-scale w-5 text-center"></i>
                  {!isSidebarCollapsed && <span>产品对比</span>}
                </Link>
                <Link to="/second-hand" className={`flex items-center px-3 py-2 rounded-lg transition-colors ${
                  currentPage === 'second-hand' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-gray-100 hover:text-primary'
                } ${isSidebarCollapsed ? 'justify-center' : 'space-x-3'}`}>
                  <i className="fas fa-handshake w-5 text-center"></i>
                  {!isSidebarCollapsed && <span>二手车</span>}
                </Link>
                <Link to="/user-center" className={`flex items-center px-3 py-2 rounded-lg transition-colors ${
                  currentPage === 'user-center' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-gray-100 hover:text-primary'
                } ${isSidebarCollapsed ? 'justify-center' : 'space-x-3'}`}>
                  <i className="fas fa-user w-5 text-center"></i>
                  {!isSidebarCollapsed && <span>个人中心</span>}
                </Link>
              </>
            )}
          </nav>
        </div>
      </aside>
    </>
  );
};

export default Navigation;