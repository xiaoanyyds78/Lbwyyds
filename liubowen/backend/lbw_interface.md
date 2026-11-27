# 接口记录（追加写入）

> 姓名：柳博文 | 学号：24002120602 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
> 说明：每次创建或修改接口后追加一条记录，格式为：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间

---

## GET /api/health

- 接口路径：`/api/health`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式：

```json
{
  "code": 0,
  "msg": "服务运行正常",
  "data": {
    "service": "lbw-backend",
    "port": 8602,
    "time": "2026/11/20 14:13:09"
  }
}
```

- 修改时间：2026-11-20

---

## POST /api/db-test

- 接口路径：`/api/db-test`
- HTTP 方法：`POST`
- 请求参数（JSON）：账号密码由请求体传入，主机、端口从 `.env` 读取

```json
{
  "username": "root",
  "password": "xxxx"
}
```

- 响应格式（连接成功）：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": { "version": "8.0.45" }
}
```

- 响应格式（连接失败）：

```json
{
  "code": 1,
  "msg": "数据库连接失败：Access denied for user 'root'@'localhost' (using password: YES)",
  "data": { "errno": 1045, "errorCode": "ER_ACCESS_DENIED_ERROR" }
}
```

- 修改时间：2026-11-20

---

## GET /api/news

- 接口路径：`/api/news`
- HTTP 方法：`GET`
- 请求参数：无（按发布时间倒序返回全部科技新闻）
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "新闻列表获取成功",
  "data": {
    "total": 10,
    "list": [
      {
        "lbw_id": 1,
        "lbw_title": "国产开源大模型发布 300B 多模态版本",
        "lbw_summary": "新版本在视觉问答、长文档理解与代码生成三项基准上刷新纪录，并首次开放权重下载。",
        "lbw_source": "科技前沿网",
        "lbw_author": "陈晨",
        "lbw_category": "人工智能",
        "lbw_publish_time": "2026-11-19 09:30"
      }
    ]
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 500,
  "msg": "新闻列表获取失败：数据库错误信息",
  "data": {}
}
```

- 修改时间：2026-11-20

---

## GET /api/news（2026-11-20 更新）

- 接口路径：`/api/news`（路径与方法不变）
- 变更内容：返回的每条新闻新增字段 `lbw_cover_img`（封面图片地址，暂无配图时为空字符串）
- 响应示例：

```json
{
  "code": 0,
  "msg": "新闻列表获取成功",
  "data": {
    "total": 10,
    "list": [
      {
        "lbw_id": 1,
        "lbw_title": "国产开源大模型发布 300B 多模态版本",
        "lbw_summary": "新版本在视觉问答、长文档理解与代码生成三项基准上刷新纪录，并首次开放权重下载。",
        "lbw_cover_img": "",
        "lbw_source": "科技前沿网",
        "lbw_author": "陈晨",
        "lbw_category": "人工智能",
        "lbw_publish_time": "2026-11-19 09:30"
      }
    ]
  }
}
```

- 修改时间：2026-11-20

---

## GET /api/gallery

- 接口路径：`/api/gallery`
- HTTP 方法：`GET`
- 请求参数：无（按发布时间倒序返回全部图文）
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "图文列表获取成功",
  "data": {
    "total": 8,
    "list": [
      {
        "lbw_id": 1,
        "lbw_title": "AI 加速芯片特写",
        "lbw_desc": "指甲盖大小的芯片里集成上千亿晶体管，算力与能效成为新的竞争焦点。",
        "lbw_image": "images/lbw_gallery/lbw_gallery_01.jpg",
        "lbw_category": "人工智能",
        "lbw_publish_time": "2026-11-20 10:20"
      }
    ]
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 500,
  "msg": "图文列表获取失败：数据库错误信息",
  "data": {}
}
```

- 修改时间：2026-11-20

---

## GET /api/gallery（2026-11-20 更新：数据源改为 lbw_gallery）

- 接口路径：`/api/gallery`（路径与方法不变）
- 变更内容：数据源由临时表 wy_gallery 改为 `lbw_gallery`，字段名统一为
  `id`、`title`、`description`、`img_url`、`category`、`create_time`
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "图文列表获取成功",
  "data": {
    "total": 8,
    "list": [
      {
        "id": 1,
        "title": "AI 加速芯片特写",
        "description": "指甲盖大小的芯片里集成上千亿晶体管，算力与能效成为新的竞争焦点。",
        "img_url": "images/lbw_gallery/lbw_gallery_01.jpg",
        "category": "人工智能",
        "create_time": "2026-11-20 10:20"
      }
    ]
  }
}
```

