import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import AdminLayout from '../../../components/AdminLayout';
import Toast from '../../../components/Toast';
import { useToast } from '../../../hooks/useToast';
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

const PermissionDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { toast, showToast, hideToast } = useToast();
  const [permission, setPermission] = useState<Permission | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadPermissionDetail();
    }
  }, [id]);

  const loadPermissionDetail = async () => {
    try {
      setLoading(true);
      const response = await roleApi.getPermissionById(id!);
      setPermission(response.data);
    } catch (error: any) {
      showToast(error.message || '加载权限详情失败', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          <span className="ml-3 text-gray-600">加载中...</span>
        </div>
        <Toast {...toast} onClose={hideToast} />
      </div>
    );
  }

  if (!permission) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="text-center py-20">
          <i className="fas fa-exclamation-triangle text-4xl text-gray-300 mb-4"></i>
          <p className="text-gray-500">权限不存在</p>
          <Link to="/permission-manage" className="text-indigo-600 hover:text-indigo-800 mt-4 inline-block">
            返回权限管理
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
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-4 md:p-6 lg:p-8 mb-4 md:mb-6 lg:mb-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl md:text-2xl lg:text-3xl font-bold mb-3 flex items-center">
                {permission.name}
                {permission.is_system && (
                  <span className="ml-3 text-sm bg-blue-100 text-blue-600 px-2 py-1 rounded">系统权限</span>
                )}
              </h1>
              <p className="text-sm md:text-base lg:text-lg opacity-90">{permission.description}</p>
            </div>
            <div className="flex space-x-3">
              <Link
                to={`/permission-edit/${permission.id}`}
                className="px-4 py-2 bg-white text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors"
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
                <label className="block text-sm font-medium text-gray-500 mb-1">权限名称</label>
                <div className="text-lg text-gray-900">{permission.name}</div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">权限代码</label>
                <div className="text-lg text-gray-900 font-mono bg-gray-100 px-2 py-1 rounded">
                  {permission.code}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">权限描述</label>
                <div className="text-lg text-gray-900">{permission.description}</div>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">权限分类</label>
                <div className="text-lg text-gray-900">
                  <span className="inline-flex px-3 py-1 text-sm font-medium rounded-full bg-indigo-100 text-indigo-800">
                    {permission.category}
                  </span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">资源</label>
                <div className="text-lg text-gray-900 font-mono bg-gray-100 px-2 py-1 rounded">
                  {permission.resource}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">操作</label>
                <div className="text-lg text-gray-900">
                  <span className="inline-flex px-3 py-1 text-sm font-medium rounded-full bg-blue-100 text-blue-800">
                    {permission.action}
                  </span>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">权限类型</label>
                <div className="text-lg text-gray-900">
                  <span className={`inline-flex px-3 py-1 text-sm font-medium rounded-full ${
                    permission.is_system 
                      ? 'bg-gray-100 text-gray-800' 
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {permission.is_system ? '系统权限' : '自定义权限'}
                  </span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">创建时间</label>
                <div className="text-lg text-gray-900">
                  {new Date(permission.created_at).toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 权限详细信息 */}
        <section className="bg-white rounded-xl shadow-card p-4 md:p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">权限详细信息</h2>
          <div className="bg-gray-50 rounded-lg p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                    <i className="fas fa-shield-alt text-indigo-600"></i>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">权限标识</div>
                    <div className="text-lg font-medium text-gray-900">{permission.code}</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <i className="fas fa-cube text-blue-600"></i>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">资源对象</div>
                    <div className="text-lg font-medium text-gray-900">{permission.resource}</div>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <i className="fas fa-play text-green-600"></i>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">允许操作</div>
                    <div className="text-lg font-medium text-gray-900">{permission.action}</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                    <i className="fas fa-folder text-purple-600"></i>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">所属分类</div>
                    <div className="text-lg font-medium text-gray-900">{permission.category}</div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="text-sm text-gray-500 mb-2">权限说明</div>
              <div className="text-gray-900 bg-white p-4 rounded border">
                {permission.description}
              </div>
            </div>
          </div>
        </section>
        
        <Toast {...toast} onClose={hideToast} />
      </div>
    </AdminLayout>
  );
};

export default PermissionDetailPage;