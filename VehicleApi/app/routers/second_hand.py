from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from sqlalchemy import or_, desc, and_, select, func
from typing import List, Optional
from ..database import get_async_db
from ..models import SecondHandVehicle, VehicleModel
from ..schemas.second_hand_vehicle import SecondHandVehicleCreate, SecondHandVehicleResponse
from ..schemas.responses import SuccessResponse, PaginatedResponse
from ..auth import get_current_user
from ..core.response_wrapper import api_response, paginated_api_response

router = APIRouter(prefix="/second-hand")

@router.get("/", response_model=PaginatedResponse[SecondHandVehicleResponse])
@paginated_api_response("获取二手车列表成功")
async def get_second_hand_vehicles(
    request: Request,
    brand: Optional[str] = Query(None),
    min_price: Optional[float] = Query(None),
    max_price: Optional[float] = Query(None),
    min_year: Optional[int] = Query(None),
    max_year: Optional[int] = Query(None),
    max_mileage: Optional[int] = Query(None),
    condition: Optional[str] = Query(None),
    location: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_async_db)
):
    query = select(SecondHandVehicle).options(selectinload(SecondHandVehicle.model))
    
    # 只显示已发布的车辆
    query = query.where(SecondHandVehicle.status == "published")
    
    # 应用筛选条件
    if brand:
        query = query.join(VehicleModel).where(VehicleModel.brand.ilike(f"%{brand}%"))
    
    if min_price:
        query = query.where(SecondHandVehicle.price >= min_price)
    if max_price:
        query = query.where(SecondHandVehicle.price <= max_price)
    
    if min_year:
        query = query.where(SecondHandVehicle.year >= min_year)
    if max_year:
        query = query.where(SecondHandVehicle.year <= max_year)
    
    if max_mileage:
        query = query.where(SecondHandVehicle.mileage <= max_mileage)
    
    if condition:
        query = query.where(SecondHandVehicle.condition == condition)
    
    if location:
        query = query.where(SecondHandVehicle.location.ilike(f"%{location}%"))
    
    query = query.order_by(desc(SecondHandVehicle.created_at))
    
    # 获取总数
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar()
    
    # 获取分页数据
    vehicles_result = await db.execute(query.offset((page - 1) * size).limit(size))
    vehicles = vehicles_result.scalars().all()
    
    return {
        "items": [SecondHandVehicleResponse.model_validate(v).model_dump() for v in vehicles],
        "total": total,
        "page": page,
        "size": size
    }

@router.get("/{vehicle_id}", response_model=SuccessResponse[SecondHandVehicleResponse])
@api_response("获取二手车详情成功")
async def get_second_hand_vehicle(
    vehicle_id: int, 
    request: Request,
    db: AsyncSession = Depends(get_async_db)
):
    result = await db.execute(
        select(SecondHandVehicle).options(selectinload(SecondHandVehicle.model)).where(
            SecondHandVehicle.second_hand_id == vehicle_id
        )
    )
    vehicle = result.scalar_one_or_none()
    
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    
    return vehicle

@router.post("/", response_model=SuccessResponse[SecondHandVehicleResponse])
@api_response("发布二手车成功")
async def create_second_hand_vehicle(
    vehicle: SecondHandVehicleCreate,
    request: Request,
    db: AsyncSession = Depends(get_async_db),
    current_user = Depends(get_current_user)
):
    # 验证车型是否存在
    result = await db.execute(select(VehicleModel).where(VehicleModel.model_id == vehicle.model_id))
    model = result.scalar_one_or_none()
    if not model:
        raise HTTPException(status_code=404, detail="Vehicle model not found")
    
    db_vehicle = SecondHandVehicle(
        **vehicle.model_dump(),
        user_id=current_user.id,
        status="pending"  # 待审核
    )
    db.add(db_vehicle)
    await db.commit()
    await db.refresh(db_vehicle)
    
    return db_vehicle

@router.get("/my/", response_model=PaginatedResponse[SecondHandVehicleResponse])
@paginated_api_response("获取我的二手车成功")
async def get_my_second_hand_vehicles(
    request: Request,
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_async_db),
    current_user = Depends(get_current_user)
):
    query = select(SecondHandVehicle).options(selectinload(SecondHandVehicle.model)).where(
        SecondHandVehicle.user_id == current_user.id
    ).order_by(desc(SecondHandVehicle.created_at))
    
    # 获取总数
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar()
    
    # 获取分页数据
    vehicles_result = await db.execute(query.offset((page - 1) * size).limit(size))
    vehicles = vehicles_result.scalars().all()
    
    return {
        "items": [SecondHandVehicleResponse.model_validate(v).model_dump() for v in vehicles],
        "total": total,
        "page": page,
        "size": size
    }

@router.put("/{vehicle_id}/status", response_model=SuccessResponse[None])
@api_response("更新车辆状态成功")
async def update_vehicle_status(
    vehicle_id: int,
    status: str,
    request: Request,
    db: AsyncSession = Depends(get_async_db),
    current_user = Depends(get_current_user)
):
    result = await db.execute(
        select(SecondHandVehicle).where(SecondHandVehicle.second_hand_id == vehicle_id)
    )
    vehicle = result.scalar_one_or_none()
    
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    
    # 只有车主或管理员可以修改状态
    if vehicle.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    valid_statuses = ["pending", "published", "sold", "removed"]
    if status not in valid_statuses:
        raise HTTPException(status_code=400, detail="Invalid status")
    
    vehicle.status = status
    await db.commit()
    
    return None  # 装饰器会处理消息