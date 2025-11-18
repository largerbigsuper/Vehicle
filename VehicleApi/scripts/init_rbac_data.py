"""
初始化RBAC权限数据
"""
import sys
import os
import asyncio
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete, text
from sqlalchemy.orm import selectinload
from app.database import get_async_db
from app.models import Role, Permission, User
from app.core.auth.jwt_handler import jwt_handler

async def clean_all_rbac_data(db):
    """清理所有RBAC数据（禁用外键约束）"""
    # 禁用外键约束检查
    await db.execute(text("SET FOREIGN_KEY_CHECKS = 0"))
    
    try:
        # 删除所有RBAC数据
        result = await db.execute(select(User))
        existing_users = result.scalars().all()
        if existing_users:
            print(f"发现 {len(existing_users)} 个已存在用户，先删除...")
            await db.execute(delete(User))
            print("已删除所有现有用户数据")
        
        result = await db.execute(select(Role))
        existing_roles = result.scalars().all()
        if existing_roles:
            print(f"发现 {len(existing_roles)} 个已存在角色，先删除...")
            await db.execute(delete(Role))
            print("已删除所有现有角色数据")
        
        result = await db.execute(select(Permission))
        existing_permissions = result.scalars().all()
        if existing_permissions:
            print(f"发现 {len(existing_permissions)} 个已存在权限，先删除...")
            await db.execute(delete(Permission))
            print("已删除所有现有权限数据")
        
        await db.commit()
        
    finally:
        # 恢复外键约束检查
        await db.execute(text("SET FOREIGN_KEY_CHECKS = 1"))
        await db.commit()

