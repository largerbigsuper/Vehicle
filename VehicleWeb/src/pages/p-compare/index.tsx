import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Breadcrumb from '../../components/Breadcrumb';
import Toast from '../../components/Toast';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';
import { apiClient } from '../../utils/api';

interface Model {
  id: string;
  name: string;
  brand: string;
  price_range: string;
  motor_power: number;
  battery_capacity: number;
  range: number;
  main_image: string | null;
  subtitle: string;
  type: string;
  category: string;
}

const ComparePage: React.FC = () => {
  const navigate = useNavigate();
  const { toast, showToast, hideToast } = useToast();
  const { confirmState, confirm } = useConfirm();
  const [selectedModels, setSelectedModels] = useState<Model[]>([]);
  const [filteredModels, setFilteredModels] = useState<Model[]>([]);
  const [allModels, setAllModels] = useState<Model[]>([]);
  const [modelSearchKeyword, setModelSearchKeyword] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const originalTitle = document.title;
    document.title = '产品对比 - 懂摩帝';
    return () => { document.title = originalTitle; };
  }, []);

  useEffect(() => {
    loadVehicles();
  }, []);

  const loadVehicles = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/vehicles/');
      const vehicles = response.data.items || response.data || [];
      setAllModels(vehicles);
      setFilteredModels(vehicles);
    } catch (error: any) {
      showToast('加载车型数据失败', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleModelSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const keyword = e.target.value.toLowerCase().trim();
    setModelSearchKeyword(keyword);
    
    if (keyword === '') {
      setFilteredModels([...allModels]);
    } else {
      setFilteredModels(allModels.filter(model => 
        model.name.toLowerCase().includes(keyword) || 
        model.brand.toLowerCase().includes(keyword)
      ));
    }
  };

  const handleAddModel = (modelId: string) => {
    if (selectedModels.length >= 4) {
      showToast('最多只能选择4款车型进行对比', 'error');
      return;
    }

    const model = allModels.find(m => m.id === modelId);
    if (model && !selectedModels.some(m => m.id === modelId)) {
      setSelectedModels([...selectedModels, model]);
      showToast(`🎉 已添加 ${model.name} 到对比列表`, 'success');
    }
  };

  const handleRemoveModel = (modelId: string) => {
    const model = selectedModels.find(m => m.id === modelId);
    setSelectedModels(selectedModels.filter(m => m.id !== modelId));
    if (model) {
      showToast(`已移除 ${model.name}`, 'success');
    }
  };

  const handleClearComparison = async () => {
    if (selectedModels.length === 0) {
      showToast('对比列表已为空', 'error');
      return;
    }

    const confirmed = await confirm({
      title: '清空确认',
      message: '确定要清空所有对比车型吗？',
      confirmText: '清空',
      type: 'warning'
    });

    if (confirmed) {
      setSelectedModels([]);
      showToast('🎉 已清空对比列表', 'success');
    }
  };

  const handleModelCardClick = (modelId: string) => {
    navigate(`/vehicle/${modelId}`);
  };

  const getComparisonResult = (param: any, model: Model, allValues: any[]) => {
    if (!param.isNumeric) return null;
    
    const currentValue = model[param.key] as number;
    const numericValues = allValues.filter(v => typeof v === 'number');
    
    if (numericValues.length <= 1) return null;
    
    const max = Math.max(...numericValues);
    const min = Math.min(...numericValues);
    
    if (currentValue === max && param.higherIsBetter) return 'best';
    if (currentValue === min && !param.higherIsBetter) return 'best';
    if (currentValue === min && param.higherIsBetter) return 'worst';
    if (currentValue === max && !param.higherIsBetter) return 'worst';
    
    return null;
  };

  const renderModelCard = (model: Model, isSelected: boolean) => (
    <div 
      key={model.id}
      className={`bg-white rounded-lg border ${isSelected ? 'border-primary bg-primary bg-opacity-5' : 'border-border-light'} p-4 cursor-pointer transform hover:-translate-y-1 transition-all duration-300`}
      onClick={() => handleModelCardClick(model.id)}
    >
      <div className="flex items-center space-x-3 mb-3">
        <img 
          src={model.main_image || '/default-vehicle.png'} 
          alt={model.name} 
          className="w-12 h-12 object-cover rounded-lg" 
        />
        <div>
          <h4 className="font-semibold text-text-primary">{model.name}</h4>
          <p className="text-sm text-text-secondary">{model.brand}</p>
        </div>
      </div>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-text-secondary">价格</span>
          <span className="font-medium text-primary">¥{model.price_range}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-text-secondary">续航</span>
          <span className="text-text-primary">{model.range}km</span>
        </div>
        <div className="flex justify-between">
          <span className="text-text-secondary">电机</span>
          <span className="text-text-primary">{model.motor_power}W</span>
        </div>
      </div>
      <div className="mt-4">
        <button 
          className={`w-full py-2 px-4 border rounded-lg text-sm font-medium transition-colors ${isSelected ? 'bg-red-500 text-white border-red-500 hover:bg-red-600' : 'bg-primary text-white border-primary hover:bg-secondary'}`}
          onClick={(e) => {
            e.stopPropagation();
            if (isSelected) {
              handleRemoveModel(model.id);
            } else {
              handleAddModel(model.id);
            }
          }}
        >
          {isSelected ? (
            <>
              <i className="fas fa-times mr-2"></i>移除
            </>
          ) : (
            <>
              <i className="fas fa-plus mr-2"></i>添加对比
            </>
          )}
        </button>
      </div>
    </div>
  );

  const renderComparisonTable = () => {
    const parameters = [
      { label: '品牌', key: 'brand' as keyof Model, isNumeric: false },
      { label: '价格', key: 'price_range' as keyof Model, isNumeric: false },
      { label: '电机功率', key: 'motor_power' as keyof Model, format: (v: number) => `${v}W`, isNumeric: true, higherIsBetter: true },
      { label: '电池容量', key: 'battery_capacity' as keyof Model, format: (v: number) => `${v}Ah`, isNumeric: true, higherIsBetter: true },
      { label: '续航里程', key: 'range' as keyof Model, format: (v: number) => `${v}km`, isNumeric: true, higherIsBetter: true },
      { label: '车型类型', key: 'type' as keyof Model, isNumeric: false },
      { label: '车型分类', key: 'category' as keyof Model, isNumeric: false },
      { label: '简介', key: 'subtitle' as keyof Model, isNumeric: false }
    ];

    return (
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="text-left p-4 bg-bg-secondary font-semibold text-text-primary">参数</th>
              {selectedModels.map((model) => (
                <th key={model.id} className="text-left p-4 bg-bg-secondary font-semibold text-text-primary">
                  <div className="flex items-center space-x-2">
                    <img 
                      src={model.main_image || '/default-vehicle.png'} 
                      alt={model.name} 
                      className="w-8 h-8 object-cover rounded" 
                    />
                    <span>{model.name}</span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {parameters.map((param, index) => {
              const allValues = selectedModels.map(model => model[param.key]);
              
              return (
                <tr key={index} className="border-t border-border-light hover:bg-bg-secondary">
                  <td className="p-4 font-medium text-text-primary">{param.label}</td>
                  {selectedModels.map((model) => {
                    const value = model[param.key];
                    const displayValue = param.format ? param.format(value as number) : (value || '-');
                    const comparisonResult = getComparisonResult(param, model, allValues);
                    
                    let cellClass = "p-4 text-text-primary";
                    let iconElement = null;
                    
                    if (comparisonResult === 'best') {
                      cellClass += " bg-green-50 text-green-700 font-semibold";
                      iconElement = <i className="fas fa-crown text-green-600 mr-2"></i>;
                    } else if (comparisonResult === 'worst') {
                      cellClass += " bg-red-50 text-red-700";
                      iconElement = <i className="fas fa-arrow-down text-red-600 mr-2"></i>;
                    }
                    
                    return (
                      <td key={model.id} className={cellClass}>
                        <div className="flex items-center">
                          {iconElement}
                          <span>{displayValue}</span>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  const recommendedModels = filteredModels.filter(model => 
    !selectedModels.some(selected => selected.id === model.id)
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-3 md:p-4 lg:p-6">
        <Breadcrumb 
          items={[
            { label: '首页', path: '/' },
            { label: '产品对比', path: '/compare' }
          ]}
          className="mb-4 md:mb-6"
        />
        
        <div className="bg-gradient-to-r from-teal-600 to-cyan-600 rounded-2xl p-4 md:p-6 lg:p-8 mb-4 md:mb-6 lg:mb-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl md:text-2xl lg:text-4xl font-bold mb-2 md:mb-3">产品对比</h1>
              <p className="text-teal-100 text-sm md:text-base lg:text-lg">智能对比工具，帮您找到最适合的电动车</p>
            </div>
            <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-4">
              <button 
                onClick={handleClearComparison}
                className="bg-white bg-opacity-20 text-white px-3 md:px-4 lg:px-6 py-2 md:py-3 rounded-xl font-medium hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center space-x-2"
              >
                <i className="fas fa-trash"></i>
                <span className="hidden md:inline">清空对比</span>
              </button>
            </div>
          </div>
        </div>

        <section className="mb-4 md:mb-6 lg:mb-8 animate-slide-up">
          <div className="bg-white rounded-xl shadow-card p-3 md:p-4 lg:p-6">
            <h2 className="text-lg md:text-xl font-semibold text-text-primary mb-3 md:mb-4">选择车型</h2>
            
            <div className="mb-4 md:mb-6">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="搜索车型名称..." 
                  value={modelSearchKeyword}
                  onChange={handleModelSearchChange}
                  className="w-full pl-10 pr-4 py-2 md:py-3 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
                <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary"></i>
              </div>
            </div>

            <div className="mb-4 md:mb-6">
              <h3 className="text-base md:text-lg font-medium text-text-primary mb-3">推荐车型</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
                {recommendedModels.map(model => renderModelCard(model, false))}
              </div>
            </div>

            <div>
              <h3 className="text-base md:text-lg font-medium text-text-primary mb-3">
                已选车型 (<span>{selectedModels.length}</span>/4)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                {selectedModels.map(model => renderModelCard(model, true))}
                
                {Array.from({ length: 4 - selectedModels.length }).map((_, index) => (
                  <div key={`empty-${index}`} className="border-2 border-dashed border-border-light rounded-lg p-6 text-center text-text-secondary">
                    <i className="fas fa-plus text-3xl mb-2"></i>
                    <p>点击添加车型</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {selectedModels.length >= 2 && (
          <section className="mb-4 md:mb-6 lg:mb-8 animate-slide-up">
            <div className="bg-white rounded-xl shadow-card p-3 md:p-4 lg:p-6">
              <h2 className="text-lg md:text-xl font-semibold text-text-primary mb-3 md:mb-4">对比结果</h2>
              {renderComparisonTable()}
            </div>
          </section>
        )}
      </div>
      
      <ConfirmDialog {...confirmState} />
      <Toast {...toast} onClose={hideToast} />
    </div>
  );
};

export default ComparePage;