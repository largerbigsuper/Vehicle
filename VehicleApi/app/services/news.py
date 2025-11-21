from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from .article import ArticleService
from ..schemas.article import ArticleListResponse

class NewsService:
    """新闻服务 - 基于ArticleService"""
    
    def __init__(self, db: AsyncSession):
        self._article_service = ArticleService(db)
    
    async def get_news_paginated(
        self,
        page: int = 1,
        size: int = 20,
        category: Optional[str] = None,
        keyword: Optional[str] = None,
        sort_by: str = "date"
    ) -> tuple:
        """分页获取新闻列表"""
        result = await self._article_service.get_news(
            page=page,
            page_size=size,
            category=category,
            keyword=keyword
        )
        return result.items, result.total