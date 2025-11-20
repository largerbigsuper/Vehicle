from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from .article import ArticleService
from ..schemas.article import ArticleListResponse

class MaintenanceGuideService:
    """维护指南服务 - 基于ArticleService"""
    
    def __init__(self, db: AsyncSession):
        self._article_service = ArticleService(db)
    
    async def get_guides_list(
        self,
        page: int = 1,
        page_size: int = 20,
        category: Optional[str] = None,
        keyword: Optional[str] = None
    ) -> ArticleListResponse:
        """获取维护指南列表"""
        return await self._article_service.get_maintenance_articles(
            page=page,
            page_size=page_size,
            category=category,
            keyword=keyword
        )