-- GPS轨迹数据管理系统 - 初始数据库架构
-- 版本: 1.0.0
-- 创建时间: 2024-01-01

-- 用户表
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    status TEXT NOT NULL DEFAULT 'active',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);

-- GPS数据表
CREATE TABLE IF NOT EXISTS gps_data (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vehicle_number TEXT NOT NULL,
    longitude REAL NOT NULL,
    latitude REAL NOT NULL,
    altitude REAL,
    speed REAL,
    direction REAL,
    timestamp DATETIME NOT NULL,
    gps_status TEXT,
    address TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_gps_vehicle_number ON gps_data(vehicle_number);
CREATE INDEX IF NOT EXISTS idx_gps_timestamp ON gps_data(timestamp);
CREATE INDEX IF NOT EXISTS idx_gps_vehicle_timestamp ON gps_data(vehicle_number, timestamp);

-- PDF模板表
CREATE TABLE IF NOT EXISTS pdf_templates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    template_config TEXT NOT NULL,
    is_default INTEGER NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 用户会话表
CREATE TABLE IF NOT EXISTS user_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    token TEXT NOT NULL UNIQUE,
    expires_at DATETIME NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_sessions_token ON user_sessions(token);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON user_sessions(user_id);

-- 插入默认管理员用户
-- 用户名: admin
-- 密码: admin (bcrypt加密后的值)
INSERT OR IGNORE INTO users (id, username, password, role, status) 
VALUES (1, 'admin', '$2a$10$rNVUJWcj2YX5cPEiQKykx.QggafAwLv1klTgJKQqpnagQdFx0S5Mu', 'admin', 'active');

-- 插入默认PDF模板
INSERT OR IGNORE INTO pdf_templates (id, name, template_config, is_default)
VALUES (1, '默认模板', '{
  "header": {
    "title": "GPS轨迹数据报表"
  },
  "vehicleInfo": {
    "enabled": true,
    "fields": ["vehicleNumber", "startTime", "endTime"]
  },
  "map": {
    "enabled": true,
    "width": 800,
    "height": 600
  },
  "charts": {
    "enabled": true,
    "chartTypes": ["speed", "mileage", "timeDistribution"]
  },
  "table": {
    "enabled": true,
    "maxRows": 1000
  },
  "footer": {
    "enabled": true,
    "showPageNumber": true,
    "showGenerateTime": true
  }
}', 1);
