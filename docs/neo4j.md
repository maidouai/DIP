# Neo4j 接入说明

## 这次改了什么

- 新增 `server/index.js`：提供 Neo4j 健康检查和审核项图查询接口。
- 新增 `server/neo4j.js`：集中管理驱动与连接配置。
- 新增 `src/api/graph.js`：前端访问 `/api/graph` 的薄封装。
- 新增 `server/seed.cypher`：可直接导入的示例图数据。
- 更新 `src/DIPAuditCenter.jsx`：页面会优先读取 Neo4j 图谱证据，失败时自动回退 mock。
- 更新 `vite.config.js`：开发态把 `/api` 代理到 `http://127.0.0.1:3001`。

## 本地启动

1. 复制环境变量模板：

```bash
cp .env.example .env.local
```

2. 按你的 Neo4j 实例修改变量：

```bash
export NEO4J_URI=neo4j://127.0.0.1:7687
export NEO4J_USERNAME=neo4j
export NEO4J_PASSWORD=your-password
export NEO4J_DATABASE=neo4j
export PORT=3001
```

3. 启动 API：

```bash
npm run dev:api
```

4. 另开一个终端启动前端：

```bash
npm run dev
```

## 导入示例数据

可在 Neo4j Browser 中执行：

```cypher
:source server/seed.cypher
```

如果你的环境不支持 `:source`，直接把 `server/seed.cypher` 内容粘进去执行也可以。

## 当前图模型

- `(:AuditItem)`：审核项
- `(:Rule)`：规则节点
- `(:Document)`：文献/指南
- `(:Entity)`：疾病、药品、耗材等实体

当前关系：

- `(:AuditItem)-[:HAS_RULE]->(:Rule)`
- `(:AuditItem)-[:SUPPORTED_BY]->(:Document)`
- `(:AuditItem)-[:RELATES_TO]->(:Entity)`

## 下一步建议

- 把病种、医生组、患者画像、医嘱、收费项目也建成图节点。
- 把“适应证校验”“禁忌证命中”“路径偏差”沉淀成可查询规则子图。
- 把前端当前的静态 `departmentDiseaseBoards` 逐步迁到后端查询接口。
