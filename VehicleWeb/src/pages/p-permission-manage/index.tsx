import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Toast from '../../components/Toast';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';
import { roleApi } from '../../utils/api';

interface Permission {
  id: string;
  name: string;
  description: string;
  category: string;
  resource: string;
  action: string;
  created_at: string;
  is_system: boolean;
}

const PermissionManagePage: React.FC = () => {
  const navigate = useNavigate();
  const { toast, showToast, hideToast } = useToast();
  const { confirmState, confirm } = useConfirm();
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const categories = ['用户管理', '角色管理', '内容管理', '系统管理'];

  useEffect(() => {
    loadPermissions();
  }, []);

  const loadPermissions = async () => {
    try {
      setLoading(true);
      const response = await roleApi.getPermissions();
      setPermissions(response.data.items || response.data || []);
    } catch (error: any) {
      showToast(error.message || '加载权限列表失败', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePermission = () => {
    navigate('/permission-edit');
  };

  const handleEditPermission = (permission: Permission) => {
    navigate(`/permission-edit/${permission.id}`);
  };



  const handleDeletePermission = async (permissionId: string, permissionName: string) => {
    const permission = permissions.find(p => p.id === permissionId);
    if (permission?.is_system) {
      showToast('系统权限不能删除', 'error');
      return;
    }

    const confirmed = await confirm({
      title: '删除权限确认',
      message: `确定要删除权限"${permissionName}"吗？此操作不可恢复。`,
      confirmText: '删除',
      type: 'danger'
    });

    if (!confirmed) return;

    try {
      await roleApi.deletePermission(permissionId);
      setPermissions(prev => prev.filter(permission => permission.id !== permissionId));
      showToast('🎉 权限删除成功', 'success');
    } catch (error: any) {
      showToast(error.message || '删除失败', 'error');
    }
  };

  const filteredPermissions = permissions.filter(permission => {
    const matchesSearch = permission.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         permission.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !categoryFilter || permission.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const groupedPermissions = filteredPermissions.reduce((acc, permission) => {
    if (!acc[permission.resource]) {
      acc[permission.resource] = [];
    }
    acc[permission.resource].push(permission);
    return acc;
  }, {} as Record<string, Permission[]>);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-3 md:p-4 lg:p-6">
        {/* 页面头部 */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-4 md:p-6 lg:p-8 mb-4 md:mb-6 lg:mb-8 text-white">
          <nav className="text-sm text-indigo-100 mb-4">
            <Link to="/user-center" className="hover:text-white transition-colors">个人中心</Link>
            <span className="mx-2">/</span>
            <span className="text-white">权限管理</span>
          </nav>
          <h1 className="text-xl md:text-2xl lg:text-3xl font-bold mb-3">权限管理</h1>
          <p className="text-sm md:text-base lg:text-lg opacity-90">管理系统权限和访问控制</p>
        </div>

        {/* 工具栏 */}
        <section className="bg-white rounded-xl shadow-card p-4 md:p-6 mb-4 md:mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
              <input
                type="text"
                placeholder="搜索权限名称或描述..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">所有分类</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            <button
              onClick={handleCreatePermission}
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <i className="fas fa-plus mr-2"></i>
              创建权限
            </button>
          </div>
        </section>

        {/* 权限列表 */}
        <section className="space-y-6">
          {loading ? (
            <div className="text-center py-12">
              <i className="fas fa-spinner fa-spin text-3xl text-gray-400 mb-4"></i>
              <p className="text-gray-500">加载中...</p>
            </div>
          ) : (
            Object.entries(groupedPermissions).map(([category, categoryPermissions]) => (
              <div key={category} className="bg-white rounded-xl shadow-card overflow-hidden">
                <div className="bg-gray-50 px-6 py-4 border-b">
                  <h3 className="text-lg font-semibold text-gray-900">{category}</h3>
                  <p className="text-sm text-gray-600">{categoryPermissions.length} 个权限</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">权限名称</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">类型</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">管理</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {categoryPermissions.map(permission => (
                        <tr key={permission.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <div>
                              <div className="text-sm font-medium text-gray-900">{permission.name}</div>
                              <div className="text-xs text-gray-500">{permission.description}</div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                              {permission.action}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            {permission.is_system ? (
                              <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                                系统
                              </span>
                            ) : (
                              <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                                自定义
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm font-medium">
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => handleEditPermission(permission)}
                                className="text-indigo-600 hover:text-indigo-900 transition-colors"
                              >
                                <i className="fas fa-edit"></i>
                              </button>
                              {!permission.is_system && (
                                <button
                                  onClick={() => handleDeletePermission(permission.id, permission.name)}
                                  className="text-red-600 hover:text-red-900 transition-colors"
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
              </div>
            ))
          )}

          {!loading && filteredPermissions.length === 0 && (
            <div className="text-center py-12">
              <i className="fas fa-shield-alt text-4xl text-gray-300 mb-4"></i>
              <p className="text-gray-500">没有找到匹配的权限</p>
            </div>
          )}
        </section>
      </div>



      <ConfirmDialog {...confirmState} />
      <Toast {...toast} onClose={hideToast} />
    </div>
  );
};

export default PermissionManagePage;