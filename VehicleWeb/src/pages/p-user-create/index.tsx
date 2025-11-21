import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Toast from '../../components/Toast';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';
import { userApi, roleApi } from '../../utils/api';

interface Role {
  id: string;
  name: string;
  display_name: string;
  description: string;
}

const UserCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const { toast, showToast, hideToast } = useToast();
  const { confirmState, confirm } = useConfirm();
  
  const [loading, setLoading] = useState(false);
  const [roles, setRoles] = useState<Role[]>([]);
  const [formData, setFormData] = useState({
    username: '',
    nickname: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    is_active: true,
    roles: [] as string[]
  });

  useEffect(() => {
    loadRoles();
  }, []);

  const loadRoles = async () => {
    try {
      const response = await roleApi.getRoles();
      setRoles(response.data.items || response.data || []);
    } catch (error: any) {
      showToast(error.message || '加载角色列表失败', 'error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.username.trim()) {
      showToast('请输入用户名', 'error');
      return;
    }
    
    if (!formData.email.trim()) {
      showToast('请输入邮箱', 'error');
      return;
    }
    
    if (!formData.password.trim()) {
      showToast('请输入密码', 'error');
      return;
    }
    
    if (formData.password !== formData.confirmPassword) {
      showToast('两次输入的密码不一致', 'error');
      return;
    }

    setLoading(true);
    try {
      const userData = {
        username: formData.username,
        nickname: formData.nickname || undefined,
        email: formData.email,
        phone: formData.phone || undefined,
        password: formData.password,
        is_active: formData.is_active,
        roles: formData.roles
      };
      
      await userApi.createUser(userData);
      showToast('🎉 用户创建成功', 'success');
      navigate('/user-manage');
    } catch (error: any) {
      showToast(error.message || '创建用户失败', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    const confirmed = await confirm({
      title: '取消创建',
      message: '确定要取消创建用户吗？未保存的信息将丢失。',
      confirmText: '确定',
      type: 'warning'
    });

    if (confirmed) {
      navigate('/user-manage');
    }
  };

  const handleRoleChange = (roleName: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      roles: checked 
        ? [...prev.roles, roleName]
        : prev.roles.filter(r => r !== roleName)
    }));
  };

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

        {/* 表单区域 */}
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-card p-6 mb-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* 基本信息 */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">基本信息</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">用户名 *</label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="请输入用户名"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">昵称</label>
                  <input
                    type="text"
                    value={formData.nickname}
                    onChange={(e) => setFormData(prev => ({ ...prev, nickname: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="请输入昵称"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">邮箱 *</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="请输入邮箱"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">手机号</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="请输入手机号"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">密码 *</label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="请输入密码"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">确认密码 *</label>
                  <input
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="请再次输入密码"
                    required
                  />
                </div>
                
                <div>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">激活用户</span>
                  </label>
                </div>
              </div>
            </div>

            {/* 角色配置 */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">角色配置</h3>
              <div className="max-h-96 overflow-y-auto border rounded-lg p-4">
                {roles.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">暂无可用角色</p>
                ) : (
                  <div className="space-y-3">
                    {roles.map(role => (
                      <label key={role.name} className="flex items-start space-x-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.roles.includes(role.name)}
                          onChange={(e) => handleRoleChange(role.name, e.target.checked)}
                          className="text-blue-600 focus:ring-blue-500 mt-1"
                        />
                        <div className="flex-1">
                          <div className="text-sm font-medium text-gray-900">{role.display_name}</div>
                          <div className="text-xs text-gray-500">{role.description}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </form>

        {/* 操作按钮 */}
        <div className="flex justify-end space-x-4 bg-white rounded-xl shadow-card p-6">
          <button
            type="button"
            onClick={handleCancel}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center space-x-2"
          >
            {loading && <i className="fas fa-spinner fa-spin"></i>}
            <span>{loading ? '创建中...' : '创建用户'}</span>
          </button>
        </div>
      </div>

      <ConfirmDialog {...confirmState} />
      <Toast {...toast} onClose={hideToast} />
    </div>
  );
};

export default UserCreatePage;