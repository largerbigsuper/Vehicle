import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navigation from './Navigation';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [globalSearchValue, setGlobalSearchValue] = useState('');

  // 获取当前页面名称
  const getCurrentPage = () => {
    const path = location.pathname;
    if (path === '/home' || path === '/') return 'home';
    return path.substring(1);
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
        isSidebarCollapsed ? 'lg:pl-14' : 'lg:pl-60'
      } pl-0`}>
        <div className="p-6">
          {children}
        </div>
      </main>
      
      {/* 移动端遮罩 */}
      {!isSidebarCollapsed && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={handleSidebarToggle}
        />
      )}
    </div>
  );
};

export default Layout;