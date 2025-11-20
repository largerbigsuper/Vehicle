# Vehicle模型升级指南

## 📋 概述

本次升级将原有的 `VehicleModel` 重构为功能更强大的 `Vehicle` 模型，参考 `Article` 模型的设计，增加了富文本描述、主图、数据统计字段、上下架管理和假删除功能。

## 🆕 新功能特性

### 1. 数据结构升级
- **UUID主键**: 从自增ID改为UUID，支持分布式系统
- **富文本描述**: 支持HTML格式的详细描述
- **主图管理**: 新增 `main_image` 字段，独立于图片列表
- **副标题**: 新增 `subtitle` 字段，用于展示车型卖点

### 2. 内容管理功能
- **状态管理**: `status`、`audit_status`、`publish_status` 三级状态控制
- **审核流程**: 支持审核人、审核时间、审核意见记录
- **发布控制**: 支持定时发布、上下架管理
- **分类标签**: 新增 `category` 和 `tags` 字段

### 3. 数据统计功能
- **浏览统计**: `view_count` - 浏览次数
- **互动统计**: `like_count`、`share_count`、`favorite_count`
- **评论统计**: `comment_count` - 评论数量
- **排序权重**: `sort_order` - 自定义排序

### 4. 推荐系统
- **置顶功能**: `is_top` - 是否置顶显示
- **推荐功能**: `is_recommended` - 是否推荐
- **推荐时间**: `recommend_start_time`、`recommend_end_time` - 推荐时间段

### 5. 软删除功能
- **假删除**: `is_deleted`、`deleted_at` - 支持数据恢复
- **数据安全**: 删除的数据可以恢复，避免误删

## 🔄 数据迁移

### 1. 应用数据库迁移

```bash
# 生成迁移文件（已完成）
.venv/bin/python alembic/generate_migration.py

# 应用迁移
.venv/bin/alembic upgrade head
```

### 2. 迁移现有数据

```bash
# 运行数据迁移脚本
.venv/bin/python scripts/migrate_vehicle_data.py
```

迁移脚本会：
- 将 `vehicle_models` 表数据迁移到 `vehicles` 表
- 更新 `second_hand_vehicles` 表的关联关系
- 设置合理的默认值（状态、分类等）
- 保持数据完整性

### 3. 验证迁移结果

```bash
# 运行测试脚本
.venv/bin/python test_vehicle_api.py
```

## 📊 数据库变更

### 新增表
- `vehicles` - 新的车型表
- `article_vehicle_relations` - 文章车型关联表

### 修改表
- `second_hand_vehicles` - 将 `model_id` 改为 `vehicle_id`

### 删除表
- `article_model_relations` - 旧的文章车型关联表

## 🔧 API接口

### 基础CRUD
```http
POST   /api/v1/vehicles/              # 创建车型
GET    /api/v1/vehicles/              # 获取车型列表
GET    /api/v1/vehicles/{id}          # 获取车型详情
PUT    /api/v1/vehicles/{id}          # 更新车型
DELETE /api/v1/vehicles/{id}          # 删除车型（软删除）
```

### 公开接口
```http
GET    /api/v1/vehicles/published     # 获取已发布车型
GET    /api/v1/vehicles/{id}/public   # 获取已发布车型详情（自动增加浏览量）
GET    /api/v1/vehicles/recommended   # 获取推荐车型
GET    /api/v1/vehicles/top           # 获取置顶车型
GET    /api/v1/vehicles/popular       # 获取热门车型
```

### 状态管理
```http
PATCH  /api/v1/vehicles/{id}/status   # 更新状态
POST   /api/v1/vehicles/{id}/publish  # 发布车型
POST   /api/v1/vehicles/{id}/unpublish # 下架车型
POST   /api/v1/vehicles/{id}/approve  # 审核通过
POST   /api/v1/vehicles/{id}/reject   # 审核拒绝
```

