"""
品牌管理路由
"""
from typing import Optional
from fastapi import APIRouter, Depends, Query

from ...core.auth.decorators import get_current_active_user
from ...core.handlers.response_wrapper import api_response
from ...core.dependencies import get_brand_service
from ...models.user import User
from ...schemas.brand import BrandCreate, BrandUpdate, BrandResponse, BrandListResponse
from ...core.responses import SuccessResponse
from ...services.brand import BrandService

router = APIRouter(prefix="/brands", tags=["品牌管理"])

@router.post("/", response_model=SuccessResponse[BrandResponse])
@api_response("品牌创建成功")
async def create_brand(
    brand_data: BrandCreate,
    current_user: User = Depends(get_current_active_user),
    brand_service: BrandService = Depends(get_brand_service)
):
    """创建品牌"""
    return await brand_service.create_brand(brand_data)

@router.get("/", response_model=SuccessResponse[BrandListResponse])
@api_response("获取品牌列表成功")
async def get_brands(
    page: int = Query(1, ge=1, description="页码"),
    page_size: int = Query(20, ge=1, le=100, description="每页数量"),
    keyword: Optional[str] = Query(None, description="搜索关键词"),
    country: Optional[str] = Query(None, description="品牌国家"),
    is_active: Optional[bool] = Query(None, description="是否启用"),
    brand_service: BrandService = Depends(get_brand_service)
):
    """获取品牌列表"""
    return await brand_service.get_brands(
        page=page,
        page_size=page_size,
        keyword=keyword,
        country=country,
        is_active=is_active
    )

@router.get("/active", response_model=SuccessResponse[BrandListResponse])
@api_response("获取启用品牌列表成功")
async def get_active_brands(
    page: int = Query(1, ge=1, description="页码"),
    page_size: int = Query(100, ge=1, le=100, description="每页数量"),
    brand_service: BrandService = Depends(get_brand_service)
):
    """获取启用的品牌列表"""
    return await brand_service.get_active_brands(page=page, page_size=page_size)

@router.get("/{brand_id}", response_model=SuccessResponse[BrandResponse])
@api_response("获取品牌详情成功")
async def get_brand(
    brand_id: int,
    brand_service: BrandService = Depends(get_brand_service)
):
    """获取品牌详情"""
    return await brand_service.get_brand(brand_id)

@router.put("/{brand_id}", response_model=SuccessResponse[BrandResponse])
@api_response("品牌更新成功")
async def update_brand(
    brand_id: int,
    brand_data: BrandUpdate,
    current_user: User = Depends(get_current_active_user),
    brand_service: BrandService = Depends(get_brand_service)
):
    """更新品牌"""
    return await brand_service.update_brand(brand_id, brand_data)

@router.delete("/{brand_id}", response_model=SuccessResponse[bool])
@api_response("品牌删除成功")
async def delete_brand(
    brand_id: int,
    current_user: User = Depends(get_current_active_user),
    brand_service: BrandService = Depends(get_brand_service)
):
    """删除品牌"""
    return await brand_service.delete_brand(brand_id)

@router.patch("/{brand_id}/toggle-status", response_model=SuccessResponse[BrandResponse])
@api_response("品牌状态切换成功")
async def toggle_brand_status(
    brand_id: int,
    current_user: User = Depends(get_current_active_user),
    brand_service: BrandService = Depends(get_brand_service)
):
    """切换品牌启用状态"""
    return await brand_service.toggle_brand_status(brand_id)

@router.patch("/{brand_id}/sort-order", response_model=SuccessResponse[BrandResponse])
@api_response("品牌排序更新成功")
async def update_brand_sort_order(
    brand_id: int,
    sort_order: int,
    current_user: User = Depends(get_current_active_user),
    brand_service: BrandService = Depends(get_brand_service)
):
    """更新品牌排序"""
    return await brand_service.update_brand_sort_order(brand_id, sort_order)