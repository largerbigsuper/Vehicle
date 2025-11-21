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
    
    async def get_knowledge_paginated(
        self,
        page: int = 1,
        size: int = 20,
        category: Optional[str] = None,
        sort_by: str = "date"
    ) -> tuple:
        """分页获取改装知识"""
        result = await self._article_service.get_modification_articles(
            page=page,
            page_size=size,
            category=category
        )
        return result.items, result.total
    
    async def search_knowledge(
        self,
        keyword: str,
        page: int = 1,
        size: int = 20,
        category: Optional[str] = None
    ) -> tuple:
        """搜索改装知识"""
        result = await self._article_service.get_modification_articles(
            page=page,
            page_size=size,
            category=category,
            keyword=keyword
        )
        return result.items, result.total
    
    async def get_by_id(self, mod_id: int):
        """根据ID获取改装知识"""
        return await self._article_service.get_article_by_id(mod_id)
    
    async def create_with_validation(self, knowledge_data):
        """创建改装知识"""
        return await self._article_service.create_article(knowledge_data)