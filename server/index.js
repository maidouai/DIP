import express from 'express';
import { closeDriver, getSession, isNeo4jConfigured, neo4jConfig } from './neo4j.js';

const app = express();
const port = Number.parseInt(process.env.PORT || '3001', 10);

app.use(express.json());

const requireConfiguredNeo4j = (response) => {
  if (isNeo4jConfigured()) {
    return true;
  }

  response.status(503).json({
    ok: false,
    message: 'Neo4j environment variables are not configured.',
    expectedEnv: ['NEO4J_URI', 'NEO4J_USERNAME', 'NEO4J_PASSWORD', 'NEO4J_DATABASE'],
  });

  return false;
};

app.get('/api/graph/health', async (_request, response) => {
  if (!isNeo4jConfigured()) {
    response.json({
      ok: false,
      status: 'not_configured',
      configured: false,
      database: neo4jConfig.database,
      message: 'Set Neo4j connection variables to enable graph-backed evidence.',
    });
    return;
  }

  const session = getSession();

  try {
    const result = await session.run(`
      MATCH (n)
      OPTIONAL MATCH ()-[r]->()
      RETURN count(DISTINCT n) AS nodeCount, count(DISTINCT r) AS relationshipCount
    `);
    const record = result.records[0];

    response.json({
      ok: true,
      status: 'connected',
      configured: true,
      database: neo4jConfig.database,
      nodeCount: record?.get('nodeCount')?.toNumber?.() ?? 0,
      relationshipCount: record?.get('relationshipCount')?.toNumber?.() ?? 0,
      message: 'Neo4j is reachable.',
    });
  } catch (error) {
    response.status(500).json({
      ok: false,
      status: 'error',
      configured: true,
      database: neo4jConfig.database,
      message: error.message,
    });
  } finally {
    await session?.close();
  }
});

app.post('/api/graph/audit-items', async (request, response) => {
  if (!requireConfiguredNeo4j(response)) {
    return;
  }

  const items = Array.isArray(request.body?.items) ? request.body.items : [];
  const session = getSession();

  try {
    const result = await session.run(
      `
      UNWIND $items AS item
      MATCH (audit:AuditItem {id: item.id})
      OPTIONAL MATCH (audit)-[:HAS_RULE]->(rule:Rule)
      OPTIONAL MATCH (audit)-[:SUPPORTED_BY]->(doc:Document)
      OPTIONAL MATCH (audit)-[:RELATES_TO]->(entity)
      WITH
        item,
        audit,
        collect(DISTINCT rule) AS rules,
        collect(DISTINCT doc) AS docs,
        collect(DISTINCT entity) AS entities
      RETURN
        item.id AS id,
        coalesce(audit.aiCoef, item.aiCoef) AS aiCoef,
        coalesce(audit.formula, item.formula) AS formula,
        coalesce(audit.historyDoc, item.historyDoc) AS historyDoc,
        coalesce(audit.guidelineDoc, item.guidelineDoc) AS guidelineDoc,
        coalesce(audit.personaDoc, item.personaDoc) AS personaDoc,
        coalesce(audit.financeDoc, item.financeDoc) AS financeDoc,
        [ruleNode IN rules WHERE ruleNode IS NOT NULL | {
          title: coalesce(ruleNode.title, ruleNode.name, '未命名规则'),
          type: 'kg'
        }] +
        [docNode IN docs WHERE docNode IS NOT NULL | {
          title: coalesce(docNode.title, docNode.name, '未命名文献'),
          type: 'doc'
        }] +
        [entityNode IN entities WHERE entityNode IS NOT NULL | {
          title: coalesce(entityNode.name, entityNode.title, '未命名实体'),
          type: 'entity'
        }] AS links,
        size(rules) AS ruleCount,
        size(docs) AS documentCount,
        size(entities) AS entityCount
      ORDER BY id
      `,
      {
        items: items.map((item) => ({
          id: item.id,
          aiCoef: item.aiCoef,
          formula: item.aiReasoning?.formula || '',
          historyDoc: item.aiReasoning?.historyDoc || '',
          guidelineDoc: item.aiReasoning?.guidelineDoc || '',
          personaDoc: item.aiReasoning?.personaDoc || '',
          financeDoc: item.aiReasoning?.financeDoc || '',
        })),
      }
    );

    response.json({
      ok: true,
      items: result.records.map((record) => ({
        id: record.get('id'),
        aiCoef: record.get('aiCoef'),
        aiReasoning: {
          formula: record.get('formula'),
          historyDoc: record.get('historyDoc'),
          guidelineDoc: record.get('guidelineDoc'),
          personaDoc: record.get('personaDoc'),
          financeDoc: record.get('financeDoc'),
          links: record.get('links'),
          source: 'neo4j',
          graphStats: {
            ruleCount: record.get('ruleCount')?.toNumber?.() ?? 0,
            documentCount: record.get('documentCount')?.toNumber?.() ?? 0,
            entityCount: record.get('entityCount')?.toNumber?.() ?? 0,
          },
        },
      })),
    });
  } catch (error) {
    response.status(500).json({
      ok: false,
      message: error.message,
    });
  } finally {
    await session?.close();
  }
});

app.listen(port, () => {
  console.log(`Neo4j API listening on http://127.0.0.1:${port}`);
});

const shutdown = async () => {
  await closeDriver();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
