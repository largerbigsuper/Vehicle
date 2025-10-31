-- MySQL数据库初始化脚本

-- 设置字符集
SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

-- 创建数据库（如果不存在）
CREATE DATABASE IF NOT EXISTS vehicle_db 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- 使用数据库
USE vehicle_db;

-- 设置时区
SET time_zone = '+00:00';

-- 创建用户（如果不存在）
CREATE USER IF NOT EXISTS 'vehicle_user'@'%' IDENTIFIED BY 'vehicle_pass';

-- 授权
GRANT ALL PRIVILEGES ON vehicle_db.* TO 'vehicle_user'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, DROP, INDEX, ALTER ON vehicle_db.* TO 'vehicle_user'@'%';

-- 刷新权限
FLUSH PRIVILEGES;

-- 显示创建结果
SELECT 'Database vehicle_db created successfully' as message;