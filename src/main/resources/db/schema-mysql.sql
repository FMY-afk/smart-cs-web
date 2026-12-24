CREATE DATABASE IF NOT EXISTS smart_cs DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE smart_cs;

CREATE TABLE IF NOT EXISTS app_state (
    id VARCHAR(32) PRIMARY KEY,
    data_json LONGTEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS app_user (
    id VARCHAR(32) PRIMARY KEY,
    account VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(64) NOT NULL,
    password VARCHAR(128) NOT NULL,
    role VARCHAR(64),
    department VARCHAR(128),
    status VARCHAR(32) DEFAULT '启用',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS customer (
    id VARCHAR(32) PRIMARY KEY,
    name VARCHAR(128),
    phone VARCHAR(64),
    channel VARCHAR(32),
    language VARCHAR(32),
    level VARCHAR(64),
    tags TEXT,
    last_contact DATETIME
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS conversation (
    id VARCHAR(32) PRIMARY KEY,
    customer_id VARCHAR(32),
    channel VARCHAR(32),
    language VARCHAR(32),
    status VARCHAR(32),
    assignee VARCHAR(64),
    unread INT DEFAULT 0,
    messages LONGTEXT,
    updated_at DATETIME
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS ticket (
    id VARCHAR(32) PRIMARY KEY,
    title VARCHAR(255),
    customer_id VARCHAR(32),
    type VARCHAR(64),
    priority VARCHAR(32),
    status VARCHAR(32),
    assignee VARCHAR(64),
    description TEXT,
    created_at DATETIME,
    due DATETIME
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS knowledge_article (
    id VARCHAR(32) PRIMARY KEY,
    title VARCHAR(255),
    category VARCHAR(64),
    language VARCHAR(32),
    status VARCHAR(32),
    tags TEXT,
    content LONGTEXT,
    views INT DEFAULT 0,
    updated_at DATETIME
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS operation_log (
    id VARCHAR(32) PRIMARY KEY,
    operator VARCHAR(64),
    action VARCHAR(128),
    target VARCHAR(255),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO app_user (id, account, name, password, role, department, status)
VALUES ('u1', '241411040157', '付沐源', '123456', '超级管理员', '客服中心', '启用')
ON DUPLICATE KEY UPDATE name = VALUES(name), password = VALUES(password);
