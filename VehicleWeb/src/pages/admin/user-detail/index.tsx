import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import AdminLayout from '../../../components/AdminLayout';
import Toast from '../../../components/Toast';
import { useToast } from '../../../hooks/useToast';
import { userApi } from '../../../utils/api';

interface User {
  id: number;
  username: string;
  nickname?: string;
  email: string;
  phone?: string;
  avatar?: string;
  is_active: boolean;
  is_verified: boolean;
  roles: string[];
  role_names?: string[];
  created_at: string;
  updated_at: string;
  last_login_date?: string;
}

const UserDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { toast, showToast, hideToast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadUserDetail();
    }
  }, [id]);

  const loadUserDetail = async () => {
    try {
      setLoading(true);
      const response = await userApi.getUser(id!);
      setUser(response.data);
    } catch (error: any) {
      showToast(error.message || '加载用户详情失败', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">加载中...</span>
        </div>
        <Toast {...toast} onClose={hideToast} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="text-center py-20">
          <i className="fas fa-exclamation-triangle text-4xl text-gray-300 mb-4"></i>
          <p className="text-gray-500">用户不存在</p>
          <Link to="/admin/user-manage" className="text-blue-600 hover:text-blue-800 mt-4 inline-block">
            返回用户管理
          </Link>
        </div>
        <Toast {...toast} onClose={hideToast} />
      </div>
    );
  }

  return (
    <AdminLayout>
      <div className="p-6">
        {/* 页面头部 */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-4 md:p-6 lg:p-8 mb-4 md:mb-6 lg:mb-8 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {user.avatar ? (
                <img src={user.avatar} alt="用户头像" className="w-16 h-16 rounded-full" />
              ) : (
                <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                  <i className="fas fa-user text-2xl text-white"></i>
                </div>
              )}
              <div>
                <h1 className="text-xl md:text-2xl lg:text-3xl font-bold mb-1">
                  {user.nickname || user.username}
                </h1>
                <p className="text-sm md:text-base lg:text-lg opacity-90">{user.email}</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <Link
                to={`/user-edit/${user.id}`}
                className="px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
              >
                <i className="fas fa-edit mr-2"></i>编辑
              </Link>
            </div>
          </div>
        </div>

        {/* 基本信息 */}
        <section className="bg-white rounded-xl shadow-card p-4 md:p-6 mb-4 md:mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">基本信息</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">用户名</label>
                <div className="text-lg text-gray-900">{user.username}</div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">昵称</label>
                <div className="text-lg text-gray-900">{user.nickname || '未设置'}</div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">邮箱</label>
                <div className="text-lg text-gray-900">{user.email}</div>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">手机号</label>
                <div className="text-lg text-gray-900">{user.phone || '未设置'}</div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">账户状态</label>
                <div className="flex items-center space-x-2">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    user.is_active ? 'text-green-600 bg-green-100' : 'text-gray-600 bg-gray-100'
                  }`}>
                    {user.is_active ? '正常' : '禁用'}
                  </span>
                  {user.is_verified && (
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full text-blue-600 bg-blue-100">
                      已验证
                    </span>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">角色</label>
                <div className="flex flex-wrap gap-1">
                  {(user.role_names || user.roles).map((role, index) => (
                    <span key={index} className="inline-flex px-2 py-1 text-xs font-semibold rounded-full text-purple-600 bg-purple-100">
                      {role}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">注册时间</label>
                <div className="text-lg text-gray-900">
                  {new Date(user.created_at).toLocaleString()}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">最后更新</label>
                <div className="text-lg text-gray-900">
                  {new Date(user.updated_at).toLocaleString()}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">最后登录</label>
                <div className="text-lg text-gray-900">
                  {user.last_login_date ? new Date(user.last_login_date).toLocaleString() : '从未登录'}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 统计信息 */}
        <section className="bg-white rounded-xl shadow-card p-4 md:p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">统计信息</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-blue-600 mb-1">
                <i className="fas fa-calendar-alt"></i>
              </div>
              <div className="text-sm text-gray-500">注册天数</div>
              <div className="text-lg font-medium text-gray-900">
                {Math.floor((Date.now() - new Date(user.created_at).getTime()) / (1000 * 60 * 60 * 24))}
              </div>
            </div>
            <div className="bg-green-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-green-600 mb-1">
                <i className="fas fa-user-tag"></i>
              </div>
              <div className="text-sm text-gray-500">拥有角色</div>
              <div className="text-lg font-medium text-gray-900">
                {user.roles.length}
              </div>
            </div>
            <div className="bg-purple-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-purple-600 mb-1">
                <i className="fas fa-shield-alt"></i>
              </div>
              <div className="text-sm text-gray-500">验证状态</div>
              <div className="text-lg font-medium text-gray-900">
                {user.is_verified ? '已验证' : '未验证'}
              </div>
            </div>
            <div className="bg-orange-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-orange-600 mb-1">
                <i className="fas fa-clock"></i>
              </div>
              <div className="text-sm text-gray-500">活跃状态</div>
              <div className="text-lg font-medium text-gray-900">
                {user.is_active ? '活跃' : '禁用'}
              </div>
            </div>
          </div>
        </section>
        
        <Toast {...toast} onClose={hideToast} />
      </div>
    </AdminLayout>
  );
};

export default UserDetailPage;