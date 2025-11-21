"""
文章数据访问层
"""
from typing import List, Optional, Tuple, Dict, Any
from sqlalchemy import select, func, or_, update
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime

from ..models.article import Article
from ..schemas.article import ArticleCreate, ArticleUpdate
from .base import BaseRepository

class ArticleRepository(BaseRepository[Article]):
    """文章仓储类"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(db, Article)
    
    async def create(self, article_data: ArticleCreate) -> Article:
        """创建文章"""
        article = Article(**article_data.model_dump())
        self.db.add(article)
        await self.db.commit()
        await self.db.refresh(article)
        return article
    
    async def get_by_id(self, article_id: str) -> Optional[Article]:
        """根据ID获取文章"""
        result = await self.db.execute(
            select(Article).where(
                Article.id == article_id,
                Article.is_deleted == False
            )
        )
        return result.scalar_one_or_none()
    
    async def update(self, article_id: str, article_data: ArticleUpdate) -> Optional[Article]:
        """更新文章"""
        article = await self.get_by_id(article_id)
        if not article:
            return None
        
        update_data = article_data.model_dump(exclude_unset=True)
        update_data['updated_at'] = datetime.utcnow()
        
        for field, value in update_data.items():
            setattr(article, field, value)
        
        await self.db.commit()
        await self.db.refresh(article)
        return article
    
    async def soft_delete(self, article_id: str) -> bool:
        """软删除文章"""
        article = await self.get_by_id(article_id)
        if not article:
            return False
        
        article.is_deleted = True
        article.deleted_at = datetime.utcnow()
        await self.db.commit()
        return True
    
    async def get_articles(
        self,
        article_type: Optional[str] = None,
        category: Optional[str] = None,
        keyword: Optional[str] = None,
        skip: int = 0,
        limit: int = 20,
        sort_by: Optional[str] = None
    ) -> Tuple[List[Article], int]:
        """获取文章列表"""
        query = select(Article)
        count_query = select(func.count(Article.id))
        
        # 构建过滤条件
        conditions = [Article.is_deleted == False]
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
        
        # 排序逻辑
        if sort_by == "popularity":
            query = query.order_by(
                Article.is_top.desc(),
                Article.like_count.desc(),
                Article.view_count.desc(),
                Article.created_at.desc()
            )
        elif sort_by == "views":
            query = query.order_by(
                Article.is_top.desc(),
                Article.view_count.desc(),
                Article.created_at.desc()
            )
        else:  # 默认按时间排序 (time/latest)
            query = query.order_by(
                Article.is_top.desc(),
                Article.created_at.desc()
            )
        
        query = query.offset(skip).limit(limit)
        
        # 执行查询
        result = await self.db.execute(query)
        articles = result.scalars().all()
        
        count_result = await self.db.execute(count_query)
        total = count_result.scalar()
        
        return list(articles), total
    
    async def increment_view_count(self, article_id: str) -> bool:
        """增加文章浏览量"""
        result = await self.db.execute(
            update(Article)
            .where(Article.id == article_id, Article.is_deleted == False)
            .values(view_count=Article.view_count + 1)
        )
        await self.db.commit()
        return result.rowcount > 0
    
    async def increment_share_count(self, article_id: str) -> bool:
        """增加文章分享量"""
        result = await self.db.execute(
            update(Article)
            .where(Article.id == article_id, Article.is_deleted == False)
            .values(share_count=Article.share_count + 1)
        )
        await self.db.commit()
        return result.rowcount > 0
    
    async def update_status(self, article_id: str, status_data: Dict[str, Any]) -> Optional[Article]:
        """更新文章状态"""
        article = await self.get_by_id(article_id)
        if not article:
            return None
        
        status_data['updated_at'] = datetime.utcnow()
        for field, value in status_data.items():
            setattr(article, field, value)
        
        await self.db.commit()
        await self.db.refresh(article)
        return article
    
    async def get_stats(self) -> Dict[str, int]:
        """获取文章统计数据"""
        # 总数统计
        total_result = await self.db.execute(
            select(func.count(Article.id)).where(Article.is_deleted == False)
        )
        total_articles = total_result.scalar() or 0
        
        # 已发布数量
        published_result = await self.db.execute(
            select(func.count(Article.id)).where(
                Article.is_deleted == False,
                Article.publish_status == 'published'
            )
        )
        published_articles = published_result.scalar() or 0
        
        # 草稿数量
        draft_result = await self.db.execute(
            select(func.count(Article.id)).where(
                Article.is_deleted == False,
                Article.status == 'draft'
            )
        )
        draft_articles = draft_result.scalar() or 0
        
        # 待审核数量
        pending_result = await self.db.execute(
            select(func.count(Article.id)).where(
                Article.is_deleted == False,
                Article.audit_status == 'pending'
            )
        )
        pending_articles = pending_result.scalar() or 0
        
        # 统计数据
        stats_result = await self.db.execute(
            select(
                func.sum(Article.view_count),
                func.sum(Article.share_count),
                func.sum(Article.like_count)
            ).where(Article.is_deleted == False)
        )
        stats = stats_result.first()
        
        return {
            'total_articles': total_articles,
            'published_articles': published_articles,
            'draft_articles': draft_articles,
            'pending_articles': pending_articles,
            'total_views': stats[0] or 0,
            'total_shares': stats[1] or 0,
            'total_likes': stats[2] or 0
        }
    
    async def get_categories(self, article_type: Optional[str] = None) -> list[str]:
        """获取文章分类列表"""
        query = select(Article.category).distinct().where(Article.is_deleted == False)
        
        if article_type:
            query = query.where(Article.article_type == article_type)
        
        result = await self.db.execute(query)
        categories = [row[0] for row in result.fetchall() if row[0]]
        return sorted(categories)