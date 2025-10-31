from .article import ArticleBase, ArticleCreate as BaseArticleCreate, ArticleUpdate, ArticleResponse
from pydantic import BaseModel, ConfigDict
from typing import List, Optional

class NewsBase(ArticleBase):
    model_config = ConfigDict(protected_namespaces=())
    
    related_model_ids: Optional[List[int]] = []
    
    def __init__(self, **data):
        data['article_type'] = 'news'
        super().__init__(**data)

class NewsCreate(BaseArticleCreate):
    model_config = ConfigDict(protected_namespaces=())
    
    related_model_ids: Optional[List[int]] = []
    
    def __init__(self, **data):
        data['article_type'] = 'news'
        super().__init__(**data)

class NewsUpdate(ArticleUpdate):
    related_model_ids: Optional[List[int]] = None

class NewsResponse(ArticleResponse):
    related_model_ids: Optional[List[int]] = []