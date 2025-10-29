

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './styles.module.css';

interface Model {
  id: string;
  brand: string;
  name: string;
  price: number;
  motorPower: number;
  batteryCapacity: number;
  range: number;
  weight: number;
  length: number;
  width: number;
  height: number;
  image: string;
  description: string;
}

const ComparePage: React.FC = () => {
  const navigate = useNavigate();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [selectedModels, setSelectedModels] = useState<Model[]>([]);
  const [filteredModels, setFilteredModels] = useState<Model[]>([]);
  const [modelSearchKeyword, setModelSearchKeyword] = useState('');
  const [globalSearchKeyword, setGlobalSearchKeyword] = useState('');

  // 模拟车型数据
  const allModels: Model[] = [
    {
      id: 'model1',
      brand: '小牛电动',
      name: '小牛电动NQi',
      price: 3299,
      motorPower: 750,
      batteryCapacity: 60,
      range: 80,
      weight: 55,
      length: 1780,
      width: 680,
      height: 1050,
      image: 'https://s.coze.cn/image/u_xUfwr97Gw/',
      description: '都市通勤首选，时尚设计与实用功能的完美结合'
    },
    {
      id: 'model2',
      brand: '雅迪',
      name: '雅迪冠能3 S9',
      price: 4599,
      motorPower: 1200,
      batteryCapacity: 72,
      range: 150,
      weight: 65,
      length: 1850,
      width: 700,
      height: 1100,
      image: 'https://s.coze.cn/image/irtM2jtrl20/',
      description: '长续航旗舰车型，搭载最新TTFAR 8级增程系统'
    },
    {
      id: 'model3',
      brand: '九号',
      name: '九号E系列',
      price: 5199,
      motorPower: 1500,
      batteryCapacity: 80,
      range: 120,
      weight: 70,
      length: 1900,
      width: 720,
      height: 1150,
      image: 'https://s.coze.cn/image/1ctkOub5oAg/',
      description: '智能科技先锋，支持APP控制和多种智能功能'
    },
    {
      id: 'model4',
      brand: '爱玛',
      name: '爱玛指挥官2024',
      price: 3899,
      motorPower: 1000,
      batteryCapacity: 65,
      range: 100,
      weight: 60,
      length: 1820,
      width: 690,
      height: 1080,
      image: 'https://s.coze.cn/image/Ck1jYa07e78/',
      description: '豪华舒适体验，注重骑行舒适性和安全性'
    },
    {
      id: 'model5',
      brand: '台铃',
      name: '台铃标兵A8',
      price: 3699,
      motorPower: 1100,
      batteryCapacity: 68,
      range: 130,
      weight: 62,
      length: 1800,
      width: 685,
      height: 1070,
      image: 'https://s.coze.cn/image/9HdJ1TuyREI/',
      description: '均衡性能表现，适合各种路况的全能车型'
    },
    {
      id: 'model6',
      brand: '绿源',
      name: '绿源液冷电机版',
      price: 3499,
      motorPower: 900,
      batteryCapacity: 62,
      range: 95,
      weight: 58,
      length: 1790,
      width: 680,
      height: 1060,
      image: 'https://s.coze.cn/image/qfueOFIMDnU/',
      description: '液冷电机技术，提供更稳定的动力输出'
    }
  ];

  // 设置页面标题
  useEffect(() => {
    const originalTitle = document.title;
    document.title = '产品对比 - 懂摩帝';
    return () => { document.title = originalTitle; };
  }, []);

  // 初始化过滤车型
  useEffect(() => {
    setFilteredModels([...allModels]);
  }, []);

  // 处理侧边栏切换
  const handleSidebarToggle = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  // 处理全局搜索
  const handleGlobalSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const keyword = globalSearchKeyword.trim();
      if (keyword) {
        navigate(`/search-result?q=${encodeURIComponent(keyword)}`);
      }
    }
  };

  // 处理车型搜索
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

  // 添加车型到对比
  const handleAddModel = (modelId: string) => {
    if (selectedModels.length >= 4) {
      alert('最多只能选择4款车型进行对比');
      return;
    }

    const model = allModels.find(m => m.id === modelId);
    if (model && !selectedModels.some(m => m.id === modelId)) {
      setSelectedModels([...selectedModels, model]);
    }
  };

  // 从对比中移除车型
  const handleRemoveModel = (modelId: string) => {
    setSelectedModels(selectedModels.filter(m => m.id !== modelId));
  };

  // 清空对比
  const handleClearComparison = () => {
    if (selectedModels.length > 0) {
      if (confirm('确定要清空所有对比车型吗？')) {
        setSelectedModels([]);
      }
    }
  };

  // 重新对比
  const handleCompareAgain = () => {
    setSelectedModels([]);
  };

  // 导出报告
  const handleExportReport = () => {
    if (selectedModels.length < 2) {
      alert('请至少选择2款车型进行对比');
      return;
    }
    exportComparison();
  };

  const handleExportPdf = () => {
    exportComparison();
  };

  const exportComparison = () => {
    console.log('导出对比报告功能需要第三方库支持');
    alert('导出功能正在开发中，敬请期待！');
  };

  // 跳转到车型详情页
  const handleModelCardClick = (modelId: string) => {
    navigate(`/detail?modelId=${modelId}`);
  };

  // 渲染车型卡片
  const renderModelCard = (model: Model, isSelected: boolean) => (
    <div 
      key={model.id}
      className={`${styles.modelCard} bg-white rounded-lg border ${isSelected ? styles.selectedModel : 'border-border-light'} p-4 cursor-pointer`}
      onClick={() => handleModelCardClick(model.id)}
    >
      <div className="flex items-center space-x-3 mb-3">
        <img 
          src={model.image} 
          alt={model.name} 
          className="w-12 h-12 object-cover rounded-lg" 
          data-category="交通工具"
        />
        <div>
          <h4 className="font-semibold text-text-primary">{model.name}</h4>
          <p className="text-sm text-text-secondary">{model.brand}</p>
        </div>
      </div>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-text-secondary">价格</span>
          <span className="font-medium text-primary">¥{model.price}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-text-secondary">续航</span>
          <span className="text-text-primary">{model.range}km</span>
        </div>
        <div className="flex justify-between">
          <span className="text-text-secondary">电机</span>
          <span className="text-text-primary">{model.motorPower}W</span>
        </div>
      </div>
      <div className="mt-4">
        <button 
          className={`${isSelected ? styles.removeButton : styles.addButton} w-full py-2 px-4 border rounded-lg text-sm font-medium transition-colors`}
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

  // 渲染对比表格
  const renderComparisonTable = () => {
    const parameters = [
      { label: '品牌', key: 'brand' as keyof Model },
      { label: '价格', key: 'price' as keyof Model, format: (v: number) => `¥${v}` },
      { label: '电机功率', key: 'motorPower' as keyof Model, format: (v: number) => `${v}W` },
      { label: '电池容量', key: 'batteryCapacity' as keyof Model, format: (v: number) => `${v}Ah` },
      { label: '续航里程', key: 'range' as keyof Model, format: (v: number) => `${v}km` },
      { label: '整车重量', key: 'weight' as keyof Model, format: (v: number) => `${v}kg` },
      { 
        label: '车身尺寸', 
        key: 'dimensions' as const, 
        format: (model: Model) => `${model.length}x${model.width}x${model.height}mm` 
      },
      { label: '简介', key: 'description' as keyof Model }
    ];

    return (
      <div className={styles.comparisonTable}>
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="text-left p-4 bg-bg-secondary font-semibold text-text-primary">参数</th>
              {selectedModels.map((model) => (
                <th key={model.id} className="text-left p-4 bg-bg-secondary font-semibold text-text-primary">
                  <div className="flex items-center space-x-2">
                    <img 
                      src={model.image} 
                      alt={model.name} 
                      className="w-8 h-8 object-cover rounded" 
                      data-category="交通工具"
                    />
                    <span>{model.name}</span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {parameters.map((param, index) => (
              <tr key={index} className="border-t border-border-light hover:bg-bg-secondary">
                <td className="p-4 font-medium text-text-primary">{param.label}</td>
                {selectedModels.map((model) => (
                  <td key={model.id} className="p-4 text-text-primary">
                    {param.key === 'dimensions' 
                      ? param.format(model)
                      : param.format 
                        ? param.format(model[param.key])
                        : model[param.key]
                    }
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  // 获取推荐车型（排除已选车型）
  const recommendedModels = filteredModels.filter(model => 
    !selectedModels.some(selected => selected.id === model.id)
  );

  return (
    <div className={styles.pageWrapper}>
      {/* 顶部导航栏 */}
      <header className="fixed top-0 left-0 right-0 bg-white border-b border-border-light z-50 h-16">
        <div className="flex items-center justify-between h-full px-4">
          {/* 左侧：Logo和菜单切换 */}
          <div className="flex items-center space-x-4">
            <button 
              onClick={handleSidebarToggle}
              className="p-2 rounded-lg hover:bg-gray-100 lg:hidden"
            >
              <i className="fas fa-bars text-gray-600"></i>
            </button>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
                <i className="fas fa-motorcycle text-white text-sm"></i>
              </div>
              <span className="text-xl font-bold text-text-primary">懂摩帝</span>
            </div>
          </div>
          
          {/* 中间：主导航菜单 */}
          <nav className="hidden lg:flex items-center space-x-8">
            <Link to="/home" className="text-text-secondary hover:text-primary py-1 transition-colors">首页</Link>
            <Link to="/news" className="text-text-secondary hover:text-primary py-1 transition-colors">新车资讯</Link>
            <Link to="/second-hand" className="text-text-secondary hover:text-primary py-1 transition-colors">二手车</Link>
            <Link to="/modification" className="text-text-secondary hover:text-primary py-1 transition-colors">改装知识</Link>
            <Link to="/compare" className="text-primary font-medium border-b-2 border-primary py-1">产品对比</Link>
            <Link to="/maintenance" className="text-text-secondary hover:text-primary py-1 transition-colors">使用维护</Link>
            <Link to="/database" className="text-text-secondary hover:text-primary py-1 transition-colors">车型数据库</Link>
            <Link to="/brand" className="text-text-secondary hover:text-primary py-1 transition-colors">品牌管理</Link>
          </nav>
          
          {/* 右侧：搜索、通知、用户 */}
          <div className="flex items-center space-x-4">
            <div className="relative hidden md:block">
              <input 
                type="text" 
                placeholder="搜索车型、资讯..." 
                value={globalSearchKeyword}
                onChange={(e) => setGlobalSearchKeyword(e.target.value)}
                onKeyPress={handleGlobalSearchKeyPress}
                className="w-64 pl-10 pr-4 py-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary"></i>
            </div>
            <button className="relative p-2 rounded-lg hover:bg-gray-100">
              <i className="fas fa-bell text-gray-600"></i>
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-danger rounded-full"></span>
            </button>
            <div className="relative">
              <button className="flex items-center space-x-2 p-1 rounded-lg hover:bg-gray-100">
                <img 
                  src="https://s.coze.cn/image/_4Itzs2k2m8/" 
                  alt="用户头像" 
                  className="w-8 h-8 rounded-full" 
                  data-category="人物"
                />
                <span className="hidden md:block text-sm text-text-primary">张小明</span>
                <i className="fas fa-chevron-down text-xs text-text-secondary"></i>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 左侧菜单 */}
      <aside className={`fixed left-0 top-16 bottom-0 bg-white border-r border-border-light z-40 ${isSidebarCollapsed ? styles.sidebarCollapsed : styles.sidebarExpanded} transition-all duration-300`}>
        <div className="p-4">
          <nav className="space-y-2">
            <Link to="/home" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-home w-5"></i>
              <span className={isSidebarCollapsed ? 'hidden' : 'block'}>首页</span>
            </Link>
            <Link to="/news" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-newspaper w-5"></i>
              <span className={isSidebarCollapsed ? 'hidden' : 'block'}>新车资讯</span>
            </Link>
            <Link to="/second-hand" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-handshake w-5"></i>
              <span className={isSidebarCollapsed ? 'hidden' : 'block'}>二手车</span>
            </Link>
            <Link to="/modification" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-tools w-5"></i>
              <span className={isSidebarCollapsed ? 'hidden' : 'block'}>改装知识</span>
            </Link>
            <Link to="/compare" className="flex items-center space-x-3 px-3 py-2 rounded-lg bg-primary text-white">
              <i className="fas fa-balance-scale w-5"></i>
              <span className={isSidebarCollapsed ? 'hidden' : 'block'}>产品对比</span>
            </Link>
            <Link to="/maintenance" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-wrench w-5"></i>
              <span className={isSidebarCollapsed ? 'hidden' : 'block'}>使用维护</span>
            </Link>
            <Link to="/database" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-database w-5"></i>
              <span className={isSidebarCollapsed ? 'hidden' : 'block'}>车型数据库</span>
            </Link>
            <Link to="/brand" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-building w-5"></i>
              <span className={isSidebarCollapsed ? 'hidden' : 'block'}>品牌管理</span>
            </Link>
            <Link to="/user-center" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-text-secondary hover:bg-gray-100 hover:text-primary transition-colors">
              <i className="fas fa-user w-5"></i>
              <span className={isSidebarCollapsed ? 'hidden' : 'block'}>个人中心</span>
            </Link>
          </nav>
        </div>
      </aside>

      {/* 主内容区 */}
      <main className={`${isSidebarCollapsed ? 'ml-14' : 'ml-60'} mt-16 p-6 transition-all duration-300`}>
        {/* 页面头部 */}
        <section className="mb-8 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-text-primary mb-2">产品对比</h1>
              <nav className="text-sm text-text-secondary">
                <Link to="/home" className="hover:text-primary">首页</Link>
                <span className="mx-2">/</span>
                <span className="text-text-primary">产品对比</span>
              </nav>
            </div>
            <div className="flex space-x-4">
              <button 
                onClick={handleClearComparison}
                className="px-4 py-2 border border-border-light text-text-secondary rounded-lg hover:bg-gray-50 transition-colors"
              >
                <i className="fas fa-trash mr-2"></i>清空对比
              </button>
              <button 
                onClick={handleExportReport}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-secondary transition-colors"
              >
                <i className="fas fa-download mr-2"></i>导出报告
              </button>
            </div>
          </div>
        </section>

        {/* 车型选择区 */}
        <section className="mb-8 animate-slide-up">
          <div className="bg-white rounded-xl shadow-card p-6">
            <h2 className="text-xl font-semibold text-text-primary mb-4">选择车型</h2>
            
            {/* 搜索框 */}
            <div className="mb-6">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="搜索车型名称..." 
                  value={modelSearchKeyword}
                  onChange={handleModelSearchChange}
                  className="w-full pl-10 pr-4 py-3 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
                <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary"></i>
              </div>
            </div>

            {/* 已选车型 */}
            <div className="mb-6">
              <h3 className="text-lg font-medium text-text-primary mb-3">
                已选车型 (<span>{selectedModels.length}</span>/4)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {selectedModels.map(model => renderModelCard(model, true))}
                
                {/* 添加空占位符 */}
                {Array.from({ length: 4 - selectedModels.length }).map((_, index) => (
                  <div key={`empty-${index}`} className="border-2 border-dashed border-border-light rounded-lg p-6 text-center text-text-secondary">
                    <i className="fas fa-plus text-3xl mb-2"></i>
                    <p>点击添加车型</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 推荐车型 */}
            <div>
              <h3 className="text-lg font-medium text-text-primary mb-3">推荐车型</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {recommendedModels.map(model => renderModelCard(model, false))}
              </div>
            </div>
          </div>
        </section>

        {/* 对比结果展示区 */}
        {selectedModels.length >= 2 && (
          <section className="mb-8 animate-slide-up">
            <div className="bg-white rounded-xl shadow-card p-6">
              <h2 className="text-xl font-semibold text-text-primary mb-4">对比结果</h2>
              {renderComparisonTable()}
            </div>
          </section>
        )}

        {/* 操作区域 */}
        {selectedModels.length >= 2 && (
          <section className="mb-8 animate-slide-up">
            <div className="bg-white rounded-xl shadow-card p-6">
              <div className="flex items-center justify-between">
                <div className="text-text-secondary">
                  <i className="fas fa-info-circle mr-2"></i>
                  对比结果已准备就绪，您可以导出为PDF格式保存
                </div>
                <div className="flex space-x-4">
                  <button 
                    onClick={handleCompareAgain}
                    className="px-6 py-3 border border-border-light text-text-secondary rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <i className="fas fa-redo mr-2"></i>重新对比
                  </button>
                  <button 
                    onClick={handleExportPdf}
                    className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-secondary transition-colors"
                  >
                    <i className="fas fa-file-pdf mr-2"></i>导出PDF
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default ComparePage;

