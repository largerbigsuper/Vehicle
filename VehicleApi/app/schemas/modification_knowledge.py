from .article import ArticleBase, ArticleCreate as BaseArticleCreate, ArticleUpdate, ArticleResponse

class ModificationKnowledgeBase(ArticleBase):
    def __init__(self, **data):
        data['article_type'] = 'modification'
        super().__init__(**data)

class ModificationKnowledgeCreate(BaseArticleCreate):
    def __init__(self, **data):
        data['article_type'] = 'modification'
        super().__init__(**data)

class ModificationKnowledgeUpdate(ArticleUpdate):
    pass

class ModificationKnowledgeResponse(ArticleResponse):
    pass