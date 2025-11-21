import React, { useState } from 'react';

interface BaseLayoutProps {
  children: React.ReactNode;
  topNavigation: React.ReactNode;
  sidebar?: React.ReactNode;
  showMobileMask?: boolean;
  sidebarCollapsed?: boolean;
}

const BaseLayout: React.FC<BaseLayoutProps> = ({ 
  children, 
  topNavigation, 
  sidebar,
  showMobileMask = false,
  sidebarCollapsed = false
}) => {
  return (
    <div className="min-h-screen bg-background">
      {/* 顶部导航栏 */}
      {topNavigation}
      
      {/* 侧边栏 */}
      {sidebar}

      {/* 主内容区域 */}
      <main className={`pt-16 transition-all duration-300 ${
        sidebarCollapsed ? 'lg:pl-16' : 'lg:pl-64'
      } pl-0`}>
        {children}
      </main>

      {/* 移动端遮罩 */}
      {showMobileMask && (
        <div className="fixed inset-0 z-30 bg-black/20 backdrop-blur-sm lg:hidden" />
      )}
    </div>
  );
};

export default BaseLayout;