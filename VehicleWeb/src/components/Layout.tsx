import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navigation from './Navigation';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false); // 桌面端默认展开，移动端默认收起
  const [globalSearchValue, setGlobalSearchValue] = useState('');

  // 获取当前页面名称
  const getCurrentPage = () => {
    const path = location.pathname;
    if (path === '/home' || path === '/') return 'home';
    
    // 处理带参数的路径
    const segments = path.split('/').filter(Boolean);
    if (segments.length === 0) return 'home';
    
    // 处理特殊路径映射
    const firstSegment = segments[0];
    switch (firstSegment) {
      case 'vehicle-manage':
      case 'vehicle-edit':
        return 'vehicle-manage';
      case 'article-manage':
      case 'article-edit':
        return 'article-manage';
      case 'brand-manage':
      case 'brand-edit':
        return 'brand-manage';
      case 'second-hand':
        return 'second-hand';
      case 'user-center':
        return 'user-center';
      default:
        return firstSegment;
    }
  };

  const handleSidebarToggle = () => {
    console.log('Sidebar toggle clicked, current state:', isSidebarCollapsed);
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

  return (
    <div className="min-h-screen bg-background">
      <Navigation
        currentPage={getCurrentPage()}
        isSidebarCollapsed={isSidebarCollapsed}
        globalSearchValue={globalSearchValue}
        onSidebarToggle={handleSidebarToggle}
        onSearchChange={handleSearchChange}
        onSearchKeyPress={handleSearchKeyPress}
      />
      
      {/* 主内容区域 */}
      <main className={`pt-16 transition-all duration-300 ${
        isSidebarCollapsed ? 'lg:pl-16' : 'lg:pl-64'
      } pl-0`}>
        <div className="p-6">
          {children}
        </div>
      </main>
      

    </div>
  );
};

export default Layout;