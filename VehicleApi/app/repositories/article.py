from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import desc, or_, select
from .base import BaseRepository
from ..models.article import Article

class ArticleRepository(BaseRepository[Article]):
    """文章仓储基类"""
    
    def __init__(self, db: AsyncSession, article_type: str):
        super().__init__(db, Article)
        self.article_type = article_type
    
    async def get_by_id(self, article_id: int) -> Optional[Article]:
        """根据ID获取文章"""
        result = await self.db.execute(
            select(Article).where(
                Article.id == article_id,
                Article.article_type == self.article_type
            )
        )
        return result.scalar_one_or_none()
    
    async def get_by_category(self, category: str, skip: int = 0, limit: int = 100) -> List[Article]:
        """根据分类获取文章"""
        result = await self.db.execute(
            select(Article).where(
                Article.category == category,
                Article.article_type == self.article_type
            ).order_by(desc(Article.created_at)).offset(skip).limit(limit)
        )
        return list(result.scalars().all())
    
    async def search_by_keyword(self, keyword: str, skip: int = 0, limit: int = 100) -> List[Article]:
        """关键词搜索文章"""
        result = await self.db.execute(
            select(Article).where(
                or_(
                    Article.title.contains(keyword),
                    Article.content.contains(keyword)
                ),
                Article.article_type == self.article_type
            ).order_by(desc(Article.created_at)).offset(skip).limit(limit)
        )
        return list(result.scalars().all())
    
    async def get_latest(self, limit: int = 10) -> List[Article]:
        """获取最新文章"""
        result = await self.db.execute(
            select(Article).where(
                Article.article_type == self.article_type
            ).order_by(desc(Article.created_at)).limit(limit)
        )
        return list(result.scalars().all())
    
    async def increment_views(self, article_id: int) -> bool:
        """增加浏览量"""
        article = await self.get_by_id(article_id)
        if article:
            article.views += 1
            await self.db.commit()
            return True
        return False
    
    async def get_articles_paginated(self, skip: int = 0, limit: int = 20, category: Optional[str] = None, sort_by: str = "date") -> tuple[List[Article], int]:
        """分页获取文章"""
        from sqlalchemy import func
        
        # 构建查询条件
        conditions = [Article.article_type == self.article_type]
        if category:
            conditions.append(Article.category == category)
        
        # 排序条件
        if sort_by == "views":
            order_by = desc(Article.views)
        else:  # 默认按日期排序
            order_by = desc(Article.created_at)
        
        # 获取数据
        result = await self.db.execute(
            select(Article).where(*conditions).order_by(order_by).offset(skip).limit(limit)
        )
        articles = list(result.scalars().all())
        
        # 获取总数
        count_result = await self.db.execute(
            select(func.count(Article.id)).where(*conditions)
        )
        total = count_result.scalar()
        
        return articles, total
    
    async def get_by_category_paginated(self, category: str, skip: int = 0, limit: int = 20) -> tuple[List[Article], int]:
        """按分类分页获取文章"""
        return await self.get_articles_paginated(skip=skip, limit=limit, category=category)
    
    async def search_news(self, keyword: str, skip: int = 0, limit: int = 20, category: Optional[str] = None) -> tuple[List[Article], int]:
        """搜索文章"""
        from sqlalchemy import func
        
        # 构建查询条件
        conditions = [
            Article.article_type == self.article_type,
            or_(
                Article.title.contains(keyword),
                Article.content.contains(keyword)
            )
        ]
        if category:
            conditions.append(Article.category == category)
        
        # 获取数据
        result = await self.db.execute(
            select(Article).where(*conditions).order_by(desc(Article.created_at)).offset(skip).limit(limit)
        )
        articles = list(result.scalars().all())
        
        # 获取总数
        count_result = await self.db.execute(
            select(func.count(Article.id)).where(*conditions)
        )
        total = count_result.scalar()
        
        return articles, total