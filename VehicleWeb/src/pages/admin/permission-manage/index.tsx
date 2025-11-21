import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AdminLayout from '../../../components/AdminLayout';
import Toast from '../../../components/Toast';
import ConfirmDialog from '../../../components/ConfirmDialog';
import { useToast } from '../../../hooks/useToast';
import { useConfirm } from '../../../hooks/useConfirm';
import { roleApi } from '../../../utils/api';

interface Permission {
  id: string;
  code: string;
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
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  const [selectedPermissions, setSelectedPermissions] = useState<Set<string>>(new Set());
  const mountedRef = useRef(false);

  const categories = ['用户管理', '角色管理', '内容管理', '系统管理'];

  useEffect(() => {
    if (mountedRef.current) return;
    mountedRef.current = true;
    loadPermissions();
    return () => { mountedRef.current = false; };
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
    navigate('/admin/permission-edit');
  };

  const handleEditPermission = (permission: Permission) => {
    navigate(`/admin/permission-edit/${permission.id}`);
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

  const handleBatchDelete = async () => {
    const systemPermissions = Array.from(selectedPermissions).filter(id => 
      permissions.find(p => p.id === id)?.is_system
    );
    
    if (systemPermissions.length > 0) {
      showToast('选中的权限包含系统权限，无法删除', 'error');
      return;
    }

    const confirmed = await confirm({
      title: '批量删除确认',
      message: `确定要删除选中的 ${selectedPermissions.size} 个权限吗？此操作不可恢复。`,
      confirmText: '删除',
      type: 'danger'
    });

    if (!confirmed) return;

    try {
      await Promise.all(Array.from(selectedPermissions).map(id => roleApi.deletePermission(id)));
      setPermissions(prev => prev.filter(p => !selectedPermissions.has(p.id)));
      setSelectedPermissions(new Set());
      showToast('🎉 批量删除成功', 'success');
    } catch (error: any) {
      showToast(error.message || '批量删除失败', 'error');
    }
  };

  const toggleGroup = (resource: string) => {
    setExpandedGroups(prev => {
      const newSet = new Set(prev);
      if (newSet.has(resource)) {
        newSet.delete(resource);
      } else {
        newSet.add(resource);
      }
      return newSet;
    });
  };

  const handleSelectPermission = (permissionId: string, checked: boolean) => {
    setSelectedPermissions(prev => {
      const newSet = new Set(prev);
      if (checked) {
        newSet.add(permissionId);
      } else {
        newSet.delete(permissionId);
      }
      return newSet;
    });
  };

  const handleSelectGroup = (groupPermissions: Permission[], checked: boolean) => {
    setSelectedPermissions(prev => {
      const newSet = new Set(prev);
      groupPermissions.forEach(p => {
        if (checked) {
          newSet.add(p.id);
        } else {
          newSet.delete(p.id);
        }
      });
      return newSet;
    });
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
    <AdminLayout>
      <div className="p-6">
        {/* 页面头部 */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-6 mb-6 text-white shadow-lg">
        <nav className="text-sm text-indigo-100 mb-4">
          <Link to="/admin" className="hover:text-white transition-colors">管理后台</Link>
          <span className="mx-2">/</span>
          <span className="text-white">权限管理</span>
        </nav>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">权限管理</h1>
            <p className="text-indigo-100">管理系统权限和访问控制</p>
          </div>
          <i className="fas fa-key text-4xl opacity-20"></i>
        </div>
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
            <div className="flex space-x-3">
              {selectedPermissions.size > 0 && (
                <button
                  onClick={handleBatchDelete}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  <i className="fas fa-trash mr-2"></i>
                  删除选中 ({selectedPermissions.size})
                </button>
              )}
              <button
                onClick={handleCreatePermission}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <i className="fas fa-plus mr-2"></i>
                创建权限
              </button>
            </div>
          </div>
        </section>

        {/* 权限列表 */}
        <section className="bg-white rounded-xl shadow-card">
          {loading ? (
            <div className="text-center py-12">
              <i className="fas fa-spinner fa-spin text-3xl text-gray-400 mb-4"></i>
              <p className="text-gray-500">加载中...</p>
            </div>
          ) : (
            <div className="border rounded-lg">
              <div className="p-3 bg-blue-50 border-b">
                <button
                  onClick={() => {
                    const allGroups = new Set(Object.keys(groupedPermissions));
                    setExpandedGroups(expandedGroups.size === allGroups.size ? new Set() : allGroups);
                  }}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  {expandedGroups.size === Object.keys(groupedPermissions).length ? '全部折叠' : '全部展开'}
                </button>
              </div>
              {Object.entries(groupedPermissions).map(([resource, resourcePermissions]) => {
                const isExpanded = expandedGroups.has(resource);
                const groupSelectedCount = resourcePermissions.filter(p => selectedPermissions.has(p.id)).length;
                const allGroupSelected = groupSelectedCount === resourcePermissions.length;
                const someGroupSelected = groupSelectedCount > 0;
                
                return (
                  <div key={resource} className="border-b last:border-b-0">
                    <div className="p-3 bg-gray-50">
                      <div className="flex items-center justify-between">
                        <label className="flex items-center space-x-3 cursor-pointer flex-1">
                          <input
                            type="checkbox"
                            checked={allGroupSelected}
                            ref={el => {
                              if (el) el.indeterminate = someGroupSelected && !allGroupSelected;
                            }}
                            onChange={(e) => handleSelectGroup(resourcePermissions, e.target.checked)}
                            className="text-indigo-600 focus:ring-indigo-500"
                          />
                          <span className="font-medium text-gray-900 capitalize">{resource}</span>
                          <span className="text-xs text-gray-500">({groupSelectedCount}/{resourcePermissions.length})</span>
                        </label>
                        <button
                          onClick={() => toggleGroup(resource)}
                          className="p-1 hover:bg-gray-200 rounded transition-colors"
                        >
                          <i className={`fas fa-chevron-${isExpanded ? 'up' : 'down'} text-gray-500`}></i>
                        </button>
                      </div>
                    </div>
                    {isExpanded && (
                      <div className="p-3 pl-6 space-y-2">
                        {resourcePermissions.map(permission => (
                          <label key={permission.id} className="flex items-center space-x-3 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={selectedPermissions.has(permission.id)}
                              onChange={(e) => handleSelectPermission(permission.id, e.target.checked)}
                              className="text-indigo-600 focus:ring-indigo-500"
                            />
                            <div className="flex-1">
                              <div className="flex items-center space-x-2">
                                <span className="text-sm font-medium text-gray-900">{permission.name}</span>
                                <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded">{permission.action}</span>
                                {permission.is_system && (
                                  <span className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded">系统</span>
                                )}
                              </div>
                              <p className="text-xs text-gray-500 mt-1">{permission.description}</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Link
                                to={`/admin/permission-detail/${permission.id}`}
                                className="text-green-600 hover:text-green-900 transition-colors"
                              >
                                <i className="fas fa-eye"></i>
                              </Link>
                              <button
                                onClick={(e) => {
                                  e.preventDefault();
                                  handleEditPermission(permission);
                                }}
                                className="text-indigo-600 hover:text-indigo-900 transition-colors"
                              >
                                <i className="fas fa-edit"></i>
                              </button>
                              {!permission.is_system && (
                                <button
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handleDeletePermission(permission.id, permission.name);
                                  }}
                                  className="text-red-600 hover:text-red-900 transition-colors"
                                >
                                  <i className="fas fa-trash"></i>
                                </button>
                              )}
                            </div>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {!loading && filteredPermissions.length === 0 && (
            <div className="text-center py-12">
              <i className="fas fa-shield-alt text-4xl text-gray-300 mb-4"></i>
              <p className="text-gray-500">没有找到匹配的权限</p>
            </div>
          )}
        </section>
        
        <ConfirmDialog {...confirmState} />
        <Toast {...toast} onClose={hideToast} />
      </div>
    </AdminLayout>
  );
};

export default PermissionManagePage;