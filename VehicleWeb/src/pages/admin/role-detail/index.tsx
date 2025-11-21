import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import AdminLayout from '../../../components/AdminLayout';
import Toast from '../../../components/Toast';
import { useToast } from '../../../hooks/useToast';
import { roleApi } from '../../../utils/api';

interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  user_count: number;
  created_at: string;
  updated_at: string;
  is_system: boolean;
}

interface Permission {
  id: string;
  name: string;
  description: string;
  category: string;
}

const RoleDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast, showToast, hideToast } = useToast();
  const [role, setRole] = useState<Role | null>(null);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadRoleDetail();
    }
  }, [id]);

  const loadRoleDetail = async () => {
    try {
      setLoading(true);
      const [roleRes, permissionsRes] = await Promise.all([
        roleApi.getRoleById(id!),
        roleApi.getPermissions()
      ]);
      
      setRole(roleRes.data);
      setPermissions(permissionsRes.data.items || permissionsRes.data || []);
    } catch (error: any) {
      showToast(error.message || '加载角色详情失败', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getRolePermissions = () => {
    if (!role) return [];
    return permissions.filter(p => role.permissions.includes(p.id));
  };

  const groupPermissionsByCategory = () => {
    const rolePermissions = getRolePermissions();
    return rolePermissions.reduce((acc, permission) => {
      if (!acc[permission.category]) {
        acc[permission.category] = [];
      }
      acc[permission.category].push(permission);
      return acc;
    }, {} as Record<string, Permission[]>);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          <span className="ml-3 text-gray-600">加载中...</span>
        </div>
        <Toast {...toast} onClose={hideToast} />
      </div>
    );
  }

  if (!role) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="text-center py-20">
          <i className="fas fa-exclamation-triangle text-4xl text-gray-300 mb-4"></i>
          <p className="text-gray-500">角色不存在</p>
          <Link to="/role-manage" className="text-purple-600 hover:text-purple-800 mt-4 inline-block">
            返回角色管理
          </Link>
        </div>
        <Toast {...toast} onClose={hideToast} />
      </div>
    );
  }

  const groupedPermissions = groupPermissionsByCategory();

  return (
    <AdminLayout>
      <div className="p-6">
        {/* 页面头部 */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl p-4 md:p-6 lg:p-8 mb-4 md:mb-6 lg:mb-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl md:text-2xl lg:text-3xl font-bold mb-3 flex items-center">
                {role.name}
                {role.is_system && (
                  <span className="ml-3 text-sm bg-blue-100 text-blue-600 px-2 py-1 rounded">系统角色</span>
                )}
              </h1>
              <p className="text-sm md:text-base lg:text-lg opacity-90">{role.description}</p>
            </div>
            <div className="flex space-x-3">
              <Link
                to={`/role-edit/${role.id}`}
                className="px-4 py-2 bg-white text-purple-600 rounded-lg hover:bg-purple-50 transition-colors"
              >
                <i className="fas fa-edit mr-2"></i>编辑
              </Link>
            </div>
          </div>
        </div>

        {/* 基本信息 */}
        <section className="bg-white rounded-xl shadow-card p-4 md:p-6 mb-4 md:mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">基本信息</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-500 mb-1">角色名称</div>
              <div className="text-lg font-medium text-gray-900">{role.name}</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-500 mb-1">用户数量</div>
              <div className="text-lg font-medium text-gray-900">
                <i className="fas fa-users mr-2 text-purple-600"></i>
                {role.user_count}
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-500 mb-1">权限数量</div>
              <div className="text-lg font-medium text-gray-900">
                <i className="fas fa-key mr-2 text-purple-600"></i>
                {role.permissions.length}
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-500 mb-1">创建时间</div>
              <div className="text-lg font-medium text-gray-900">
                {new Date(role.created_at).toLocaleDateString()}
              </div>
            </div>
          </div>
        </section>

        {/* 权限详情 */}
        <section className="bg-white rounded-xl shadow-card p-4 md:p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">权限详情</h2>
          {Object.keys(groupedPermissions).length === 0 ? (
            <div className="text-center py-8">
              <i className="fas fa-key text-4xl text-gray-300 mb-4"></i>
              <p className="text-gray-500">该角色暂无权限</p>
            </div>
          ) : (
            <div className="space-y-6">
              {Object.entries(groupedPermissions).map(([category, categoryPermissions]) => (
                <div key={category} className="border border-gray-200 rounded-lg">
                  <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                    <h3 className="text-sm font-medium text-gray-900 flex items-center">
                      <i className="fas fa-folder mr-2 text-purple-600"></i>
                      {category}
                      <span className="ml-2 text-xs bg-purple-100 text-purple-600 px-2 py-1 rounded">
                        {categoryPermissions.length}
                      </span>
                    </h3>
                  </div>
                  <div className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {categoryPermissions.map(permission => (
                        <div key={permission.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                          <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <i className="fas fa-shield-alt text-purple-600 text-sm"></i>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-gray-900">{permission.name}</div>
                            <div className="text-xs text-gray-500 mt-1">{permission.description}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
        
        <Toast {...toast} onClose={hideToast} />
      </div>
    </AdminLayout>
  );
};

export default RoleDetailPage;