# 多语言智能客服工作台

> 代码说明文档（README 形式）。当前版本为可直接运行的前端工程，按客服坐席日常接待、工单跟进、知识查询、客户管理和系统配置流程组织。

## 一、基本信息与开发模式申报

| 项 | 内容 |
| --- | --- |
| 姓名 | 付沐源 |
| 学号 | 241411040157 |
| 作品名称 | 多语言智能客服工作台 |
| 申报轨道 | **轨道 B（AI 辅助开发）** |
| Git 仓库地址 | https://github.com/FMY-afk/smart-cs-web |

系统面向中小团队客服坐席的日常工作场景：客户从网页、微信、邮件、小程序等渠道进入后，客服需要在同一个工作台内完成接入会话、查询知识、回复客户、创建工单、维护客户资料和跟进处理状态。当前版本支持两种运行方式：只打开静态页面时使用浏览器本地存储；启动 Spring Boot 后，业务数据可通过 `/api/state` 保存到 H2 或 MySQL 数据库。

## 二、系统概述与创意亮点

核心业务流程：

```text
客服登录 → 工作台查看待办 → 接入会话 → 查询知识并回复
        → 将会话问题转为工单 → 跟进工单状态
        → 沉淀客户资料与知识文章 → 系统管理与操作日志留痕
```

主要特点：

1. **按真实客服后台设计**：采用传统管理系统的顶部导航、筛选栏、数据表格、状态标签、分页、弹窗表单和详情抽屉，不使用宣传页式 Hero、渐变光效或大面积装饰。
2. **工作台待办可直接跳转**：进行中会话、未结工单、可用知识文章、客户总数四张统计卡均可点击进入对应模块；紧急工单和等待接入列表也提供快捷处理入口。
3. **会话与工单联动**：会话可以直接转工单，客户和聊天背景自动带入；工单客户既可以选择已有客户，也可以直接输入新客户姓名，保存时自动建立客户档案。
4. **知识库辅助回复**：支持按标题、标签、正文和语言进行本地加权匹配，客服可在会话页右侧查询统一回复口径。
5. **客户资料连续沉淀**：客户列表、客户详情、关联会话和关联工单相互对应，避免每次处理问题都重新询问基础信息。
6. **系统管理完整**：包含权限矩阵、账号管理、操作日志、个人资料和接待偏好；关键新增、编辑、删除和状态流转会写入本地日志。
7. **两种启动方式**：只看页面时可直接打开 `frontend/index.html`；需要数据库持久化时，双击 `start.bat` 启动 Spring Boot，默认使用 H2 文件数据库，不需要额外安装 MySQL。

> 说明：当前“自动回复”和“知识检索”仍是前端本地规则实现；后端已提供健康检查、登录校验和业务 JSON 状态持久化接口，后续可继续拆分为会话、工单、知识、客户等独立 REST 接口。

## 三、技术架构与目录结构

| 层 | 技术 |
| --- | --- |
| 前端 | HTML5、原生 CSS3、原生 JavaScript（ES6+），Hash 路由、事件委托、模板字符串渲染 |
| 图表 | 手写 SVG 折线图与 CSS 条形图，未引入 ECharts 等外部依赖 |
| 后端 | Spring Boot 4.0、Spring MVC、MyBatis、Maven Wrapper |
| 数据库 | 默认 H2 文件数据库（MySQL 兼容模式），另提供 MySQL 8 建表脚本和 `mysql` Profile |
| 数据存储 | 离线模式使用 `localStorage`；后端模式通过 `/api/state` 写入数据库，登录态使用 `sessionStorage` |
| 启动方式 | Windows `start.bat` 一键启动后端并打开浏览器，也可直接打开静态 HTML |

