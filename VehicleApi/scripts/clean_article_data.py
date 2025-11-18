"""
清理文章数据脚本
"""
import asyncio
import sys
import os

# 添加项目根目录到Python路径
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import select, delete
from app.database import get_async_db
from app.models.article import Article

async def clean_article_data():
    """清理所有文章数据"""
    print("开始清理文章数据...")
    
    async for db in get_async_db():
        try:
            # 查询现有文章数量
            result = await db.execute(select(Article))
            existing_articles = result.scalars().all()
            
            if not existing_articles:
                print("数据库中没有文章数据，无需清理")
                return
            
            print(f"发现 {len(existing_articles)} 篇文章，开始删除...")
            
            # 删除所有文章
            await db.execute(delete(Article))
            await db.commit()
            
            print("文章数据清理完成！")
                
        except Exception as e:
            await db.rollback()
            print(f"清理文章数据失败: {str(e)}")
            raise
        finally:
            break

if __name__ == "__main__":
    asyncio.run(clean_article_data())