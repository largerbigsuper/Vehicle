"""
文章数据访问层
"""
from typing import List, Optional, Tuple
from sqlalchemy import select, func, or_
from sqlalchemy.ext.asyncio import AsyncSession

from ..models.article import Article
from ..schemas.article import ArticleCreate, ArticleUpdate

class ArticleRepository:
    """文章仓储类"""
    
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def create(self, article_data: ArticleCreate) -> Article:
        """创建文章"""
        article = Article(**article_data.model_dump())
        self.db.add(article)
        await self.db.commit()
        await self.db.refresh(article)
        return article
    
    async def get_by_id(self, article_id: int) -> Optional[Article]:
        """根据ID获取文章"""
        result = await self.db.execute(
            select(Article).where(Article.id == article_id)
        )
        return result.scalar_one_or_none()
    
    async def update(self, article_id: int, article_data: ArticleUpdate) -> Optional[Article]:
        """更新文章"""
        article = await self.get_by_id(article_id)
        if not article:
            return None
        
        update_data = article_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(article, field, value)
        
        await self.db.commit()
        await self.db.refresh(article)
        return article
    
    async def delete(self, article_id: int) -> bool:
        """删除文章"""
        article = await self.get_by_id(article_id)
        if not article:
            return False
        
        await self.db.delete(article)
        await self.db.commit()
        return True
    
    async def get_articles(
        self,
        article_type: Optional[str] = None,
        category: Optional[str] = None,
        keyword: Optional[str] = None,
        skip: int = 0,
        limit: int = 20
    ) -> Tuple[List[Article], int]:
        """获取文章列表"""
        query = select(Article)
        count_query = select(func.count(Article.id))
        
        # 构建过滤条件
        conditions = []
        if article_type:
            conditions.append(Article.article_type == article_type)
        if category:
            conditions.append(Article.category == category)
        if keyword:
            conditions.append(
                or_(
                    Article.title.contains(keyword),
                    Article.content.contains(keyword),
                    Article.author.contains(keyword)
                )
            )
        
        if conditions:
            query = query.where(*conditions)
            count_query = count_query.where(*conditions)
        
        # 排序和分页
        query = query.order_by(Article.created_at.desc()).offset(skip).limit(limit)
        
        # 执行查询
        result = await self.db.execute(query)
        articles = result.scalars().all()
        
        count_result = await self.db.execute(count_query)
        total = count_result.scalar()
        
        return list(articles), total
    
    async def increment_views(self, article_id: int) -> bool:
        """增加文章浏览量"""
        article = await self.get_by_id(article_id)
        if not article:
            return False
        
        article.views += 1
        await self.db.commit()
        return True