"""
文章业务逻辑层
"""
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession

from ..core.exceptions import ResourceNotFoundException
from ..repositories.article import ArticleRepository
from ..schemas.article import (
    ArticleCreate, ArticleUpdate, ArticleResponse, ArticleListResponse,
    ArticleStatusUpdate, ArticlePublish, ArticleStatsResponse
)
from datetime import datetime
from ..models.article import Article
from .base import BusinessService

class ArticleService(BusinessService[Article]):
    """文章服务类"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(db)
        self._repository = ArticleRepository(db)
    
    def get_repository(self):
        return self._repository
    
    async def create_article(self, article_data: ArticleCreate) -> ArticleResponse:
        """创建文章"""
        article = await self._repository.create(article_data)
        return ArticleResponse.model_validate(article)
    
    async def get_article(self, article_id: str, increment_views: bool = True) -> ArticleResponse:
        """获取文章详情"""
        article = await self._repository.get_by_id(article_id)
        if not article:
            raise ResourceNotFoundException("文章", article_id)
        
        if increment_views:
            await self._repository.increment_view_count(article_id)
            # 重新获取更新后的文章
            article = await self._repository.get_by_id(article_id)
        
        return ArticleResponse.model_validate(article)
    
    async def update_article(self, article_id: str, article_data: ArticleUpdate) -> ArticleResponse:
        """更新文章"""
        article = await self._repository.update(article_id, article_data)
        if not article:
            raise ResourceNotFoundException("文章", article_id)
        return ArticleResponse.model_validate(article)
    
    async def delete_article(self, article_id: str) -> bool:
        """软删除文章"""
        success = await self._repository.soft_delete(article_id)
        if not success:
            raise ResourceNotFoundException("文章", article_id)
        return success
    
    async def get_articles(
        self,
        page: int = 1,
        page_size: int = 20,
        article_type: Optional[str] = None,
        category: Optional[str] = None,
        keyword: Optional[str] = None,
        sort_by: Optional[str] = None
    ) -> ArticleListResponse:
        """获取文章列表"""
        skip = (page - 1) * page_size
        
        articles, total = await self._repository.get_articles(
            article_type=article_type,
            category=category,
            keyword=keyword,
            skip=skip,
            limit=page_size,
            sort_by=sort_by
        )
        
        total_pages = (total + page_size - 1) // page_size
        
        return ArticleListResponse(
            items=[ArticleResponse.model_validate(article) for article in articles],
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages
        )
    
    async def get_news(
        self,
        page: int = 1,
        page_size: int = 20,
        category: Optional[str] = None,
        keyword: Optional[str] = None,
        sort_by: Optional[str] = None
    ) -> ArticleListResponse:
        """获取新闻列表"""
        return await self.get_articles(
            page=page,
            page_size=page_size,
            article_type="news",
            category=category,
            keyword=keyword,
            sort_by=sort_by
        )
    
    async def get_maintenance_articles(
        self,
        page: int = 1,
        page_size: int = 20,
        category: Optional[str] = None,
        keyword: Optional[str] = None,
        sort_by: Optional[str] = None
    ) -> ArticleListResponse:
        """获取维护指南列表"""
        return await self.get_articles(
            page=page,
            page_size=page_size,
            article_type="maintenance",
            category=category,
            keyword=keyword,
            sort_by=sort_by
        )
    
    async def get_modification_articles(
        self,
        page: int = 1,
        page_size: int = 20,
        category: Optional[str] = None,
        keyword: Optional[str] = None,
        sort_by: Optional[str] = None
    ) -> ArticleListResponse:
        """获取改装知识列表"""
        return await self.get_articles(
            page=page,
            page_size=page_size,
            article_type="modification",
            category=category,
            keyword=keyword,
            sort_by=sort_by
        )
    
    async def update_article_status(
        self, 
        article_id: str, 
        status_data: ArticleStatusUpdate, 
        auditor: str
    ) -> ArticleResponse:
        """更新文章状态"""
        # 添加审核信息
        update_data = status_data.model_dump(exclude_unset=True)
        if status_data.audit_status:
            update_data['auditor'] = auditor
            update_data['audited_at'] = datetime.utcnow()
        
        article = await self._repository.update_status(article_id, update_data)
        if not article:
            raise ResourceNotFoundException("文章", article_id)
        return ArticleResponse.model_validate(article)
    
    async def publish_article(self, article_id: str, publish_data: ArticlePublish) -> ArticleResponse:
        """发布文章"""
        update_data = {
            'publish_status': 'published',
            'published_at': publish_data.published_at or datetime.utcnow()
        }
        
        article = await self._repository.update_status(article_id, update_data)
        if not article:
            raise ResourceNotFoundException("文章", article_id)
        return ArticleResponse.model_validate(article)
    
    async def increment_view_count(self, article_id: str) -> bool:
        """增加浏览数"""
        return await self._repository.increment_view_count(article_id)
    
    async def increment_share_count(self, article_id: str) -> bool:
        """增加分享数"""
        return await self._repository.increment_share_count(article_id)
    
    async def get_article_stats(self) -> ArticleStatsResponse:
        """获取文章统计数据"""
        stats = await self._repository.get_stats()
        return ArticleStatsResponse(**stats)
    
    async def get_categories(self, article_type: Optional[str] = None) -> list[str]:
        """获取文章分类列表"""
        return await self._repository.get_categories(article_type)