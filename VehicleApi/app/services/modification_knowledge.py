from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from .article import ArticleService
from ..schemas.article import ArticleListResponse

class ModificationKnowledgeService:
    """改装知识服务 - 基于ArticleService"""
    
    def __init__(self, db: AsyncSession):
        self._article_service = ArticleService(db)
    
    async def get_knowledge_list(
        self,
        page: int = 1,
        page_size: int = 20,
        category: Optional[str] = None,
        keyword: Optional[str] = None
    ) -> ArticleListResponse:
        """获取改装知识列表"""
        return await self._article_service.get_modification_articles(
            page=page,
            page_size=page_size,
            category=category,
            keyword=keyword
        )