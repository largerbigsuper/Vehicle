import React from 'react';
import { Link } from 'react-router-dom';

interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

const Breadcrumb: React.FC<BreadcrumbProps> = ({ items, className = '' }) => {
  return (
    <nav className={`flex items-center space-x-2 text-sm mb-4 ${className}`}>
      <i className="fas fa-home text-xs opacity-60"></i>
      {items.map((item, index) => (
        <React.Fragment key={index}>
          {index > 0 && <i className="fas fa-chevron-right text-xs opacity-40"></i>}
          {item.path ? (
            <Link 
              to={item.path} 
              className="hover:underline transition-all duration-200 opacity-80 hover:opacity-100"
            >
              {item.label}
            </Link>
          ) : (
            <span className="font-medium opacity-100">{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};

export default Breadcrumb;