from typing import Optional, List, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException
from .base import BusinessService
from ..repositories.news import NewsRepository
from ..schemas.news import NewsCreate, NewsUpdate
from ..models.article import Article

class NewsService(BusinessService[Article]):
    """新闻服务"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(db)
        self._repository = NewsRepository(db)
    
    def get_repository(self):
        """获取仓储实例"""
        return self._repository

    async def get_news_paginated(
        self,
        page: int = 1,
        size: int = 20,
        category: Optional[str] = None,
        sort_by: str = "date"
    ) -> Tuple[List[Article], int]:
        """分页获取新闻列表"""
        skip = (page - 1) * size
        return await self._repository.get_articles_paginated(
            skip=skip,
            limit=size,
            category=category,
            sort_by=sort_by
        )

    async def get_news_by_id(self, news_id: int) -> Optional[Article]:
        """根据ID获取新闻详情"""
        news_item = await self._repository.get_by_id(news_id)
        if not news_item:
            return None
        
        # 增加浏览量
        await self._repository.increment_views(news_id)
        return news_item

    async def search_news(
        self,
        keyword: str,
        page: int = 1,
        size: int = 20,
        category: Optional[str] = None
    ) -> Tuple[List[Article], int]:
        """搜索新闻"""
        skip = (page - 1) * size
        return await self._repository.search_news(
            keyword=keyword,
            skip=skip,
            limit=size,
            category=category
        )

    async def get_by_category(
        self,
        category: str,
        page: int = 1,
        size: int = 20
    ) -> Tuple[List[Article], int]:
        """按分类获取新闻"""
        skip = (page - 1) * size
        return await self._repository.get_by_category_paginated(category, skip, size)

    async def _validate_create(self, entity: Article) -> List[str]:
        """验证创建规则"""
        errors = []
        
        # 检查标题长度
        if hasattr(entity, 'title') and entity.title and len(entity.title) > 200:
            errors.append("标题长度不能超过200个字符")
        
        # 检查内容是否为空
        if hasattr(entity, 'content') and (not entity.content or len(entity.content.strip()) == 0):
            errors.append("内容不能为空")
        
        return errors

    async def _create_temp_entity(self, obj_in: NewsCreate) -> Article:
        """创建临时实体用于验证"""
        data = obj_in.model_dump(exclude={"related_model_ids"})
        return Article(**data)

    async def _create_temp_entity_for_update(self, existing: Article, obj_in: NewsUpdate) -> Article:
        """创建更新后的临时实体"""
        update_data = obj_in.model_dump(exclude_unset=True, exclude={"related_model_ids"})
        temp_entity = Article(**existing.__dict__)
        for field, value in update_data.items():
            setattr(temp_entity, field, value)
        return temp_entity