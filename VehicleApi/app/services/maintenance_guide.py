from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException
from .base import BusinessService
from ..repositories.maintenance_guide import MaintenanceGuideRepository
from ..schemas import MaintenanceGuideResponse, PaginatedResponse
from ..models import Article

class MaintenanceGuideService(BusinessService[Article]):
    def __init__(self, db: AsyncSession):
        super().__init__(db)
        self._repository = MaintenanceGuideRepository(db)

    def get_repository(self):
        return self._repository

    async def get_guides_list(
        self,
        *,
        category: Optional[str] = None,
        page: int = 1,
        size: int = 20,
        sort_by: str = "date"
    ) -> dict:
        if category:
            guides = await self._repository.get_by_category(category, (page-1)*size, size)
            total = await self._repository.count({"category": category})
        else:
            guides = await self._repository.get_all((page-1)*size, size)
            total = await self._repository.count()
        
        return {
            "items": [MaintenanceGuideResponse.model_validate(guide).model_dump() for guide in guides],
            "total": total,
            "page": page,
            "size": size
        }

    async def get_guide_by_id(self, *, guide_id: int) -> MaintenanceGuideResponse:
        guide = await self._repository.get_by_id(guide_id)
        if not guide:
            raise HTTPException(status_code=404, detail="Maintenance guide not found")
        
        # 增加浏览量
        await self._repository.increment_views(guide_id)
        return guide

    async def search_guides(
        self,
        *,
        query: str,
        category: Optional[str] = None,
        page: int = 1,
        size: int = 20
    ) -> dict:
        guides = await self._repository.search_by_keyword(query, (page-1)*size, size)
        total = len(guides)
        
        return {
            "items": [MaintenanceGuideResponse.model_validate(guide).model_dump() for guide in guides],
            "total": total,
            "page": page,
            "size": size
        }