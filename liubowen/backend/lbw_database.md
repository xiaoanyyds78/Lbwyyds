# 数据库操作记录（追加写入）

> 姓名：柳博文 | 学号：24002120602 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
> 说明：按执行顺序记录建库、建表、改表与数据插入语句，仅凭本文件即可在新机器上完整重建数据库。

---

## 2026-11-20 创建数据库与科技新闻表 lbw_news

```sql
CREATE DATABASE IF NOT EXISTS `lbw_library`
  DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;

USE `lbw_library`;

CREATE TABLE IF NOT EXISTS lbw_news (
  lbw_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '新闻主键',
  lbw_title VARCHAR(200) NOT NULL COMMENT '新闻标题',
  lbw_summary VARCHAR(500) NOT NULL COMMENT '新闻摘要',
  lbw_content TEXT COMMENT '新闻正文',
  lbw_source VARCHAR(100) NOT NULL COMMENT '来源媒体',
  lbw_author VARCHAR(50) NOT NULL COMMENT '作者',
  lbw_category VARCHAR(50) NOT NULL COMMENT '分类',
  lbw_publish_time DATETIME NOT NULL COMMENT '发布时间',
  PRIMARY KEY (lbw_id),
  KEY lbw_idx_publish_time (lbw_publish_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='科技新闻表';
```

## 2026-11-20 插入科技新闻测试数据（10 条）

```sql
INSERT INTO lbw_news (lbw_title, lbw_summary, lbw_content, lbw_source, lbw_author, lbw_category, lbw_publish_time) VALUES
('国产开源大模型发布 300B 多模态版本', '新版本在视觉问答、长文档理解与代码生成三项基准上刷新纪录，并首次开放权重下载。', '研发团队表示，模型权重与推理代码将同步开源，个人开发者可免费商用。', '科技前沿网', '陈晨', '人工智能', '2026-11-19 09:30:00'),
('6G 试验网完成首次跨城高清回传', '运营商联合高校完成 6G 试验网跨城实时高清视频回传，端到端时延低于 5 毫秒。', '本次试验验证了太赫兹频段在城市环境中的可用性，为后续标准制定提供数据支撑。', '通信世界', '李思远', '通信技术', '2026-11-18 14:10:00'),
('国产 GPU 新品发布，单卡算力提升 40%', '面向大模型训练的新一代国产 GPU 正式发布，单卡算力较上一代提升约 40%。', '配套的软件栈同步更新，已适配主流深度学习框架，生态工具链持续完善。', '芯片观察', '王一凡', '硬件芯片', '2026-11-17 10:05:00'),
('量子计算云平台开放公测', '国内量子计算云平台面向高校与中小团队开放公测，提供 100 比特真机访问。', '平台按任务时长计费，并配套提供量子线路可视化编辑器与教学案例库。', '计算未来', '周敏', '前沿计算', '2026-11-16 16:40:00'),
('AI 辅助编程工具进入中学课堂试点', '多所学校在信息技术课中引入 AI 辅助编程工具，帮助学生完成入门项目。', '试点强调代码理解与调试能力，教师端可查看学生与助手的完整交互记录。', '教育信息化', '赵晓', '智能教育', '2026-11-15 08:50:00'),
('开源数据库发布 9.0 版本，主打向量检索', '新版本内置向量索引与混合检索能力，面向 RAG 场景做了性能优化。', '官方基准显示，在千万级向量数据下检索延迟下降约三成，并新增在线扩容能力。', '开源周报', '孙立', '基础软件', '2026-11-14 11:20:00'),
('新能源车企公布固态电池装车路线', '多家车企公布固态电池装车时间表，首批车型预计进入小批量交付阶段。', '业内认为固态电池量产仍受成本与良率制约，短期将与液态电池方案并行发展。', '汽车科技', '刘洋', '新能源', '2026-11-13 15:15:00'),
('可穿戴设备新增无创血糖监测功能', '新一代智能手表加入无创血糖趋势监测，需配合算法校准使用。', '厂商强调该功能用于健康趋势参考，不能替代医疗器械的临床检测结果。', '数码评测', '何静', '消费电子', '2026-11-12 09:00:00'),
('城市级自动驾驶出行服务扩大运营范围', '自动驾驶出行服务在多个城市扩大运营区域，新增夜间时段服务。', '运营方公布的安全报告显示，接管率较去年同期继续下降。', '智慧出行', '郑凯', '自动驾驶', '2026-11-11 18:25:00'),
('绿色数据中心试点 PUE 降至 1.15', '西部某绿色数据中心试点项目全年平均 PUE 降至 1.15，液冷占比超过六成。', '项目方表示，余热回收将为园区提供部分供暖，进一步提升能源利用效率。', '数据中心观察', '吴楠', '绿色算力', '2026-11-10 13:35:00');
```

## 2026-11-20 为 lbw_news 补充封面字段 lbw_cover_img

```sql
ALTER TABLE lbw_news
  ADD COLUMN lbw_cover_img VARCHAR(255) NOT NULL DEFAULT '' COMMENT '封面图片地址' AFTER lbw_content;

-- 测试数据暂无配图，统一置空；后续上传封面后按主键更新
UPDATE lbw_news SET lbw_cover_img = '' WHERE lbw_cover_img IS NULL;
```

> 说明：lbw_news 表结构最终为
> `lbw_id`（主键）、`lbw_title`、`lbw_summary`、`lbw_content`、`lbw_cover_img`、`lbw_source`、`lbw_author`、`lbw_category`、`lbw_publish_time`。
> 按 AGENTS.md 命名规范，表名与字段名统一使用 `lbw_` 前缀。
liubowen
## 2026-11-20 创建图文列表表 lbw_gallery

