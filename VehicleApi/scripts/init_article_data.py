"""
初始化文章数据脚本
"""
import asyncio
import sys
import os
import uuid
from datetime import datetime

# 添加项目根目录到Python路径
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import select, delete
from app.database import get_async_db
from app.models.article import Article

# 文章初始数据
ARTICLE_DATA = [
    # 新闻资讯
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
        "article_type": "news",
        "category": "市场分析",
        "tags": ["智能化", "市场趋势", "2024", "电动车"]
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
        "article_type": "news",
        "category": "新品发布",
        "tags": ["九号", "智能电动车", "新品发布", "续航"]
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
        "article_type": "news",
        "category": "政策解读",
        "tags": ["新国标", "行业规范", "安全标准", "政策"]
    },
    
    # 保养维修
    {
        "title": "电动车电池保养完全指南：延长使用寿命的10个技巧",
        "content": """电池是电动车的核心部件，正确的保养方法可以显著延长电池使用寿命。以下是10个实用的保养技巧：

1. 避免过度放电：电量低于20%时应及时充电
2. 正确充电：使用原装充电器，避免过夜充电
3. 温度控制：避免在极端温度下使用和充电
4. 定期检查：每月检查电池外观和连接线
5. 清洁维护：保持电池表面清洁干燥
6. 存放注意：长期不用时应充电至50%后存放
7. 避免震动：减少剧烈震动对电池的损害
8. 及时更换：发现电池性能下降应及时更换
9. 专业维修：电池问题应找专业维修点处理
10. 记录使用：记录充电次数和使用情况

遵循这些保养方法，电池使用寿命可延长30-50%。""",
        "author": "维修专家",
        "article_type": "maintenance",
        "category": "电池保养",
        "tags": ["电池保养", "使用寿命", "充电技巧", "维护"]
    },
    {
        "title": "电动车刹车系统维护：安全行驶的重要保障",
        "content": """刹车系统是电动车安全行驶的重要保障，定期维护检查至关重要。

检查要点：
1. 刹车片磨损：定期检查刹车片厚度
2. 刹车线调整：确保刹车线张力适中
3. 刹车油更换：液压刹车需定期更换刹车油
4. 刹车盘清洁：保持刹车盘表面清洁

维护周期：
- 日常检查：每周检查刹车效果
- 月度保养：检查刹车片磨损情况
- 季度维护：全面检查刹车系统
- 年度保养：更换易损件

注意事项：
发现刹车异响、制动距离变长等问题应立即检修，确保行驶安全。""",
        "author": "安全专家",
        "article_type": "maintenance",
        "category": "刹车维护",
        "tags": ["刹车系统", "安全维护", "定期检查", "行驶安全"]
    },
    {
        "title": "电动车轮胎保养指南：提升行驶舒适性和安全性",
        "content": """轮胎是电动车与地面接触的唯一部件，其状态直接影响行驶安全和舒适性。

保养要点：
1. 胎压检查：每周检查轮胎气压
2. 磨损检查：观察轮胎磨损模式
3. 清理异物：及时清理轮胎缝隙中的石子等异物
4. 定期换位：前后轮胎定期换位使用

更换标准：
- 胎面磨损至磨损标记
- 轮胎出现裂纹或鼓包
- 胎面不均匀磨损严重
- 使用年限超过3-5年

正确的轮胎保养不仅能提升行驶安全，还能降低电耗，延长续航里程。""",
        "author": "轮胎专家",
        "article_type": "maintenance",
        "category": "轮胎保养",
        "tags": ["轮胎保养", "胎压检查", "安全行驶", "续航"]
    },
    
    # 改装升级
    {
        "title": "电动车智能化改装指南：让你的爱车更智能",
        "content": """随着智能技术的发展，为电动车加装智能设备已成为改装的热门选择。

推荐改装项目：
1. 智能仪表：显示速度、电量、里程等信息
2. GPS定位：防盗追踪，手机APP查看位置
3. 智能锁：指纹解锁、密码解锁等方式
4. 行车记录仪：记录行驶过程，提供安全保障
5. 智能充电器：快充技术，智能断电保护

改装注意事项：
- 选择正规品牌产品
- 确保与原车系统兼容
- 专业安装，避免影响原车电路
- 注意防水防尘处理

智能化改装不仅提升使用体验，还能增强车辆安全性。""",
        "author": "改装达人",
        "article_type": "modification",
        "category": "智能改装",
        "tags": ["智能改装", "GPS定位", "智能锁", "行车记录仪"]
    },
    {
        "title": "电动车性能升级：电池和电机改装要点",
        "content": """对于追求更高性能的用户，电池和电机升级是最直接有效的改装方式。

电池升级：
1. 容量提升：选择更大容量电池组
2. 技术升级：锂电池替换铅酸电池
3. 快充支持：支持快速充电技术
4. 安全保护：BMS电池管理系统

电机升级：
1. 功率提升：更大功率电机
2. 效率优化：高效率无刷电机
3. 静音设计：降低运行噪音
4. 散热改善：更好的散热设计

注意事项：
- 确保改装符合相关法规
- 选择匹配的电池和电机组合
- 专业安装和调试
- 定期维护检查

合理的性能升级能显著提升驾驶体验。""",
        "author": "性能专家",
        "article_type": "modification",
        "category": "性能升级",
        "tags": ["性能升级", "电池改装", "电机升级", "续航提升"]
    },
    {
        "title": "电动车外观改装：个性化定制让你与众不同",
        "content": """外观改装是展现个性的最佳方式，合理的外观改装能让你的电动车独一无二。

改装项目：
1. 车身贴纸：个性图案、拉花设计
2. 灯光升级：LED大灯、氛围灯
3. 座椅改装：舒适座垫、靠背升级
4. 储物改装：后备箱、置物架
5. 防护升级：挡风板、护手套

设计原则：
- 保持整体协调性
- 注意颜色搭配
- 考虑实用性
- 符合交通法规

材料选择：
- 优质贴纸材料
- 防水防晒处理
- 环保无害材质
- 易于维护清洁

个性化改装让你的电动车成为街头焦点。""",
        "author": "设计师",
        "article_type": "modification",
        "category": "外观改装",
        "tags": ["外观改装", "个性定制", "车身贴纸", "灯光升级"]
    }
]

