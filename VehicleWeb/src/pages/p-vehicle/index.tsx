import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { vehicleApi } from '../../utils/api';
import { VehicleListItem } from '../../types/vehicle';

const DatabasePage: React.FC = () => {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState<VehicleListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [brands, setBrands] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [vehiclesRes, brandsRes, categoriesRes] = await Promise.all([
        vehicleApi.getPublishedVehicles(),
        vehicleApi.getBrands(),
        vehicleApi.getCategories()
      ]);
      
      setVehicles(vehiclesRes.data.items || []);
      setBrands(brandsRes.data || []);
      setCategories(categoriesRes.data || []);
    } catch (error) {
      console.error('加载数据失败:', error);
      // 如果API调用失败，显示默认数据
      setVehicles([]);
      setBrands(['小牛', '雅迪', '九号', '台铃']);
      setCategories(['电动自行车', '电动摩托车']);
    } finally {
      setLoading(false);
    }
  };

  const filteredVehicles = vehicles.filter(vehicle => {
    const matchesSearch = vehicle.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         vehicle.brand.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBrand = !selectedBrand || vehicle.brand === selectedBrand;
    const matchesCategory = !selectedCategory || vehicle.category === selectedCategory;
    
    return matchesSearch && matchesBrand && matchesCategory;
  });

  const handleVehicleClick = (vehicleId: string) => {
    navigate(`/vehicle/${vehicleId}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6">
        {/* 页面头部 */}
        <div className="bg-gradient-to-r from-green-600 to-blue-600 rounded-xl p-8 mb-8 text-white">
          <nav className="text-sm text-green-100 mb-4">
            <Link to="/home" className="hover:text-white transition-colors">首页</Link>
            <span className="mx-2">/</span>
            <span className="text-white">车型数据库</span>
          </nav>
          <h1 className="text-3xl font-bold mb-3">车型数据库</h1>
          <p className="text-lg opacity-90">全面的电动车型信息库</p>
        </div>

        {/* 搜索和筛选 */}
        <section className="bg-white rounded-xl shadow-card p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <input
                type="text"
                placeholder="搜索车型或品牌..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">所有品牌</option>
                {brands.map(brand => (
                  <option key={brand} value={brand}>{brand}</option>
                ))}
              </select>
            </div>
            <div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">所有分类</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            <div>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedBrand('');
                  setSelectedCategory('');
                }}
                className="w-full px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                重置筛选
              </button>
            </div>
          </div>
        </section>

        {/* 车型列表 */}
        <section>
          {loading ? (
            <div className="text-center py-12">
              <i className="fas fa-spinner fa-spin text-3xl text-gray-400 mb-4"></i>
              <p className="text-gray-500">加载中...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredVehicles.map(vehicle => (
                <div
                  key={vehicle.id}
                  onClick={() => handleVehicleClick(vehicle.id)}
                  className="bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
                >
                  <img
                    src={vehicle.main_image || '/placeholder-vehicle.jpg'}
                    alt={`${vehicle.brand} ${vehicle.name}`}
                    className="w-full h-48 object-cover rounded-t-xl"
                  />
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 mb-2 truncate">
                      {vehicle.brand} {vehicle.name}
                    </h3>
                    <p className="text-gray-600 text-sm mb-3 truncate">
                      {vehicle.subtitle || vehicle.category}
                    </p>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-green-600 font-bold">
                        ¥{vehicle.price_range || '价格面议'}
                      </span>
                      <div className="flex items-center space-x-1 text-gray-500 text-sm">
                        <i className="fas fa-eye"></i>
                        <span>{vehicle.view_count}</span>
                      </div>
                    </div>
                    
                    {/* 技术参数 */}
                    <div className="space-y-1 mb-3 text-xs text-gray-600">
                      {vehicle.motor_power && (
                        <div className="flex items-center">
                          <i className="fas fa-bolt text-yellow-500 mr-1"></i>
                          <span>功率: {vehicle.motor_power}W</span>
                        </div>
                      )}
                      {vehicle.range && (
                        <div className="flex items-center">
                          <i className="fas fa-road text-blue-500 mr-1"></i>
                          <span>续航: {vehicle.range}km</span>
                        </div>
                      )}
                      {vehicle.battery_capacity && (
                        <div className="flex items-center">
                          <i className="fas fa-battery-full text-green-500 mr-1"></i>
                          <span>电池: {vehicle.battery_capacity}Ah</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between text-gray-500 text-xs">
                      <span><i className="fas fa-tag mr-1"></i>{vehicle.category}</span>
                      <span><i className="fas fa-heart mr-1"></i>{vehicle.like_count}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {!loading && filteredVehicles.length === 0 && (
            <div className="text-center py-12">
              <i className="fas fa-search text-4xl text-gray-300 mb-4"></i>
              <p className="text-gray-500">没有找到匹配的车型</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default DatabasePage;