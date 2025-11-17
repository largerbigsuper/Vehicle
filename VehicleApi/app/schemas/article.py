# 标准库
from typing import List, Optional
from datetime import datetime

# 第三方库
from pydantic import BaseModel, ConfigDict

class ArticleBase(BaseModel):
    model_config = ConfigDict(protected_namespaces=())
    
    title: str
    content: str
    author: str
    article_type: str  # news, maintenance, modification
    category: str
    tags: Optional[List[str]] = []
    image_urls: Optional[List[str]] = []
    video_urls: Optional[List[str]] = []

class ArticleCreate(ArticleBase):
    pass

class ArticleUpdate(BaseModel):
    model_config = ConfigDict(protected_namespaces=())
    
    title: Optional[str] = None
    content: Optional[str] = None
    author: Optional[str] = None
    category: Optional[str] = None
    tags: Optional[List[str]] = None
    image_urls: Optional[List[str]] = None
    video_urls: Optional[List[str]] = None

class ArticleResponse(ArticleBase):
    model_config = ConfigDict(from_attributes=True, protected_namespaces=())
    
    id: int
    views: int
    created_at: datetime
    updated_at: datetime