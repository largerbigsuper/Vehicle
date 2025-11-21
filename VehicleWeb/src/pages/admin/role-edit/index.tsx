import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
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
  resource: string;
  action: string;
  is_system: boolean;
}

interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  user_count: number;
  created_at: string;
  is_system: boolean;
}

const RoleEditPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { toast, showToast, hideToast } = useToast();
  const { confirmState, confirm } = useConfirm();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [role, setRole] = useState<Role | null>(null);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissions: [] as string[]
  });

  const isEdit = !!id;

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [permissionsRes, roleRes] = await Promise.all([
        roleApi.getPermissions(),
        isEdit ? roleApi.getRoleById(id!) : Promise.resolve(null)
      ]);
      
      const allPermissions = permissionsRes.data.items || permissionsRes.data || [];
      setPermissions(allPermissions);
      
      if (roleRes) {
        const roleData = roleRes.data;
        setRole(roleData);
        setFormData({
          name: roleData.name,
          description: roleData.description,
          permissions: roleData.permissions || []
        });
        // 展开有权限的分组
        const hasPermissionGroups = new Set<string>();
        (roleData.permissions || []).forEach(permCode => {
          const perm = allPermissions.find((p: Permission) => p.code === permCode);
          if (perm) hasPermissionGroups.add(perm.resource);
        });
        setExpandedGroups(hasPermissionGroups);
      }
    } catch (error: any) {
      showToast(error.message || '加载数据失败', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePermissionChange = (permissionId: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      permissions: checked 
        ? [...prev.permissions, permissionId]
        : prev.permissions.filter(p => p !== permissionId)
    }));
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      showToast('请输入角色名称', 'error');
      return;
    }

    setSaving(true);
    try {
      if (isEdit) {
        await roleApi.updateRole(id!, formData);
        showToast('🎉 角色更新成功', 'success');
      } else {
        await roleApi.createRole(formData);
        showToast('🎉 角色创建成功', 'success');
      }
      navigate('/admin/role-manage');
    } catch (error: any) {
      showToast(error.message || '保存失败', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async () => {
    const confirmed = await confirm({
      title: '取消编辑',
      message: '确定要取消编辑吗？未保存的更改将丢失。',
      confirmText: '确定',
      type: 'warning'
    });

    if (confirmed) {
      navigate('/admin/role-manage');
    }
  };

  const groupedPermissions = permissions.reduce((acc, permission) => {
    if (!acc[permission.resource]) {
      acc[permission.resource] = [];
    }
    acc[permission.resource].push(permission);
    return acc;
  }, {} as Record<string, Permission[]>);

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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <i className="fas fa-spinner fa-spin text-3xl text-gray-400 mb-4"></i>
          <p className="text-gray-500">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <AdminLayout>
      <div className="p-6">
        {/* 页面头部 */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl p-6 mb-6 text-white shadow-lg">
        <nav className="text-sm text-purple-100 mb-4">
          <Link to="/admin" className="hover:text-white transition-colors">管理后台</Link>
          <span className="mx-2">/</span>
          <Link to="/role-manage" className="hover:text-white transition-colors">角色管理</Link>
          <span className="mx-2">/</span>
          <span className="text-white">{isEdit ? '编辑角色' : '创建角色'}</span>
        </nav>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              {isEdit ? '编辑角色' : '创建角色'}
            </h1>
            <p className="text-purple-100">
              {isEdit ? '修改角色信息和权限配置' : '创建新的系统角色'}
            </p>
          </div>
          <i className="fas fa-user-cog text-4xl opacity-20"></i>
        </div>
      </div>

        {/* 表单区域 */}
        <div className="bg-white rounded-xl shadow-card p-6 mb-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative">
            {/* 基本信息 */}
            <div className="lg:col-span-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">基本信息</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">角色名称 *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="请输入角色名称"
                    disabled={role?.is_system}
                  />
                  {role?.is_system && (
                    <p className="text-xs text-gray-500 mt-1">系统角色名称不可修改</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">角色描述</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    rows={4}
                    placeholder="请输入角色描述"
                  />
                </div>

                {isEdit && role && (
                  <div className="pt-4 border-t">
                    <div className="text-sm text-gray-600 space-y-2">
                      <div>创建时间: {new Date(role.created_at).toLocaleString()}</div>
                      <div>用户数量: {role.user_count} 人</div>
                      <div>角色类型: {role.is_system ? '系统角色' : '自定义角色'}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 权限配置 */}
            <div className="lg:col-span-2">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">权限配置</h3>
              <div className="max-h-96 overflow-y-auto border rounded-lg">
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
                  const resourcePermissionCodes = resourcePermissions.map(p => p.code);
                  const allChecked = resourcePermissionCodes.every(code => formData.permissions.includes(code));
                  const someChecked = resourcePermissionCodes.some(code => formData.permissions.includes(code));
                  const isExpanded = expandedGroups.has(resource);
                  const checkedCount = resourcePermissionCodes.filter(code => formData.permissions.includes(code)).length;
                  
                  return (
                    <div key={resource} className="border-b last:border-b-0">
                      <div className="p-3 bg-gray-50">
                        <div className="flex items-center justify-between">
                          <label className="flex items-center space-x-3 cursor-pointer flex-1">
                            <input
                              type="checkbox"
                              checked={allChecked}
                              ref={el => {
                                if (el) el.indeterminate = someChecked && !allChecked;
                              }}
                              onChange={(e) => {
                                const checked = e.target.checked;
                                resourcePermissionCodes.forEach(permissionCode => {
                                  handlePermissionChange(permissionCode, checked);
                                });
                              }}
                              className="text-purple-600 focus:ring-purple-500"
                            />
                            <span className="font-medium text-gray-900 capitalize">{resource}</span>
                            <span className="text-xs text-gray-500">({checkedCount}/{resourcePermissions.length})</span>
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
                                checked={formData.permissions.includes(permission.code)}
                                onChange={(e) => handlePermissionChange(permission.code, e.target.checked)}
                                className="text-purple-600 focus:ring-purple-500"
                              />
                              <div className="flex-1">
                                <div className="text-sm text-gray-900">{permission.name}</div>
                                <div className="text-xs text-gray-500">{permission.description}</div>
                              </div>
                              <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded">
                                {permission.action}
                              </span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex justify-end space-x-4">
          <button
            onClick={handleCancel}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
          >
            {saving ? (
              <>
                <i className="fas fa-spinner fa-spin mr-2"></i>
                保存中...
              </>
            ) : (
              '保存'
            )}
          </button>
        </div>

        <ConfirmDialog {...confirmState} />
        <Toast {...toast} onClose={hideToast} />
      </div>
    </AdminLayout>
  );
};

export default RoleEditPage;