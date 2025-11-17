# 标准库
from typing import List, Optional

# 第三方库
from pydantic import BaseModel, ConfigDict

# 本地应用
from .article import ArticleBase, ArticleCreate as BaseArticleCreate, ArticleUpdate, ArticleResponse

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