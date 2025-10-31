from sqlalchemy.ext.asyncio import AsyncSession
from .article import ArticleRepository
from ..models.article import Article

class NewsRepository(ArticleRepository):
    """新闻仓储"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(db, 'news')