# DIP Audit Center

一个面向医院 DIP 运营与病种审核场景的前端演示工程，聚焦两类能力：

- 宏观经营驾驶舱：展示全院结余、风险病组、费用结构、科室盈亏等管理指标。
- 规则审核中心：围绕病种维度，对耗材、药品、检验等项目做聚合审核，并支持患者明细穿透与 AI 推荐系数展示。

项目采用 `React + Vite` 构建前端，配有一个轻量 `Express` API 服务；当 Neo4j 已配置时，审核证据会优先从图数据库读取，未配置时自动回退到前端内置 mock 数据，因此可以先跑界面，再逐步接入真实图谱。

## 功能概览

- 首页经营大盘，包含盈亏、CMI、风险预警、病种排名、待办事项等模块
- 审核中心按病种查看重点干预项与常规项
- 支持患者病历明细穿透，查看医嘱、检验、影像和并发症信息
- 支持 AI 推荐系数与四维查证说明展示
- 可选接入 Neo4j，补充规则、文献、实体等图谱证据

## 技术栈

- 前端：`React 19`、`Vite 6`、`Tailwind CSS 4`、`lucide-react`
- 后端：`Express 5`
- 图数据库：`Neo4j`（可选）

## 本地启动

### 1. 安装依赖

仓库已经包含 `package-lock.json`，首次启动时执行：

```bash
npm install
```

### 2. 启动后端 API

在第一个终端执行：

```bash
npm run dev:api
```

默认监听：

```text
http://127.0.0.1:3001
```

说明：

- 即使没有配置 Neo4j，API 也可以启动
- 未配置 Neo4j 时，`/api/graph/health` 会返回 `not_configured`

### 3. 启动前端

在第二个终端执行：

```bash
npm run dev
```

默认开发地址通常为：

```text
http://localhost:5173
```

如果希望固定到某个端口，例如 `4173`，可以使用：

```bash
npm run dev -- --host 127.0.0.1 --port 4173
```

前端开发态已通过 `vite.config.js` 配置代理：

- `/api` -> `http://127.0.0.1:3001`

也就是说，前端访问 `/api/graph/*` 时会自动转发到本地 API。

## Neo4j 接入

如果你需要让审核中心读取图数据库证据，请在启动 API 前设置环境变量：

```bash
export NEO4J_URI=neo4j://127.0.0.1:7687
export NEO4J_USERNAME=neo4j
export NEO4J_PASSWORD=your-password
export NEO4J_DATABASE=neo4j
export PORT=3001
```

仓库内提供了变量模板：

```bash
cp .env.example .env.local
```

注意：

- 当前后端代码直接读取 `process.env`
- 也就是说，`.env.local` 主要作为变量参考，不会被 `server/index.js` 自动加载
- 如果你希望实际生效，请在启动命令所在终端里 `export` 这些变量，或通过你的终端配置文件注入

### 导入示例图数据

项目内置了一个最小图谱样例：

- [server/seed.cypher](/Users/maier/code/DIP/server/seed.cypher)

可以在 Neo4j Browser 中执行：

```cypher
:source server/seed.cypher
```

如果你的环境不支持 `:source`，直接复制文件内容执行也可以。

### 当前图模型

- `(:AuditItem)`：审核项
- `(:Rule)`：规则节点
- `(:Document)`：指南、文献、制度
- `(:Entity)`：疾病、药品、耗材等实体

当前关系：

- `(:AuditItem)-[:HAS_RULE]->(:Rule)`
- `(:AuditItem)-[:SUPPORTED_BY]->(:Document)`
- `(:AuditItem)-[:RELATES_TO]->(:Entity)`

## 可用脚本

```bash
npm run dev       # 启动前端开发服务器
npm run dev:ui    # 同 dev
npm run dev:api   # 启动本地 API
npm run build     # 构建前端产物
npm run preview   # 预览构建结果
```

## 目录结构

```text
.
├── docs/                 # 补充说明文档
├── server/               # Express API 与 Neo4j 接入
│   ├── index.js
│   ├── neo4j.js
│   └── seed.cypher
├── src/
│   ├── api/graph.js      # 前端图谱接口封装
│   ├── DIPAuditCenter.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── package.json
└── vite.config.js
```

## 当前实现说明

- 首页“经营管理驾驶舱”和“规则审核中心”已经可以完整浏览
- 审核中心在 Neo4j 未配置时会自动展示内置示例数据
- 接入 Neo4j 后，审核项的推荐系数、公式、文献和实体关联会优先由后端接口返回

## 已验证情况

已确认前端开发服务可正常启动，并可在本地访问：

```text
http://127.0.0.1:4173
```

页面已经验证可正常打开、进入“规则审核中心”并显示审核列表。

后端 API 的标准启动方式仍然是：

```bash
npm run dev:api
```

在普通本地终端中启动后会监听 `3001` 端口；当前工程本身也已经实现了 Neo4j 未配置时的 mock 回退逻辑，因此前端界面可以先独立浏览，再按需接入图数据库。