- 修改时间：2026-11-20

---

## POST /api/chat（AI 聊天，接入硅基流动大模型）

- 接口路径：`/api/chat`
- HTTP 方法：`POST`
- 请求参数（JSON）：`messages` 为对话数组，元素包含 `role`（system / user / assistant）与 `content`；
  单次最多 20 条，单条内容不超过 2000 字。
  API Key、模型名由服务端 `.env` 的 `SILICONFLOW_API_KEY`、`SILICONFLOW_MODEL` 提供，不经过前端。

```json
{
  "messages": [
    { "role": "user", "content": "用一句话说明什么是 RESTful API" }
  ]
}
```

- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "回复成功",
  "data": {
    "reply": "RESTful API 是一种基于 HTTP 协议的设计风格……",
    "model": "Qwen/Qwen2.5-7B-Instruct",
    "usage": { "prompt_tokens": 20, "completion_tokens": 60, "total_tokens": 80 }
  }
}
```

- 响应格式（参数错误 / 调用失败）：

```json
{
  "code": 400,
  "msg": "消息内容不能为空",
  "data": {}
}
```

```json
{
  "code": 502,
  "msg": "AI 服务调用失败：请求 AI 服务超时",
  "data": {}
}
```

- 修改时间：2026-11-25
k+k+
---

## POST /api/service（在线客服，接入七牛云 AI）

- 接口路径：`/api/service`
- HTTP 方法：`POST`
- 请求参数（JSON）：`messages` 为对话数组，元素包含 `role`（user / assistant）与 `content`；
  单次最多 20 条，单条不超过 2000 字。客服人设由服务端 system 消息注入，
  密钥与模型取自 `.env` 的 `QINIU_API_KEY`、`QINIU_MODEL`。

```json
{
  "messages": [
    { "role": "user", "content": "图书可以续借吗？能续借几次？" }
  ]
}
```

- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "回复成功",
  "data": {
    "reply": "可以的，图书支持线上续借哦～在「我的借阅」中找到对应图书，点击续借即可……",
    "model": "qiniu/conatus-free",
    "usage": { "prompt_tokens": 120, "completion_tokens": 90, "total_tokens": 210 }
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 502,
  "msg": "客服服务调用失败：请求客服服务超时",
  "data": {}
}
```

- 修改时间：2026-11-25

---

## POST /api/service（2026-11-25 更新：客服改接硅基流动）

- 接口路径与请求参数不变：`POST /api/service`，`{ "messages": [{ "role": "user", "content": "..." }] }`
- 变更内容：上游服务商由七牛云改为硅基流动，配置读取 `.env` 的
  `SILICONFLOW_API_KEY`、`SILICONFLOW_BASE_URL`、`SILICONFLOW_MODEL`
- 响应示例：

```json
{
  "code": 0,
  "msg": "回复成功",
  "data": {
    "reply": "当然可以续借图书哦！每本书最多可以续借一次，每次续借期限为 15 天……",
    "model": "Qwen/Qwen2.5-7B-Instruct",
    "usage": { "prompt_tokens": 130, "completion_tokens": 70, "total_tokens": 200 }
  }
}
```

- 修改时间：2026-11-25

---

## POST /api/kb/upload（知识库文件上传解析）

