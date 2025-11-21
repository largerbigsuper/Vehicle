import React from 'react';
import { Link } from 'react-router-dom';
import UserForm from '../../components/UserForm';

const UserCreatePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-3 md:p-4 lg:p-6">
        {/* 页面头部 */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-4 md:p-6 lg:p-8 mb-4 md:mb-6 lg:mb-8 text-white">
          <nav className="text-sm text-blue-100 mb-4">
            <Link to="/user-center" className="hover:text-white transition-colors">个人中心</Link>
            <span className="mx-2">/</span>
            <Link to="/user-manage" className="hover:text-white transition-colors">用户管理</Link>
            <span className="mx-2">/</span>
            <span className="text-white">创建用户</span>
          </nav>
          <h1 className="text-xl md:text-2xl lg:text-3xl font-bold mb-3">创建用户</h1>
          <p className="text-sm md:text-base lg:text-lg opacity-90">添加新的系统用户</p>
        </div>

        {/* 创建表单 */}
        <UserForm isEdit={false} />
      </div>
    </div>
  );
};

export default UserCreatePage;