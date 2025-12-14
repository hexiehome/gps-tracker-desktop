# 高德地图API密钥申请指南

## 申请步骤

### 1. 注册高德开放平台账号

访问 [高德开放平台](https://lbs.amap.com/) 并注册账号。

### 2. 创建应用

1. 登录后进入 [控制台](https://console.amap.com/dev/key/app)
2. 点击"创建新应用"
3. 填写应用信息：
   - 应用名称：跨平台桌面端GPS数据管理与分析工具
   - 应用类型：Web端（JS API）

### 3. 添加Key

1. 在应用列表中找到刚创建的应用
2. 点击"添加Key"
3. 填写Key信息：
   - Key名称：GPS Tracker Desktop
   - 服务平台：Web端（JS API）
   - 白名单：留空（开发环境）或填写您的域名

### 4. 获取Key

创建成功后，您会看到生成的Key（一串字符串）。

### 5. 配置到项目

将获取的Key配置到项目中：

#### 方法1：修改 .env 文件

```bash
# 地图服务API密钥（高德地图）
VITE_AMAP_KEY=你的高德地图Key
```

#### 方法2：修改 config/app.config.json

```json
{
  "map": {
    "provider": "amap",
    "apiKey": "你的高德地图Key",
    "defaultCenter": [116.404, 39.915],
    "defaultZoom": 11
  }
}
```

### 6. 重启项目

修改配置后，需要重启Vite开发服务器：

```bash
# 停止当前服务
Ctrl + C

# 重新启动
npm run dev
```

然后重启Electron应用。

## 注意事项

1. **配额限制**：免费版每天有调用次数限制（通常为30万次/天）
2. **安全性**：生产环境建议配置白名单
3. **密钥保护**：不要将密钥提交到公开的代码仓库

## 替代方案

如果暂时无法申请高德地图密钥，可以改回使用百度地图：

1. 将地图组件改回百度地图实现
2. 使用已有的百度地图密钥：`19e0a68e65b5a5fec3fa505651fe671c`

## 相关链接

- [高德开放平台](https://lbs.amap.com/)
- [高德地图JS API文档](https://lbs.amap.com/api/javascript-api/summary)
- [Key申请指南](https://lbs.amap.com/api/javascript-api/guide/abc/prepare)
