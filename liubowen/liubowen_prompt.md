# 开发指令记录（追加写入，禁止覆盖）

> 说明：每次向 AI 发出开发指令后，按 `时间 | 提示词全文 | 大模型名称` 追加记录。

---

2026-11-20 14:10:32 | 请初始化本项目：
1、git init + .gitignore（排除 node_modules、.env）+ 首次提交
2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、
3、创建前端首页 index.html，包括姓名柳博文、学号24002120602、项目名称、项目类别（自选、模仿），所有完成的 html 页面的超链接。有 canvas 背景动画。主体是页面链接导航。页面美观。
4、创建 readme.md，在根目录下，包括学号、姓名。 | DeepSeek-V4.1-Flash

2026-11-20 14:16:46 | 创建运行后台的bat文件，在根目录下。 | DeepSeek-V4.1-Flash

2026-11-20 14:18:21 | 创建运行后台的 bat 文件，放在项目根目录：
1、自动切换到 backend 目录再启动（用 %~dp0，双击时不受当前路径影响）；
2、使用 chcp 65001 避免中文日志乱码；
3、启动命令与 package.json 中的脚本保持一致；
4、结尾加 pause，出错时窗口不关闭。 | DeepSeek-V4.1-Flash

2026-11-20 14:27:08 | 在 frontend/ 下创建 database.html：
1、页面有用户名、密码两个输入框，默认用户名 root，密码默认 xxxx，一个"测试连接"按钮；
2、点击后调用后端接口 /api/db-test，把用户名密码发给后端；
3、后端用 mysql2 尝试连接 MySQL，成功返回 { code:0, msg:"数据库连接成功", data:{ 数据库版本 } }，失败返回 code 非 0 和错误信息；
4、前端把结果显示在页面上：成功用绿色，失败用红色，同时在控制台输出；
5、数据库凭据从 backend/.env 读取，不要写死在代码里；
6、完成后在 frontend/index.html 加上本页面的超链接入口。 | DeepSeek-V4.1-Flash

2026-11-20 14:34:30 | 完成科技新闻列表页面，新闻的数据存在数据库表里。网页显示后端接口链接和数据内容。 | DeepSeek-V4.1-Flash

2026-11-20 14:36:20 | 完成科技新闻列表页面：
1、在 MySQL 中建表 lbw_news，字段包含：id、title、summary、content、source、publish_time、cover_img；
2、插入至少 8 条真实的科技新闻测试数据；
3、后端提供 GET /api/news 接口，返回全部新闻（按发布时间倒序），统一 JSON 格式 { code, msg, data }；
4、新建 frontend/news.html，页面顶部显示当前调用的接口地址，下方以列表展示新闻标题、摘要、来源、时间；
5、数据用 fetch 获取，控制台输出返回数据；
6、把建表与插入数据的 SQL 追加写入 backend/lbw_database.md，接口信息追加写入 backend/lbw_interface.md，本次提示词追加写入 liubowen_prompt.md；
7、在 frontend/index.html 增加入口链接。 | DeepSeek-V4.1-Flash

2026-11-20 14:43:10 | 完成图文列表，图片可以使用网络图片或创建图片，创建一个新的表，网页显示后端接口链接和数据内容。 | DeepSeek-V4.1-Flash

2026-11-20 14:45:30 | 完成图文列表页面：
1、在 MySQL 中新建表 wy_gallery，字段：id、title、description、img_url、category、create_time，插入至少 8 条测试数据；
2、后端提供 GET /api/gallery 接口，返回全部图文数据；
3、新建 frontend/gallery.html，页面顶部显示接口地址，下方用网格布局展示"上图下文"卡片：图片、标题、描述；
4、图片加载失败时显示占位色块，不要出现破图图标；
5、页面适配手机宽度；
6、记录写入 backend/lbw_database.md、backend/lbw_interface.md 和 liubowen_prompt.md，并在首页加入口。 | DeepSeek-V4.1-Flash

2026-11-20 14:46:56 | 新建表是lbw-gallery | DeepSeek-V4.1-Flash

2026-11-25 13:44:12 | 使用硅基流动API key创建基本AI应用:AI聊天
Api-key：sk-sxi****已脱敏**** | DeepSeek-V4.1-Flash

2026-11-25 13:56:40 | 使用七牛的 api key 完成在线客服页面：
Model ID：qiniu/conatus-free
Api-key：sk-353****已脱敏****
OpenAI BaseURL：`https://api.qnaigc.com/v1` | DeepSeek-V4.1-Flash

2026-11-25 14:11:05 | # 硅基流动 API Key
SILICONFLOW_API_KEY=sk-sxi****已脱敏****
# API 接入地址（固定）
SILICONFLOW_BASE_URL="https://api.siliconflow.cn/v1"
SILICONFLOW_MODEL="Qwen/Qwen2.5-7B-Instruct"
SILICONFLOW_VISION_MODEL="Qwen/Qwen3-VL-8B-Instruct"

# AI 默认服务商：siliconflow / qiniu
AI_PROVIDER=siliconflow

# 七牛在线客服 API 配置（QINIU_ 前缀，明确区分其他服务）
QINIU_CUSTOMER_SERVICE_BASE_URL="https://api.qnaigc.com/v1"
QINIU_CUSTOMER_SERVICE_MODEL="qiniu/conatus-free"

QINIU_CUSTOMER_SERVICE_API_KEY=sk-353****已脱敏**** | DeepSeek-V4.1-Flash

2026-11-25 14:20:36 | 使用硅基流动 完成在线客服页面： | DeepSeek-V4.1-Flash

2026-11-25 14:26:58 | 完成知识库文件上传功能，构建2个知识库文件，完成基于知识库的问答，支持doc和docx，ppt，完成知识库管理（RAG）：基于本地文件（如 PDF/TXT）上传、解析，构建专属自动客服或问答系统，包括知识库文件上传模块。在控制台输出发送给大模型的数据和接受自大模型的数据。 | DeepSeek-V4.1-Flash

2026-11-25 14:27:44 | 完成图像识别功能，上传图片，返回该图片的描述，使用已有的api-key和模型。 | DeepSeek-V4.1-Flash

2026-11-25 14:50:39 | 实现一个语音识别的功能，使用七牛的Qwen-Audio-3.0-ASR-Flash模型，输入语音，输出文字。 | DeepSeek-V4.1-Flash

2026-11-27 14:26:05 | 把 AI 聊天改造成"中华美食街在线客服"：只回答营业时间、招牌菜、配送范围三类问题； 问到其他内容时礼貌引导留言。 | DeepSeek-V4.1-Flash

2026-11-27 14:32:29 | 生成一个可以说明我的AI大模型功能的网页附有截图说明 | DeepSeek-V4.1-Flash