```text
smart-cs-web/
├── docs/screenshots/                README 使用的真实页面截图
├── frontend/
│   ├── index.html                   登录页与应用壳
│   ├── css/app.css                  全部页面样式
│   └── js/app.js                    路由、状态、业务渲染与交互逻辑
├── scripts/
│   ├── open-page.ps1                仅打开静态页面
│   └── start-dev.ps1                启动后端、轮询健康检查并打开浏览器
├── sql/
│   ├── schema.sql                   MySQL 建库建表脚本
│   └── data.sql                     MySQL 演示数据
├── src/main/java/com/example/smartcs/
│   ├── common/                      统一返回体、全局异常处理
│   ├── config/CorsConfig.java       跨域配置
│   ├── controller/                  登录、健康检查、整库同步、工作台和各业务 CRUD
│   ├── entity/                      Customer、Conversation、Ticket 等实体
│   ├── mapper/                      MyBatis Mapper 接口
│   ├── service/                     业务服务层
│   └── SmartCsApplication.java      Spring Boot 启动类
├── src/main/resources/
│   ├── application.properties       默认 H2 配置
│   ├── application-mysql.yml        MySQL Profile
│   └── db/
│       ├── schema-h2.sql            H2 建表脚本
│       ├── data-h2.sql              H2 演示数据
│       └── schema-mysql.sql         MySQL 建表脚本
├── pom.xml                          Maven 依赖与构建配置
├── mvnw.cmd                         Windows Maven Wrapper
├── start.bat                        Windows 一键启动
├── README.md
└── 使用说明.md
```

当前前端为可直接运行的原生 HTML/CSS/JS 版本。后端同时提供两套数据接口：`/api/state` 用于现有前端整库状态同步；客户、会话、工单、知识库、用户、日志和工作台已提供独立的 `Controller → Service → Mapper` CRUD 接口，并初始化演示数据，后续可逐模块把前端切换到这些接口。

## 四、核心代码与设计说明

### 1. 本地数据模型

首次打开时由 `seedDB()` 生成示例数据，主要包括：

- `customers`：客户姓名、联系方式、渠道、语言、等级、标签和最近联系时间。
- `conversations`：会话渠道、语言、状态、未读数、客服、消息列表和客户编号。
- `tickets`：工单编号、标题、客户、类型、优先级、状态、处理人、截止时间和处理描述。
- `knowledge`：知识标题、分类、语言、状态、标签、正文、查看量和更新时间。
- `users`：客服账号、角色、部门和启用状态。
- `logs`：登录、接入会话、工单变更、知识维护、客户维护和设置修改记录。
- `profile`、`settings`：当前客服资料与接待偏好。

离线模式下，数据通过 `loadDB()` 从 `localStorage["smart_cs_platform_v1"]` 读取，通过 `saveDB()` 写回。通过 `http://localhost:8080` 访问时，页面会先请求 `/api/state` 获取数据库状态；本地保存后使用防抖请求同步到后端。旧版本数据中的 `admin` 账号、历史演示姓名或已删除的部门字段，会在加载时执行轻量迁移。

### 2. Hash 路由与页面渲染

系统使用 `#/dashboard`、`#/chat`、`#/ticket`、`#/knowledge`、`#/customer`、`#/system` 区分模块。路由变化后由统一渲染函数替换主内容区域，并根据当前模块恢复筛选条件、分页和选中会话。

工作台 `renderDashboard()` 实时统计：

- 非结束状态会话数和待接入数量；
- 未解决、未关闭工单数量和当日新建数量；
- 已发布知识文章数量；
- 客户总数和 VIP 客户数量；
- 近 14 日会话趋势、语言分布、渠道分布、紧急工单和等待接入列表。

四张指标卡使用 `<a class="stat" href="#/...">` 实现，支持点击跳转、键盘聚焦和悬停反馈。

### 3. 会话接待

会话模块采用三栏结构：

1. 左侧为会话搜索、状态筛选、语言筛选和会话列表；
2. 中间为消息记录、客户消息、客服消息、时间和会话操作；
3. 右侧为客户资料、回复助手和工单创建入口。

支持接入待人工会话、结束会话、恢复接待、发送消息、显示未读标记和从当前会话创建工单。会话结束后不能继续发送消息，需要先恢复接待。

