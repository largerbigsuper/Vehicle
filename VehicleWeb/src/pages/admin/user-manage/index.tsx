import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../../components/AdminLayout';
import Toast from '../../../components/Toast';
import ConfirmDialog from '../../../components/ConfirmDialog';
import { useToast } from '../../../hooks/useToast';
import { useConfirm } from '../../../hooks/useConfirm';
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

const UserManagePage: React.FC = () => {
  const { toast, showToast, hideToast } = useToast();
  const { confirmState, confirm } = useConfirm();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());

  const requestIdRef = useRef(0);
  
  const loadUsers = async () => {
    const currentRequestId = ++requestIdRef.current;
    console.log(`[${currentRequestId}] Starting loadUsers request`, {
      searchTerm,
      statusFilter,
      timestamp: new Date().toISOString()
    });
    
    try {
      setLoading(true);
      const response = await userApi.getUsers({ search: searchTerm, status: statusFilter });
      
      console.log(`[${currentRequestId}] Received response`, {
        dataLength: response.data?.items?.length || response.data?.length || 0,
        timestamp: new Date().toISOString()
      });
      
      setUsers(response.data.items || response.data || []);
    } catch (error: any) {
      console.error(`[${currentRequestId}] Request failed:`, error);
      showToast(error.message || '加载用户列表失败', 'error');
    } finally {
      setLoading(false);
      console.log(`[${currentRequestId}] Request completed`);
    }
  };

  const mountedRef = useRef(false);
  
  useEffect(() => {
    // 防止 StrictMode 在开发环境下的重复执行
    if (mountedRef.current) {
      console.log('UserManagePage already mounted, skipping duplicate call');
      return;
    }
    
    mountedRef.current = true;
    console.log('UserManagePage mounted, calling loadUsers');
    loadUsers();
    
    return () => {
      console.log('UserManagePage unmounting');
      mountedRef.current = false;
    };
  }, []);

  const handleStatusChange = async (userId: number, isActive: boolean) => {
    const statusText = isActive ? '激活' : '禁用';
    const confirmed = await confirm({
      title: '状态变更确认',
      message: `确定要${statusText}该用户吗？`,
      confirmText: '确认',
      type: 'warning'
    });

    if (!confirmed) return;

    try {
      await userApi.updateUserStatus(userId.toString(), isActive ? 'active' : 'inactive');
      setUsers(prev => prev.map(user => 
        user.id === userId ? { ...user, is_active: isActive } : user
      ));
      showToast('🎉 用户状态更新成功', 'success');
    } catch (error: any) {
      showToast(error.message || '状态更新失败', 'error');
    }
  };

  const handleDeleteUser = async (userId: number, username: string) => {
    const confirmed = await confirm({
      title: '删除用户确认',
      message: `确定要删除用户"${username}"吗？此操作不可恢复。`,
      confirmText: '删除',
      type: 'danger'
    });

    if (!confirmed) return;

    try {
      await userApi.deleteUser(userId.toString());
      setUsers(prev => prev.filter(user => user.id !== userId));
      showToast('🎉 用户删除成功', 'success');
    } catch (error: any) {
      showToast(error.message || '删除失败', 'error');
    }
  };

  const handleBatchDelete = async () => {
    const confirmed = await confirm({
      title: '批量删除确认',
      message: `确定要删除选中的 ${selectedUsers.size} 个用户吗？此操作不可恢复。`,
      confirmText: '删除',
      type: 'danger'
    });

    if (!confirmed) return;

    try {
      await Promise.all(Array.from(selectedUsers).map(id => userApi.deleteUser(id)));
      setUsers(prev => prev.filter(u => !selectedUsers.has(u.id.toString())));
      setSelectedUsers(new Set());
      showToast('🎉 批量删除成功', 'success');
    } catch (error: any) {
      showToast(error.message || '批量删除失败', 'error');
    }
  };

  const handleBatchStatusChange = async (action: string) => {
    const isActive = action === 'active';
    const statusText = isActive ? '激活' : '禁用';
    const confirmed = await confirm({
      title: '批量状态变更确认',
      message: `确定要${statusText}选中的 ${selectedUsers.size} 个用户吗？`,
      confirmText: '确认',
      type: 'warning'
    });

    if (!confirmed) return;

    try {
      await Promise.all(Array.from(selectedUsers).map(id => userApi.updateUserStatus(id, action)));
      setUsers(prev => prev.map(user => 
        selectedUsers.has(user.id.toString()) ? { ...user, is_active: isActive } : user
      ));
      setSelectedUsers(new Set());
      showToast('🎉 批量状态更新成功', 'success');
    } catch (error: any) {
      showToast(error.message || '批量状态更新失败', 'error');
    }
  };

  const handleSelectUser = (userId: number, checked: boolean) => {
    setSelectedUsers(prev => {
      const newSet = new Set(prev);
      if (checked) {
        newSet.add(userId.toString());
      } else {
        newSet.delete(userId.toString());
      }
      return newSet;
    });
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedUsers(new Set(filteredUsers.map(u => u.id.toString())));
    } else {
      setSelectedUsers(new Set());
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || 
      (statusFilter === 'active' && user.is_active) ||
      (statusFilter === 'inactive' && !user.is_active);
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (isActive: boolean) => {
    return isActive ? 'text-green-600 bg-green-100' : 'text-gray-600 bg-gray-100';
  };

  const getStatusText = (isActive: boolean) => {
    return isActive ? '正常' : '禁用';
  };

  return (
    <AdminLayout>
      <div className="p-6">
        {/* 页面头部 */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 mb-6 text-white shadow-lg">
        <nav className="text-sm text-blue-100 mb-4">
          <Link to="/admin/dashboard" className="hover:text-white transition-colors">管理后台</Link>
          <span className="mx-2">/</span>
          <span className="text-white">用户管理</span>
        </nav>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">用户管理</h1>
            <p className="text-blue-100">管理系统用户账户和权限</p>
          </div>
          <i className="fas fa-users text-4xl opacity-20"></i>
        </div>
      </div>

        {/* 工具栏 */}
        <section className="bg-white rounded-xl shadow-card p-4 md:p-6 mb-4 md:mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
            <div className="flex space-x-2">
              <input
                type="text"
                placeholder="搜索用户名或邮箱..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && loadUsers()}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={loadUsers}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <i className="fas fa-search"></i>
              </button>
            </div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                // 筛选改变时立即搜索
                setTimeout(loadUsers, 100);
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">所有状态</option>
              <option value="active">正常</option>
              <option value="inactive">禁用</option>
            </select>
          </div>
          <div className="flex space-x-3">
            {selectedUsers.size > 0 && (
              <>
                <select
                  onChange={(e) => e.target.value && handleBatchStatusChange(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  defaultValue=""
                >
                  <option value="">批量状态操作</option>
                  <option value="active">激活用户</option>
                  <option value="inactive">禁用用户</option>
                </select>
                <button
                  onClick={handleBatchDelete}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  <i className="fas fa-trash mr-2"></i>
                  删除选中 ({selectedUsers.size})
                </button>
              </>
            )}
            <Link to="/admin/user-create" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center">
              <i className="fas fa-plus mr-2"></i>
              添加用户
            </Link>
          </div>
        </div>
      </section>

        {/* 用户列表 */}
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
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <input
                      type="checkbox"
                      checked={selectedUsers.size === filteredUsers.length && filteredUsers.length > 0}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">用户信息</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">角色</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">创建时间</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">最后登录</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredUsers.map(user => (
                  <tr key={user.id} className={`hover:bg-gray-50 ${selectedUsers.has(user.id.toString()) ? 'bg-blue-50' : ''}`}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedUsers.has(user.id.toString())}
                        onChange={(e) => handleSelectUser(user.id, e.target.checked)}
                        className="text-blue-600 focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {user.avatar ? (
                          <img className="h-8 w-8 rounded-full mr-3" src={user.avatar} alt="" />
                        ) : (
                          <div className="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center mr-3">
                            <i className="fas fa-user text-gray-600 text-sm"></i>
                          </div>
                        )}
                        <div>
                          <div className="text-sm font-medium text-gray-900">{user.nickname || user.username}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                          {user.phone && <div className="text-sm text-gray-500">{user.phone}</div>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-900">{user.role_names?.join(', ') || user.roles.join(', ')}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(user.is_active)}`}>
                        {getStatusText(user.is_active)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.last_login_date ? new Date(user.last_login_date).toLocaleString() : '从未登录'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <Link
                          to={`/admin/user-detail/${user.id}`}
                          className="text-green-600 hover:text-green-900 transition-colors"
                          title="查看详情"
                        >
                          <i className="fas fa-eye"></i>
                        </Link>
                        <Link
                          to={`/admin/user-edit/${user.id}`}
                          className="text-blue-600 hover:text-blue-900 transition-colors"
                          title="编辑用户"
                        >
                          <i className="fas fa-edit"></i>
                        </Link>
                        <button
                          onClick={() => handleStatusChange(user.id, !user.is_active)}
                          className={`text-xs px-2 py-1 rounded ${user.is_active ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}
                        >
                          {user.is_active ? '禁用' : '激活'}
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user.id, user.username)}
                          className="text-red-600 hover:text-red-900 transition-colors"
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && filteredUsers.length === 0 && (
          <div className="text-center py-12">
            <i className="fas fa-users text-4xl text-gray-300 mb-4"></i>
            <p className="text-gray-500">没有找到匹配的用户</p>
          </div>
        )}
        </section>
        
        <ConfirmDialog {...confirmState} />
        <Toast {...toast} onClose={hideToast} />
      </div>
    </AdminLayout>
  );
};

export default UserManagePage;