```sql
CREATE TABLE IF NOT EXISTS lbw_gallery (
  lbw_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  lbw_title VARCHAR(120) NOT NULL COMMENT '标题',
  lbw_desc VARCHAR(255) NOT NULL COMMENT '简介',
  lbw_image VARCHAR(255) NOT NULL COMMENT '图片地址',
  lbw_category VARCHAR(50) NOT NULL COMMENT '分类',
  lbw_publish_time DATETIME NOT NULL COMMENT '发布时间',
  PRIMARY KEY (lbw_id),
  KEY lbw_idx_gallery_time (lbw_publish_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='图文列表';
```

## 2026-11-20 插入图文测试数据（8 条，配图为本地生成图片）

```sql
INSERT INTO lbw_gallery (lbw_title, lbw_desc, lbw_image, lbw_category, lbw_publish_time) VALUES
('AI 加速芯片特写', '指甲盖大小的芯片里集成上千亿晶体管，算力与能效成为新的竞争焦点。', 'images/lbw_gallery/lbw_gallery_01.jpg', '人工智能', '2026-11-20 10:20:00'),
('夜间火箭发射', '运载火箭腾空而起，尾焰照亮云层，商业航天发射频次再创新高。', 'images/lbw_gallery/lbw_gallery_02.jpg', '航天科技', '2026-11-19 21:05:00'),
('量子计算机低温装置', '稀释制冷机内的量子处理器需要在接近绝对零度的环境中工作。', 'images/lbw_gallery/lbw_gallery_03.jpg', '前沿计算', '2026-11-18 15:40:00'),
('人形机器人走进实验室', '人形机器人在实验室完成抓取、行走等任务测试，硬件成本持续下降。', 'images/lbw_gallery/lbw_gallery_04.jpg', '机器人', '2026-11-17 09:15:00'),
('液冷数据中心机房', '液冷技术大幅降低散热能耗，绿色数据中心 PUE 不断逼近理论极限。', 'images/lbw_gallery/lbw_gallery_05.jpg', '绿色算力', '2026-11-16 14:30:00'),
('自动驾驶夜间路测', '雨天夜间场景是自动驾驶感知的难点，多传感器融合方案持续迭代。', 'images/lbw_gallery/lbw_gallery_06.jpg', '自动驾驶', '2026-11-15 20:10:00'),
('折叠屏手机产品图', '铰链与柔性屏工艺成熟，折叠屏设备正从尝鲜走向主力机型。', 'images/lbw_gallery/lbw_gallery_07.jpg', '消费电子', '2026-11-14 11:50:00'),
('海上风电场的日落', '海上风电单机容量持续提升，成为新能源装机增长的重要来源。', 'images/lbw_gallery/lbw_gallery_08.jpg', '新能源', '2026-11-13 18:20:00');
```

> 说明：图片文件位于 `frontend/images/lbw_gallery/`，数据库仅保存相对路径，重建时需同时拷贝该目录。

## 2026-11-20 统一图文表为 lbw_gallery（字段改为 id/title/description/img_url/category/create_time）

```sql
-- 将原 lbw_gallery 的字段名调整为作业要求的字段
ALTER TABLE lbw_gallery
  CHANGE COLUMN lbw_id id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  CHANGE COLUMN lbw_title title VARCHAR(120) NOT NULL COMMENT '标题',
  CHANGE COLUMN lbw_desc description VARCHAR(255) NOT NULL COMMENT '描述',
  CHANGE COLUMN lbw_image img_url VARCHAR(255) NOT NULL COMMENT '图片地址',
  CHANGE COLUMN lbw_category category VARCHAR(50) NOT NULL COMMENT '分类',
  CHANGE COLUMN lbw_publish_time create_time DATETIME NOT NULL COMMENT '创建时间';

-- 删除临时创建的 wy_gallery，图文数据统一由 lbw_gallery 提供
DROP TABLE IF EXISTS wy_gallery;
```

> 最终图文表结构：
> `lbw_gallery(id, title, description, img_url, category, create_time)`，共 8 条测试数据，
> 图片相对路径为 `images/lbw_gallery/lbw_gallery_01.jpg` ~ `lbw_gallery_08.jpg`。
面积/
---

## 2026-11-25 新建知识库表 lbw_kb_file / lbw_kb_chunk

```sql
CREATE TABLE IF NOT EXISTS lbw_kb_file (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  file_name VARCHAR(255) NOT NULL COMMENT '文件名',
  file_type VARCHAR(20) NOT NULL COMMENT '文件类型',
  file_size INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '文件大小(字节)',
  chunk_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '切块数量',
  create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '上传时间',
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库文件';

CREATE TABLE IF NOT EXISTS lbw_kb_chunk (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  file_id INT UNSIGNED NOT NULL COMMENT '所属文件',
  seq INT UNSIGNED NOT NULL COMMENT '块序号',
  content TEXT NOT NULL COMMENT '文本内容',
  PRIMARY KEY (id),
  KEY idx_file (file_id),
  CONSTRAINT fk_lbw_kb_chunk_file FOREIGN KEY (file_id) REFERENCES lbw_kb_file (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库文本切块';
```

> 说明：切块内容由后端解析文件后自动写入，无法直接用固定 INSERT 表达。
> 两个示例知识库文件位于 `backend/kb_samples/`：
> `图书馆借阅规则.docx`（借阅期限、册数、续借、逾期、预约、赔偿、离校）
> `读者服务指南.txt`（开放时间、入馆、办证、自助借还、座位预约、研讨间、文献传递、咨询电话）。
> 在新机器上重建时，启动后打开 `kb.html` 分别上传这两个文件即可完成入库。
