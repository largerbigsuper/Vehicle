import React from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../../components/Layout';

const AdminPage: React.FC = () => {
  const adminModules = [
    {
      title: '用户管理',
      description: '管理系统用户、角色和权限',
      icon: 'fas fa-users',
      color: 'from-blue-500 to-blue-600',
      items: [
        { name: '用户管理', path: '/user-manage', icon: 'fas fa-user' },
        { name: '角色管理', path: '/role-manage', icon: 'fas fa-user-tag' },
        { name: '权限管理', path: '/permission-manage', icon: 'fas fa-key' }
      ]
    },
    {
      title: '内容管理',
      description: '管理车辆信息、品牌和文章',
      icon: 'fas fa-car',
      color: 'from-green-500 to-green-600',
      items: [
        { name: '车辆管理', path: '/vehicle-manage', icon: 'fas fa-car' },
        { name: '品牌管理', path: '/brand-manage', icon: 'fas fa-tags' },
        { name: '文章管理', path: '/article-manage', icon: 'fas fa-newspaper' }
      ]
    },
    {
      title: '系统设置',
      description: '系统配置和维护工具',
      icon: 'fas fa-cogs',
      color: 'from-purple-500 to-purple-600',
      items: [
        { name: '系统配置', path: '/system-config', icon: 'fas fa-cog' },
        { name: '数据备份', path: '/data-backup', icon: 'fas fa-database' },
        { name: '操作日志', path: '/operation-log', icon: 'fas fa-history' }
      ]
    }
  ];

  return (
    <Layout currentPage="admin">
      {/* 页面头部 */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-4 md:p-6 lg:p-8 mb-4 md:mb-6 lg:mb-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl md:text-2xl lg:text-3xl font-bold mb-3">管理后台</h1>
            <p className="text-sm md:text-base lg:text-lg opacity-90">系统管理和配置中心</p>
          </div>
          <div className="hidden md:block">
            <i className="fas fa-shield-alt text-4xl opacity-20"></i>
          </div>
        </div>
      </div>

      {/* 管理模块 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {adminModules.map((module, index) => (
          <div key={index} className="bg-white rounded-xl shadow-card overflow-hidden">
            <div className={`bg-gradient-to-r ${module.color} p-6 text-white`}>
              <div className="flex items-center mb-4">
                <i className={`${module.icon} text-2xl mr-3`}></i>
                <h3 className="text-xl font-bold">{module.title}</h3>
              </div>
              <p className="text-sm opacity-90">{module.description}</p>
            </div>
            <div className="p-6">
              <div className="space-y-3">
                {module.items.map((item, itemIndex) => (
                  <Link
                    key={itemIndex}
                    to={item.path}
                    className="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors group"
                  >
                    <i className={`${item.icon} text-gray-400 group-hover:text-gray-600 mr-3`}></i>
                    <span className="text-gray-700 group-hover:text-gray-900">{item.name}</span>
                    <i className="fas fa-chevron-right text-gray-300 group-hover:text-gray-500 ml-auto"></i>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 快速统计 */}
      <div className="bg-white rounded-xl shadow-card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">系统概览</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
              <i className="fas fa-users text-blue-600 text-xl"></i>
            </div>
            <div className="text-2xl font-bold text-gray-900">1,234</div>
            <div className="text-sm text-gray-500">总用户数</div>
          </div>
          <div className="text-center">
            <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
              <i className="fas fa-car text-green-600 text-xl"></i>
            </div>
            <div className="text-2xl font-bold text-gray-900">567</div>
            <div className="text-sm text-gray-500">车辆数量</div>
          </div>
          <div className="text-center">
            <div className="bg-purple-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
              <i className="fas fa-newspaper text-purple-600 text-xl"></i>
            </div>
            <div className="text-2xl font-bold text-gray-900">89</div>
            <div className="text-sm text-gray-500">文章数量</div>
          </div>
          <div className="text-center">
            <div className="bg-orange-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
              <i className="fas fa-tags text-orange-600 text-xl"></i>
            </div>
            <div className="text-2xl font-bold text-gray-900">23</div>
            <div className="text-sm text-gray-500">品牌数量</div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AdminPage;