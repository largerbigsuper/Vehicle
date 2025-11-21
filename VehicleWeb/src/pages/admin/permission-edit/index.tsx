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
  name: string;
  description: string;
  resource: string;
  action: string;
  is_system: boolean;
}

const PermissionEditPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { toast, showToast, hideToast } = useToast();
  const { confirmState, confirm } = useConfirm();
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [permission, setPermission] = useState<Permission | null>(null);
  const [mode, setMode] = useState<'single' | 'batch'>('single');
  const [singleForm, setSingleForm] = useState({
    name: '',
    description: '',
    resource: '',
    action: ''
  });
  const [batchForm, setBatchForm] = useState({
    resource: '',
    resourceName: '',
    actions: ['read', 'create', 'update', 'delete'] as string[]
  });

  const isEdit = !!id;
  const actionOptions = ['read', 'create', 'update', 'delete', 'manage', 'approve', 'publish'];

  useEffect(() => {
    if (isEdit) {
      loadPermission();
    }
  }, [id]);

  const loadPermission = async () => {
    try {
      setLoading(true);
      const response = await roleApi.getPermissionById(id!);
      const permissionData = response.data;
      setPermission(permissionData);
      setSingleForm({
        name: permissionData.name,
        description: permissionData.description,
        resource: permissionData.resource,
        action: permissionData.action
      });
    } catch (error: any) {
      showToast(error.message || '加载权限失败', 'error');
    } finally {
      setLoading(false);
    }
  };

  const generateBatchPermissions = () => {
    if (!batchForm.resource || !batchForm.resourceName) return [];
    
    return batchForm.actions.map(action => ({
      name: `${getActionName(action)}${batchForm.resourceName}`,
      description: `${getActionName(action)}${batchForm.resourceName}的权限`,
      resource: batchForm.resource,
      action: action
    }));
  };

  const getActionName = (action: string) => {
    const actionMap: Record<string, string> = {
      read: '查看',
      create: '创建',
      update: '更新',
      delete: '删除',
      manage: '管理',
      approve: '审核',
      publish: '发布'
    };
    return actionMap[action] || action;
  };

  const handleSaveSingle = async () => {
    if (!singleForm.name.trim() || !singleForm.resource.trim() || !singleForm.action.trim()) {
      showToast('请填写必填字段', 'error');
      return;
    }

    setSaving(true);
    try {
      if (isEdit) {
        await roleApi.updatePermission(id!, singleForm);
        showToast('🎉 权限更新成功', 'success');
      } else {
        await roleApi.createPermission(singleForm);
        showToast('🎉 权限创建成功', 'success');
      }
      navigate('/admin/permission-manage');
    } catch (error: any) {
      showToast(error.message || '保存失败', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBatch = async () => {
    const permissions = generateBatchPermissions();
    if (permissions.length === 0) {
      showToast('请填写资源信息并选择操作', 'error');
      return;
    }

    const confirmed = await confirm({
      title: '批量创建确认',
      message: `确定要创建 ${permissions.length} 个权限吗？`,
      confirmText: '创建',
      type: 'info'
    });

    if (!confirmed) return;

    setSaving(true);
    try {
      await roleApi.createPermissionsBatch(permissions);
      showToast(`🎉 成功创建 ${permissions.length} 个权限`, 'success');
      navigate('/admin/permission-manage');
    } catch (error: any) {
      showToast(error.message || '批量创建失败', 'error');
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
      navigate('/admin/permission-manage');
    }
  };

  const handleActionToggle = (action: string) => {
    setBatchForm(prev => ({
      ...prev,
      actions: prev.actions.includes(action)
        ? prev.actions.filter(a => a !== action)
        : [...prev.actions, action]
    }));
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
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-6 mb-6 text-white shadow-lg">
        <nav className="text-sm text-indigo-100 mb-4">
          <Link to="/admin" className="hover:text-white transition-colors">管理后台</Link>
          <span className="mx-2">/</span>
          <Link to="/permission-manage" className="hover:text-white transition-colors">权限管理</Link>
          <span className="mx-2">/</span>
          <span className="text-white">{isEdit ? '编辑权限' : '创建权限'}</span>
        </nav>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              {isEdit ? '编辑权限' : '创建权限'}
            </h1>
            <p className="text-indigo-100">
              {isEdit ? '修改权限信息' : '创建新的系统权限'}
            </p>
          </div>
          <i className="fas fa-key-skeleton text-4xl opacity-20"></i>
        </div>
      </div>

        {/* 模式选择 */}
        {!isEdit && (
          <div className="bg-white rounded-xl shadow-card p-6 mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">创建模式</h3>
            <div className="flex space-x-4">
              <label className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="mode"
                  value="single"
                  checked={mode === 'single'}
                  onChange={(e) => setMode(e.target.value as 'single' | 'batch')}
                  className="text-indigo-600 focus:ring-indigo-500"
                />
                <span className="ml-2">单个创建</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="mode"
                  value="batch"
                  checked={mode === 'batch'}
                  onChange={(e) => setMode(e.target.value as 'single' | 'batch')}
                  className="text-indigo-600 focus:ring-indigo-500"
                />
                <span className="ml-2">批量创建</span>
              </label>
            </div>
          </div>
        )}

        {/* 表单区域 */}
        <div className="bg-white rounded-xl shadow-card p-6 mb-6">
          {mode === 'single' || isEdit ? (
            /* 单个权限表单 */
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">权限信息</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">权限名称 *</label>
                  <input
                    type="text"
                    value={singleForm.name}
                    onChange={(e) => setSingleForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="如：查看用户"
                    disabled={permission?.is_system}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">资源 *</label>
                  <input
                    type="text"
                    value={singleForm.resource}
                    onChange={(e) => setSingleForm(prev => ({ ...prev, resource: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="如：user"
                    disabled={permission?.is_system}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">操作 *</label>
                  <select
                    value={singleForm.action}
                    onChange={(e) => setSingleForm(prev => ({ ...prev, action: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    disabled={permission?.is_system}
                  >
                    <option value="">选择操作</option>
                    {actionOptions.map(action => (
                      <option key={action} value={action}>{action}</option>
                    ))}
                  </select>
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">权限描述</label>
                  <textarea
                    value={singleForm.description}
                    onChange={(e) => setSingleForm(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    rows={3}
                    placeholder="请输入权限描述"
                  />
                </div>
              </div>
            </div>
          ) : (
            /* 批量创建表单 */
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">批量创建权限</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">资源标识 *</label>
                  <input
                    type="text"
                    value={batchForm.resource}
                    onChange={(e) => setBatchForm(prev => ({ ...prev, resource: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="如：product"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">资源名称 *</label>
                  <input
                    type="text"
                    value={batchForm.resourceName}
                    onChange={(e) => setBatchForm(prev => ({ ...prev, resourceName: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="如：产品"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-4">选择操作 *</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {actionOptions.map(action => (
                    <label key={action} className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={batchForm.actions.includes(action)}
                        onChange={() => handleActionToggle(action)}
                        className="text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="ml-2 text-sm">{getActionName(action)} ({action})</span>
                    </label>
                  ))}
                </div>
              </div>
              
              {/* 预览 */}
              {batchForm.resource && batchForm.resourceName && batchForm.actions.length > 0 && (
                <div className="border-t pt-6">
                  <h4 className="text-md font-medium text-gray-900 mb-3">预览将创建的权限：</h4>
                  <div className="space-y-2">
                    {generateBatchPermissions().map((perm, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <div className="font-medium">{perm.name}</div>
                          <div className="text-sm text-gray-500">{perm.description}</div>
                        </div>
                        <div className="text-sm text-gray-600">
                          {perm.resource}:{perm.action}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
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
            onClick={mode === 'single' || isEdit ? handleSaveSingle : handleSaveBatch}
            disabled={saving}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
          >
            {saving ? (
              <>
                <i className="fas fa-spinner fa-spin mr-2"></i>
                保存中...
              </>
            ) : (
              mode === 'batch' && !isEdit ? '批量创建' : '保存'
            )}
          </button>
        </div>

        <ConfirmDialog {...confirmState} />
        <Toast {...toast} onClose={hideToast} />
      </div>
    </AdminLayout>
  );
};

export default PermissionEditPage;