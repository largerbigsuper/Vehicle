from typing import List, Optional, Dict, Any
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_, func, and_, desc, asc, text
from sqlalchemy.orm import selectinload
from .base import BaseRepository
from ..models.vehicle import Vehicle
from ..schemas.vehicle import VehicleSearchParams

class VehicleRepository(BaseRepository[Vehicle]):
    """车型仓储"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(db, Vehicle)
    
    async def get_by_id(self, vehicle_id: str, include_deleted: bool = False) -> Optional[Vehicle]:
        """根据ID获取车型"""
        query = select(Vehicle).where(Vehicle.id == vehicle_id)
        if not include_deleted:
            query = query.where(Vehicle.is_deleted == False)
        
        result = await self.db.execute(query)
        return result.scalar_one_or_none()
    
    async def get_published_by_id(self, vehicle_id: str) -> Optional[Vehicle]:
        """获取已发布的车型"""
        result = await self.db.execute(
            select(Vehicle).where(
                Vehicle.id == vehicle_id,
                Vehicle.is_deleted == False,
                Vehicle.publish_status == "published"
            )
        )
        return result.scalar_one_or_none()
    
    async def search_vehicles(self, params: VehicleSearchParams, include_deleted: bool = False) -> List[Vehicle]:
        """搜索车型"""
        query = select(Vehicle)
        
        # 基础过滤条件
        conditions = []
        if not include_deleted:
            conditions.append(Vehicle.is_deleted == False)
        
        # 关键词搜索
        if params.keyword:
            keyword_condition = or_(
                Vehicle.brand.contains(params.keyword),
                Vehicle.model_name.contains(params.keyword),
                Vehicle.description.contains(params.keyword),
                Vehicle.subtitle.contains(params.keyword)
            )
            conditions.append(keyword_condition)
        
        # 品牌过滤
        if params.brand:
            conditions.append(Vehicle.brand.ilike(f"%{params.brand}%"))
        
        # 类型过滤
        if params.type:
            conditions.append(Vehicle.type == params.type)
        
        # 分类过滤
        if params.category:
            conditions.append(Vehicle.category == params.category)
        
        # 状态过滤
        if params.status:
            conditions.append(Vehicle.status == params.status)
        
        if params.publish_status:
            conditions.append(Vehicle.publish_status == params.publish_status)
        
        # 置顶和推荐过滤
        if params.is_top is not None:
            conditions.append(Vehicle.is_top == params.is_top)
        
        if params.is_recommended is not None:
            conditions.append(Vehicle.is_recommended == params.is_recommended)
        
        # 应用过滤条件
        if conditions:
            query = query.where(and_(*conditions))
        
        # 排序
        if params.order_by:
            order_column = getattr(Vehicle, params.order_by, None)
            if order_column:
                if params.order_desc:
                    query = query.order_by(desc(order_column))
                else:
                    query = query.order_by(asc(order_column))
        
        # 分页
        query = query.offset(params.skip).limit(params.limit)
        
        result = await self.db.execute(query)
        return result.scalars().all()
    
    async def count_vehicles(self, params: VehicleSearchParams, include_deleted: bool = False) -> int:
        """统计车型数量"""
        query = select(func.count(Vehicle.id))
        
        # 基础过滤条件
        conditions = []
        if not include_deleted:
            conditions.append(Vehicle.is_deleted == False)
        
        # 关键词搜索
        if params.keyword:
            keyword_condition = or_(
                Vehicle.brand.contains(params.keyword),
                Vehicle.model_name.contains(params.keyword),
                Vehicle.description.contains(params.keyword),
                Vehicle.subtitle.contains(params.keyword)
            )
            conditions.append(keyword_condition)
        
        # 其他过滤条件（复用搜索逻辑）
        if params.brand:
            conditions.append(Vehicle.brand.ilike(f"%{params.brand}%"))
        
        if params.type:
            conditions.append(Vehicle.type == params.type)
        
        if params.category:
            conditions.append(Vehicle.category == params.category)
        
        if params.status:
            conditions.append(Vehicle.status == params.status)
        
        if params.publish_status:
            conditions.append(Vehicle.publish_status == params.publish_status)
        
        if params.is_top is not None:
            conditions.append(Vehicle.is_top == params.is_top)
        
        if params.is_recommended is not None:
            conditions.append(Vehicle.is_recommended == params.is_recommended)
        
        # 应用过滤条件
        if conditions:
            query = query.where(and_(*conditions))
        
        result = await self.db.execute(query)
        return result.scalar() or 0
    
    async def get_by_brand_and_model(self, brand: str, model_name: str, include_deleted: bool = False) -> Optional[Vehicle]:
        """根据品牌和型号获取车型"""
        query = select(Vehicle).where(
            Vehicle.brand == brand,
            Vehicle.model_name == model_name
        )
        if not include_deleted:
            query = query.where(Vehicle.is_deleted == False)
        
        result = await self.db.execute(query)
        return result.scalar_one_or_none()
    
    async def get_recommended_vehicles(self, limit: int = 10) -> List[Vehicle]:
        """获取推荐车型"""
        now = datetime.utcnow()
        result = await self.db.execute(
            select(Vehicle)
            .where(
                Vehicle.is_deleted == False,
                Vehicle.publish_status == "published",
                Vehicle.is_recommended == True,
                or_(
                    Vehicle.recommend_start_time.is_(None),
                    Vehicle.recommend_start_time <= now
                ),
                or_(
                    Vehicle.recommend_end_time.is_(None),
                    Vehicle.recommend_end_time >= now
                )
            )
            .order_by(desc(Vehicle.sort_order), desc(Vehicle.created_at))
            .limit(limit)
        )
        return result.scalars().all()
    
    async def get_top_vehicles(self, limit: int = 10) -> List[Vehicle]:
        """获取置顶车型"""
        result = await self.db.execute(
            select(Vehicle)
            .where(
                Vehicle.is_deleted == False,
                Vehicle.publish_status == "published",
                Vehicle.is_top == True
            )
            .order_by(desc(Vehicle.sort_order), desc(Vehicle.created_at))
            .limit(limit)
        )
        return result.scalars().all()
    
    async def get_popular_vehicles(self, limit: int = 10) -> List[Vehicle]:
        """获取热门车型（按浏览量排序）"""
        result = await self.db.execute(
            select(Vehicle)
            .where(
                Vehicle.is_deleted == False,
                Vehicle.publish_status == "published"
            )
            .order_by(desc(Vehicle.view_count), desc(Vehicle.like_count))
            .limit(limit)
        )
        return result.scalars().all()
    
    async def increment_view_count(self, vehicle_id: str) -> bool:
        """增加浏览次数"""
        result = await self.db.execute(
            text("UPDATE vehicles SET view_count = view_count + 1 WHERE id = :vehicle_id AND is_deleted = 0"),
            {"vehicle_id": vehicle_id}
        )
        await self.db.commit()
        return result.rowcount > 0
    
    async def increment_like_count(self, vehicle_id: str) -> bool:
        """增加点赞次数"""
        result = await self.db.execute(
            text("UPDATE vehicles SET like_count = like_count + 1 WHERE id = :vehicle_id AND is_deleted = 0"),
            {"vehicle_id": vehicle_id}
        )
        await self.db.commit()
        return result.rowcount > 0
    
    async def increment_share_count(self, vehicle_id: str) -> bool:
        """增加分享次数"""
        result = await self.db.execute(
            text("UPDATE vehicles SET share_count = share_count + 1 WHERE id = :vehicle_id AND is_deleted = 0"),
            {"vehicle_id": vehicle_id}
        )
        await self.db.commit()
        return result.rowcount > 0
    
    async def increment_favorite_count(self, vehicle_id: str) -> bool:
        """增加收藏次数"""
        result = await self.db.execute(
            text("UPDATE vehicles SET favorite_count = favorite_count + 1 WHERE id = :vehicle_id AND is_deleted = 0"),
            {"vehicle_id": vehicle_id}
        )
        await self.db.commit()
        return result.rowcount > 0
    
    async def soft_delete(self, vehicle_id: str) -> bool:
        """软删除车型"""
        vehicle = await self.get_by_id(vehicle_id)
        if not vehicle:
            return False
        
        vehicle.is_deleted = True
        vehicle.deleted_at = datetime.utcnow()
        await self.db.commit()
        return True
    
    async def restore(self, vehicle_id: str) -> bool:
        """恢复删除的车型"""
        vehicle = await self.get_by_id(vehicle_id, include_deleted=True)
        if not vehicle:
            return False
        
        vehicle.is_deleted = False
        vehicle.deleted_at = None
        await self.db.commit()
        return True
    
    async def get_brands(self) -> List[str]:
        """获取所有品牌"""
        result = await self.db.execute(
            select(Vehicle.brand)
            .where(Vehicle.is_deleted == False)
            .distinct()
            .order_by(Vehicle.brand)
        )
        return [row[0] for row in result.fetchall()]
    
    async def get_categories(self) -> List[str]:
        """获取所有分类"""
        result = await self.db.execute(
            select(Vehicle.category)
            .where(Vehicle.is_deleted == False)
            .distinct()
            .order_by(Vehicle.category)
        )
        return [row[0] for row in result.fetchall()]
    
    async def get_vehicle_stats(self, vehicle_id: str) -> Optional[Dict[str, Any]]:
        """获取车型统计信息"""
        result = await self.db.execute(
            select(
                Vehicle.view_count,
                Vehicle.share_count,
                Vehicle.like_count,
                Vehicle.comment_count,
                Vehicle.favorite_count
            ).where(
                Vehicle.id == vehicle_id,
                Vehicle.is_deleted == False
            )
        )
        row = result.first()
        if row:
            return {
                "view_count": row[0],
                "share_count": row[1],
                "like_count": row[2],
                "comment_count": row[3],
                "favorite_count": row[4]
            }
        return None