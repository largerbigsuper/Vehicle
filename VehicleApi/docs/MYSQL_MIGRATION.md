# 🔄 MySQL数据库迁移指南

## 📋 迁移概述

本项目已从PostgreSQL迁移到MySQL 8.0+，以下是详细的迁移说明和配置。

## 🔧 主要变更

### 1. 数据库驱动更新
- **移除**: `psycopg[binary]` (PostgreSQL驱动)
- **新增**: `PyMySQL` (同步MySQL驱动)
- **新增**: `aiomysql` (异步MySQL驱动)
- **新增**: `mysqlclient` (C扩展MySQL驱动)

### 2. 连接字符串格式
```python
# 旧格式 (PostgreSQL)
DATABASE_URL = "postgresql://user:pass@host:5432/dbname"

# 新格式 (MySQL)
DATABASE_URL = "mysql+pymysql://user:pass@host:3306/dbname?charset=utf8mb4"

# 异步格式 (MySQL)
ASYNC_DATABASE_URL = "mysql+aiomysql://user:pass@host:3306/dbname?charset=utf8mb4"
```

### 3. Docker配置更新
- **镜像**: `postgres:14-alpine` → `mysql:8.0`
- **端口**: `5432` → `3306`
- **环境变量**: PostgreSQL环境变量 → MySQL环境变量
- **健康检查**: `pg_isready` → `mysqladmin ping`

## 🚀 快速迁移步骤

### 1. 更新依赖
```bash
pip install -r requirements.txt
```

### 2. 更新环境变量
```bash
# .env文件
DATABASE_URL=mysql+pymysql://root:password@localhost:3306/vehicle_db?charset=utf8mb4
TEST_DATABASE_URL=mysql+pymysql://root:password@localhost:3306/vehicle_test_db?charset=utf8mb4
```

### 3. 启动MySQL服务
```bash
# 使用Docker Compose
docker-compose up -d db

# 或手动启动MySQL
mysql -u root -p -e "CREATE DATABASE vehicle_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

### 4. 运行数据库迁移
```bash
# 升级到最新版本
alembic upgrade head

# 初始化权限数据
python scripts/init_rbac_data.py
```

## 🔧 MySQL配置优化

### 1. 字符集配置
```sql
-- 确保使用UTF8MB4
ALTER DATABASE vehicle_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 检查字符集
SHOW VARIABLES LIKE 'character_set%';
SHOW VARIABLES LIKE 'collation%';
```

### 2. 性能优化配置
```ini
# my.cnf 或 mysql.cnf
[mysqld]
innodb_buffer_pool_size = 256M
innodb_log_file_size = 64M
max_connections = 200
query_cache_size = 32M
character-set-server = utf8mb4
collation-server = utf8mb4_unicode_ci
```

### 3. 索引优化
MySQL的索引策略与PostgreSQL略有不同：
- 复合索引顺序更重要
- 支持前缀索引
- InnoDB自动创建聚簇索引

## 📊 性能对比

### PostgreSQL vs MySQL
| 特性 | PostgreSQL | MySQL |
|------|------------|-------|
| ACID事务 | ✅ | ✅ |
| 复杂查询 | ✅ | ✅ |
| JSON支持 | ✅ | ✅ |
| 全文搜索 | ✅ | ✅ |
| 复制 | ✅ | ✅ |
| 分区 | ✅ | ✅ |

### 性能优势
- **MySQL**: 读取性能更好，简单查询更快
- **PostgreSQL**: 复杂查询和并发写入更好

## 🔍 数据类型映射

### SQLAlchemy类型映射
```python
# 文本类型
String(255) → VARCHAR(255)
Text → TEXT
JSON → JSON (MySQL 5.7+)

# 数值类型
Integer → INT
BigInteger → BIGINT
Float → FLOAT
Decimal → DECIMAL

# 日期时间
DateTime → DATETIME
Date → DATE
Time → TIME
```

### 注意事项
1. **时区处理**: MySQL的DATETIME不存储时区信息
2. **布尔类型**: MySQL使用TINYINT(1)表示布尔值
3. **JSON类型**: MySQL 5.7+支持原生JSON类型

## 🛠️ 开发工具

### 1. 数据库管理
```bash
# 连接MySQL
mysql -h localhost -u root -p vehicle_db

# 导出数据
mysqldump -h localhost -u root -p vehicle_db > backup.sql

# 导入数据
mysql -h localhost -u root -p vehicle_db < backup.sql
```

### 2. 监控命令
```sql
-- 查看连接数
SHOW STATUS LIKE 'Threads_connected';

-- 查看慢查询
SHOW VARIABLES LIKE 'slow_query_log';

-- 查看缓存命中率
SHOW STATUS LIKE 'Qcache%';
```

## 🔒 安全配置

### 1. 用户权限
```sql
-- 创建应用用户
CREATE USER 'vehicle_user'@'%' IDENTIFIED BY 'strong_password';

-- 授予必要权限
GRANT SELECT, INSERT, UPDATE, DELETE ON vehicle_db.* TO 'vehicle_user'@'%';

-- 刷新权限
FLUSH PRIVILEGES;
```

### 2. 连接安全
```ini
# 启用SSL
ssl-ca=/path/to/ca.pem
ssl-cert=/path/to/server-cert.pem
ssl-key=/path/to/server-key.pem
```

## 📋 迁移检查清单

- [ ] 更新requirements.txt
- [ ] 修改数据库连接字符串
- [ ] 更新Docker配置
- [ ] 运行数据库迁移
- [ ] 测试所有API端点
- [ ] 验证数据完整性
- [ ] 更新备份脚本
- [ ] 更新监控配置
- [ ] 更新文档

## 🚨 常见问题

### 1. 字符集问题
```sql
-- 检查表字符集
SHOW CREATE TABLE table_name;

-- 修改表字符集
ALTER TABLE table_name CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. 连接问题
```python
# 确保连接参数正确
DATABASE_URL = "mysql+pymysql://user:pass@host:3306/db?charset=utf8mb4&autocommit=true"
```

### 3. 时区问题
```sql
-- 设置时区
SET time_zone = '+00:00';

-- 检查时区
SELECT @@global.time_zone, @@session.time_zone;
```

## 📈 性能监控

### 1. 关键指标
- 连接数使用率
- 查询响应时间
- 缓存命中率
- 慢查询数量

### 2. 监控工具
- MySQL Workbench
- phpMyAdmin
- Grafana + Prometheus
- 内置性能监控

---

*MySQL迁移完成，享受更好的性能！* 🚀