### 4. 工单与客户联动

工单表单支持标题、客户、类型、优先级、状态、处理人、截止日期和问题描述。客户字段使用“输入框 + `datalist` 候选列表”的组合控件：

- 可以从已有客户中选择；
- 也可以直接输入新的客户姓名；
- 保存工单时如果客户不存在，会自动创建基础客户档案；
- 编辑工单时修改客户姓名，会匹配已有客户或重命名当前关联客户。

工单列表支持关键词搜索、状态筛选、优先级筛选、分页和行内状态流转。截止日期在编辑时统一转换为 `YYYY-MM-DD`，避免日期控件无法回显。

### 5. 知识库检索

知识库支持文章新增、编辑、查看、删除、分类筛选、状态筛选和关键词搜索。回复查询会对标题、标签、正文和语言进行匹配，并返回匹配度与分类信息。

中文文本采用字符二元组思路建立本地匹配项，英文按单词匹配；该实现不依赖外部搜索服务，适合离线演示和后续替换为真实检索接口。

### 6. 系统管理与操作反馈

系统管理包含：

- **角色权限**：按工作台、会话、工单、知识库、客户、统计和系统模块展示权限矩阵；
- **账号管理**：维护客服人员资料、角色、部门和启用状态；
- **操作日志**：记录关键业务操作；
- **系统设置**：维护姓名、账号、手机号、邮箱，以及声音提醒、自动分配和回复助手开关。

通用弹窗、删除确认、表单校验、Toast 提示、空状态和分页均由前端统一组件函数生成。当前权限矩阵用于界面展示；接入后端后，真正的权限校验必须在服务端接口再次执行。

### 7. 登录状态

当前使用固定前端账号：

```text
账号：241411040157
密码：123456
显示姓名：付沐源
```

通过后端地址访问时，登录会请求 `POST /api/auth/login`；直接以本地文件打开时保留前端校验，方便无后端预览。登录成功后在 `sessionStorage["smart_cs_auth"]` 写入登录标记，“记住账号”只保存账号，不保存密码。当前后端登录账号固定为 `241411040157 / 123456`，账号管理中的新增人员暂未接入独立密码表。

## 五、环境配置与运行指南

### 1. 运行环境

后端模式需要：

- JDK 21 及以上；
- Maven Wrapper 会自动下载 Maven，无需单独安装；
- 默认使用 H2 文件数据库，无需安装 MySQL；
- 浏览器建议使用 Edge 或 Chrome 较新版本。

如果只查看静态页面，不需要 JDK 和数据库，直接打开 `frontend/index.html` 即可。

### 2. 一键启动完整项目

双击项目根目录的：

```text
start.bat
```

脚本会自动使用本机 IDEA 自带的 JBR 21（如果存在），在独立窗口执行 `mvnw.cmd spring-boot:run`，等待 `http://127.0.0.1:8080/api/health` 就绪后打开：

```text
http://localhost:8080/
```

已验证接口：

- `GET /api/health`：健康检查；
- `POST /api/auth/login`：账号密码校验；
- `GET/PUT /api/state`：现有前端整库状态读取与保存；
- `GET /api/dashboard/overview`：工作台数据库统计；
- `/api/customers`、`/api/conversations`、`/api/tickets`、`/api/knowledge-articles`、`/api/users`、`/api/logs`：均支持列表、详情、新增、修改和删除。

### 3. 手动启动

```powershell
$env:JAVA_HOME = '你的 JDK 21 目录'
.\mvnw.cmd spring-boot:run
```

然后访问 `http://localhost:8080/`。