### 互动功能
```http
POST   /api/v1/vehicles/{id}/like     # 点赞
POST   /api/v1/vehicles/{id}/share    # 分享
POST   /api/v1/vehicles/{id}/favorite # 收藏
GET    /api/v1/vehicles/{id}/stats    # 获取统计信息
```

### 工具接口
```http
GET    /api/v1/vehicles/brands        # 获取所有品牌
GET    /api/v1/vehicles/categories    # 获取所有分类
POST   /api/v1/vehicles/{id}/restore  # 恢复删除的车型
```

## 💻 代码示例

### 创建车型
```python
from app.schemas.vehicle import VehicleCreate

vehicle_data = VehicleCreate(
    brand="小牛电动",
    model_name="NGT",
    type="电动摩托车",
    subtitle="智能锂电 长续航",
    main_image="https://example.com/ngt.jpg",
    description="<h2>小牛NGT</h2><p>采用最新锂电池技术...</p>",
    price_range="8000-12000",
    motor_power=3000.0,
    battery_capacity=26.0,
    range=100,
    category="智能电动车",
    tags=["智能", "长续航", "锂电池"]
)

vehicle = await service.create_vehicle(vehicle_data, creator="admin")
```

### 搜索车型
```python
from app.schemas.vehicle import VehicleSearchParams

params = VehicleSearchParams(
    keyword="小牛",
    brand="小牛电动",
    category="智能电动车",
    publish_status="published",
    is_recommended=True,
    skip=0,
    limit=20
)

result = await service.search_vehicles(params)
```

### 状态管理
```python
# 发布车型
await service.publish_vehicle(vehicle_id, publisher="admin")

# 审核通过
await service.approve_vehicle(vehicle_id, auditor="admin", reason="符合标准")

# 审核拒绝
await service.reject_vehicle(vehicle_id, auditor="admin", reason="图片不清晰")
```

## 🔍 权限控制

新的Vehicle API需要以下权限：

- `vehicle:create` - 创建车型
- `vehicle:update` - 更新车型
- `vehicle:delete` - 删除/恢复车型
- `vehicle:audit` - 审核车型
- `vehicle:publish` - 发布/下架车型

## 📈 性能优化

### 索引优化
- 复合索引：`(brand, type)`、`(status, published_at)` 等
- 统计索引：`view_count`、`like_count` 等
- 状态索引：`status`、`publish_status`、`audit_status`

### 查询优化
- 分页查询支持
- 条件过滤优化
- 统计查询独立

## 🚀 部署建议

### 1. 数据备份
```bash
# 备份现有数据
mysqldump -h localhost -u root -p vehicle_db > backup_before_upgrade.sql
```

### 2. 分步部署
1. 应用数据库迁移
2. 运行数据迁移脚本
3. 验证数据完整性
4. 更新应用代码
5. 测试API功能

### 3. 回滚方案
```bash
# 如需回滚
.venv/bin/alembic downgrade -1
```

## 🔧 故障排除

### 常见问题

1. **迁移失败**
   - 检查数据库连接
   - 确认权限设置
   - 查看错误日志

2. **数据不一致**
   - 运行验证脚本
   - 检查关联关系
   - 重新运行迁移

3. **API错误**
   - 检查权限配置
   - 验证数据格式
   - 查看服务日志

### 调试命令
```bash
# 检查表结构
DESCRIBE vehicles;

# 验证数据
SELECT COUNT(*) FROM vehicles;
SELECT COUNT(*) FROM second_hand_vehicles WHERE vehicle_id IS NOT NULL;

# 查看示例数据
SELECT brand, model_name, status, publish_status FROM vehicles LIMIT 5;
```

## 📝 总结

Vehicle模型升级带来了：

✅ **功能增强**: 富文本、统计、状态管理  
✅ **用户体验**: 推荐系统、互动功能  
✅ **数据安全**: 软删除、审核流程  
✅ **性能优化**: 索引优化、查询优化  
✅ **扩展性**: UUID主键、标签系统  

升级后的Vehicle模型为电动车平台提供了更强大、更灵活的车型管理能力。