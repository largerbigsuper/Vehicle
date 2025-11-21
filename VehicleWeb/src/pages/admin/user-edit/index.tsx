import React from 'react';
import { useParams, Link } from 'react-router-dom';
import AdminLayout from '../../../components/AdminLayout';
import UserForm from '../../../components/UserForm';
import Toast from '../../../components/Toast';
import { useToast } from '../../../hooks/useToast';

const UserEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { toast, showToast, hideToast } = useToast();

  return (
    <AdminLayout>
      <div className="p-6">
        {/* 页面头部 */}
      <div className="bg-gradient-to-r from-orange-600 to-red-600 rounded-xl p-6 mb-6 text-white shadow-lg">
        <nav className="text-sm text-orange-100 mb-4">
          <Link to="/admin" className="hover:text-white transition-colors">管理后台</Link>
          <span className="mx-2">/</span>
          <Link to="/user-manage" className="hover:text-white transition-colors">用户管理</Link>
          <span className="mx-2">/</span>
          <span className="text-white">编辑用户</span>
        </nav>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">编辑用户</h1>
            <p className="text-orange-100">修改用户信息和权限设置</p>
          </div>
          <i className="fas fa-user-edit text-4xl opacity-20"></i>
        </div>
      </div>

        {/* 编辑表单 */}
        <UserForm userId={id} isEdit={true} />
        
        <Toast {...toast} onClose={hideToast} />
      </div>
    </AdminLayout>
  );
};

export default UserEditPage;