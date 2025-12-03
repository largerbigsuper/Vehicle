"""
初始化新闻数据脚本
"""
import asyncio
import sys
import os
from datetime import datetime

# 添加项目根目录到Python路径
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import select, delete
from app.database import get_async_db
from app.models.article import Article

# 新闻初始数据
NEWS_DATA = [
    {
        "title": "2024年电动车市场趋势分析：智能化成为主流",
        "content": """随着科技的不断发展，2024年电动车市场呈现出全新的发展趋势。智能化功能已经成为消费者选择电动车的重要考量因素。

主要趋势包括：
1. 智能互联：支持手机APP远程控制、GPS定位、防盗报警等功能
2. 续航提升：新一代锂电池技术使续航里程普遍提升30%以上
3. 快充技术：充电时间缩短至2-3小时，大大提升使用便利性
4. 设计创新：更加时尚的外观设计，满足年轻消费者需求

预计2024年智能电动车销量将占整体市场的60%以上，成为行业发展的主要驱动力。""",
        "author": "电动车观察",
        "category": "市场分析",
        "tags": ["智能化", "市场趋势", "2024", "电动车"],
        "view_count": 1250
    },
    {
        "title": "九号电动车发布全新智能系列，续航突破100公里",
        "content": """九号公司今日正式发布了全新的智能电动车系列，该系列产品在续航能力、智能功能等方面实现了重大突破。

产品亮点：
- 续航里程：最高可达100公里，满足日常通勤需求
- 智能系统：搭载自主研发的智能操作系统
- 安全防护：多重防盗系统，支持远程监控
- 快速充电：支持快充技术，3小时充满电

该系列产品预计将于下月正式上市，起售价格为3999元。""",
        "author": "科技日报",
        "category": "新品发布",
        "tags": ["九号", "智能电动车", "新品发布", "续航"],
        "view_count": 890
    },
    {
        "title": "电动车新国标实施两年，行业规范化程度显著提升",
        "content": """自电动车新国标实施以来，整个行业的规范化程度得到了显著提升。消费者对产品质量和安全性的关注度也在不断提高。

主要变化：
1. 产品质量：厂商更加注重产品质量控制
2. 安全标准：电池、充电器等关键部件安全性大幅提升
3. 市场秩序：不合规产品逐步退出市场
4. 消费意识：消费者更倾向于选择品牌产品

专家预测，随着标准的进一步完善，电动车行业将迎来更加健康的发展环境。""",
        "author": "交通安全网",
        "category": "政策解读",
        "tags": ["新国标", "行业规范", "安全标准", "政策"],
        "view_count": 675
    },
    {
        "title": "小牛电动发布2024年新款N系列，主打长续航和快充",
        "content": """小牛电动今日发布了2024年全新N系列电动车，该系列主打长续航和快充技术，为用户提供更便捷的出行体验。

新品特色：
- 超长续航：N1 Pro版本续航可达120公里
- 快充技术：支持1小时快充至80%电量
- 智能系统：全新NIU OS 4.0操作系统
- 安全升级：ABS防抱死系统标配

新款N系列将于3月正式上市，预售价格区间为4999-7999元。""",
        "author": "电动车资讯",
        "category": "新品发布",
        "tags": ["小牛电动", "N系列", "长续航", "快充"],
        "view_count": 1120
    },
    {
        "title": "雅迪冠能系列销量突破100万台，引领行业发展",
        "content": """雅迪冠能系列电动车自上市以来，凭借出色的续航表现和可靠的品质，销量已突破100万台大关，成为行业标杆产品。

成功因素：
1. 技术创新：石墨烯电池技术应用
2. 品质保证：严格的质量控制体系
3. 服务网络：全国超过3万家服务网点
4. 用户口碑：超过95%的用户满意度

雅迪表示将继续加大研发投入，推出更多高品质产品。""",
        "author": "行业观察",
        "category": "市场动态",
        "tags": ["雅迪", "冠能系列", "销量突破", "石墨烯电池"],
        "view_count": 980
    },
    {
        "title": "爱玛电动车与华为合作，共同开发智能出行解决方案",
        "content": """爱玛电动车宣布与华为达成战略合作，双方将在智能出行、物联网技术等领域展开深度合作，共同开发下一代智能电动车产品。

合作内容：
- 智能互联：集成华为HiLink生态系统
- 5G技术：支持5G网络连接
- AI算法：智能骑行辅助系统
- 云服务：华为云端数据分析

首款合作产品预计将在今年下半年发布。""",
        "author": "科技前沿",
        "category": "合作动态",
        "tags": ["爱玛", "华为", "智能出行", "5G技术"],
        "view_count": 1350
    },
    {
        "title": "电动车充电基础设施建设加速，解决用户充电难题",
        "content": """随着电动车保有量的快速增长，充电基础设施建设也在加速推进。各地政府和企业纷纷加大投入，完善充电网络布局。

建设进展：
1. 公共充电桩：全国已建成超过50万个充电桩
2. 社区充电：老旧小区充电设施改造加速
3. 换电模式：换电站网络逐步完善
4. 快充技术：充电效率大幅提升

预计到2025年，充电基础设施将基本满足用户需求。""",
        "author": "基础设施观察",
        "category": "基础设施",
        "tags": ["充电基础设施", "充电桩", "换电站", "快充技术"],
        "view_count": 760
    },
    {
        "title": "绿色出行成趋势，电动车助力碳中和目标实现",
        "content": """在碳中和目标的推动下，绿色出行理念深入人心，电动车作为清洁交通工具，在减少碳排放方面发挥着重要作用。

环保贡献：
- 零排放：使用过程中无尾气排放
- 节能高效：能源利用效率高达90%以上
- 可再生能源：支持太阳能等清洁能源充电
- 循环利用：电池回收再利用技术不断完善

专家预测，电动车将成为实现碳中和目标的重要工具。""",
        "author": "环保专家",
        "category": "环保政策",
        "tags": ["绿色出行", "碳中和", "零排放", "环保"],
        "view_count": 890
    },
    {
        "title": "台铃电动车海外市场表现亮眼，出口量创新高",
        "content": """台铃电动车在海外市场表现出色，2023年出口量创历史新高，产品远销东南亚、欧洲、南美等多个国家和地区。

出口亮点：
1. 市场拓展：进入30多个国家和地区
2. 产品认证：通过多项国际安全认证
3. 本土化：建立海外生产基地
4. 品牌建设：提升国际品牌影响力

台铃计划进一步扩大海外市场份额，打造国际知名品牌。""",
        "author": "国际贸易",
        "category": "国际市场",
        "tags": ["台铃", "海外市场", "出口", "国际化"],
        "view_count": 650
    },
    {
        "title": "电动车安全标准再升级，保障用户出行安全",
        "content": """为进一步保障用户出行安全，相关部门对电动车安全标准进行了新一轮升级，涵盖电池安全、充电安全、行驶安全等多个方面。

标准升级：
- 电池安全：更严格的电池测试标准
- 充电安全：智能充电保护机制
- 防火阻燃：使用阻燃材料要求
- 制动性能：制动距离和稳定性标准

新标准将于今年6月正式实施，所有在售产品必须符合新要求。""",
        "author": "安全监管",
        "category": "安全标准",
        "tags": ["安全标准", "电池安全", "充电安全", "监管"],
        "view_count": 720
    }
]

