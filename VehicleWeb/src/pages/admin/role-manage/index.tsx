import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AdminLayout from '../../../components/AdminLayout';
import Toast from '../../../components/Toast';
import ConfirmDialog from '../../../components/ConfirmDialog';
import { useToast } from '../../../hooks/useToast';
import { useConfirm } from '../../../hooks/useConfirm';
import { roleApi } from '../../../utils/api';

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
  const mountedRef = useRef(false);

  useEffect(() => {
    if (mountedRef.current) return;
    mountedRef.current = true;
    loadData();
    return () => { mountedRef.current = false; };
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
    navigate('/admin/role-edit');
  };

  const handleEditRole = (role: Role) => {
    navigate(`/admin/role-edit/${role.id}`);
  };

  const handleViewRole = (role: Role) => {
    navigate(`/admin/role-detail/${role.id}`);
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
    <AdminLayout>
      <div className="p-6">
        {/* 页面头部 */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl p-6 mb-6 text-white shadow-lg">
        <nav className="text-sm text-purple-100 mb-4">
          <Link to="/admin" className="hover:text-white transition-colors">管理后台</Link>
          <span className="mx-2">/</span>
          <span className="text-white">角色管理</span>
        </nav>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">角色管理</h1>
            <p className="text-purple-100">管理系统角色和权限配置</p>
          </div>
          <i className="fas fa-user-tag text-4xl opacity-20"></i>
        </div>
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
        <section className="bg-white rounded-xl shadow-card overflow-hidden">
          {loading ? (
            <div className="text-center py-12">
              <i className="fas fa-spinner fa-spin text-3xl text-gray-400 mb-4"></i>
              <p className="text-gray-500">加载中...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">角色信息</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">权限</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">用户数</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">创建时间</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {roles.map(role => (
                    <tr key={role.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mr-3">
                            <i className="fas fa-user-tag text-purple-600 text-sm"></i>
                          </div>
                          <div>
                            <div className="flex items-center space-x-2">
                              <div className="text-sm font-medium text-gray-900">{role.name}</div>
                              {role.is_system && (
                                <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">系统</span>
                              )}
                            </div>
                            <div className="text-sm text-gray-500">{role.description}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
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
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <i className="fas fa-users mr-1"></i>{role.user_count}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(role.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleViewRole(role)}
                            className="text-green-600 hover:text-green-900 transition-colors"
                            title="查看详情"
                          >
                            <i className="fas fa-eye"></i>
                          </button>
                          <button
                            onClick={() => handleEditRole(role)}
                            className="text-blue-600 hover:text-blue-900 transition-colors"
                            title="编辑角色"
                          >
                            <i className="fas fa-edit"></i>
                          </button>
                          {!role.is_system && (
                            <button
                              onClick={() => handleDeleteRole(role.id, role.name)}
                              className="text-red-600 hover:text-red-900 transition-colors"
                              title="删除角色"
                            >
                              <i className="fas fa-trash"></i>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && roles.length === 0 && (
            <div className="text-center py-12">
              <i className="fas fa-user-tag text-4xl text-gray-300 mb-4"></i>
              <p className="text-gray-500">暂无角色数据</p>
            </div>
          )}
        </section>
        
        <ConfirmDialog {...confirmState} />
        <Toast {...toast} onClose={hideToast} />
      </div>
    </AdminLayout>
  );
};

export default RoleManagePage;