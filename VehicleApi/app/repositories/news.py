from sqlalchemy.ext.asyncio import AsyncSession
from .article import ArticleRepository
from ..models.article import Article

class NewsRepository(ArticleRepository):
    """新闻仓储"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(db, 'news')
    
    async def get_articles_paginated(self, skip: int = 0, limit: int = 20, category: str = None, sort_by: str = "date"):
        """分页获取新闻列表"""
        return await super().get_articles_paginated(skip=skip, limit=limit, category=category, sort_by=sort_by)