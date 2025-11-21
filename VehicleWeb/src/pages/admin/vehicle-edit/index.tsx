import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AdminLayout from '../../../components/AdminLayout';
import Toast from '../../../components/Toast';
import ConfirmDialog from '../../../components/ConfirmDialog';
import ImageUpload from '../../../components/ImageUpload';
import RichTextEditor from '../../../components/RichTextEditor';
import { useToast } from '../../../hooks/useToast';
import { useConfirm } from '../../../hooks/useConfirm';
import { apiClient, vehicleApi } from '../../../utils/api';

interface VehicleFormData {
  model_name: string;
  brand: string;
  category: string;
  type: string;
  subtitle: string;
  price_range: string;
  motor_power: number;
  battery_capacity: number;
  range: number;
  weight: number;
  dimensions: string;
  release_year: number;
  description: string;
  main_image: string;
  tags: string[];
}

const VehicleEdit: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { toast, showToast, hideToast } = useToast();
  const { confirmState, confirm } = useConfirm();
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [brands, setBrands] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [formData, setFormData] = useState<VehicleFormData>({
    model_name: '',
    brand: '',
    category: '电动自行车',
    type: '电动自行车',
    subtitle: '',
    price_range: '',
    motor_power: 0,
    battery_capacity: 0,
    range: 0,
    weight: 0,
    dimensions: '',
    release_year: new Date().getFullYear(),
    description: '',
    main_image: '',
    tags: []
  });
  const [tagInput, setTagInput] = useState('');

  const isEditing = !!id;

  useEffect(() => {
    loadInitialData();
    if (isEditing) {
      loadVehicle();
    }
  }, [id]);

  const loadInitialData = async () => {
    try {
      const [brandsRes, categoriesRes] = await Promise.all([
        vehicleApi.getBrands(),
        vehicleApi.getCategories()
      ]);
      
      setBrands(brandsRes.data || []);
      setCategories(categoriesRes.data || []);
    } catch (error) {
      console.error('加载基础数据失败:', error);
      // 如果接口失败，使用默认数据
      setBrands(['小牛', '雅迪', '九号', '台铃', '爱玛', '立马']);
      setCategories(['电动自行车', '电动摩托车']);
    }
  };

  const loadVehicle = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      const response = await apiClient.get(`/vehicles/${id}`);
      const vehicle = response.data;
      
      setFormData({
        model_name: vehicle.model_name || '',
        brand: vehicle.brand || '',
        category: vehicle.category || '电动自行车',
        type: vehicle.type || '电动自行车',
        subtitle: vehicle.subtitle || '',
        price_range: vehicle.price_range || '',
        motor_power: vehicle.motor_power || 0,
        battery_capacity: vehicle.battery_capacity || 0,
        range: vehicle.range || 0,
        weight: vehicle.weight || 0,
        dimensions: vehicle.dimensions || '',
        release_year: vehicle.release_year || new Date().getFullYear(),
        description: vehicle.description || '',
        main_image: vehicle.main_image || '',
        tags: vehicle.tags || []
      });
    } catch (error: any) {
      showToast(error.message || '加载车型信息失败', 'error');
      navigate('/admin/vehicle-manage');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.model_name.trim() || !formData.brand.trim()) {
      showToast('请填写车型名称和品牌', 'error');
      return;
    }

    try {
      setSaving(true);
      
      if (isEditing) {
        await apiClient.put(`/vehicles/${id}`, formData);
        showToast('🎉 车型更新成功', 'success');
      } else {
        await apiClient.post('/vehicles/', formData);
        showToast('🎉 车型创建成功', 'success');
      }
      
      navigate('/admin/vehicle-manage');
    } catch (error: any) {
      showToast(error.message || '保存失败', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async () => {
    const confirmed = await confirm({
      title: '确认取消',
      message: '确定要取消编辑吗？未保存的更改将丢失。',
      confirmText: '确定',
      type: 'warning'
    });
    
    if (confirmed) {
      navigate('/admin/vehicle-manage');
    }
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, tagInput.trim()]
      });
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter(tag => tag !== tagToRemove)
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <span className="ml-3 text-gray-600">加载中...</span>
      </div>
    );
  }

  return (
    <AdminLayout>
      <div className="p-6">
        <div className="bg-gradient-to-r from-teal-600 to-green-600 rounded-xl p-6 mb-6 text-white shadow-lg">
        <nav className="text-sm text-teal-100 mb-4">
          <Link to="/admin/dashboard" className="hover:text-white transition-colors">管理后台</Link>
          <span className="mx-2">/</span>
          <Link to="/admin/vehicle-manage" className="hover:text-white transition-colors">车型管理</Link>
          <span className="mx-2">/</span>
          <span className="text-white">{isEditing ? '编辑车型' : '添加车型'}</span>
        </nav>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              {isEditing ? '编辑车型' : '添加车型'}
            </h1>
            <p className="text-teal-100">
              {isEditing ? '修改车型信息和参数' : '创建新的车型信息'}
            </p>
          </div>
          <i className="fas fa-motorcycle text-4xl opacity-20"></i>
        </div>
      </div>

        <div className="bg-white rounded-xl shadow-card p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 基本信息 */}
            <div>
              <h3 className="text-lg font-semibold mb-4">基本信息</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    车型名称 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.model_name}
                    onChange={(e) => setFormData({...formData, model_name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    品牌 <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.brand}
                    onChange={(e) => setFormData({...formData, brand: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                    required
                  >
                    <option value="">请选择品牌</option>
                    {brands.map(brand => (
                      <option key={brand} value={brand}>{brand}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">分类</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">发布年份</label>
                  <input
                    type="number"
                    value={formData.release_year}
                    onChange={(e) => setFormData({...formData, release_year: Number(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">副标题/卖点</label>
                <input
                  type="text"
                  value={formData.subtitle}
                  onChange={(e) => setFormData({...formData, subtitle: e.target.value})}
                  placeholder="如：都市通勤首选、长续航旗舰等"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            {/* 技术参数 */}
            <div>
              <h3 className="text-lg font-semibold mb-4">技术参数</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
              </div>
            </div>

            {/* 主图上传 */}
            <div>
              <h3 className="text-lg font-semibold mb-4">主图</h3>
              <ImageUpload
                value={formData.main_image}
                onChange={(url) => setFormData({...formData, main_image: url})}
                placeholder="点击上传车型主图"
              />
            </div>

            {/* 标签 */}
            <div>
              <h3 className="text-lg font-semibold mb-4">标签</h3>
              <div className="flex items-center space-x-2 mb-3">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  placeholder="输入标签后按回车添加"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <button
                  type="button"
                  onClick={addTag}
                  className="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700"
                >
                  添加
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="ml-2 text-gray-500 hover:text-red-500"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* 详细描述 */}
            <div>
              <h3 className="text-lg font-semibold mb-4">详细描述</h3>
              <RichTextEditor
                value={formData.description}
                onChange={(content) => setFormData({...formData, description: content})}
                placeholder="请输入车型详细描述..."
              />
            </div>

            {/* 操作按钮 */}
            <div className="flex justify-end space-x-4 pt-6 border-t">
              <button
                type="button"
                onClick={handleCancel}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 disabled:opacity-50"
              >
                {saving ? '保存中...' : (isEditing ? '更新' : '创建')}
              </button>
            </div>
          </form>
        </div>
        
        <Toast {...toast} onClose={hideToast} />
        <ConfirmDialog {...confirmState} />
      </div>
    </AdminLayout>
  );
};

export default VehicleEdit;