- 接口路径：`/api/kb/upload`
- HTTP 方法：`POST`，`multipart/form-data`
- 请求参数：`file` —— 支持 txt / md / pdf / doc / docx / ppt / pptx，单文件不超过 10MB
- 处理逻辑：解析文本 → 按 400 字切块（重叠 60 字）→ 写入 lbw_kb_file 与 lbw_kb_chunk
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "文件解析成功，已加入知识库",
  "data": { "id": 3, "file_name": "图书馆借阅规则.docx", "file_type": "docx", "chunk_count": 1 }
}
```

- 修改时间：2026-11-25

---

## GET /api/kb/files（知识库文件列表）

- 接口路径：`/api/kb/files`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式：

```json
{
  "code": 0,
  "msg": "知识库文件获取成功",
  "data": {
    "total": 2,
    "total_chunks": 2,
    "list": [
      { "id": 2, "file_name": "读者服务指南.txt", "file_type": "txt", "file_size": 748, "chunk_count": 1, "create_time": "2026-11-25 14:19" }
    ]
  }
}
```

- 修改时间：2026-11-25

---

## DELETE /api/kb/files/:id（删除知识库文件）

- 接口路径：`/api/kb/files/:id`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `id`，示例 `/api/kb/files/3`
- 说明：删除文件记录，关联切块由外键级联删除
- 响应格式：

```json
{ "code": 0, "msg": "文件已从知识库删除", "data": { "id": 3 } }
```

- 修改时间：2026-11-25

---

## POST /api/kb/ask（基于知识库的 RAG 问答）

- 接口路径：`/api/kb/ask`
- HTTP 方法：`POST`
- 请求参数（JSON）：

```json
{ "question": "图书逾期会怎么处理？" }
```

- 处理逻辑：按中文二元词重合度检索知识库切块（Top 4）→ 拼装提示词 → 调用硅基流动大模型；
  发送给模型的数据与模型返回的数据均打印在后端控制台
- 响应格式：

```json
{
  "code": 0,
  "msg": "回答成功",
  "data": {
    "answer": "逾期后每册每天收取 0.2 元滞纳金，单册上限 20 元；逾期超过 30 天暂停借阅权限。",
    "model": "Qwen/Qwen2.5-7B-Instruct",
    "sources": [
      { "file_id": 1, "file_name": "图书馆借阅规则.docx", "seq": 1, "score": 0.271, "snippet": "……" }
    ]
  }
}
```

- 修改时间：2026-11-25

---

## POST /api/vision（图像识别）

- 接口路径：`/api/vision`
- HTTP 方法：`POST`，`multipart/form-data`
- 请求参数：`image` —— 支持 jpg / jpeg / png / webp / gif / bmp，单张不超过 5MB
- 处理逻辑：图片转 base64 data URL → 调用硅基流动视觉模型
  `SILICONFLOW_VISION_MODEL`（Qwen/Qwen3-VL-8B-Instruct）→ 返回中文描述；
  服务端控制台打印发送给大模型的数据与模型返回的数据
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "识别成功",
  "data": {
    "description": "画面主体为一枚火箭正垂直升空，尾焰呈炽热的橙黄色……",
    "model": "Qwen/Qwen3-VL-8B-Instruct",
    "file_name": "lbw_gallery_02.jpg",
    "usage": { "prompt_tokens": 3688, "completion_tokens": 114, "total_tokens": 3802 }
  }
}
```

- 响应格式（失败）：

```json
{ "code": 502, "msg": "图像识别失败：请求视觉模型超时", "data": {} }
```

- 修改时间：2026-11-25

---

## POST /api/asr（语音识别）

- 接口路径：`/api/asr`
- HTTP 方法：`POST`，`multipart/form-data`
- 请求参数：`audio` —— 支持 wav / mp3 / m4a / webm / ogg / amr，不超过 10MB
- 处理逻辑：转发到七牛云 `POST https://api.qnaigc.com/v1/audio/transcriptions`，
  模型取自 `.env` 的 `QINIU_ASR_MODEL`（qwen-audio-3.0-asr-flash）；
  服务端控制台打印请求参数与模型返回数据
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "识别成功",
  "data": {
    "text": "你好，欢迎使用语音识别功能。这是星河书阁图书馆。",
    "model": "qwen-audio-3.0-asr-flash",
    "file_name": "lbw_asr_test.wav",
    "seconds": 6
  }
}
```

- 响应格式（失败）：

```json
{ "code": 400, "msg": "语音识别失败：仅支持 wav / mp3 / webm / ogg / m4a / amr 音频", "data": {} }
```

- 修改时间：2026-11-25

---

## POST /api/chat（中华美食街在线客服，2026-11-27 改造）

- 接口路径：`/api/chat`
- HTTP 方法：`POST`
- 请求参数：`messages` 数组（`role` 仅 user / assistant 生效，system 消息会被服务端丢弃）

```json
{ "messages": [{ "role": "user", "content": "你们营业时间是几点？" }] }
```

- 处理逻辑：服务端强制注入客服人设「小味」，只允许回答营业时间、招牌菜、配送范围，
  其他问题统一礼貌说明并引导留言；温度 0.2，最多返回 512 tokens
- 响应格式：

```json
{
  "code": 0,
  "msg": "回复成功",
  "data": {
    "reply": "抱歉，价格问题我这边无法解答，只能回答营业时间、招牌菜和配送范围哦。您可以在留言区留下联系方式和具体问题，工作人员会尽快与您联系。",
    "model": "Qwen/Qwen2.5-7B-Instruct",
    "usage": { "prompt_tokens": 318, "completion_tokens": 30, "total_tokens": 348 }
  }
}
```

- 修改时间：2026-11-27
