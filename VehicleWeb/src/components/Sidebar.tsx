import React from 'react';
import { Link } from 'react-router-dom';

interface SidebarItem {
  title: string;
  path?: string;
  icon: string;
  children?: SidebarItem[];
}

interface SidebarProps {
  items: SidebarItem[];
  collapsed: boolean;
  isActivePath: (path: string) => boolean;
  hasActiveChild?: (children: SidebarItem[]) => boolean;
  className?: string;
  hideWhenCollapsed?: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  items, 
  collapsed, 
  isActivePath, 
  hasActiveChild,
  className = "",
  hideWhenCollapsed = false
}) => {
  return (
    <aside className={`fixed top-16 left-0 z-40 h-[calc(100vh-4rem)] bg-white/95 backdrop-blur-sm border-r border-border-light shadow-lg transition-all duration-300 ${
      collapsed 
        ? hideWhenCollapsed 
          ? 'w-64 -translate-x-full' 
          : 'w-16 -translate-x-full lg:translate-x-0'
        : 'w-64 translate-x-0'
    } ${className}`}>
      <div className="h-full overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
        <nav className="p-4 space-y-2">
          {items.map((item, index) => (
            <div key={index}>
              {item.path ? (
                <Link
                  to={item.path}
                  onClick={(e) => e.stopPropagation()}
                  className={`group flex items-center px-3 py-3 rounded-xl transition-all duration-200 ${
                    isActivePath(item.path)
                      ? 'bg-gradient-to-r from-primary to-secondary text-white shadow-lg transform scale-[1.02]'
                      : 'text-text-secondary hover:text-text-primary hover:bg-surface-light hover:shadow-md'
                  }`}
                >
                  <i className={`${item.icon} ${collapsed ? 'text-lg' : 'text-base mr-3'} transition-all`}></i>
                  {!collapsed && (
                    <span className="font-medium">{item.title}</span>
                  )}
                </Link>
              ) : (
                <div>
                  <div className={`group flex items-center px-3 py-3 rounded-xl transition-all duration-200 ${
                    hasActiveChild && hasActiveChild(item.children || [])
                      ? 'bg-surface-light text-text-primary shadow-md'
                      : 'text-text-secondary hover:text-text-primary hover:bg-surface-light'
                  }`}>
                    <i className={`${item.icon} ${collapsed ? 'text-lg' : 'text-base mr-3'} transition-all`}></i>
                    {!collapsed && (
                      <span className="font-medium">{item.title}</span>
                    )}
                  </div>
                  {!collapsed && item.children && (
                    <div className="ml-6 mt-2 space-y-1">
                      {item.children.map((child, childIndex) => (
                        <Link
                          key={childIndex}
                          to={child.path!}
                          onClick={(e) => e.stopPropagation()}
                          className={`group flex items-center px-3 py-2 rounded-lg transition-all duration-200 ${
                            isActivePath(child.path!)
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
  );
};

export default Sidebar;