async def init_permissions(db):
    """初始化权限数据"""
    print("开始创建新的权限数据...")
    permissions_data = [
        # 用户管理权限
        {"code": "user:read", "name": "查看用户", "resource": "user", "action": "read"},
        {"code": "user:create", "name": "创建用户", "resource": "user", "action": "create"},
        {"code": "user:update", "name": "更新用户", "resource": "user", "action": "update"},
        {"code": "user:delete", "name": "删除用户", "resource": "user", "action": "delete"},
        {"code": "user:manage", "name": "管理用户", "resource": "user", "action": "manage"},
        
        # 车辆管理权限
        {"code": "vehicle:read", "name": "查看车辆", "resource": "vehicle", "action": "read"},
        {"code": "vehicle:create", "name": "创建车辆", "resource": "vehicle", "action": "create"},
        {"code": "vehicle:update", "name": "更新车辆", "resource": "vehicle", "action": "update"},
        {"code": "vehicle:delete", "name": "删除车辆", "resource": "vehicle", "action": "delete"},
        {"code": "vehicle:manage", "name": "管理车辆", "resource": "vehicle", "action": "manage"},
        
        # 二手车管理权限
        {"code": "secondhand:read", "name": "查看二手车", "resource": "secondhand", "action": "read"},
        {"code": "secondhand:create", "name": "发布二手车", "resource": "secondhand", "action": "create"},
        {"code": "secondhand:update", "name": "更新二手车", "resource": "secondhand", "action": "update"},
        {"code": "secondhand:delete", "name": "删除二手车", "resource": "secondhand", "action": "delete"},
        {"code": "secondhand:manage", "name": "管理二手车", "resource": "secondhand", "action": "manage"},
        
        # 文章管理权限（新闻、维护指南、改装知识）
        {"code": "article:read", "name": "查看文章", "resource": "article", "action": "read"},
        {"code": "article:create", "name": "创建文章", "resource": "article", "action": "create"},
        {"code": "article:update", "name": "更新文章", "resource": "article", "action": "update"},
        {"code": "article:delete", "name": "删除文章", "resource": "article", "action": "delete"},
        {"code": "article:manage", "name": "管理文章", "resource": "article", "action": "manage"},
        
        # 系统管理权限
        {"code": "system:read", "name": "查看系统信息", "resource": "system", "action": "read"},
        {"code": "system:config", "name": "系统配置", "resource": "system", "action": "config"},
        {"code": "system:monitor", "name": "系统监控", "resource": "system", "action": "monitor"},
        {"code": "system:backup", "name": "系统备份", "resource": "system", "action": "backup"},
        
        # 角色权限管理
        {"code": "role:read", "name": "查看角色", "resource": "role", "action": "read"},
        {"code": "role:create", "name": "创建角色", "resource": "role", "action": "create"},
        {"code": "role:update", "name": "更新角色", "resource": "role", "action": "update"},
        {"code": "role:delete", "name": "删除角色", "resource": "role", "action": "delete"},
        {"code": "role:assign", "name": "分配角色", "resource": "role", "action": "assign"},
        
        # 权限管理
        {"code": "permission:read", "name": "查看权限", "resource": "permission", "action": "read"},
        {"code": "permission:create", "name": "创建权限", "resource": "permission", "action": "create"},
        {"code": "permission:update", "name": "更新权限", "resource": "permission", "action": "update"},
        {"code": "permission:delete", "name": "删除权限", "resource": "permission", "action": "delete"},
        
        # 品牌管理权限
        {"code": "brand:read", "name": "查看品牌", "resource": "brand", "action": "read"},
        {"code": "brand:create", "name": "创建品牌", "resource": "brand", "action": "create"},
        {"code": "brand:update", "name": "更新品牌", "resource": "brand", "action": "update"},
        {"code": "brand:delete", "name": "删除品牌", "resource": "brand", "action": "delete"},
        {"code": "brand:manage", "name": "管理品牌", "resource": "brand", "action": "manage"},
        
        # 新闻管理权限
        {"code": "news:read", "name": "查看新闻", "resource": "news", "action": "read"},
        {"code": "news:create", "name": "创建新闻", "resource": "news", "action": "create"},
        {"code": "news:update", "name": "更新新闻", "resource": "news", "action": "update"},
        {"code": "news:delete", "name": "删除新闻", "resource": "news", "action": "delete"},
        {"code": "news:manage", "name": "管理新闻", "resource": "news", "action": "manage"},
        
        # 维护指南权限
        {"code": "maintenance:read", "name": "查看维护指南", "resource": "maintenance", "action": "read"},
        {"code": "maintenance:create", "name": "创建维护指南", "resource": "maintenance", "action": "create"},
        {"code": "maintenance:update", "name": "更新维护指南", "resource": "maintenance", "action": "update"},
        {"code": "maintenance:delete", "name": "删除维护指南", "resource": "maintenance", "action": "delete"},
        {"code": "maintenance:manage", "name": "管理维护指南", "resource": "maintenance", "action": "manage"},
        
        # 改装知识权限
        {"code": "modification:read", "name": "查看改装知识", "resource": "modification", "action": "read"},
        {"code": "modification:create", "name": "创建改装知识", "resource": "modification", "action": "create"},
        {"code": "modification:update", "name": "更新改装知识", "resource": "modification", "action": "update"},
        {"code": "modification:delete", "name": "删除改装知识", "resource": "modification", "action": "delete"},
        {"code": "modification:manage", "name": "管理改装知识", "resource": "modification", "action": "manage"},
        
        # 对比记录权限
        {"code": "comparison:read", "name": "查看对比记录", "resource": "comparison", "action": "read"},
        {"code": "comparison:create", "name": "创建对比记录", "resource": "comparison", "action": "create"},
        {"code": "comparison:delete", "name": "删除对比记录", "resource": "comparison", "action": "delete"},
        
        # 监控权限
        {"code": "monitoring:read", "name": "查看监控数据", "resource": "monitoring", "action": "read"},
        {"code": "monitoring:manage", "name": "管理监控系统", "resource": "monitoring", "action": "manage"}
    ]
    
    # 批量创建权限
    permissions = [Permission(**perm_data) for perm_data in permissions_data]
    db.add_all(permissions)
    
    await db.commit()
    print(f"初始化了 {len(permissions_data)} 个权限")

