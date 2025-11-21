import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AdminLayout from '../../../components/AdminLayout';
import Toast from '../../../components/Toast';
import ConfirmDialog from '../../../components/ConfirmDialog';
import { useToast } from '../../../hooks/useToast';
import { useConfirm } from '../../../hooks/useConfirm';
import { apiClient } from '../../../utils/api';

interface Vehicle {
  id: string;
  name: string;
  brand: string;
  category: string;
  type: string;
  price_range: string;
  motor_power: number;
  battery_capacity: number;
  range: number;
  weight: number;
  dimensions: string;
  release_year: number;
  description: string;
  main_image: string;
  status: string;
  audit_status: string;
  publish_status: string;
  view_count: number;
  like_count: number;
  share_count: number;
  favorite_count: number;
  is_top: boolean;
  is_recommended: boolean;
  sort_order: number;
  creator: string;
  auditor?: string;
  audit_reason?: string;
  published_at?: string;
  audited_at?: string;
  created_at: string;
  updated_at: string;
}

const VehicleManage: React.FC = () => {
  const navigate = useNavigate();
  const { toast, showToast, hideToast } = useToast();
  const { confirmState, confirm } = useConfirm();
  
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const mountedRef = useRef(false);
  const [formData, setFormData] = useState({
    model_name: '',
    brand: '',
    category: '电动自行车',
    type: '电动自行车',
    price_range: '',
    motor_power: 0,
    battery_capacity: 0,
    range: 0,
    weight: 0,
    dimensions: '',
    release_year: new Date().getFullYear(),
    description: '',
    main_image: ''
  });

  useEffect(() => {
    if (mountedRef.current) return;
    mountedRef.current = true;
    fetchVehicles();
    return () => { mountedRef.current = false; };
  }, []);

  const fetchVehicles = async () => {
    try {
      const response = await apiClient.get('/vehicles/');
      setVehicles(response.data.items);
    } catch (error: any) {
      showToast(error.message || '获取车型列表失败', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    navigate('/admin/vehicle-edit');
  };

  const handleEdit = (vehicle: Vehicle) => {
    navigate(`/admin/vehicle-edit/${vehicle.id}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingVehicle) {
        await apiClient.put(`/vehicles/${editingVehicle.id}`, formData);
        showToast('🎉 车型更新成功', 'success');
      } else {
        await apiClient.post('/vehicles/', formData);
        showToast('🎉 车型创建成功', 'success');
      }
      
      setShowModal(false);
      fetchVehicles();
    } catch (error: any) {
      showToast(error.message || '操作失败', 'error');
    }
  };

  const handleDelete = async (vehicle: Vehicle) => {
    const confirmed = await confirm({
      title: '删除确认',
      message: `确定要删除车型"${vehicle.name}"吗？此操作不可恢复。`,
      confirmText: '删除',
      type: 'danger'
    });
    
    if (confirmed) {
      try {
        await apiClient.delete(`/vehicles/${vehicle.id}`);
        showToast('🎉 删除成功', 'success');
        fetchVehicles();
      } catch (error: any) {
        showToast(error.message || '删除失败', 'error');
      }
    }
  };

  const handlePublish = async (vehicle: Vehicle) => {
    try {
      await apiClient.post(`/vehicles/${vehicle.id}/publish`, {});
      showToast('🎉 上架成功', 'success');
      fetchVehicles();
    } catch (error: any) {
      showToast(error.message || '上架失败', 'error');
    }
  };
  
  const handleUnpublish = async (vehicle: Vehicle) => {
    const confirmed = await confirm({
      title: '下架确认',
      message: `确定要下架车型"${vehicle.name}"吗？下架后用户将无法查看。`,
      confirmText: '下架',
      type: 'warning'
    });
    
    if (confirmed) {
      try {
        await apiClient.post(`/vehicles/${vehicle.id}/unpublish`, {});
        showToast('🎉 下架成功', 'success');
        fetchVehicles();
      } catch (error: any) {
        showToast(error.message || '下架失败', 'error');
      }
    }
  };

  const getStatusBadge = (vehicle: Vehicle) => {
    const badges = [];
    
    // 发布状态
    if (vehicle.publish_status === 'published') {
      badges.push(<span key="publish" className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">已发布</span>);
    } else if (vehicle.status === 'draft') {
      badges.push(<span key="draft" className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded-full">草稿</span>);
    } else {
      badges.push(<span key="pending" className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full">待审核</span>);
    }
    
    // 审核状态
    if (vehicle.audit_status === 'approved') {
      badges.push(<span key="approved" className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">已审核</span>);
    } else if (vehicle.audit_status === 'rejected') {
      badges.push(<span key="rejected" className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full">审核拒绝</span>);
    }
    
    return <div className="flex flex-wrap gap-1">{badges}</div>;
  };
  
  const getFlags = (vehicle: Vehicle) => {
    const flags = [];
    if (vehicle.is_top) flags.push(<span key="top" className="px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded-full">置顶</span>);
    if (vehicle.is_recommended) flags.push(<span key="rec" className="px-2 py-1 text-xs bg-orange-100 text-orange-800 rounded-full">推荐</span>);
    return <div className="flex flex-wrap gap-1">{flags}</div>;
  };
  
  const handleApprove = async (vehicle: Vehicle) => {
    try {
      await apiClient.post(`/vehicles/${vehicle.id}/approve`, {});
      showToast('🎉 审核通过', 'success');
      fetchVehicles();
    } catch (error: any) {
      showToast(error.message || '审核失败', 'error');
    }
  };
  
  const handleReject = async (vehicle: Vehicle) => {
    const reason = prompt('请输入拒绝原因:');
    if (!reason) return;
    
    try {
      await apiClient.post(`/vehicles/${vehicle.id}/reject`, { reason });
      showToast('🎉 审核拒绝', 'success');
      fetchVehicles();
    } catch (error: any) {
      showToast(error.message || '操作失败', 'error');
    }
  };
  
  const handleToggleTop = async (vehicle: Vehicle) => {
    try {
      await apiClient.put(`/vehicles/${vehicle.id}`, { is_top: !vehicle.is_top });
      showToast(`🎉 ${!vehicle.is_top ? '设置置顶' : '取消置顶'}成功`, 'success');
      fetchVehicles();
    } catch (error: any) {
      showToast(error.message || '操作失败', 'error');
    }
  };
  
  const handleToggleRecommend = async (vehicle: Vehicle) => {
    try {
      await apiClient.put(`/vehicles/${vehicle.id}`, { is_recommended: !vehicle.is_recommended });
      showToast(`🎉 ${!vehicle.is_recommended ? '设置推荐' : '取消推荐'}成功`, 'success');
      fetchVehicles();
    } catch (error: any) {
      showToast(error.message || '操作失败', 'error');
    }
  };

  return (
    <AdminLayout>
      <div className="p-6">
        <div className="bg-gradient-to-r from-orange-600 to-red-600 rounded-xl p-6 mb-6 text-white shadow-lg">
        <nav className="text-sm text-orange-100 mb-4">
          <Link to="/admin/dashboard" className="hover:text-white transition-colors">管理后台</Link>
          <span className="mx-2">/</span>
          <span className="text-white">车型管理</span>
        </nav>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">车型管理</h1>
            <p className="text-orange-100">管理车型信息和参数</p>
          </div>
          <i className="fas fa-car text-4xl opacity-20"></i>
        </div>
      </div>

        <section className="bg-white rounded-xl shadow-card p-6 mb-6 animate-slide-up">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">车型列表</h2>
          <button
            onClick={handleCreate}
            className="bg-orange-600 text-white px-8 py-4 rounded-xl font-semibold hover:bg-orange-700 transition-all duration-300 flex items-center space-x-3 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
          >
            <i className="fas fa-plus text-lg"></i>
            <span>添加车型</span>
          </button>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <i className="fas fa-spinner fa-spin text-2xl text-gray-400"></i>
            <p className="text-gray-500 mt-2">加载中...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">车型信息</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase hidden md:table-cell">参数</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">状态</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase hidden lg:table-cell">统计</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase hidden lg:table-cell">标记</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {vehicles.map((vehicle) => (
                  <tr key={vehicle.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4">
                      <div className="flex items-center space-x-3">
                        {vehicle.main_image && (
                          <img src={vehicle.main_image} alt={vehicle.model_name} className="w-12 h-12 object-cover rounded" />
                        )}
                        <div>
                          <div className="font-medium text-gray-900">{vehicle.brand} {vehicle.name}</div>
                          <div className="text-sm text-gray-500">{vehicle.type} • {vehicle.price_range}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 hidden md:table-cell">
                      <div className="text-sm text-gray-900">
                        <div>功率: {vehicle.motor_power || 0}W</div>
                        <div>续航: {vehicle.range || 0}km</div>
                        <div>电池: {vehicle.battery_capacity || 0}Ah</div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      {getStatusBadge(vehicle)}
                    </td>
                    <td className="px-4 py-4 hidden lg:table-cell">
                      <div className="text-sm text-gray-900">
                        <div>浏览: {vehicle.view_count}</div>
                        <div>点赞: {vehicle.like_count} 收藏: {vehicle.favorite_count}</div>
                      </div>
                    </td>
                    <td className="px-4 py-4 hidden lg:table-cell">
                      {getFlags(vehicle)}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-1">
                        <button
                          onClick={() => handleEdit(vehicle)}
                          className="text-blue-600 hover:text-blue-800 p-1"
                          title="编辑"
                        >
                          <i className="fas fa-edit"></i>
                        </button>
                        
                        {vehicle.audit_status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApprove(vehicle)}
                              className="text-green-600 hover:text-green-800 p-1"
                              title="审核通过"
                            >
                              <i className="fas fa-check"></i>
                            </button>
                            <button
                              onClick={() => handleReject(vehicle)}
                              className="text-red-600 hover:text-red-800 p-1"
                              title="审核拒绝"
                            >
                              <i className="fas fa-times"></i>
                            </button>
                          </>
                        )}
                        
                        {vehicle.audit_status === 'approved' && vehicle.publish_status !== 'published' && (
                          <button
                            onClick={() => handlePublish(vehicle)}
                            className="text-green-600 hover:text-green-800 p-1"
                            title="上架"
                          >
                            <i className="fas fa-upload"></i>
                          </button>
                        )}
                        
                        {vehicle.publish_status === 'published' && (
                          <button
                            onClick={() => handleUnpublish(vehicle)}
                            className="text-orange-600 hover:text-orange-800 p-1"
                            title="下架"
                          >
                            <i className="fas fa-download"></i>
                          </button>
                        )}
                        
                        <button
                          onClick={() => handleToggleTop(vehicle)}
                          className={`p-1 ${vehicle.is_top ? 'text-purple-600' : 'text-gray-400'} hover:text-purple-800`}
                          title={vehicle.is_top ? '取消置顶' : '设置置顶'}
                        >
                          <i className="fas fa-arrow-up"></i>
                        </button>
                        
                        <button
                          onClick={() => handleToggleRecommend(vehicle)}
                          className={`p-1 ${vehicle.is_recommended ? 'text-orange-600' : 'text-gray-400'} hover:text-orange-800`}
                          title={vehicle.is_recommended ? '取消推荐' : '设置推荐'}
                        >
                          <i className="fas fa-star"></i>
                        </button>
                        
                        <button
                          onClick={() => handleDelete(vehicle)}
                          className="text-red-600 hover:text-red-800 p-1"
                          title="删除"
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
        </section>

        {/* 添加/编辑模态框 */}
        {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div className="fixed inset-0 bg-black opacity-50" onClick={() => setShowModal(false)}></div>
            <div className="relative bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-semibold">
                    {editingVehicle ? '编辑车型' : '添加车型'}
                  </h3>
                  <button
                    onClick={() => setShowModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">车型名称</label>
                      <input
                        type="text"
                        value={formData.model_name}
                        onChange={(e) => setFormData({...formData, model_name: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">品牌</label>
                      <input
                        type="text"
                        value={formData.brand}
                        onChange={(e) => setFormData({...formData, brand: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">分类</label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({...formData, category: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                      >
                        <option value="电动自行车">电动自行车</option>
                        <option value="电动摩托车">电动摩托车</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">价格区间</label>
                      <input
                        type="text"
                        value={formData.price_range}
                        onChange={(e) => setFormData({...formData, price_range: e.target.value})}
                        placeholder="如: 2999-3499"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">电机功率(W)</label>
                      <input
                        type="number"
                        value={formData.motor_power}
                        onChange={(e) => setFormData({...formData, motor_power: Number(e.target.value)})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">电池容量(Ah)</label>
                      <input
                        type="number"
                        value={formData.battery_capacity}
                        onChange={(e) => setFormData({...formData, battery_capacity: Number(e.target.value)})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">续航里程(km)</label>
                      <input
                        type="number"
                        value={formData.range}
                        onChange={(e) => setFormData({...formData, range: Number(e.target.value)})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">重量(kg)</label>
                      <input
                        type="number"
                        value={formData.weight}
                        onChange={(e) => setFormData({...formData, weight: Number(e.target.value)})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">尺寸</label>
                    <input
                      type="text"
                      value={formData.dimensions}
                      onChange={(e) => setFormData({...formData, dimensions: e.target.value})}
                      placeholder="如: 1780×680×1160"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">主图</label>
                    <ImageUpload
                      value={formData.main_image}
                      onChange={(url) => setFormData({...formData, main_image: url})}
                      placeholder="点击上传车型主图"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">描述</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      placeholder="请输入车型描述..."
                      rows={6}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>

                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                    >
                      取消
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700"
                    >
                      {editingVehicle ? '更新' : '创建'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
        )}
        
        <ConfirmDialog {...confirmState} />
        <Toast {...toast} onClose={hideToast} />
      </div>
    </AdminLayout>
  );
};

export default VehicleManage;