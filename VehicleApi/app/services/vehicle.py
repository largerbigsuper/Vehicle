from typing import List, Optional, Dict, Any
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from ..repositories.vehicle import VehicleRepository
from ..schemas.vehicle import (
    VehicleCreate, VehicleUpdate, VehicleResponse, VehicleListResponse,
    VehicleSearchParams, VehicleStatusUpdate, VehicleStatsUpdate
)
from ..models.vehicle import Vehicle
from ..core.exceptions import NotFoundError, ValidationError, PermissionError
from .base import BaseService

class VehicleService(BaseService):
    """车型服务"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(db)
        self.repository = VehicleRepository(db)
    
    def get_repository(self):
        """获取仓储实例"""
        return self.repository
    
    async def create_vehicle(self, vehicle_data: VehicleCreate, creator: Optional[str] = None) -> VehicleResponse:
        """创建车型"""
        # 检查是否已存在相同品牌和型号的车型
        existing = await self.repository.get_by_brand_and_model(
            vehicle_data.brand, vehicle_data.model_name
        )
        if existing:
            raise ValidationError(f"车型 {vehicle_data.brand} {vehicle_data.model_name} 已存在")
        
        # 创建车型
        vehicle_dict = vehicle_data.model_dump(exclude_unset=True)
        if creator:
            vehicle_dict["creator"] = creator
        
        vehicle = Vehicle(**vehicle_dict)
        vehicle = await self.repository.create(vehicle)
        
        return VehicleResponse.model_validate(vehicle)
    
    async def get_vehicle(self, vehicle_id: str, increment_view: bool = False) -> VehicleResponse:
        """获取车型详情"""
        vehicle = await self.repository.get_by_id(vehicle_id)
        if not vehicle:
            raise NotFoundError("车型不存在")
        
        # 增加浏览次数
        if increment_view:
            await self.repository.increment_view_count(vehicle_id)
            vehicle.view_count += 1
        
        return VehicleResponse.model_validate(vehicle)
    
    async def get_published_vehicle(self, vehicle_id: str, increment_view: bool = True) -> VehicleResponse:
        """获取已发布的车型详情"""
        vehicle = await self.repository.get_published_by_id(vehicle_id)
        if not vehicle:
            raise NotFoundError("车型不存在或未发布")
        
        # 增加浏览次数
        if increment_view:
            await self.repository.increment_view_count(vehicle_id)
            vehicle.view_count += 1
        
        return VehicleResponse.model_validate(vehicle)
    
    async def update_vehicle(self, vehicle_id: str, vehicle_data: VehicleUpdate, updater: Optional[str] = None) -> VehicleResponse:
        """更新车型"""
        vehicle = await self.repository.get_by_id(vehicle_id)
        if not vehicle:
            raise NotFoundError("车型不存在")
        
        # 检查品牌和型号是否冲突
        if vehicle_data.brand or vehicle_data.model_name:
            brand = vehicle_data.brand or vehicle.brand
            model_name = vehicle_data.model_name or vehicle.model_name
            
            existing = await self.repository.get_by_brand_and_model(brand, model_name)
            if existing and existing.id != vehicle_id:
                raise ValidationError(f"车型 {brand} {model_name} 已存在")
        
        # 更新车型
        update_data = vehicle_data.model_dump(exclude_unset=True)
        vehicle = await self.repository.update(vehicle_id, update_data)
        
        return VehicleResponse.model_validate(vehicle)
    
    async def update_vehicle_status(self, vehicle_id: str, status_data: VehicleStatusUpdate, auditor: Optional[str] = None) -> VehicleResponse:
        """更新车型状态"""
        vehicle = await self.repository.get_by_id(vehicle_id)
        if not vehicle:
            raise NotFoundError("车型不存在")
        
        update_data = status_data.model_dump(exclude_unset=True)
        
        # 如果是审核操作，记录审核信息
        if status_data.audit_status and auditor:
            update_data["auditor"] = auditor
            update_data["audited_at"] = datetime.utcnow()
        
        # 如果发布，设置发布时间
        if status_data.publish_status == "published" and vehicle.publish_status != "published":
            update_data["published_at"] = datetime.utcnow()
        
        vehicle = await self.repository.update(vehicle_id, update_data)
        return VehicleResponse.model_validate(vehicle)
    
    async def delete_vehicle(self, vehicle_id: str) -> bool:
        """删除车型（软删除）"""
        success = await self.repository.soft_delete(vehicle_id)
        if not success:
            raise NotFoundError("车型不存在")
        return True
    
    async def restore_vehicle(self, vehicle_id: str) -> VehicleResponse:
        """恢复删除的车型"""
        success = await self.repository.restore(vehicle_id)
        if not success:
            raise NotFoundError("车型不存在")
        
        vehicle = await self.repository.get_by_id(vehicle_id)
        return VehicleResponse.model_validate(vehicle)
    
    async def search_vehicles(self, params: VehicleSearchParams, include_deleted: bool = False) -> Dict[str, Any]:
        """搜索车型"""
        vehicles = await self.repository.search_vehicles(params, include_deleted)
        total = await self.repository.count_vehicles(params, include_deleted)
        
        return {
            "items": [VehicleListResponse.model_validate(v) for v in vehicles],
            "total": total,
            "skip": params.skip,
            "limit": params.limit,
            "has_more": params.skip + len(vehicles) < total
        }
    
    async def get_published_vehicles(self, skip: int = 0, limit: int = 20, **filters) -> Dict[str, Any]:
        """获取已发布的车型列表"""
        params = VehicleSearchParams(
            skip=skip,
            limit=limit,
            publish_status="published",
            **filters
        )
        return await self.search_vehicles(params)
    
    async def get_recommended_vehicles(self, limit: int = 10) -> List[VehicleListResponse]:
        """获取推荐车型"""
        vehicles = await self.repository.get_recommended_vehicles(limit)
        return [VehicleListResponse.model_validate(v) for v in vehicles]
    
    async def get_top_vehicles(self, limit: int = 10) -> List[VehicleListResponse]:
        """获取置顶车型"""
        vehicles = await self.repository.get_top_vehicles(limit)
        return [VehicleListResponse.model_validate(v) for v in vehicles]
    
    async def get_popular_vehicles(self, limit: int = 10) -> List[VehicleListResponse]:
        """获取热门车型"""
        vehicles = await self.repository.get_popular_vehicles(limit)
        return [VehicleListResponse.model_validate(v) for v in vehicles]
    
    async def increment_like(self, vehicle_id: str) -> Dict[str, Any]:
        """点赞车型"""
        success = await self.repository.increment_like_count(vehicle_id)
        if not success:
            raise NotFoundError("车型不存在")
        
        stats = await self.repository.get_vehicle_stats(vehicle_id)
        return stats or {}
    
    async def increment_share(self, vehicle_id: str) -> Dict[str, Any]:
        """分享车型"""
        success = await self.repository.increment_share_count(vehicle_id)
        if not success:
            raise NotFoundError("车型不存在")
        
        stats = await self.repository.get_vehicle_stats(vehicle_id)
        return stats or {}
    
    async def increment_favorite(self, vehicle_id: str) -> Dict[str, Any]:
        """收藏车型"""
        success = await self.repository.increment_favorite_count(vehicle_id)
        if not success:
            raise NotFoundError("车型不存在")
        
        stats = await self.repository.get_vehicle_stats(vehicle_id)
        return stats or {}
    
    async def update_stats(self, vehicle_id: str, stats_data: VehicleStatsUpdate) -> Dict[str, Any]:
        """更新统计数据"""
        vehicle = await self.repository.get_by_id(vehicle_id)
        if not vehicle:
            raise NotFoundError("车型不存在")
        
        update_data = stats_data.model_dump(exclude_unset=True)
        await self.repository.update(vehicle_id, update_data)
        
        stats = await self.repository.get_vehicle_stats(vehicle_id)
        return stats or {}
    
    async def get_brands(self) -> List[str]:
        """获取所有品牌"""
        return await self.repository.get_brands()
    
    async def get_categories(self) -> List[str]:
        """获取所有分类"""
        return await self.repository.get_categories()
    
    async def get_vehicle_stats(self, vehicle_id: str) -> Dict[str, Any]:
        """获取车型统计信息"""
        stats = await self.repository.get_vehicle_stats(vehicle_id)
        if not stats:
            raise NotFoundError("车型不存在")
        return stats
    
    async def publish_vehicle(self, vehicle_id: str, publisher: Optional[str] = None) -> VehicleResponse:
        """发布车型"""
        status_data = VehicleStatusUpdate(
            status="published",
            publish_status="published",
            audit_status="approved"
        )
        return await self.update_vehicle_status(vehicle_id, status_data, publisher)
    
    async def unpublish_vehicle(self, vehicle_id: str, operator: Optional[str] = None) -> VehicleResponse:
        """下架车型"""
        status_data = VehicleStatusUpdate(
            publish_status="archived"
        )
        return await self.update_vehicle_status(vehicle_id, status_data, operator)
    
    async def approve_vehicle(self, vehicle_id: str, auditor: str, reason: Optional[str] = None) -> VehicleResponse:
        """审核通过车型"""
        status_data = VehicleStatusUpdate(
            audit_status="approved",
            audit_reason=reason
        )
        return await self.update_vehicle_status(vehicle_id, status_data, auditor)
    
    async def reject_vehicle(self, vehicle_id: str, auditor: str, reason: str) -> VehicleResponse:
        """审核拒绝车型"""
        status_data = VehicleStatusUpdate(
            audit_status="rejected",
            audit_reason=reason
        )
        return await self.update_vehicle_status(vehicle_id, status_data, auditor)