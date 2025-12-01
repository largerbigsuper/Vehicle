from fastapi import APIRouter, Depends, Request

from ...core.dependencies import (
    get_user_service,
    get_vehicle_service,
    get_article_service,
    get_brand_service
)
from ...services.user import UserService
from ...services.vehicle import VehicleService
from ...services.article import ArticleService
from ...services.brand import BrandService
from ...core.handlers.response_wrapper import api_response
from ...core.responses import SuccessResponse

router = APIRouter(prefix="/stats", tags=["统计"])

@router.get("/users/count", response_model=SuccessResponse[dict])
@api_response("获取用户统计成功")
async def get_users_count(
    request: Request,
    service: UserService = Depends(get_user_service)
):
    """获取用户总数"""
    count = await service.get_count()
    return {"count": count}

@router.get("/vehicles/count", response_model=SuccessResponse[dict])
@api_response("获取车辆统计成功")
async def get_vehicles_count(
    request: Request,
    service: VehicleService = Depends(get_vehicle_service)
):
    """获取车辆总数"""
    count = await service.get_count()
    return {"count": count}

@router.get("/articles/count", response_model=SuccessResponse[dict])
@api_response("获取文章统计成功")
async def get_articles_count(
    request: Request,
    service: ArticleService = Depends(get_article_service)
):
    """获取文章总数"""
    count = await service.get_count()
    return {"count": count}

@router.get("/brands/count", response_model=SuccessResponse[dict])
@api_response("获取品牌统计成功")
async def get_brands_count(
    request: Request,
    service: BrandService = Depends(get_brand_service)
):
    """获取品牌总数"""
    count = await service.get_count()
    return {"count": count}