async def init_roles(db):
    """初始化角色数据"""
    print("开始创建新的角色数据...")
    roles_data = [
        {
            "name": "superuser",
            "display_name": "超级管理员",
            "description": "拥有所有权限的超级管理员",
            "is_system": True,
            "permissions": []  # 将获取所有权限
        },
        {
            "name": "admin",
            "display_name": "管理员",
            "description": "系统管理员，拥有大部分管理权限",
            "is_system": True,
            "permissions": [
                "user:read", "user:create", "user:update", "user:manage",
                "vehicle:read", "vehicle:create", "vehicle:update", "vehicle:delete", "vehicle:manage",
                "secondhand:read", "secondhand:manage",
                "article:read", "article:create", "article:update", "article:delete", "article:manage",
                "brand:read", "brand:create", "brand:update", "brand:delete", "brand:manage",
                "news:read", "news:create", "news:update", "news:delete", "news:manage",
                "maintenance:read", "maintenance:create", "maintenance:update", "maintenance:delete", "maintenance:manage",
                "modification:read", "modification:create", "modification:update", "modification:delete", "modification:manage",
                "comparison:read", "comparison:create", "comparison:delete",
                "monitoring:read", "monitoring:manage",
                "system:read", "system:monitor",
                "role:read", "role:assign"
            ]
        },
        {
            "name": "editor",
            "display_name": "编辑员",
            "description": "内容编辑员，可以管理内容相关功能",
            "is_system": False,
            "permissions": [
                "vehicle:read", "vehicle:create", "vehicle:update",
                "secondhand:read", "secondhand:create", "secondhand:update",
                "article:read", "article:create", "article:update",
                "brand:read",
                "news:read", "news:create", "news:update",
                "maintenance:read", "maintenance:create", "maintenance:update",
                "modification:read", "modification:create", "modification:update",
                "comparison:read", "comparison:create"
            ]
        },
        {
            "name": "user",
            "display_name": "普通用户",
            "description": "普通用户，拥有基本的查看和个人操作权限",
            "is_system": True,
            "permissions": [
                "vehicle:read",
                "secondhand:read", "secondhand:create", "secondhand:update",
                "article:read",
                "brand:read",
                "news:read",
                "maintenance:read",
                "modification:read",
                "comparison:read", "comparison:create"
            ]
        }
    ]
    
    # 获取所有权限
    result = await db.execute(select(Permission))
    all_permissions = list(result.scalars().all())
    permission_map = {perm.code: perm for perm in all_permissions}
    
    # 批量创建角色
    for role_data in roles_data:
        # 创建角色
        role = Role(
            name=role_data["name"],
            display_name=role_data["display_name"],
            description=role_data["description"],
            is_system=role_data["is_system"]
        )
        
        # 分配权限
        if role_data["name"] == "superuser":
            # 超级管理员拥有所有权限
            role.permissions = all_permissions
        else:
            # 其他角色按配置分配权限
            role_permissions = []
            for perm_code in role_data["permissions"]:
                if perm_code in permission_map:
                    role_permissions.append(permission_map[perm_code])
            role.permissions = role_permissions
        
        db.add(role)
    
    await db.commit()
    print(f"初始化了 {len(roles_data)} 个角色")

async def init_users_for_roles(db):
    """为每个角色创建测试用户"""
    print("开始创建新的用户数据...")
    users_data = [
        {
            "username": "superuser",
            "email": "superuser@vehicle.com",
            "password": "super123456",
            "role": "superuser"
        },
        {
            "username": "admin",
            "email": "admin@vehicle.com", 
            "password": "admin123456",
            "role": "admin"
        },
        {
            "username": "editor",
            "email": "editor@vehicle.com",
            "password": "editor123456", 
            "role": "editor"
        },
        {
            "username": "testuser",
            "email": "user@vehicle.com",
            "password": "user123456",
            "role": "user"
        }
    ]
    
    # 获取所有角色
    result = await db.execute(select(Role).options(selectinload(Role.permissions)))
    roles = list(result.scalars().all())
    role_map = {role.name: role for role in roles}
    
    # 批量创建用户
    for user_data in users_data:
        # 创建用户
        hashed_password = jwt_handler.get_password_hash(user_data["password"])
        user = User(
            username=user_data["username"],
            email=user_data["email"],
            password_hash=hashed_password,
            is_active=True,
            is_verified=True
        )
        
        # 分配角色
        if user_data["role"] in role_map:
            user.roles = [role_map[user_data["role"]]]
        
        db.add(user)
        print(f"创建用户: {user_data['username']} / {user_data['password']} (角色: {user_data['role']})")
    
    await db.commit()
    print(f"成功创建 {len(users_data)} 个测试用户")

async def init_rbac_data():
    """主函数"""
    print("开始初始化RBAC权限数据...")
    
    async for db in get_async_db():
        try:
            # 先清理所有现有数据
            await clean_all_rbac_data(db)
            
            # 初始化权限
            await init_permissions(db)
            
            # 初始化角色
            await init_roles(db)
            
            # 初始化用户
            await init_users_for_roles(db)
            
            print("\nRBAC权限数据初始化完成！")
            print("\n测试用户账号:")
            print("超级管理员: superuser / super123456")
            print("管理员: admin / admin123456") 
            print("编辑员: editor / editor123456")
            print("普通用户: testuser / user123456")
            print("\n注意: 脚本结束后可能出现连接清理警告，这是正常现象，不影响数据初始化结果。")
            
        except Exception as e:
            print(f"初始化失败: {str(e)}")
            await db.rollback()
            raise
        finally:
            break

if __name__ == "__main__":
    asyncio.run(init_rbac_data())