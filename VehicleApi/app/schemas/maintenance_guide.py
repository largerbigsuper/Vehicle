from .article import ArticleBase, ArticleCreate as BaseArticleCreate, ArticleUpdate, ArticleResponse

class MaintenanceGuideBase(ArticleBase):
    def __init__(self, **data):
        data['article_type'] = 'maintenance'
        super().__init__(**data)

class MaintenanceGuideCreate(BaseArticleCreate):
    def __init__(self, **data):
        data['article_type'] = 'maintenance'
        super().__init__(**data)

class MaintenanceGuideUpdate(ArticleUpdate):
    pass

class MaintenanceGuideResponse(ArticleResponse):
    pass