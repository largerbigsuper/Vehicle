from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional
from ..database import get_async_db
from ..schemas.maintenance_guide import MaintenanceGuideCreate, MaintenanceGuideResponse
from ..schemas.responses import SuccessResponse, PaginatedResponse
from ..core.auth.decorators import require_admin
from ..services.maintenance_guide import MaintenanceGuideService
from ..core.response_wrapper import api_response, paginated_api_response

router = APIRouter(prefix="/maintenance")

@router.get("/", response_model=PaginatedResponse[MaintenanceGuideResponse])
@paginated_api_response("获取维护指南列表成功")
async def get_maintenance_guides(
    request: Request,
    category: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    sort_by: str = Query("date", regex="^(date|views)$"),
    db: AsyncSession = Depends(get_async_db)
):
    service = MaintenanceGuideService(db)
    return await service.get_guides_list(
        category=category,
        page=page,
        size=size,
        sort_by=sort_by
    )

@router.get("/{guide_id}", response_model=SuccessResponse[MaintenanceGuideResponse])
@api_response("获取维护指南详情成功")
async def get_maintenance_guide(
    guide_id: int, 
    request: Request,
    db: AsyncSession = Depends(get_async_db)
):
    service = MaintenanceGuideService(db)
    return await service.get_guide_by_id(guide_id=guide_id)

@router.post("/", response_model=SuccessResponse[MaintenanceGuideResponse])
@api_response("创建维护指南成功")
async def create_maintenance_guide(
    guide: MaintenanceGuideCreate,
    request: Request,
    db: AsyncSession = Depends(get_async_db),
    current_user = Depends(require_admin)
):
    service = MaintenanceGuideService(db)
    return await service.create(guide)

@router.get("/search/", response_model=PaginatedResponse[MaintenanceGuideResponse])
@paginated_api_response("搜索维护指南成功")
async def search_maintenance_guides(
    request: Request,
    q: str = Query(..., min_length=1),
    category: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_async_db)
):
    service = MaintenanceGuideService(db)
    return await service.search_guides(
        query=q,
        category=category,
        page=page,
        size=size
    )