async def clean_news_data(db):
    """清理新闻数据"""
    result = await db.execute(select(Article).where(Article.article_type == "news"))
    existing_news = result.scalars().all()
    
    if existing_news:
        print(f"发现 {len(existing_news)} 篇已存在新闻，先删除...")
        await db.execute(delete(Article).where(Article.article_type == "news"))
        await db.commit()
        print("已删除所有现有新闻数据")

async def init_news_data():
    """初始化新闻数据"""
    print("开始初始化新闻数据...")
    
    async for db in get_async_db():
        try:
            await clean_news_data(db)
            print("开始创建新的新闻数据...")
            
            # 创建新闻数据
            news_articles = []
            for news_data in NEWS_DATA:
                article = Article(
                    title=news_data["title"],
                    content=news_data["content"],
                    author=news_data["author"],
                    article_type="news",  # 固定为news类型
                    category=news_data["category"],
                    tags=news_data["tags"],
                    view_count=news_data["view_count"],
                    created_at=datetime.utcnow(),
                    updated_at=datetime.utcnow()
                )
                news_articles.append(article)
            
            # 批量插入
            db.add_all(news_articles)
            await db.commit()
            
            print(f"成功初始化 {len(news_articles)} 篇新闻")
            
            # 按分类统计
            categories = {}
            for article in news_articles:
                category = article.category
                categories[category] = categories.get(category, 0) + 1
            
            print("新闻分类统计:")
            for category, count in categories.items():
                print(f"- {category}: {count} 篇")
                
        except Exception as e:
            await db.rollback()
            print(f"初始化新闻数据失败: {str(e)}")
            raise
        finally:
            break

if __name__ == "__main__":
    import sys
    if sys.platform == 'win32':
        asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())
    
    try:
        asyncio.run(init_news_data())
    except KeyboardInterrupt:
        pass