from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException
from .base import BusinessService
from ..repositories.modification_knowledge import ModificationKnowledgeRepository
from ..schemas import ModificationKnowledgeResponse, PaginatedResponse
from ..models import Article

class ModificationKnowledgeService(BusinessService[Article]):
    def __init__(self, db: AsyncSession):
        super().__init__(db)
        self._repository = ModificationKnowledgeRepository(db)

    def get_repository(self):
        return self._repository

    async def get_knowledge_paginated(
        self,
        page: int = 1,
        size: int = 20,
        category: Optional[str] = None,
        sort_by: str = "date"
    ):
        """分页获取改装知识列表"""
        skip = (page - 1) * size
        return await self._repository.get_articles_paginated(
            skip=skip,
            limit=size,
            category=category,
            sort_by=sort_by
        )
    
    async def get_knowledge_list(
        self,
        *,
        category: Optional[str] = None,
        page: int = 1,
        size: int = 20,
        sort_by: str = "date"
    ) -> dict:
        if category:
            items = await self._repository.get_by_category(category, (page-1)*size, size)
            total = await self._repository.count({"category": category})
        else:
            items = await self._repository.get_all((page-1)*size, size)
            total = await self._repository.count()
        
        return {
            "items": [ModificationKnowledgeResponse.model_validate(item).model_dump() for item in items],
            "total": total,
            "page": page,
            "size": size
        }

    async def get_knowledge_by_id(self, *, mod_id: int) -> ModificationKnowledgeResponse:
        knowledge = await self._repository.get_by_id(mod_id)
        if not knowledge:
            raise HTTPException(status_code=404, detail="Modification knowledge not found")
        
        # 增加浏览量
        await self._repository.increment_views(mod_id)
        return knowledge

    async def search_knowledge(
        self,
        *,
        query: str,
        category: Optional[str] = None,
        page: int = 1,
        size: int = 20
    ) -> dict:
        items = await self._repository.search_by_keyword(query, (page-1)*size, size)
        total = len(items)
        
        return {
            "items": [ModificationKnowledgeResponse.model_validate(item).model_dump() for item in items],
            "total": total,
            "page": page,
            "size": size
        }