from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException
from .base import BusinessService
from ..repositories.news import NewsRepository
from ..schemas import NewsResponse, PaginatedResponse
from ..models import Article

class NewsService(BusinessService[Article]):
    def __init__(self, db: AsyncSession):
        super().__init__(db)
        self._repository = NewsRepository(db)
    
    def get_repository(self):
        """获取仓储实例"""
        return self._repository

    async def get_news_list(
        self,
        *,
        category: Optional[str] = None,
        page: int = 1,
        size: int = 20,
        sort_by: str = "date"
    ) -> dict:
        if category:
            news_items = await self._repository.get_by_category(category, (page-1)*size, size)
            total = await self._repository.count({"category": category})
        else:
            news_items = await self._repository.get_all((page-1)*size, size)
            total = await self._repository.count()
        
        return {
            "items": [NewsResponse.from_orm(item).dict() for item in news_items],
            "total": total,
            "page": page,
            "size": size
        }

    async def get_news_by_id(self, *, news_id: int) -> NewsResponse:
        news_item = await self._repository.get_by_id(news_id)
        if not news_item:
            raise HTTPException(status_code=404, detail="News not found")
        
        # 增加浏览量
        await self._repository.increment_views(news_id)
        return news_item

    async def search_news(
        self,
        *,
        query: str,
        category: Optional[str] = None,
        page: int = 1,
        size: int = 20
    ) -> dict:
        news_items = await self._repository.search_by_keyword(query, (page-1)*size, size)
        total = len(news_items)
        
        return {
            "items": [NewsResponse.from_orm(item).dict() for item in news_items],
            "total": total,
            "page": page,
            "size": size
        }

def get_news_service(db: AsyncSession) -> NewsService:
    """获取新闻服务实例"""
    return NewsService(db)