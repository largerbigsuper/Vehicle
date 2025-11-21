"""
品牌业务逻辑层
"""
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession

from ..core.exceptions import ResourceNotFoundException, BusinessException
from ..core.error_codes import ErrorCode
from ..repositories.brand import BrandRepository
from ..schemas.brand import BrandCreate, BrandUpdate, BrandResponse, BrandListResponse
from ..models.brand import Brand
from .base import BusinessService

class BrandService(BusinessService[Brand]):
    """品牌服务类"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(db)
        self._repository = BrandRepository(db)
    
    def get_repository(self):
        return self._repository
    
    async def create_brand(self, brand_data: BrandCreate) -> BrandResponse:
        """创建品牌"""
        # 检查品牌名称是否已存在
        existing_brand = await self._repository.get_by_name(brand_data.name)
        if existing_brand:
            raise BusinessException(ErrorCode.DUPLICATE_ENTRY, "品牌名称已存在")
        
        # 创建品牌
        brand = await self._repository.create(brand_data)
        return BrandResponse.model_validate(brand)
    
    async def get_brand(self, brand_id: int) -> BrandResponse:
        """获取品牌详情"""
        brand = await self._repository.get_by_id(brand_id)
        if not brand:
            raise ResourceNotFoundException("品牌", brand_id)
        return BrandResponse.model_validate(brand)
    
    async def update_brand(self, brand_id: int, brand_data: BrandUpdate) -> BrandResponse:
        """更新品牌"""
        brand = await self._repository.get_by_id(brand_id)
        if not brand:
            raise ResourceNotFoundException("品牌", brand_id)
        
        # 如果更新名称，检查是否重复
        if brand_data.name and brand_data.name != brand.name:
            existing_brand = await self._repository.get_by_name(brand_data.name)
            if existing_brand:
                raise BusinessException(ErrorCode.DUPLICATE_ENTRY, "品牌名称已存在")
        
        # 更新品牌
        updated_brand = await self._repository.update(brand_id, brand_data)
        return BrandResponse.model_validate(updated_brand)
    
    async def delete_brand(self, brand_id: int) -> bool:
        """删除品牌"""
        brand = await self._repository.get_by_id(brand_id)
        if not brand:
            raise ResourceNotFoundException("品牌", brand_id)
        
        return await self._repository.delete(brand_id)
    
    async def get_brands(self, 
                        page: int = 1, 
                        page_size: int = 20,
                        keyword: Optional[str] = None,
                        country: Optional[str] = None,
                        is_active: Optional[bool] = None) -> BrandListResponse:
        """获取品牌列表"""
        skip = (page - 1) * page_size
        
        brands, total = await self._repository.search_brands(
            keyword=keyword,
            country=country,
            is_active=is_active,
            skip=skip,
            limit=page_size
        )
        
        total_pages = (total + page_size - 1) // page_size
        
        return BrandListResponse(
            items=[BrandResponse.model_validate(brand) for brand in brands],
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages
        )
    
    async def get_active_brands(self, page: int = 1, page_size: int = 100) -> BrandListResponse:
        """获取启用的品牌列表"""
        return await self.get_brands(page=page, page_size=page_size, is_active=True)
    
    async def toggle_brand_status(self, brand_id: int) -> BrandResponse:
        """切换品牌状态"""
        brand = await self._repository.toggle_active_status(brand_id)
        if not brand:
            raise ResourceNotFoundException("品牌", brand_id)
        return BrandResponse.model_validate(brand)
    
    async def update_brand_sort_order(self, brand_id: int, sort_order: int) -> BrandResponse:
        """更新品牌排序"""
        brand = await self._repository.update_sort_order(brand_id, sort_order)
        if not brand:
            raise ResourceNotFoundException("品牌", brand_id)
        return BrandResponse.model_validate(brand)