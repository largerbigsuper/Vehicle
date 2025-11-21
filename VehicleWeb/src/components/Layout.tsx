import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import BaseLayout from './BaseLayout';
import Navigation from './Navigation';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [globalSearchValue, setGlobalSearchValue] = useState('');

  const getCurrentPage = () => {
    const path = location.pathname;
    if (path === '/home' || path === '/') return 'home';
    
    const segments = path.split('/').filter(Boolean);
    if (segments.length === 0) return 'home';
    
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
    <BaseLayout
      topNavigation={
        <Navigation
          currentPage={getCurrentPage()}
          isSidebarCollapsed={isSidebarCollapsed}
          globalSearchValue={globalSearchValue}
          onSidebarToggle={handleSidebarToggle}
          onSearchChange={handleSearchChange}
          onSearchKeyPress={handleSearchKeyPress}
        />
      }
      sidebarCollapsed={isSidebarCollapsed}
    >
      {children}
    </BaseLayout>
  );
};

export default Layout;