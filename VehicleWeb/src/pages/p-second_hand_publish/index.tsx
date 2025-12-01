

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import Toast from '../../components/Toast';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';
import styles from './styles.module.css';

interface UploadedImage {
  id: string;
  src: string;
  name: string;
}

interface FormData {
  brand: string;
  model: string;
  purchaseYear: string;
  mileage: string;
  price: string;
  condition: string;
  contactInfo: string;
  region: string;
}

const SecondHandPublishPage: React.FC = () => {
  const navigate = useNavigate();
  const imageInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState<FormData>({
    brand: '',
    model: '',
    purchaseYear: '',
    mileage: '',
    price: '',
    condition: '',
    contactInfo: '',
    region: ''
  });

  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [touchedFields, setTouchedFields] = useState<Set<keyof FormData>>(new Set());
  const { toast, showToast, hideToast } = useToast();
  const { confirmState, confirm } = useConfirm();

  useEffect(() => {
    const originalTitle = document.title;
    document.title = '发布二手车 - 懂摩帝';
    return () => { document.title = originalTitle; };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCloseModal();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [formData, uploadedImages]);

  const handleCloseModal = async () => {
    const hasContent = Object.values(formData).some(value => value.trim() !== '') || uploadedImages.length > 0;
    
    if (hasContent) {
      const confirmed = await confirm({
        title: '确认关闭',
        message: '您有未保存的内容，确定要关闭吗？',
        confirmText: '关闭',
        cancelText: '取消',
        type: 'warning'
      });
      
      if (confirmed) {
        navigate('/second-hand');
      }
    } else {
      navigate('/second-hand');
    }
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      handleCloseModal();
    }
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    if (touchedFields.has(field) && value.trim()) {
      setTouchedFields(prev => {
        const newSet = new Set(prev);
        newSet.delete(field);
        return newSet;
      });
    }
  };

  const handleInputBlur = (field: keyof FormData) => {
    if (!formData[field].trim()) {
      setTouchedFields(prev => new Set(prev).add(field));
    }
  };

  const handleUploadAreaClick = () => {
    imageInputRef.current?.click();
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    handleImageFiles(files);
  };

  const handleImageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    handleImageFiles(files);
    if (imageInputRef.current) {
      imageInputRef.current.value = '';
    }
  };

  const handleImageFiles = (files: File[]) => {
    if (uploadedImages.length + files.length > 6) {
      showToast('最多只能上传6张图片', 'error');
      return;
    }

    files.forEach(file => {
      if (!file.type.startsWith('image/')) {
        showToast('请选择图片文件', 'error');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        showToast('图片大小不能超过5MB', 'error');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          addImagePreview(e.target.result as string, file.name);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const addImagePreview = (src: string, name: string) => {
    const imageId = 'img_' + Date.now();
    const newImage: UploadedImage = { id: imageId, src: src, name: name };
    setUploadedImages(prev => [...prev, newImage]);
  };

  const removeImage = (imageId: string) => {
    setUploadedImages(prev => prev.filter(img => img.id !== imageId));
  };

  const validateForm = (): boolean => {
    const requiredFields: Array<{ field: keyof FormData; name: string }> = [
      { field: 'brand', name: '车辆品牌' },
      { field: 'model', name: '车辆型号' },
      { field: 'purchaseYear', name: '购买年份' },
      { field: 'mileage', name: '行驶里程' },
      { field: 'price', name: '期望售价' },
      { field: 'condition', name: '车辆状况描述' },
      { field: 'contactInfo', name: '联系电话' },
      { field: 'region', name: '所在地区' }
    ];

    for (const { field, name } of requiredFields) {
      if (!formData[field].trim()) {
        showToast(`请填写${name}`, 'error');
        setTouchedFields(prev => new Set(prev).add(field));
        return false;
      }
    }

    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phoneRegex.test(formData.contactInfo)) {
      showToast('请输入正确的手机号码', 'error');
      setTouchedFields(prev => new Set(prev).add('contactInfo'));
      return false;
    }

    if (uploadedImages.length === 0) {
      showToast('请至少上传一张车辆图片', 'error');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    // 模拟提交过程
    setTimeout(() => {
      setIsSubmitting(false);
      setShowSuccessModal(true);
      showToast('🎉 发布成功', 'success');
    }, 2000);
  };

  const handleSuccessConfirm = () => {
    navigate('/second-hand');
  };

  return (
    <Layout>
      {/* 模态弹窗背景 */}
      <div 
        className={`fixed inset-0 ${styles.modalBackdrop} z-50 flex items-center justify-center p-4 animate-fade-in`}
        onClick={handleBackdropClick}
      >
        {/* 模态弹窗主体 */}
        <div className="bg-white rounded-2xl shadow-modal w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-slide-up">
          {/* 弹窗头部 */}
          <div className="flex items-center justify-between p-6 border-b border-border-light">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary bg-opacity-10 rounded-lg flex items-center justify-center">
                <i className="fas fa-plus text-primary"></i>
              </div>
              <h2 className="text-xl font-bold text-text-primary">发布二手车</h2>
            </div>
            <button 
              onClick={handleCloseModal}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <i className="fas fa-times text-text-secondary"></i>
            </button>
          </div>

          {/* 弹窗内容 */}
          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* 车辆基本信息 */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-text-primary mb-4">车辆基本信息</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label htmlFor="vehicle-brand" className="block text-sm font-medium text-text-primary">
                      车辆品牌 <span className="text-danger">*</span>
                    </label>
                    <select 
                      id="vehicle-brand" 
                      value={formData.brand}
                      onChange={(e) => handleInputChange('brand', e.target.value)}
                      onBlur={() => handleInputBlur('brand')}
                      className={`w-full px-4 py-3 border rounded-lg ${styles.formInputFocus} ${
                        touchedFields.has('brand') ? 'border-danger' : 'border-border-light'
                      }`}
                      required
                    >
                      <option value="">请选择品牌</option>
                      <option value="小牛电动">小牛电动</option>
                      <option value="雅迪">雅迪</option>
                      <option value="九号">九号</option>
                      <option value="爱玛">爱玛</option>
                      <option value="台铃">台铃</option>
                      <option value="新日">新日</option>
                      <option value="绿源">绿源</option>
                      <option value="其他">其他</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="vehicle-model" className="block text-sm font-medium text-text-primary">
                      车辆型号 <span className="text-danger">*</span>
                    </label>
                    <input 
                      type="text" 
                      id="vehicle-model"
                      value={formData.model}
                      onChange={(e) => handleInputChange('model', e.target.value)}
                      onBlur={() => handleInputBlur('model')}
                      className={`w-full px-4 py-3 border rounded-lg ${styles.formInputFocus} ${
                        touchedFields.has('model') ? 'border-danger' : 'border-border-light'
                      }`}
                      placeholder="例如：NQi、冠能3 S9等" 
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label htmlFor="purchase-year" className="block text-sm font-medium text-text-primary">
                      购买年份 <span className="text-danger">*</span>
                    </label>
                    <select 
                      id="purchase-year"
                      value={formData.purchaseYear}
                      onChange={(e) => handleInputChange('purchaseYear', e.target.value)}
                      onBlur={() => handleInputBlur('purchaseYear')}
                      className={`w-full px-4 py-3 border rounded-lg ${styles.formInputFocus} ${
                        touchedFields.has('purchaseYear') ? 'border-danger' : 'border-border-light'
                      }`}
                      required
                    >
                      <option value="">请选择年份</option>
                      <option value="2024">2024年</option>
                      <option value="2023">2023年</option>
                      <option value="2022">2022年</option>
                      <option value="2021">2021年</option>
                      <option value="2020">2020年</option>
                      <option value="2019">2019年</option>
                      <option value="2018">2018年</option>
                      <option value="2017">2017年</option>
                      <option value="2016">2016年</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="vehicle-mileage" className="block text-sm font-medium text-text-primary">
                      行驶里程（公里） <span className="text-danger">*</span>
                    </label>
                    <div className="relative">
                      <input 
                        type="number" 
                        id="vehicle-mileage"
                        value={formData.mileage}
                        onChange={(e) => handleInputChange('mileage', e.target.value)}
                        onBlur={() => handleInputBlur('mileage')}
                        className={`w-full px-4 py-3 pr-12 border rounded-lg ${styles.formInputFocus} ${
                          touchedFields.has('mileage') ? 'border-danger' : 'border-border-light'
                        }`}
                        placeholder="请输入里程数" 
                        min="0" 
                        required
                      />
                      <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-text-secondary text-sm">km</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="vehicle-price" className="block text-sm font-medium text-text-primary">
                      期望售价（元） <span className="text-danger">*</span>
                    </label>
                    <div className="relative">
                      <input 
                        type="number" 
                        id="vehicle-price"
                        value={formData.price}
                        onChange={(e) => handleInputChange('price', e.target.value)}
                        onBlur={() => handleInputBlur('price')}
                        className={`w-full px-4 py-3 pr-12 border rounded-lg ${styles.formInputFocus} ${
                          touchedFields.has('price') ? 'border-danger' : 'border-border-light'
                        }`}
                        placeholder="请输入售价" 
                        min="0" 
                        required
                      />
                      <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-text-secondary text-sm">¥</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="vehicle-condition" className="block text-sm font-medium text-text-primary">
                    车辆状况描述 <span className="text-danger">*</span>
                  </label>
                  <textarea 
                    id="vehicle-condition"
                    value={formData.condition}
                    onChange={(e) => handleInputChange('condition', e.target.value)}
                    onBlur={() => handleInputBlur('condition')}
                    rows={4}
                    className={`w-full px-4 py-3 border rounded-lg ${styles.formInputFocus} resize-none ${
                      touchedFields.has('condition') ? 'border-danger' : 'border-border-light'
                    }`}
                    placeholder="请详细描述车辆状况，如外观、性能、维修记录等" 
                    required
                  />
                  <p className="text-xs text-text-secondary">建议详细描述，有助于更快出售</p>
                </div>
              </div>

              {/* 图片上传 */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-text-primary mb-4">车辆图片</h3>
                
                <div 
                  onClick={handleUploadAreaClick}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`${styles.uploadArea} ${isDragOver ? styles.uploadAreaDragover : ''} rounded-lg p-8 text-center cursor-pointer`}
                >
                  <input 
                    ref={imageInputRef}
                    type="file" 
                    accept="image/*" 
                    multiple 
                    onChange={handleImageInputChange}
                    className="hidden"
                  />
                  <div className="space-y-3">
                    <div className="w-16 h-16 bg-primary bg-opacity-10 rounded-full flex items-center justify-center mx-auto">
                      <i className="fas fa-cloud-upload-alt text-primary text-2xl"></i>
                    </div>
                    <div>
                      <p className="text-text-primary font-medium">点击上传图片</p>
                      <p className="text-text-secondary text-sm">支持 JPG、PNG 格式，最多上传6张，单张不超过5MB</p>
                    </div>
                  </div>
                </div>

                {/* 图片预览区域 */}
                {uploadedImages.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {uploadedImages.map((image) => (
                      <div key={image.id} className={styles.imagePreview}>
                        <img src={image.src} alt={image.name} className="w-full h-32 object-cover rounded-lg" />
                        <button 
                          type="button"
                          onClick={() => removeImage(image.id)}
                          className={styles.imagePreviewRemoveBtn}
                        >
                          <i className="fas fa-times"></i>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 联系方式 */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-text-primary mb-4">联系方式</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label htmlFor="contact-phone" className="block text-sm font-medium text-text-primary">
                      联系电话 <span className="text-danger">*</span>
                    </label>
                    <input 
                      type="tel" 
                      id="contact-phone"
                      value={formData.contactInfo}
                      onChange={(e) => handleInputChange('contactInfo', e.target.value)}
                      onBlur={() => handleInputBlur('contactInfo')}
                      className={`w-full px-4 py-3 border rounded-lg ${styles.formInputFocus} ${
                        touchedFields.has('contactInfo') ? 'border-danger' : 'border-border-light'
                      }`}
                      placeholder="请输入手机号码" 
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="contact-region" className="block text-sm font-medium text-text-primary">
                      所在地区 <span className="text-danger">*</span>
                    </label>
                    <select 
                      id="contact-region"
                      value={formData.region}
                      onChange={(e) => handleInputChange('region', e.target.value)}
                      onBlur={() => handleInputBlur('region')}
                      className={`w-full px-4 py-3 border rounded-lg ${styles.formInputFocus} ${
                        touchedFields.has('region') ? 'border-danger' : 'border-border-light'
                      }`}
                      required
                    >
                      <option value="">请选择地区</option>
                      <option value="北京">北京</option>
                      <option value="上海">上海</option>
                      <option value="广州">广州</option>
                      <option value="深圳">深圳</option>
                      <option value="杭州">杭州</option>
                      <option value="成都">成都</option>
                      <option value="武汉">武汉</option>
                      <option value="南京">南京</option>
                      <option value="西安">西安</option>
                      <option value="重庆">重庆</option>
                      <option value="其他">其他</option>
                    </select>
                  </div>
                </div>
              </div>
            </form>
          </div>

          {/* 弹窗底部 */}
          <div className="flex items-center justify-end space-x-4 p-6 border-t border-border-light bg-gray-50 rounded-b-2xl">
            <button 
              type="button"
              onClick={handleCloseModal}
              className="px-6 py-3 border border-border-light text-text-secondary rounded-lg hover:bg-gray-100 transition-colors"
            >
              取消
            </button>
            <button 
              type="submit" 
              form="publish-form"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-8 py-3 bg-primary text-white rounded-lg hover:bg-secondary transition-colors font-medium disabled:opacity-50"
            >
              <span>{isSubmitting ? '发布中...' : '发布车辆'}</span>
              {isSubmitting && <i className="fas fa-spinner fa-spin ml-2"></i>}
            </button>
          </div>
        </div>
      </div>

      {/* 成功提示弹窗 */}
      {showSuccessModal && (
        <div className={`fixed inset-0 ${styles.modalBackdrop} z-60 flex items-center justify-center p-4`}>
          <div className="bg-white rounded-2xl shadow-modal w-full max-w-md p-6 animate-slide-up">
            <div className="text-center">
              <div className="w-16 h-16 bg-success bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-check text-success text-2xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-text-primary mb-2">发布成功</h3>
              <p className="text-text-secondary mb-6">您的二手车信息已提交，我们将在24小时内审核完成并上线展示。</p>
              <button 
                onClick={handleSuccessConfirm}
                className="w-full px-6 py-3 bg-primary text-white rounded-lg hover:bg-secondary transition-colors"
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}
      
      <Toast {...toast} onClose={hideToast} />
      <ConfirmDialog {...confirmState} />
    </Layout>
  );
};

export default SecondHandPublishPage;

