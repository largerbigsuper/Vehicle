import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Toast from '../../components/Toast';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';
import { roleApi } from '../../utils/api';

interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  user_count: number;
  created_at: string;
  is_system: boolean;
}

interface Permission {
  id: string;
  name: string;
  description: string;
  category: string;
}

const RoleManagePage: React.FC = () => {
  const navigate = useNavigate();
  const { toast, showToast, hideToast } = useToast();
  const { confirmState, confirm } = useConfirm();
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const rolesRes = await roleApi.getRoles();
      setRoles(rolesRes.data.items || rolesRes.data || []);
    } catch (error: any) {
      showToast(error.message || '加载数据失败', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRole = () => {
    navigate('/role-edit');
  };

  const handleEditRole = (role: Role) => {
    navigate(`/role-edit/${role.id}`);
  };



  const handleDeleteRole = async (roleId: string, roleName: string) => {
    const role = roles.find(r => r.id === roleId);
    if (role?.is_system) {
      showToast('系统角色不能删除', 'error');
      return;
    }

    const confirmed = await confirm({
      title: '删除角色确认',
      message: `确定要删除角色"${roleName}"吗？此操作不可恢复。`,
      confirmText: '删除',
      type: 'danger'
    });

    if (!confirmed) return;

    try {
      await roleApi.deleteRole(roleId);
      setRoles(prev => prev.filter(role => role.id !== roleId));
      showToast('🎉 角色删除成功', 'success');
    } catch (error: any) {
      showToast(error.message || '删除失败', 'error');
    }
  };



  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-3 md:p-4 lg:p-6">
        {/* 页面头部 */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl p-4 md:p-6 lg:p-8 mb-4 md:mb-6 lg:mb-8 text-white">
          <nav className="text-sm text-purple-100 mb-4">
            <Link to="/user-center" className="hover:text-white transition-colors">个人中心</Link>
            <span className="mx-2">/</span>
            <span className="text-white">角色管理</span>
          </nav>
          <h1 className="text-xl md:text-2xl lg:text-3xl font-bold mb-3">角色管理</h1>
          <p className="text-sm md:text-base lg:text-lg opacity-90">管理系统角色和权限配置</p>
        </div>

        {/* 工具栏 */}
        <section className="bg-white rounded-xl shadow-card p-4 md:p-6 mb-4 md:mb-6">
        <div className="flex justify-between items-center">
          <div className="text-gray-600">
            共 {roles.length} 个角色
          </div>
          <button
            onClick={handleCreateRole}
            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            <i className="fas fa-plus mr-2"></i>
            创建角色
          </button>
        </div>
      </section>

        {/* 角色列表 */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {loading ? (
          <div className="col-span-full text-center py-12">
            <i className="fas fa-spinner fa-spin text-3xl text-gray-400 mb-4"></i>
            <p className="text-gray-500">加载中...</p>
          </div>
        ) : (
          roles.map(role => (
            <div key={role.id} className="bg-white rounded-xl shadow-card p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {role.name}
                    {role.is_system && (
                      <span className="ml-2 text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">系统</span>
                    )}
                  </h3>
                  <p className="text-gray-600 text-sm">{role.description}</p>
                </div>
                {!role.is_system && (
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleEditRole(role)}
                      className="text-blue-600 hover:text-blue-800 transition-colors"
                    >
                      <i className="fas fa-edit"></i>
                    </button>
                    <button
                      onClick={() => handleDeleteRole(role.id, role.name)}
                      className="text-red-600 hover:text-red-800 transition-colors"
                    >
                      <i className="fas fa-trash"></i>
                    </button>
                  </div>
                )}
              </div>
              
              <div className="mb-4">
                <div className="text-sm text-gray-500 mb-2">权限 ({role.permissions.length})</div>
                <div className="flex flex-wrap gap-1">
                  {role.permissions.slice(0, 3).map((permissionId, index) => (
                    <span key={permissionId || index} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                      {permissionId}
                    </span>
                  ))}
                  {role.permissions.length > 3 && (
                    <span className="text-xs text-gray-500">+{role.permissions.length - 3}</span>
                  )}
                </div>
              </div>
              
              <div className="flex items-center justify-between text-sm text-gray-500">
                <span><i className="fas fa-users mr-1"></i>{role.user_count} 用户</span>
                <span>{new Date(role.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          ))
        )}
        </section>
      </div>



      <ConfirmDialog {...confirmState} />
      <Toast {...toast} onClose={hideToast} />
    </div>
  );
};

export default RoleManagePage;