async def clean_article_data(db):
    """清理文章数据"""
    result = await db.execute(select(Article))
    existing_articles = result.scalars().all()
    
    if existing_articles:
        print(f"发现 {len(existing_articles)} 篇已存在文章，先删除...")
        await db.execute(delete(Article))
        await db.commit()
        print("已删除所有现有文章数据")

async def init_article_data():
    """初始化文章数据"""
    print("开始初始化文章数据...")
    
    async for db in get_async_db():
        try:
            await clean_article_data(db)
            print("开始创建新的文章数据...")
            
            # 创建文章数据
            articles = []
            for i, article_data in enumerate(ARTICLE_DATA):
                article = Article(
                    id=str(uuid.uuid4()),
                    title=article_data["title"],
                    content=article_data["content"],
                    author=article_data["author"],
                    article_type=article_data["article_type"],
                    category=article_data["category"],
                    tags=article_data["tags"],
                    status="published",
                    audit_status="approved",
                    publish_status="published",
                    published_at=datetime.now(),
                    view_count=1000 + i * 100,
                    share_count=50 + i * 10,
                    like_count=100 + i * 20,
                    comment_count=20 + i * 5,
                    sort_order=i,
                    is_top=i < 2,
                    is_recommended=i < 3
                )
                articles.append(article)
            
            # 批量插入
            db.add_all(articles)
            await db.commit()
            
            print(f"成功初始化 {len(articles)} 篇文章")
            
            # 按类型统计
            news_count = len([a for a in articles if a.article_type == "news"])
            maintenance_count = len([a for a in articles if a.article_type == "maintenance"])
            modification_count = len([a for a in articles if a.article_type == "modification"])
            
            print(f"- 新闻资讯: {news_count} 篇")
            print(f"- 保养维修: {maintenance_count} 篇")
            print(f"- 改装升级: {modification_count} 篇")
                
        except Exception as e:
            await db.rollback()
            print(f"初始化文章数据失败: {str(e)}")
            raise
        finally:
            break

if __name__ == "__main__":
    import sys
    if sys.platform == 'win32':
        asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())
    
    try:
        asyncio.run(init_article_data())
    except KeyboardInterrupt:
        pass