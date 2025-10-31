import pytest
from httpx import AsyncClient
from app.main import app

@pytest.mark.asyncio
async def test_get_news_list():
    """测试获取新闻列表"""
    async with AsyncClient(app=app, base_url="http://test") as ac:
        response = await ac.get("/news/")
    
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert "total" in data
    assert "page" in data
    assert "size" in data

@pytest.mark.asyncio
async def test_search_news():
    """测试搜索新闻"""
    async with AsyncClient(app=app, base_url="http://test") as ac:
        response = await ac.get("/news/search/?q=电动车")
    
    assert response.status_code == 200
    data = response.json()
    assert "items" in data