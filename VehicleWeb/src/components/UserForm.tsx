import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Toast from './Toast';
import ConfirmDialog from './ConfirmDialog';
import { useToast } from '../hooks/useToast';
import { useConfirm } from '../hooks/useConfirm';
import { userApi, roleApi, uploadApi } from '../utils/api';

interface User {
  id?: number;
  username: string;
  nickname?: string;
  email: string;
  phone?: string;
  avatar?: string;
  is_active: boolean;
  roles: string[];
}

interface Role {
  id: number;
  name: string;
  display_name: string;
  description?: string;
}

interface UserFormProps {
  userId?: string;
  isEdit?: boolean;
}

const UserForm: React.FC<UserFormProps> = ({ userId, isEdit = false }) => {
  const navigate = useNavigate();
  const { toast, showToast, hideToast } = useToast();
  const { confirmState, confirm } = useConfirm();
  
  const [user, setUser] = useState<User | null>(null);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string>('');
  
  const [formData, setFormData] = useState({
    username: '',
    nickname: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    avatar: '',
    is_active: true,
    roles: [] as string[]
  });

  useEffect(() => {
    loadRoles();
    if (isEdit && userId) {
      loadUser();
    } else {
      setLoading(false);
    }
  }, [userId, isEdit]);

  const loadUser = async () => {
    try {
      const response = await userApi.getUser(userId!);
      const userData = response.data;
      setUser(userData);
      setFormData({
        username: userData.username,
        nickname: userData.nickname || '',
        email: userData.email,
        phone: userData.phone || '',
        password: '',
        confirmPassword: '',
        avatar: userData.avatar || '',
        is_active: userData.is_active,
        roles: userData.roles || []
      });
      setAvatarPreview(userData.avatar || '');
    } catch (error: any) {
      showToast(error.message || '加载用户信息失败', 'error');
    }
  };

  const loadRoles = async () => {
    try {
      const response = await roleApi.getRoles();
      setRoles(response.data.items || response.data || []);
    } catch (error: any) {
      showToast(error.message || '加载角色列表失败', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // 验证文件类型和大小
      if (!file.type.startsWith('image/')) {
        showToast('请选择图片文件', 'error');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        showToast('图片大小不能超过5MB', 'error');
        return;
      }

      try {
        // 显示预览
        const reader = new FileReader();
        reader.onload = (e) => {
          setAvatarPreview(e.target?.result as string);
        };
        reader.readAsDataURL(file);

        // 上传文件
        const result = await uploadApi.uploadAvatar(file);
        if (result.success) {
          // 构建完整的URL
          const avatarUrl = `http://localhost:8000${result.data.url}`;
          setFormData(prev => ({ ...prev, avatar: avatarUrl }));
          showToast('头像上传成功', 'success');
        } else {
          throw new Error(result.message || '上传失败');
        }
      } catch (error: any) {
        showToast(error.message || '头像上传失败', 'error');
        setAvatarPreview('');
      }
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

  const validateForm = () => {
    if (!formData.username.trim()) {
      showToast('请输入用户名', 'error');
      return false;
    }
    if (!formData.email.trim()) {
      showToast('请输入邮箱', 'error');
      return false;
    }
    if (!isEdit && !formData.password) {
      showToast('请输入密码', 'error');
      return false;
    }
    if (!isEdit && formData.password !== formData.confirmPassword) {
      showToast('两次输入的密码不一致', 'error');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const confirmed = await confirm({
      title: isEdit ? '保存确认' : '创建确认',
      message: isEdit ? '确定要保存用户信息的修改吗？' : '确定要创建新用户吗？',
      confirmText: isEdit ? '保存' : '创建',
      type: 'info'
    });

    if (!confirmed) return;

    try {
      setSaving(true);
      
      const submitData = {
        username: formData.username,
        nickname: formData.nickname,
        email: formData.email,
        phone: formData.phone,
        avatar: formData.avatar,
        roles: formData.roles,
        ...((!isEdit && formData.password) && { password: formData.password })
      };

      if (isEdit && userId) {
        // 更新基本信息
        await userApi.updateUser(userId, submitData);

        // 更新状态
        if (user && formData.is_active !== user.is_active) {
          await userApi.updateUserStatus(userId, formData.is_active ? 'active' : 'inactive');
        }

        // 更新角色
        if (user) {
          const currentRoles = new Set(user.roles);
          const newRoles = new Set(formData.roles);
          
          for (const role of currentRoles) {
            if (!newRoles.has(role)) {
              await userApi.removeUserRole(userId, role);
            }
          }
          
          for (const role of newRoles) {
            if (!currentRoles.has(role)) {
              await userApi.assignUserRole(userId, role);
            }
          }
        }
      } else {
        // 创建新用户
        await userApi.createUser(submitData);
      }

      showToast(`🎉 用户${isEdit ? '更新' : '创建'}成功`, 'success');
      navigate('/admin/user-manage');
    } catch (error: any) {
      showToast(error.message || `${isEdit ? '保存' : '创建'}失败`, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <i className="fas fa-spinner fa-spin text-3xl text-gray-400 mb-4"></i>
          <p className="text-gray-500">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-card p-4 md:p-6 lg:p-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 头像上传 */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">头像设置</h3>
          <div className="flex items-center space-x-6">
            <div className="relative">
              {avatarPreview ? (
                <img 
                  src={avatarPreview} 
                  alt="头像预览" 
                  className="w-20 h-20 rounded-full object-cover border-2 border-gray-200"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center">
                  <i className="fas fa-user text-2xl text-gray-400"></i>
                </div>
              )}
              <label className="absolute bottom-0 right-0 bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center cursor-pointer hover:bg-blue-700">
                <i className="fas fa-camera text-xs"></i>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </label>
            </div>
            <div>
              <p className="text-sm text-gray-600">点击相机图标上传头像</p>
              <p className="text-xs text-gray-400">支持 JPG、PNG 格式，最大5MB，建议尺寸 200x200</p>
            </div>
          </div>
        </div>

        {/* 基本信息 */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">基本信息</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                用户名 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                昵称
              </label>
              <input
                type="text"
                name="nickname"
                value={formData.nickname}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                邮箱 <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                手机号
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            {!isEdit && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    密码 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    required={!isEdit}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    确认密码 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    required={!isEdit}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* 状态设置 */}
        {isEdit && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">状态设置</h3>
            <div className="flex items-center">
              <input
                type="checkbox"
                name="is_active"
                checked={formData.is_active}
                onChange={handleInputChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label className="ml-2 block text-sm text-gray-900">
                启用用户账户
              </label>
            </div>
          </div>
        )}

        {/* 角色分配 */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">角色分配</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {roles.map(role => (
              <div key={role.id} className="flex items-start">
                <input
                  type="checkbox"
                  checked={formData.roles.includes(role.name)}
                  onChange={(e) => handleRoleChange(role.name, e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-1"
                />
                <div className="ml-3">
                  <label className="block text-sm font-medium text-gray-900">
                    {role.display_name}
                  </label>
                  {role.description && (
                    <p className="text-xs text-gray-500">{role.description}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex items-center justify-end space-x-4 pt-6 border-t">
          <button
            type="button"
            onClick={() => navigate('/admin/user-manage')}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <>
                <i className="fas fa-spinner fa-spin mr-2"></i>
                {isEdit ? '保存中...' : '创建中...'}
              </>
            ) : (
              <>
                <i className={`fas ${isEdit ? 'fa-save' : 'fa-plus'} mr-2`}></i>
                {isEdit ? '保存修改' : '创建用户'}
              </>
            )}
          </button>
        </div>
      </form>
      
      <ConfirmDialog {...confirmState} />
      <Toast {...toast} onClose={hideToast} />
    </div>
  );
};

export default UserForm;