# Model 定义标准

## 🎯 统一语法规范

### 1. 导入规范
```python
from sqlalchemy import String, Text, ForeignKey  # 只导入需要的类型
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import List, Optional
from ..database import Base
from .mixins import TimestampMixin, SoftDeleteMixin
```

### 2. 类定义规范
```python
class ModelName(Base, TimestampMixin):  # 继承Base和需要的Mixin
    __tablename__ = "table_name"
    
    # 主键
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    
    # 必填字段
    name: Mapped[str] = mapped_column(String(100))
    
    # 可选字段
    description: Mapped[Optional[str]] = mapped_column(Text)
    
    # 外键
    user_id: Mapped[int] = mapped_column(ForeignKey("users.user_id"))
    
    # JSON字段
    tags: Mapped[Optional[List[str]]] = mapped_column()
    
    # 关系
    user: Mapped["User"] = relationship(back_populates="items")
```

## 🧩 Mixin Pattern

### TimestampMixin
自动添加创建时间和更新时间字段：
- `created_at`: 创建时间（自动设置）
- `updated_at`: 更新时间（自动更新）

### SoftDeleteMixin  
软删除功能：
- `is_deleted`: 删除标记
- `deleted_at`: 删除时间

### 使用示例
```python
# 只需要时间戳
class News(Base, TimestampMixin):
    pass

# 需要时间戳和软删除
class User(Base, TimestampMixin, SoftDeleteMixin):
    pass
```

## 📋 字段类型规范

### 基础类型
- `Mapped[int]` - 整数
- `Mapped[str]` - 字符串（需指定长度）
- `Mapped[float]` - 浮点数
- `Mapped[bool]` - 布尔值
- `Mapped[datetime]` - 日期时间

### 可选类型
- `Mapped[Optional[str]]` - 可选字符串
- `Mapped[Optional[int]]` - 可选整数

### 集合类型
- `Mapped[List[str]]` - 字符串列表（JSON）
- `Mapped[Optional[List[int]]]` - 可选整数列表

### 关系类型
- `Mapped["ModelName"]` - 一对一/多对一
- `Mapped[List["ModelName"]]` - 一对多

## 🔧 mapped_column 参数

### 常用参数
```python
# 主键
mapped_column(primary_key=True, index=True)

# 字符串长度
mapped_column(String(100))

# 索引
mapped_column(index=True)

# 唯一约束
mapped_column(unique=True)

# 默认值
mapped_column(default="pending")

# 外键
mapped_column(ForeignKey("users.user_id"))

# 注释
mapped_column(comment="用户名")
```

## ✅ 最佳实践

1. **统一使用 Mapped 类型注解**
2. **继承适当的 Mixin 类**
3. **使用 mapped_column 而不是 Column**
4. **为字符串字段指定长度**
5. **为重要字段添加索引**
6. **使用有意义的字段名和注释**
7. **关系字段使用字符串引用避免循环导入**

## 🚫 避免的做法

1. ❌ 使用旧的 Column 语法
2. ❌ 混合使用 Column 和 mapped_column
3. ❌ 忘记指定字符串长度
4. ❌ 不使用类型注解
5. ❌ 重复定义时间戳字段
6. ❌ 硬编码删除逻辑

## 📝 示例对比

### ❌ 旧语法（不推荐）
```python
class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True)
    name = Column(String(50), nullable=False)
    created_at = Column(DateTime, server_default=func.now())
```

### ✅ 新语法（推荐）
```python
class User(Base, TimestampMixin):
    __tablename__ = "users"
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(50))
```