import React from 'react';
import { Link } from 'react-router-dom';

interface TopNavigationProps {
  title: string;
  subtitle?: string;
  icon: string;
  onSidebarToggle: () => void;
  sidebarCollapsed: boolean;
  leftContent?: React.ReactNode;
  centerContent?: React.ReactNode;
  rightContent: React.ReactNode;
}

const TopNavigation: React.FC<TopNavigationProps> = ({
  title,
  subtitle,
  icon,
  onSidebarToggle,
  sidebarCollapsed,
  leftContent,
  centerContent,
  rightContent
}) => {
  return (
    <header className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-b border-border-light z-50 h-16 shadow-sm">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <button
              onClick={onSidebarToggle}
              className="lg:hidden p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-light transition-colors"
            >
              <i className="fas fa-bars text-lg"></i>
            </button>
            
            <div className="flex items-center space-x-3 ml-2 lg:ml-0">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center shadow-lg">
                <i className={`${icon} text-white text-lg`}></i>
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl font-bold text-text-primary">{title}</h1>
                {subtitle && <p className="text-xs text-text-secondary -mt-1">{subtitle}</p>}
              </div>
            </div>
            
            {leftContent}
          </div>

          {centerContent && (
            <div className="flex items-center">
              {centerContent}
            </div>
          )}

          <div className="flex items-center space-x-2 md:space-x-4">
            {rightContent}
          </div>
        </div>
      </div>
    </header>
  );
};

export default TopNavigation;