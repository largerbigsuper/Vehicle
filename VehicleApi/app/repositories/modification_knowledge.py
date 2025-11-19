from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import desc, select
from .article import ArticleRepository
from ..models.article import Article

class ModificationKnowledgeRepository(ArticleRepository):
    """改装知识仓储"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(db, 'modification')
    
    async def get_articles_paginated(self, skip: int = 0, limit: int = 20, category: str = None, sort_by: str = "date"):
        """分页获取改装知识列表"""
        return await super().get_articles_paginated(skip=skip, limit=limit, category=category, sort_by=sort_by)
    
    async def get_popular(self, limit: int = 10) -> List[Article]:
        """获取热门改装知识"""
        result = await self.db.execute(
            select(Article).where(
                Article.article_type == self.article_type
            ).order_by(desc(Article.views)).limit(limit)
        )
        return list(result.scalars().all())