只运行前端静态页面时，可执行：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\open-page.ps1
```

或直接打开：

```text
frontend/index.html
```

### 4. 切换到 MySQL

先安装并启动 MySQL 8，然后执行项目根目录 `sql/` 下的脚本：

```bash
mysql -uroot -p --default-character-set=utf8mb4 < sql/schema.sql
mysql -uroot -p --default-character-set=utf8mb4 < sql/data.sql
```

也可以使用 `src/main/resources/db/schema-mysql.sql`，内容与 `sql/schema.sql` 保持一致。

使用 MySQL Profile 启动：

```powershell
$env:DB_USERNAME = 'root'
$env:DB_PASSWORD = '你的MySQL密码'
.\mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=mysql
```

### 5. 数据存储与重置

- 静态模式：数据保存在浏览器 `localStorage`。
- 后端模式：前端启动时优先读取 `/api/state`，保存操作会防抖写入 H2 数据库文件 `data/smartcs.mv.db`。
- 删除项目根目录的 `data/` 目录会清空后端状态；浏览器本地缓存可通过 `localStorage.clear(); sessionStorage.clear(); location.reload();` 清除。

### 6. 已提供的业务接口与后续拆分

六个基础模块均已提供统一 REST CRUD：

| 模块 | 接口前缀 |
| --- | --- |
| 客户管理 | `/api/customers` |
| 会话接待 | `/api/conversations` |
| 工单管理 | `/api/tickets` |
| 知识库 | `/api/knowledge-articles` |
| 坐席账号 | `/api/users` |
| 操作日志 | `/api/logs` |
| 工作台统计 | `/api/dashboard/overview` |

每个前缀均支持 `GET /`、`GET /{id}`、`POST /`、`PUT /{id}`、`DELETE /{id}`。当前前端页面仍通过 `/api/state` 整库同步以保证复杂交互完整；下一步可把会话发消息、工单状态流转、知识检索等动作拆成专用接口，并让 `frontend/js/app.js` 按模块调用上述 REST API。

## 六、相关功能截图

以下截图来自当前前端页面的本地运行效果，可通过 `start.bat` 启动后访问 `http://localhost:8080/`，或直接打开 `frontend/index.html`。

**图 1　客服登录页**

![客服登录页](docs/screenshots/01-login.png)

登录页展示客服账号入口、记住账号和登录前值班统计，使用账号 `241411040157`、密码 `123456` 进入系统。

**图 2　工作台**

![工作台](docs/screenshots/02-dashboard.png)

工作台展示进行中会话、未结工单、可用知识文章和客户总数，四张统计卡均可点击进入对应模块；下方展示接待趋势、语言渠道分布、紧急工单和等待接入列表。

**图 3　会话接待**

![会话接待](docs/screenshots/03-chat.png)

会话接待页包含会话列表、聊天记录、接入操作、回复输入区和回复助手，支持从当前会话直接创建工单。

**图 4　工单管理**

![工单管理](docs/screenshots/04-ticket.png)

工单列表展示编号、标题、客户、类型、优先级和状态，支持搜索、筛选、状态流转、新建、编辑、详情和删除。

**图 5　知识库**

![知识库](docs/screenshots/05-knowledge.png)

知识库展示文章分类、语言、发布状态、查看量和更新时间，并提供回复查询入口。

**图 6　客户管理**

![客户管理](docs/screenshots/06-customer.png)

客户列表展示联系方式、来源渠道、语言、客户等级和标签，可进一步查看客户资料、关联会话和关联工单。

**图 7　系统管理**

![系统管理](docs/screenshots/07-system.png)

系统管理包含角色权限、账号管理、操作日志和系统设置；当前版本开放全部前端菜单和操作入口，关键操作会记录到本地日志。

---

### 当前进度

已完成：客服登录、工作台统计与卡片跳转、会话接待、工单全流程、知识库查询、客户资料、账号与权限界面、操作日志、接待偏好、本地数据持久化、表单校验、空状态和删除确认；项目已整理为 `frontend + docs/screenshots + start.bat + README.md` 结构并推送到 GitHub 私有仓库。

后续可选：接入真实后端与数据库、实现账号注册和密码加密、增加工单分页查询接口、接入真实多语言 ASR/翻译/大模型回复、增加坐席工作量统计和数据导出。
